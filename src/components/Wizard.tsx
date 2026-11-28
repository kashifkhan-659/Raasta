"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react";
import { ChoiceCard } from "./ChoiceCard";
import { MarksInput, PercentileInput, marksError, toMarks, type MarksDraft } from "./MarksInput";
import { Stepper } from "./Stepper";
import { FieldIcon, StageIcon } from "./Visuals";
import { getBoards, getCareers, getRoadmap, getTest } from "@/lib/data";
import { formulasForProfile } from "@/lib/matching";
import { clearDraft, clearProfile, loadDraft, loadProfile, saveDraft, saveProfile } from "@/lib/profile";
import { ProfileSchema, type FieldId, type Profile, type Stage, type TestScore } from "@/lib/schemas";

type TestDraft = MarksDraft | { percentile: string };
export type Draft = {
  step: number;
  stage?: Stage;
  system?: "pk-boards" | "cambridge";
  boardId?: string;
  sscGroup?: string;
  hsscGroup?: string;
  domicile?: string;
  fields: FieldId[];
  ssc: MarksDraft;
  hssc: MarksDraft;
  hsscBasis: "part1" | "full";
  tests: Record<string, TestDraft>;
  isEstimate: boolean;
};

const EMPTY_MARKS: MarksDraft = { obtained: "", total: "" };
const EMPTY: Draft = { step: 1, fields: [], ssc: EMPTY_MARKS, hssc: EMPTY_MARKS, hsscBasis: "part1", tests: {}, isEstimate: false };
const STEP_TITLES = ["Where are you now?", "Your system and board", "What do you want to study?", "Your marks (optional)"];

const s = (m?: { obtained: number; total: number }): MarksDraft => (m ? { obtained: String(m.obtained), total: String(m.total) } : EMPTY_MARKS);

export function draftFromProfile(p: Profile): Draft {
  const tests: Record<string, TestDraft> = {};
  for (const [id, v] of Object.entries(p.marks?.tests ?? {})) tests[id] = "percentile" in v ? { percentile: String(v.percentile) } : s(v);
  return {
    step: 1,
    stage: p.stage,
    system: p.system,
    boardId: p.boardId,
    sscGroup: p.sscGroup,
    hsscGroup: p.hsscGroup,
    domicile: p.domicile,
    fields: p.fields,
    ssc: s(p.marks?.ssc),
    hssc: s(p.marks?.hssc),
    hsscBasis: p.marks?.hssc?.basis ?? "part1",
    tests,
    isEstimate: p.marks?.isEstimate ?? false,
  };
}

function testError(t: TestDraft) {
  if ("percentile" in t) {
    const n = Number(t.percentile);
    return t.percentile !== "" && (!Number.isFinite(n) || n < 0 || n > 100) ? "Percentile must be between 0 and 100." : null;
  }
  return marksError(t);
}

function toProfile(d: Draft): { profile?: Profile; error?: string } {
  const tests: Record<string, TestScore> = {};
  for (const [id, t] of Object.entries(d.tests)) {
    if ("percentile" in t) {
      if (t.percentile !== "" && !testError(t)) tests[id] = { percentile: Number(t.percentile) };
    } else {
      const m = toMarks(t);
      if (m) tests[id] = m;
    }
  }
  const ssc = toMarks(d.ssc);
  const hssc = toMarks(d.hssc);
  const hasMarks = ssc || hssc || Object.keys(tests).length;
  const r = ProfileSchema.safeParse({
    stage: d.stage,
    system: d.system,
    boardId: d.boardId,
    sscGroup: d.sscGroup || undefined,
    hsscGroup: d.hsscGroup || undefined,
    domicile: d.domicile || undefined,
    fields: d.fields,
    marks: hasMarks ? { ssc, hssc: hssc ? { ...hssc, basis: d.hsscBasis } : undefined, tests, isEstimate: d.isEstimate } : undefined,
  });
  return r.success ? { profile: r.data } : { error: "Please complete the earlier steps." };
}

