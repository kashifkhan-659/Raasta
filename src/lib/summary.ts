import { z } from "zod";
import { fmt } from "./aggregate";
import { getBoard, getBoards, getRoadmap } from "./data";
import {
  estimateFor,
  fieldName,
  formulasForProfile,
  groupWarnings,
  milestonesFor,
  scholarshipsFor,
  shortlistOf,
  testsToPrepare,
} from "./matching";
import type { EntryTest, Formula, Profile } from "./schemas";

export type Facts = {
  student: { stage: string; system: string; board: string | null; hsscGroup: string | null; fields: string[]; hasMarks: boolean; marksAreEstimates: boolean };
  universities: { id: string; name: string; formula: string | null; weights: string | null; estimatedAggregate: number | null; note: string }[];
  tests: { id: string; name: string; forUniversities: string[]; format: string[]; officialUrl: string | null }[];
  alsoAccepted: { id: string; name: string }[];
  milestones: { title: string; body: string; kind: string }[];
  scholarships: { id: string; name: string; timing: "now" | "later"; applyUrl: string | null; notes: string[] }[];
  groupWarnings: string[];
};

export const weightsText = (f: Formula) =>
  (["ssc", "hssc", "test"] as const)
    .map((c) => `${{ ssc: "Matric", hssc: "HSSC", test: "Test" }[c]} ${f.weights[c] === null ? "unknown" : `${f.weights[c]}%`}`)
    .join(" · ");

export function testFormatFacts(t: EntryTest): string[] {
  const f = t.format;
  if (!f) return [];
  return [
    f.mcqs !== undefined ? `${f.mcqs} MCQs` : null,
    f.totalMarks !== undefined ? `${f.totalMarks} marks` : null,
    f.durationMin !== undefined ? `${f.durationMin} minutes` : null,
    f.negativeMarking === undefined ? null : f.negativeMarking ? "Negative marking" : "No negative marking",
    t.cycle ? `Pattern as of ${t.cycle}` : null,
  ].filter((x): x is string => x !== null);
}

export function buildFacts(p: Profile): Facts {
  const stage = getRoadmap().stages.find((s) => s.id === p.stage)!;
  const ids = shortlistOf(p);
  const matches = formulasForProfile(p).filter((m) => ids.includes(m.university.id));

  const universities = matches.map(({ university: u, formulas }) => {
    if (!formulas.length) return { id: u.id, name: u.name, formula: null, weights: null, estimatedAggregate: null, note: "No published aggregate formula; see requirements on the official site." };
    const f = formulas.find((x) => x.computable) ?? formulas[0];
    const { result, testId } = estimateFor(p, f);
    const note =
      result.status === "ok"
        ? `Estimated aggregate ${fmt(result.aggregate)}% (test: ${testId}).`
        : result.status === "missing-input"
          ? `Add your ${result.missing.map((m) => ({ ssc: "Matric", hssc: "HSSC", test: "test" })[m]).join(", ")} marks to estimate.`
          : result.status === "not-computable"
            ? result.reason
            : "Some marks you entered are not valid.";
    return { id: u.id, name: u.name, formula: f.label, weights: weightsText(f), estimatedAggregate: result.status === "ok" ? Number(fmt(result.aggregate)) : null, note };
  });

  const { main, alsoAccepted } = testsToPrepare(p);
  return {
    student: {
      stage: stage.label,
      system: p.system === "cambridge" ? "O/A-levels" : "Pakistani board",
      board: getBoard(p.boardId)?.name ?? null,
      hsscGroup: getBoards().groups.hssc.find((g) => g.id === p.hsscGroup)?.label ?? null,
      fields: p.fields.map(fieldName),
      hasMarks: Boolean(p.marks?.ssc || p.marks?.hssc || Object.keys(p.marks?.tests ?? {}).length),
      marksAreEstimates: Boolean(p.marks?.isEstimate),
    },
    universities,
    tests: main.map((g) => ({ id: g.test.id, name: g.test.name, forUniversities: g.universities.map((u) => u.name), format: testFormatFacts(g.test), officialUrl: g.test.officialUrl })),
    alsoAccepted: alsoAccepted.map((g) => ({ id: g.test.id, name: g.test.name })),
    milestones: milestonesFor(p)
      .flatMap((g) => g.items)
      .filter((m) => m.kind !== "derived")
      .slice(0, 5)
      .map((m) => ({ title: m.title, body: m.body, kind: m.kind === "advice" ? "tip" : "fact" })),
    scholarships: scholarshipsFor(p)
      .slice(0, 5)
      .map(({ scholarship: s, timing, notes }) => ({ id: s.id, name: s.name, timing, applyUrl: s.applyUrl, notes })),
    groupWarnings: groupWarnings(p).map((w) => w.text),
  };
}

