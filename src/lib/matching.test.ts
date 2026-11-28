import { describe, expect, it } from "vitest";
import {
  defaultShortlist,
  estimateFor,
  formulasForProfile,
  groupWarnings,
  milestonesFor,
  oaLevelMilestones,
  scholarshipsFor,
  testsToPrepare,
} from "./matching";
import { SAMPLE_PROFILE } from "./profile";
import { scoreQuiz } from "./quiz";
import type { Profile } from "./schemas";

const hamza = SAMPLE_PROFILE;
const ayesha: Profile = { stage: "matric", system: "pk-boards", boardId: "fbise", fields: ["medical", "computing"] };
const sara: Profile = { stage: "hssc-2", system: "cambridge", boardId: "cambridge", hsscGroup: "a-level-other", fields: ["business", "social-sciences"] };

describe("Hamza (sample)", () => {
  it("NUST estimate is 74.23", () => {
    const nust = formulasForProfile(hamza).find((m) => m.university.id === "nust")!;
    const { result, testId } = estimateFor(hamza, nust.formulas[0]);
    expect(testId).toBe("net");
    expect(result.status === "ok" && Math.round(result.aggregate * 100) / 100).toBe(74.23);
  });
  it("default shortlist is computable universities, max 6", () => {
    const s = defaultShortlist(hamza);
    expect(s.length).toBeLessThanOrEqual(6);
    expect(s).toContain("nust");
    expect(s.every((id) => formulasForProfile(hamza).find((m) => m.university.id === id)?.formulas.some((f) => f.computable))).toBe(true);
  });
  it("main tests grouped by university; alternatives separate", () => {
    const { main, alsoAccepted } = testsToPrepare(hamza);
    expect(main.find((g) => g.test.id === "net")?.universities.map((u) => u.id)).toEqual(["nust"]);
    expect(main.some((g) => g.test.id === "ecat")).toBe(true);
    expect(alsoAccepted.some((g) => g.test.id === "sat")).toBe(true);
    const mainIds = main.map((g) => g.test.id);
    expect(alsoAccepted.every((g) => !mainIds.includes(g.test.id))).toBe(true);
  });
  it("milestones start at Class 12", () => {
    const g = milestonesFor(hamza);
    expect(g[0].stage).toBe("hssc-2");
    expect(g[0].current).toBe(true);
    expect(g.flatMap((x) => x.items).some((m) => m.id === "m-mdcat-date")).toBe(false);
  });
  it("NOP (matric/hssc-1) is no longer shown", () => {
    expect(scholarshipsFor(hamza).some((s) => s.scholarship.id === "lums-nop")).toBe(false);
  });
});

describe("Ayesha (Class 10)", () => {
  it("sees NOP now and university aid for later", () => {
    const s = scholarshipsFor(ayesha);
    expect(s.find((x) => x.scholarship.id === "lums-nop")?.timing).toBe("now");
    expect(s.find((x) => x.scholarship.id === "hec-need-based")?.timing).toBe("later");
  });
  it("derived Matric weights milestone has rows", () => {
    const m = milestonesFor(ayesha)[0].items.find((x) => x.id === "m-matric-weight");
    expect(m?.derivedRows?.length).toBeGreaterThan(0);
  });
  it("matches medical colleges", () => {
    expect(formulasForProfile(ayesha).some((m) => m.university.id === "mbbs-bds")).toBe(true);
  });
  it("Punjab scholarships labelled when domicile unknown", () => {
    const h = scholarshipsFor(ayesha).find((x) => x.scholarship.id === "honhaar");
    expect(h?.notes).toContain("Punjab domicile only");
  });
});

describe("Sara (A-levels)", () => {
  it("gets O/A-level milestones and LUMS with no formula", () => {
    expect(oaLevelMilestones(sara).length).toBeGreaterThan(0);
    const lums = formulasForProfile(sara).find((m) => m.university.id === "lums");
    expect(lums?.formulas).toEqual([]);
  });
  it("Sindh domicile hides Punjab-only scholarships", () => {
    const s = scholarshipsFor({ ...sara, stage: "completed", domicile: "Sindh" });
    expect(s.some((x) => x.scholarship.region === "punjab")).toBe(false);
  });
});

describe("group warnings", () => {
  it("Pre-Medical + engineering shows a mismatch", () => {
    const w = groupWarnings({ ...ayesha, hsscGroup: "pre-medical", fields: ["engineering"] });
    expect(w.some((x) => x.kind === "mismatch")).toBe(true);
    expect(w.some((x) => x.text.startsWith("PIEAS"))).toBe(true);
  });
  it("Pre-Engineering + engineering has no mismatch", () => {
    expect(groupWarnings(hamza).some((x) => x.kind === "mismatch")).toBe(false);
  });
});

describe("quiz", () => {
  it("all-biology answers ⇒ medical first", () => {
    const r = scoreQuiz([0, 2, 0, 4, 3, 0, 0, 0]);
    expect(r.top[0]).toBe("medical");
    expect(r.broad).toBe(false);
  });
  it("no answers ⇒ broad interests, ties keep field order", () => {
    const r = scoreQuiz([]);
    expect(r.broad).toBe(true);
    expect(r.top).toEqual(["medical", "engineering"]);
  });
});
