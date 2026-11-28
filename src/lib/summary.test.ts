import { describe, expect, it } from "vitest";
import { SAMPLE_PROFILE } from "./profile";
import { buildFacts, standardSummary, validateAiSummary } from "./summary";

const facts = buildFacts(SAMPLE_PROFILE);

describe("summary", () => {
  it("facts include the NUST estimate computed on the server", () => {
    expect(facts.universities.find((u) => u.id === "nust")?.estimatedAggregate).toBe(74.23);
    expect(facts.tests.some((t) => t.id === "net")).toBe(true);
  });

  it("standard summary always builds", () => {
    const s = standardSummary(facts);
    expect(s.nextSteps.length).toBeGreaterThan(0);
    expect(s.whereYouStand).toContain("74.23%");
    const bare = standardSummary(buildFacts({ stage: "matric", system: "pk-boards", boardId: "other-pk", fields: ["sciences"] }));
    expect(bare.headline).toBeTruthy();
  });

  const good = {
    headline: "A clear path to engineering",
    whereYouStand: "Your estimated aggregate at NUST is 74.23%.",
    nextSteps: ["Prepare for NET.", "Register for more than one test."],
    testPlan: [{ testId: "net", why: "Main NUST test." }, { testId: "made-up", why: "x" }],
    universityNotes: [{ universityId: "nust", note: "Good fit." }, { universityId: "harvard", note: "x" }],
    scholarshipNotes: [],
  };

  it("drops unknown ids", () => {
    const s = validateAiSummary(good, facts)!;
    expect(s.testPlan.map((t) => t.testId)).toEqual(["net"]);
    expect(s.universityNotes.map((u) => u.universityId)).toEqual(["nust"]);
  });

  it("fills a skipped section from the standard summary", () => {
    const s = validateAiSummary(good, facts)!;
    expect(facts.scholarships.length).toBeGreaterThan(0);
    expect(s.scholarshipNotes).toEqual(standardSummary(facts).scholarshipNotes);
  });

  it("rejects numbers not in facts", () => {
    expect(validateAiSummary({ ...good, whereYouStand: "You have a 92.5% aggregate." }, facts)).toBeNull();
  });

  it("rejects malformed output", () => {
    expect(validateAiSummary({ headline: "x" }, facts)).toBeNull();
    expect(validateAiSummary("not json", facts)).toBeNull();
  });
});