export function Wizard() {
  const router = useRouter();
  const [d, setD] = useState<Draft>(EMPTY);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  useEffect(() => {
    const draft = loadDraft<Draft>();
    const profile = loadProfile();
    let next = draft ? { ...EMPTY, ...draft } : profile && !profile.isSample ? draftFromProfile(profile) : EMPTY;
    // Landing page class picker: /start?stage=hssc-2 pre-fills step 1 and moves on.
    const picked = getRoadmap().stages.find((st) => st.id === new URLSearchParams(location.search).get("stage"));
    if (picked) {
      next = { ...next, stage: picked.id, hsscBasis: picked.id === "completed" ? "full" : "part1", step: Math.max(next.step, 2) };
      history.replaceState(null, "", location.pathname);
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time hydration from localStorage
    setD(next);
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) saveDraft(d);
  }, [d, loaded]);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [d.step]);

  const set = (patch: Partial<Draft>) => {
    setError(null);
    setD((p) => ({ ...p, ...patch }));
  };

  const { stages } = getRoadmap();
  const boards = getBoards();
  const careers = getCareers();

  const testOptions = useMemo(() => {
    if (!d.fields.length) return [];
    const formulas = formulasForProfile({ fields: d.fields }).flatMap((m) => m.formulas).filter((f) => f.computable);
    const ids = [...new Set(formulas.flatMap((f) => f.testIds))];
    return ids.map((id) => ({
      test: getTest(id)!,
      percentile: formulas.filter((f) => f.testIds.includes(id)).every((f) => f.testScoreType === "percentile"),
    }));
  }, [d.fields]);

  const canNext = [Boolean(d.stage), Boolean(d.system && d.boardId), d.fields.length > 0, true][d.step - 1];
  const stepErrors =
    d.step === 4
      ? [marksError(d.ssc), marksError(d.hssc), ...Object.values(d.tests).map(testError)].filter(Boolean)
      : [];

  const next = () => {
    if (!canNext) {
      setError(["Choose where you are now.", "Choose your system and board.", "Choose at least one field.", ""][d.step - 1]);
      return;
    }
    if (d.step < 4) return set({ step: d.step + 1 });
    if (stepErrors.length) return setError("Fix the marks above, or clear them to skip.");
    const { profile, error } = toProfile(d);
    if (!profile) return setError(error ?? "Something is missing.");
    if (!saveProfile(profile)) return setError("Your browser blocked saving. Turn off private mode or allow site storage.");
    clearDraft();
    router.push("/plan");
  };

  const finishWithoutMarks = () => {
    const { profile, error } = toProfile({ ...d, ssc: EMPTY_MARKS, hssc: EMPTY_MARKS, tests: {} });
    if (!profile) return setError(error ?? "Something is missing.");
    saveProfile(profile);
    clearDraft();
    router.push("/plan");
  };

  const startOver = () => {
    clearProfile();
    setD(EMPTY);
  };

  const cambridge = d.system === "cambridge";
  const boardList = boards.boards.filter((b) => b.system === d.system).sort((a, b) => a.priority - b.priority);
  const sscGroups = boards.groups.ssc.filter((g) => (cambridge ? g.id === "o-level" : g.id !== "o-level"));
  const hsscGroups = boards.groups.hssc.filter((g) => (cambridge ? g.id.startsWith("a-level") : !g.id.startsWith("a-level")));
  const equivalenceUrl = boards.boards.find((b) => b.id === "cambridge")?.equivalenceUrl;

  if (!loaded) return <p className="text-muted">Loading…</p>;

  return (
    <div className="flex max-w-[720px] flex-col gap-6">
      <Stepper step={d.step} total={4} label={STEP_TITLES[d.step - 1]} />
      <h1 ref={headingRef} tabIndex={-1} className="h2 outline-none">
        {STEP_TITLES[d.step - 1]}
      </h1>

      <form
        className="flex flex-col gap-6"
        onSubmit={(e) => {
          e.preventDefault();
          next();
        }}
        noValidate
      >
        {d.step === 1 && (
          <fieldset className="flex flex-col gap-3">
            <legend className="sr-only">Your current stage</legend>
            {stages.map((st) => (
              <ChoiceCard
                key={st.id}
                name="stage"
                value={st.id}
                checked={d.stage === st.id}
                onChange={() => set({ stage: st.id, hsscBasis: st.id === "completed" ? "full" : "part1" })}
                title={st.label}
                detail={st.detail}
                icon={<StageIcon stage={st.id} cambridge={d.system === "cambridge"} size={44} />}
              />
            ))}
          </fieldset>
        )}

        {d.step === 2 && (
          <>
            <fieldset className="flex flex-col gap-3">
              <legend className="mb-2 font-medium">Which system are you in?</legend>
              {boards.systems.map((sy) => (
                <ChoiceCard
                  key={sy.id}
                  name="system"
                  value={sy.id}
                  checked={d.system === sy.id}
                  onChange={() =>
                    set({ system: sy.id, boardId: sy.id === "cambridge" ? "cambridge" : "fbise", sscGroup: sy.id === "cambridge" ? "o-level" : undefined, hsscGroup: undefined })
                  }
                  title={sy.label}
                />
              ))}
            </fieldset>
            {d.system && (
              <>
                <Select label="Board" value={d.boardId ?? ""} onChange={(v) => set({ boardId: v })} options={boardList.map((b) => ({ value: b.id, label: b.name }))} />
                <Select
                  label={cambridge ? "Class 9–10 qualification" : "Matric group (optional)"}
                  value={d.sscGroup ?? ""}
                  onChange={(v) => set({ sscGroup: v || undefined })}
                  options={sscGroups.map((g) => ({ value: g.id, label: g.label }))}
                  optional
                />
                <Select
                    label={d.stage === "matric" ? "Class 11 group you plan to take (optional)" : "Class 11–12 group (optional)"}
                    value={d.hsscGroup ?? ""}
                    onChange={(v) => set({ hsscGroup: v || undefined })}
                    options={hsscGroups.map((g) => ({ value: g.id, label: g.label }))}
                    optional
                  />
                <Select
                  label="Domicile (optional)"
                  hint="Only used to show scholarships you can apply for."
                  value={d.domicile ?? ""}
                  onChange={(v) => set({ domicile: v || undefined })}
                  options={boards.domiciles.map((x) => ({ value: x, label: x }))}
                  optional
                />
                {cambridge && (
                  <p className="rounded-ctl bg-info-bg p-3 text-sm text-info">
                    Universities use your IBCC equivalence marks. You can enter them in step 4.{" "}
                    {equivalenceUrl && (
                      <a href={equivalenceUrl} className="link" target="_blank" rel="noopener noreferrer">
                        IBCC grade conversion
                      </a>
                    )}
                  </p>
                )}
              </>
            )}
          </>
        )}

        {d.step === 3 && (
          <>
            <fieldset className="flex flex-col gap-3">
              <legend className="mb-2 text-muted">Pick one or two fields.</legend>
              {careers.fields.map((f) => {
                const on = d.fields.includes(f.id);
                return (
                  <ChoiceCard
                    key={f.id}
                    type="checkbox"
                    name="fields"
                    value={f.id}
                    checked={on}
                    disabled={!on && d.fields.length >= 2}
                    onChange={() => set({ fields: on ? d.fields.filter((x) => x !== f.id) : [...d.fields, f.id] })}
                    title={f.name}
                    detail={f.summary}
                    icon={<FieldIcon field={f.id} size={44} />}
                  />
                );
              })}
            </fieldset>
            <Link href="/quiz?from=start" className="btn-secondary self-start">
              <Sparkles size={18} aria-hidden /> Not sure? Take the 2-minute quiz
            </Link>
          </>
        )}

        {d.step === 4 && (
          <>
            <p className="text-muted">Add marks to see your estimated aggregate at each university. You can skip this and add them later.</p>
            <label className="flex min-h-11 cursor-pointer items-center gap-3">
              <input type="checkbox" className="size-5 accent-[var(--primary)]" checked={d.isEstimate} onChange={(e) => set({ isEstimate: e.target.checked })} />
              These are expected marks (not final results)
            </label>
            <MarksInput
              label={cambridge ? "O-level marks (IBCC equivalence)" : "Matric / SSC marks"}
              hint={cambridge ? "Use the marks on your IBCC equivalence certificate." : undefined}
              value={d.ssc}
              onChange={(v) => set({ ssc: v })}
            />
            <div className="flex flex-col gap-3">
              <MarksInput label={cambridge ? "A-level / AS marks (IBCC equivalence)" : "HSSC / FSc marks"} value={d.hssc} onChange={(v) => set({ hssc: v })} />
              <fieldset className="flex flex-col gap-2">
                <legend className="text-sm font-medium">These HSSC marks are</legend>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      ["part1", "Part-I only (Class 11)"],
                      ["full", "Full HSSC (Part-I + II)"],
                    ] as const
                  ).map(([v, l]) => (
                    <label key={v} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-ctl border border-line-strong px-3">
                      <input type="radio" name="basis" className="size-4 accent-[var(--primary)]" checked={d.hsscBasis === v} onChange={() => set({ hsscBasis: v })} />
                      {l}
                    </label>
                  ))}
                </div>
              </fieldset>
            </div>
            {testOptions.length > 0 && (
              <details className="card" open={Object.keys(d.tests).length > 0}>
                <summary className="cursor-pointer font-medium">Entry test scores (optional)</summary>
                <div className="mt-4 flex flex-col gap-5">
                  {testOptions.map(({ test, percentile }) => {
                    const v = d.tests[test.id];
                    const setT = (nv: TestDraft) => set({ tests: { ...d.tests, [test.id]: nv } });
                    return percentile ? (
                      <PercentileInput
                        key={test.id}
                        label={`${test.name} percentile`}
                        value={v && "percentile" in v ? v.percentile : ""}
                        onChange={(p) => setT({ percentile: p })}
                      />
                    ) : (
                      <MarksInput
                        key={test.id}
                        label={test.name}
                        value={v && !("percentile" in v) ? v : { obtained: "", total: test.format?.totalMarks ? String(test.format.totalMarks) : "" }}
                        onChange={(m) => setT(m)}
                      />
                    );
                  })}
                </div>
              </details>
            )}
          </>
        )}

        {error && (
          <p role="alert" className="rounded-ctl bg-danger-bg p-3 text-danger">
            {error}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" className="btn-primary btn-shine min-w-32">
            {d.step < 4 ? (
              <>
                Next <ArrowRight size={18} aria-hidden />
              </>
            ) : (
              "See my plan"
            )}
          </button>
          {d.step > 1 && (
            <button type="button" className="btn-ghost" onClick={() => set({ step: d.step - 1 })}>
              <ArrowLeft size={18} aria-hidden /> Back
            </button>
          )}
          {d.step === 4 && (
            <button type="button" className="btn-ghost" onClick={finishWithoutMarks}>
              I&apos;ll add marks later
            </button>
          )}
        </div>
      </form>

      <button type="button" onClick={startOver} className="self-start text-sm text-muted underline">
        Start over
      </button>
    </div>
  );
}

function Select({
  label,
  value,
  onChange,
  options,
  optional,
  hint,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  optional?: boolean;
  hint?: string;
}) {
  return (
    <label className="flex flex-col gap-1">
      <span className="font-medium">{label}</span>
      {hint && <span className="text-sm text-muted">{hint}</span>}
      <select className="input" value={value} onChange={(e) => onChange(e.target.value)}>
        {optional && <option value="">Not selected</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}
