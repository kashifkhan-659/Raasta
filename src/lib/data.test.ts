import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { computeAggregate } from "./aggregate";
import { getAllYoutube, getCareers, getResources, getRoadmap, getScholarships, getTest, getTests, getUniversities, getUniversity } from "./data";

describe("data integrity", () => {
  it("computable formulas have known weights summing to 100", () => {
    for (const u of getUniversities())
      for (const f of u.formulas) {
        if (!f.computable) continue;
        const w = Object.values(f.weights);
        expect(w.every((x) => x !== null), f.id).toBe(true);
        expect(w.reduce((s: number, x) => s + (x ?? 0), 0), f.id).toBe(100);
      }
  });

  it("low confidence ⇒ not computable", () => {
    for (const u of getUniversities())
      if (u.confidence === "low") expect(u.formulas.every((f) => !f.computable), u.id).toBe(true);
  });

  it("percentile formulas have no default test total", () => {
    for (const u of getUniversities())
      for (const f of u.formulas) if (f.testScoreType === "percentile") expect(f.defaultTestTotal).toBeNull();
  });

  it("ids resolve", () => {
    for (const u of getUniversities()) {
      for (const f of u.formulas) for (const t of f.testIds) expect(getTest(t), `${f.id}→${t}`).toBeDefined();
      for (const t of u.testIds ?? []) expect(getTest(t), `${u.id}→${t}`).toBeDefined();
    }
    for (const t of getTests()) for (const u of t.usedBy) expect(getUniversity(u), `${t.id}→${u}`).toBeDefined();
    for (const s of getScholarships()) if (s.universityId) expect(getUniversity(s.universityId)).toBeDefined();
    for (const f of getCareers().fields) for (const t of f.testIds) expect(getTest(t), `${f.id}→${t}`).toBeDefined();
    for (const r of getResources()) for (const t of r.forTests ?? []) expect(getTest(t)).toBeDefined();
    for (const y of getAllYoutube()) for (const t of y.forTests) expect(getTest(t), `${y.id}→${t}`).toBeDefined();
  });

  it("ids are unique", () => {
    const ids = [...getUniversities().map((u) => u.id), ...getUniversities().flatMap((u) => u.formulas.map((f) => f.id))];
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(getTests().map((t) => t.id)).size).toBe(getTests().length);
  });

  it("scholarships have an official source", () => {
    for (const s of getScholarships()) expect(s.sources.some((x) => x.kind === "official"), s.id).toBe(true);
  });

  it("roadmap facts have sources", () => {
    for (const m of getRoadmap().milestones) if (m.kind === "fact") expect(m.sources?.length, m.id).toBeGreaterThan(0);
    for (const m of getRoadmap().milestones) if (m.kind === "derived") expect(m.derive, m.id).toBeDefined();
  });

  it("no pmdc.org.pk URLs anywhere", () => {
    const dir = path.resolve(__dirname, "../../data");
    for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".json")))
      expect(fs.readFileSync(path.join(dir, f), "utf8"), f).not.toMatch(/https?:\/\/(www\.)?pmdc\.org\.pk/);
  });

  it("quiz has 8 questions", () => {
    expect(getCareers().quiz).toHaveLength(8);
    expect(getCareers().fields).toHaveLength(6);
  });
});

describe("GIKI split (SSC 5 / HSSC 10 / test 85)", () => {
  it("computes from data", () => {
    const f = getUniversity("giki")!.formulas[0];
    const r = computeAggregate(f, { ssc: { obtained: 950, total: 1100 }, hssc: { obtained: 480, total: 550 }, test: { obtained: 70, total: 100 } });
    expect(r.status === "ok" && Math.abs(r.aggregate - 72.5455) < 0.01).toBe(true);
  });
});

describe("UI assets", () => {
  it("every university has a monogram badge (UniBadge fallback)", () => {
    for (const u of getUniversities()) expect(fs.existsSync(path.join("public/assets/universities", `${u.id}.svg`)), u.id).toBe(true);
  });
});

describe("YouTube links", () => {
  it("unique ids and urls, each verified", () => {
    const yt = getAllYoutube();
    expect(new Set(yt.map((y) => y.id)).size).toBe(yt.length);
    expect(new Set(yt.map((y) => y.url)).size).toBe(yt.length);
    for (const y of yt) expect(y.verifiedBy.length, y.id).toBeGreaterThan(0);
  });
});
