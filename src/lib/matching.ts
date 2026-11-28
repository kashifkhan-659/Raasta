import { computeAggregate, type AggResult } from "./aggregate";
import { getBoards, getField, getRoadmap, getScholarships, getTest, getUniversities } from "./data";
import type { EntryTest, FieldId, Formula, Milestone, Profile, Scholarship, Stage, University } from "./schemas";

export const STAGE_ORDER: Stage[] = ["matric", "hssc-1", "hssc-2", "completed"];
const stageIdx = (s: Stage) => STAGE_ORDER.indexOf(s);
const overlaps = (a: readonly string[], b: readonly string[]) => a.some((x) => b.includes(x));

export type UniMatch = { university: University; formulas: Formula[] };

export function formulasForProfile(p: Pick<Profile, "fields">): UniMatch[] {
  return getUniversities()
    .map((u) => ({ university: u, formulas: u.formulas.filter((f) => overlaps(f.fields, p.fields)) }))
    .filter((m) => m.formulas.length > 0 || (m.university.noFormula && overlaps(m.university.fields, p.fields)));
}

export function defaultShortlist(p: Profile): string[] {
  return formulasForProfile(p)
    .filter((m) => m.formulas.some((f) => f.computable))
    .slice(0, 6)
    .map((m) => m.university.id);
}

export const shortlistOf = (p: Profile) => p.shortlist ?? defaultShortlist(p);

/** Test ids a university route expects; order matters (first = main). */
const routeTests = (m: UniMatch): string[][] =>
  m.formulas.length ? m.formulas.map((f) => f.testIds) : [m.university.testIds ?? []];

export type TestGroup = { test: EntryTest; universities: University[] };

export function testsToPrepare(p: Profile): { main: TestGroup[]; alsoAccepted: TestGroup[] } {
  const ids = shortlistOf(p);
  const matches = formulasForProfile(p).filter((m) => ids.includes(m.university.id));
  const main = new Map<string, Set<University>>();
  const alt = new Map<string, Set<University>>();
  const add = (map: Map<string, Set<University>>, t: string, u: University) => {
    if (!map.has(t)) map.set(t, new Set());
    map.get(t)!.add(u);
  };
  for (const m of matches)
    for (const tids of routeTests(m)) {
      if (tids[0]) add(main, tids[0], m.university);
      for (const t of tids.slice(1)) add(alt, t, m.university);
    }
  const toGroups = (map: Map<string, Set<University>>, skip?: Map<string, unknown>) =>
    [...map.entries()]
      .filter(([t]) => !skip?.has(t) && getTest(t))
      .map(([t, us]) => ({ test: getTest(t)!, universities: [...us] }));
  return { main: toGroups(main), alsoAccepted: toGroups(alt, main) };
}

/** The first test in a formula's list for which the student has a score. */
export function estimateFor(p: Profile, f: Formula): { result: AggResult; testId?: string } {
  const testId = f.testIds.find((t) => p.marks?.tests?.[t]);
  const result = computeAggregate(f, {
    ssc: p.marks?.ssc,
    hssc: p.marks?.hssc,
    test: testId ? p.marks?.tests?.[testId] : undefined,
    isEstimate: p.marks?.isEstimate,
  });
  return { result, testId };
}

const isPunjabOrUnknown = (d?: string) => !d || d === "Punjab" || d === "Prefer not to say";

export type ScholarshipMatch = { scholarship: Scholarship; timing: "now" | "later"; notes: string[] };

export function scholarshipsFor(p: Pick<Profile, "stage" | "domicile" | "fields">): ScholarshipMatch[] {
  const uniIds = new Set(formulasForProfile(p).map((m) => m.university.id));
  const now = stageIdx(p.stage);
  return getScholarships().flatMap((s) => {
    const idxs = s.stages.map(stageIdx);
    if (!idxs.some((i) => i >= now)) return [];
    if (s.region === "punjab" && !isPunjabOrUnknown(p.domicile)) return [];
    if (s.region === "university" && s.universityId && !uniIds.has(s.universityId)) return [];
    const notes = s.region === "punjab" && p.domicile !== "Punjab" ? ["Punjab domicile only"] : [];
    return [{ scholarship: s, timing: idxs.includes(now) ? ("now" as const) : ("later" as const), notes }];
  });
}

export type DerivedRow = { university: string; universityId: string; formula: string; value: string };
export type PlanMilestone = Milestone & { derivedRows?: DerivedRow[] };
export type StageGroup = { stage: Stage; label: string; current: boolean; items: PlanMilestone[] };

function derive(m: Milestone, p: Profile): DerivedRow[] {
  const rows: DerivedRow[] = [];
  for (const { university: u, formulas } of formulasForProfile(p))
    for (const f of formulas) {
      if (m.derive === "matricWeights" && f.weights.ssc !== null)
        rows.push({ university: u.name, universityId: u.id, formula: f.label, value: `${f.weights.ssc}%` });
      if (m.derive === "part1Users" && (f.hsscBasis === "part1" || f.hsscBasis === "part1-or-full"))
        rows.push({ university: u.name, universityId: u.id, formula: f.label, value: f.hsscBasis === "part1" ? "Uses Part-I" : "Accepts Part-I" });
    }
  return rows;
}

export function milestonesFor(p: Profile): StageGroup[] {
  const rm = getRoadmap();
  const now = stageIdx(p.stage);
  return rm.stages
    .filter((s) => stageIdx(s.id) >= now)
    .map((s) => ({
      stage: s.id,
      label: s.label,
      current: s.id === p.stage,
      items: rm.milestones
        .filter((m) => m.stage === s.id)
        .filter((m) => m.fields.includes("all") || overlaps(m.fields, p.fields))
        .filter((m) => !m.domicile?.includes("punjab") || isPunjabOrUnknown(p.domicile))
        .map((m) => (m.kind === "derived" ? { ...m, derivedRows: derive(m, p) } : m))
        .filter((m) => m.kind !== "derived" || (m.derivedRows?.length ?? 0) > 0),
    }));
}

export const oaLevelMilestones = (p: Pick<Profile, "system">) =>
  p.system === "cambridge" ? getRoadmap().oaLevelMilestones : [];

export type GroupWarning = { text: string; sources: string[]; kind: "requirement" | "university" | "mismatch" };

export function groupWarnings(p: Profile): GroupWarning[] {
  const out: GroupWarning[] = [];
  const group = getBoards().groups.hssc.find((g) => g.id === p.hsscGroup);
  if (group) {
    const off = p.fields.filter((f) => !group.fields.includes(f));
    if (off.length)
      out.push({
        kind: "mismatch",
        text: `${group.label} is not the usual group for ${off.map(fieldName).join(" and ")}. Check the requirements below before you decide.`,
        sources: [],
      });
  }
  for (const r of getRoadmap().groupRequirements)
    if (p.fields.includes(r.field)) out.push({ kind: "requirement", text: r.text, sources: r.sources });
  for (const { university: u } of formulasForProfile(p))
    for (const t of u.groupRules ?? [])
      out.push({ kind: "university", text: `${u.name}: ${t}`, sources: u.sources.filter((s) => s.kind === "official").map((s) => s.url) });
  return out;
}

export const fieldName = (f: FieldId) => getField(f)?.name ?? f;
