"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { getCareers } from "@/lib/data";
import { loadDraft, saveDraft } from "@/lib/profile";
import { scoreQuiz, type QuizResult } from "@/lib/quiz";
import type { FieldId } from "@/lib/schemas";
import { Stepper } from "./Stepper";
import { FieldIcon } from "./Visuals";
import type { Draft } from "./Wizard";

export function Quiz() {
  const router = useRouter();
  const { quiz, fields } = getCareers();
  const [answers, setAnswers] = useState<(number | undefined)[]>([]);
  const [result, setResult] = useState<QuizResult | null>(null);
  const [step, setStep] = useState(0);
  const resultRef = useRef<HTMLElement>(null);
  const qRef = useRef<HTMLLegendElement>(null);
  const moved = useRef(false);
  useEffect(() => {
    if (moved.current) qRef.current?.focus();
    moved.current = true;
  }, [step]);
  const answered = answers.filter((a) => a !== undefined).length;

  const finish = () => {
    setResult(scoreQuiz(answers));
    setTimeout(() => resultRef.current?.focus(), 0);
  };

  const applyFields = (ids: FieldId[]) => {
    const draft = loadDraft<Draft>() ?? {};
    saveDraft({ ...draft, fields: ids, step: draft.stage && draft.boardId ? 3 : 1 });
    router.push("/start");
  };

  const why = (f: FieldId) =>
    quiz.flatMap((q, i) => {
      const o = answers[i] === undefined ? undefined : q.options[answers[i]!];
      return o && (o.points[f] ?? 0) > 0 ? [o.text] : [];
    });

  return (
    <div className="flex max-w-[720px] flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h1 className="h1">Which field fits you?</h1>
        <p className="text-muted">8 quick questions. This suggests fields to explore; it is not an aptitude test. Skip any question you like.</p>
      </header>

      {!result && (
      <form
        className="flex flex-col gap-5"
        onSubmit={(e) => {
          e.preventDefault();
          if (step < quiz.length - 1) setStep(step + 1);
          else finish();
        }}
      >
        <Stepper step={step + 1} total={quiz.length} label={quiz[step].text} />
        {[quiz[step]].map((q) => {
          const i = step;
          return (
          <fieldset key={q.id} className="card reveal flex flex-col gap-2">
            <legend ref={qRef} tabIndex={-1} className="float-left mb-3 w-full text-xl font-bold outline-none">
              {q.text}
            </legend>
            {q.options.map((o, j) => (
              <label key={j} className="flex min-h-14 cursor-pointer items-center gap-3 rounded-ctl border border-line px-4 hover:border-primary has-[:checked]:border-primary has-[:checked]:bg-primary-soft has-[:checked]:font-medium">
                <input
                  type="radio"
                  name={q.id}
                  className="size-5 shrink-0 accent-[var(--primary)]"
                  checked={answers[i] === j}
                  onChange={() => setAnswers((a) => Object.assign([...a], { [i]: j }))}
                />
                {o.text}
              </label>
            ))}
          </fieldset>
          );
        })}
        <div className="flex flex-wrap items-center gap-3">
          {step > 0 && (
            <button type="button" className="btn-ghost" onClick={() => setStep(step - 1)}>
              <ArrowLeft size={18} aria-hidden /> Back
            </button>
          )}
          <button type="submit" className="btn-primary btn-shine">
            {step < quiz.length - 1 ? (
              <>
                {answers[step] === undefined ? "Skip" : "Next"} <ArrowRight size={18} aria-hidden />
              </>
            ) : (
              `See my result (${answered}/${quiz.length} answered)`
            )}
          </button>
        </div>
      </form>
      )}

      {result && (
        <section ref={resultRef} tabIndex={-1} aria-live="polite" className="card flex flex-col gap-4 border-primary outline-none">
          <h2 className="h2">Your result</h2>
          {result.broad ? (
            <>
              <p>You have broad interests. That&apos;s fine: pick the fields you want to explore.</p>
              <button type="button" className="btn-primary self-start" onClick={() => applyFields([])}>
                Choose fields myself
              </button>
            </>
          ) : (
            <>
              <ol className="flex flex-col gap-3">
                {result.top.map((id) => {
                  const f = fields.find((x) => x.id === id)!;
                  return (
                    <li key={id} className="flex gap-3 rounded-ctl bg-primary-soft p-3">
                      <FieldIcon field={id} size={48} />
                      <div>
                      <p className="font-bold">{f.name}</p>
                      <p className="text-sm">{f.summary}</p>
                      <p className="mt-1 text-sm text-muted">Because you picked: {why(id).join("; ")}</p>
                      </div>
                    </li>
                  );
                })}
              </ol>
              <div className="flex flex-wrap gap-3">
                <button type="button" className="btn-primary btn-shine" onClick={() => applyFields(result.top)}>
                  Use these fields
                </button>
                <button type="button" className="btn-secondary" onClick={() => applyFields([result.top[0]])}>
                  Use only {fields.find((x) => x.id === result.top[0])!.name}
                </button>
              </div>
            </>
          )}
          <button
            type="button"
            className="btn-ghost self-start"
            onClick={() => {
              setResult(null);
              setAnswers([]);
              setStep(0);
            }}
          >
            Retake the quiz
          </button>
        </section>
      )}
    </div>
  );
}