const str = (max: number) => z.string().trim().min(1).transform((s) => s.slice(0, max));

export const SummarySchema = z.object({
  headline: str(120),
  whereYouStand: str(600),
  nextSteps: z.array(str(140)).min(1).transform((a) => a.slice(0, 5)),
  testPlan: z.array(z.object({ testId: z.string(), why: str(200) })).catch([]),
  universityNotes: z.array(z.object({ universityId: z.string(), note: str(240) })).catch([]),
  scholarshipNotes: z.array(z.object({ scholarshipId: z.string(), note: str(240) })).catch([]),
});
export type Summary = z.infer<typeof SummarySchema>;

export function standardSummary(f: Facts): Summary {
  const est = f.universities.filter((u) => u.estimatedAggregate !== null);
  const whereYouStand = [
    `You are in ${f.student.stage}${f.student.hsscGroup ? ` (${f.student.hsscGroup})` : ""}, aiming for ${f.student.fields.join(" and ")}.`,
    est.length
      ? `With the marks you entered${f.student.marksAreEstimates ? " (expected marks)" : ""}, your estimated aggregate is ${est.map((u) => `${fmt(u.estimatedAggregate!)}% at ${u.name}`).join(", ")}.`
      : "Add your marks on the plan page to see estimated aggregates.",
    f.groupWarnings.length ? "Check the group requirements in your plan." : "",
  ]
    .filter(Boolean)
    .join(" ");
  const nextSteps = [
    ...(f.tests.length ? [`Prepare for ${f.tests.map((t) => t.name).join(", ")}.`] : []),
    ...f.milestones.map((m) => m.title),
  ].slice(0, 5);
  return {
    headline: `Your path to ${f.student.fields.join(" and ")}`,
    whereYouStand,
    nextSteps: nextSteps.length ? nextSteps : ["Open your plan and pick universities to shortlist."],
    testPlan: f.tests.map((t) => ({ testId: t.id, why: `Main test for ${t.forUniversities.join(", ")}.` })),
    universityNotes: f.universities.map((u) => ({ universityId: u.id, note: u.note })),
    scholarshipNotes: f.scholarships.map((s) => ({
      scholarshipId: s.id,
      note: [s.timing === "later" ? "For a later stage, so plan ahead." : "Fits your current stage.", ...s.notes].join(" "),
    })),
  };
}

/** Numbers of 2+ digits (or decimals) in AI text must appear in FACTS; ids must exist in FACTS. */
export function validateAiSummary(raw: unknown, f: Facts): Summary | null {
  const r = SummarySchema.safeParse(raw);
  if (!r.success) return null;
  const s = r.data;
  const factText = JSON.stringify(f);
  const all = [s.headline, s.whereYouStand, ...s.nextSteps, ...s.testPlan.map((t) => t.why), ...s.universityNotes.map((u) => u.note), ...s.scholarshipNotes.map((x) => x.note)].join(" ");
  const nums = all.match(/\d+(?:[.,]\d+)?/g) ?? [];
  if (nums.some((n) => (n.length >= 2 || n.includes(".")) && !factText.includes(n))) return null;
  const tIds = new Set(f.tests.map((t) => t.id).concat(f.alsoAccepted.map((t) => t.id)));
  const uIds = new Set(f.universities.map((u) => u.id));
  const sIds = new Set(f.scholarships.map((x) => x.id));
  // A section the AI skipped (or whose ids were all dropped) falls back to the standard text, so nothing in FACTS goes missing.
  const std = standardSummary(f);
  const or = <T,>(ai: T[], fallback: T[]) => (ai.length ? ai : fallback);
  return {
    ...s,
    testPlan: or(s.testPlan.filter((t) => tIds.has(t.testId)), std.testPlan),
    universityNotes: or(s.universityNotes.filter((u) => uIds.has(u.universityId)), std.universityNotes),
    scholarshipNotes: or(s.scholarshipNotes.filter((x) => sIds.has(x.scholarshipId)), std.scholarshipNotes),
  };
}

export const SUMMARY_SYSTEM = `You are a careful admissions guide for Pakistani students. Write ONLY from the FACTS JSON. Never add universities, tests, dates, numbers or scholarships that are not in FACTS. Never promise admission. Never use the words "merit" or "chance" about the student; say "estimated aggregate". Plain English, short sentences. Return JSON: {"headline": string (<=120 chars), "whereYouStand": string (<=3 sentences), "nextSteps": string[] (3-5, each <=140 chars), "testPlan": [{"testId": string, "why": string}], "universityNotes": [{"universityId": string, "note": string}], "scholarshipNotes": [{"scholarshipId": string, "note": string}]}. Use ids exactly as given in FACTS.`;
