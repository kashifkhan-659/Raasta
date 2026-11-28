import type { Formula, Marks } from "./schemas";

export type Component = "ssc" | "hssc" | "test";
export type HsscInput = Marks & { basis?: "part1" | "full" };
export type TestInput = Marks | { percentile: number };
export type AggInput = { ssc?: Marks; hssc?: HsscInput; test?: TestInput; isEstimate?: boolean };
export type FormulaLike = Pick<Formula, "weights"> & Partial<Omit<Formula, "weights">>;

export type Part = { component: Component; pct: number; weight: number; contribution: number };

export type NotOk =
  | { status: "missing-input"; missing: Component[] }
  | { status: "not-computable"; reason: string }
  | { status: "invalid"; errors: string[] };

export type AggResult = { status: "ok"; aggregate: number; parts: Part[]; warnings: string[] } | NotOk;
export type RequiredResult =
  | { status: "ok"; requiredPct: number; reachable: boolean; anyScore: boolean; warnings: string[] }
  | NotOk;

const COMPONENTS: Component[] = ["ssc", "hssc", "test"];
const LABEL: Record<Component, string> = { ssc: "Matric", hssc: "HSSC", test: "Test" };

const isPercentile = (t: TestInput): t is { percentile: number } => "percentile" in t;

function pctOf(c: Component, v: Marks | TestInput): number {
  return c === "test" && isPercentile(v as TestInput)
    ? (v as { percentile: number }).percentile
    : ((v as Marks).obtained / (v as Marks).total) * 100;
}

function validate(c: Component, v: Marks | TestInput | undefined): string[] {
  if (!v) return [];
  if (c === "test" && isPercentile(v as TestInput)) {
    const p = (v as { percentile: number }).percentile;
    return Number.isFinite(p) && p >= 0 && p <= 100 ? [] : ["Percentile must be between 0 and 100."];
  }
  const { obtained, total } = v as Marks;
  if (!Number.isFinite(obtained) || !Number.isFinite(total)) return [`${LABEL[c]}: enter numbers only.`];
  if (total <= 0) return [`${LABEL[c]}: total must be more than 0.`];
  if (obtained < 0) return [`${LABEL[c]}: obtained can't be negative.`];
  if (obtained > total) return [`${LABEL[c]}: obtained can't be more than total.`];
  return [];
}

function checkComputable(f: FormulaLike): NotOk | null {
  if (f.computable === false) return { status: "not-computable", reason: "This formula is not confirmed yet, so we don't calculate it." };
  if (COMPONENTS.some((c) => f.weights[c] === null))
    return { status: "not-computable", reason: "Part of this formula is unknown, so we don't calculate it." };
  return null;
}

function basisWarnings(f: FormulaLike, hssc?: HsscInput): string[] {
  if (!hssc?.basis || !f.weights.hssc) return [];
  if (f.hsscBasis === "part1" && hssc.basis === "full")
    return ["This university uses HSSC Part-I (Class 11) marks. You entered full HSSC marks."];
  if (f.hsscBasis === "full" && hssc.basis === "part1")
    return ["This university uses full HSSC marks. Your Part-I marks give only a rough estimate."];
  if (f.hsscBasis === "unknown") return ["Not confirmed whether this university uses Part-I or full HSSC marks."];
  return [];
}

const minWarn = (label: string, pct: number, min?: number) =>
  min !== undefined && pct < min ? [`${label} is below the stated minimum of ${min}%; check eligibility.`] : [];

export function computeAggregate(f: FormulaLike, input: AggInput): AggResult {
  const nc = checkComputable(f);
  if (nc) return nc;
  const used = COMPONENTS.filter((c) => (f.weights[c] ?? 0) > 0);
  const errors = used.flatMap((c) => validate(c, input[c]));
  if (errors.length) return { status: "invalid", errors };
  const missing = used.filter((c) => !input[c]);
  if (missing.length) return { status: "missing-input", missing };

  const parts: Part[] = used.map((c) => {
    const pct = pctOf(c, input[c]!);
    const weight = f.weights[c]!;
    return { component: c, pct, weight, contribution: (pct * weight) / 100 };
  });
  const aggregate = parts.reduce((s, p) => s + p.contribution, 0);
  const pct = (c: Component) => parts.find((p) => p.component === c)?.pct;

  const warnings = [
    ...basisWarnings(f, input.hssc),
    ...(pct("ssc") !== undefined ? minWarn("Matric", pct("ssc")!, f.minSSC) : []),
    ...(pct("hssc") !== undefined ? minWarn("HSSC", pct("hssc")!, f.minHSSC) : []),
    ...(pct("test") !== undefined ? minWarn("Test score", pct("test")!, f.testPassPct) : []),
    ...minWarn("Aggregate", aggregate, f.minAggregate),
    ...(input.isEstimate ? ["Based on expected marks."] : []),
  ];
  return { status: "ok", aggregate, parts, warnings };
}

export function requiredTestPct(f: FormulaLike, input: Omit<AggInput, "test">, target: number): RequiredResult {
  const nc = checkComputable(f);
  if (nc) return nc;
  const tw = f.weights.test ?? 0;
  if (tw <= 0) return { status: "not-computable", reason: "This formula has no test component." };
  if (!Number.isFinite(target) || target < 0 || target > 100)
    return { status: "invalid", errors: ["Target must be between 0 and 100."] };
  const others = (["ssc", "hssc"] as const).filter((c) => (f.weights[c] ?? 0) > 0);
  const errors = others.flatMap((c) => validate(c, input[c]));
  if (errors.length) return { status: "invalid", errors };
  const missing = others.filter((c) => !input[c]);
  if (missing.length) return { status: "missing-input", missing };

  const sum = others.reduce((s, c) => s + (pctOf(c, input[c]!) * f.weights[c]!) / 100, 0);
  const requiredPct = (target - sum) / (tw / 100);
  return {
    status: "ok",
    requiredPct,
    reachable: requiredPct <= 100,
    anyScore: requiredPct <= 0,
    warnings: [...basisWarnings(f, input.hssc), ...(input.isEstimate ? ["Based on expected marks."] : [])],
  };
}

export const round2 = (n: number) => Math.round(n * 100) / 100;
export const fmt = (n: number) => round2(n).toFixed(2);
