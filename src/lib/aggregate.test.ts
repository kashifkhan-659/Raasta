import { describe, expect, it } from "vitest";
import vectors from "../../tests/fixtures/aggregate-vectors.json";
import { computeAggregate, requiredTestPct, type AggInput, type FormulaLike } from "./aggregate";

const TOL = 0.01;
const NUST: FormulaLike = { weights: { ssc: 10, hssc: 15, test: 75 }, computable: true, hsscBasis: "part1-or-full" };

describe("computeAggregate fixtures", () => {
  for (const v of vectors.aggregate) {
    it(v.case, () => {
      const input: AggInput = { ssc: v.ssc ?? undefined, hssc: v.hssc, test: v.test };
      const r = computeAggregate({ weights: v.weights }, input);
      expect(r.status).toBe("ok");
      if (r.status !== "ok") return;
      expect(Math.abs(r.aggregate - v.expectedAggregate)).toBeLessThan(TOL);
      for (const [c, exp] of Object.entries(v.parts)) {
        const p = r.parts.find((x) => x.component === c)!;
        expect(Math.abs(p.pct - exp.pct)).toBeLessThan(TOL);
        expect(Math.abs(p.contribution - exp.contribution)).toBeLessThan(TOL);
      }
    });
  }
});

describe("requiredTestPct fixtures", () => {
  for (const v of vectors.requiredTest) {
    it(v.case, () => {
      const r = requiredTestPct({ weights: v.weights }, { ssc: v.ssc, hssc: v.hssc }, v.target);
      expect(r.status).toBe("ok");
      if (r.status !== "ok") return;
      expect(Math.abs(r.requiredPct - v.expectedRequiredTestPct)).toBeLessThan(TOL);
      expect(r.reachable).toBe(v.reachable);
      if (v.expectedRequiredNetMarksOutOf200)
        expect(Math.abs((r.requiredPct * 200) / 100 - v.expectedRequiredNetMarksOutOf200)).toBeLessThan(TOL);
    });
  }
});

describe("errors", () => {
  it("obtained > total", () => {
    expect(computeAggregate(NUST, { ssc: { obtained: 1200, total: 1100 } }).status).toBe("invalid");
  });
  it("zero total", () => {
    expect(computeAggregate(NUST, { hssc: { obtained: 0, total: 0 } }).status).toBe("invalid");
  });
  it("percentile over 100", () => {
    expect(computeAggregate({ weights: { ssc: 15, hssc: 25, test: 60 } }, { test: { percentile: 120 } }).status).toBe("invalid");
  });
  it("null weight ⇒ not computable", () => {
    expect(computeAggregate({ weights: { ssc: null, hssc: null, test: 85 } }, {}).status).toBe("not-computable");
  });
  it("computable=false ⇒ not computable even with all weights", () => {
    expect(computeAggregate({ weights: { ssc: 0, hssc: 50, test: 50 }, computable: false }, {}).status).toBe("not-computable");
  });
  it("reports missing inputs", () => {
    const r = computeAggregate(NUST, { ssc: { obtained: 900, total: 1100 } });
    expect(r).toEqual({ status: "missing-input", missing: ["hssc", "test"] });
  });
  it("weight 0 component not required (NED)", () => {
    const r = computeAggregate({ weights: { ssc: 0, hssc: 40, test: 60 } }, { hssc: { obtained: 470, total: 550 }, test: { obtained: 70, total: 100 } });
    expect(r.status).toBe("ok");
  });
  it("target outside 0-100 is invalid", () => {
    expect(requiredTestPct(NUST, {}, 120).status).toBe("invalid");
  });
});

describe("warnings", () => {
  const base = { ssc: { obtained: 950, total: 1100 }, test: { obtained: 140, total: 200 } };
  it("part1 formula with full HSSC warns", () => {
    const r = computeAggregate({ ...NUST, hsscBasis: "part1" }, { ...base, hssc: { obtained: 900, total: 1100, basis: "full" } });
    expect(r.status === "ok" && r.warnings.some((w) => w.includes("Part-I"))).toBe(true);
  });
  it("full formula with part1 HSSC warns", () => {
    const r = computeAggregate({ ...NUST, hsscBasis: "full" }, { ...base, hssc: { obtained: 480, total: 550, basis: "part1" } });
    expect(r.status === "ok" && r.warnings.some((w) => w.includes("rough estimate"))).toBe(true);
  });
  it("part1-or-full gives no basis warning", () => {
    const r = computeAggregate(NUST, { ...base, hssc: { obtained: 480, total: 550, basis: "part1" } });
    expect(r.status === "ok" && r.warnings).toEqual([]);
  });
  it("below minimum and estimate warnings", () => {
    const r = computeAggregate({ ...NUST, minSSC: 60 }, { ...base, ssc: { obtained: 500, total: 1100 }, hssc: { obtained: 480, total: 550 }, isEstimate: true });
    expect(r.status === "ok" && r.warnings.length).toBe(2);
  });
  it("any score reaches a low target", () => {
    const r = requiredTestPct(NUST, { ssc: { obtained: 1100, total: 1100 }, hssc: { obtained: 550, total: 550 } }, 20);
    expect(r.status === "ok" && r.anyScore).toBe(true);
  });
});
