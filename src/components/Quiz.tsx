"use client";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { getCareers } from "@/lib/data";
import { loadDraft, saveDraft } from "@/lib/profile";
import { scoreQuiz, type QuizResult } from "@/lib/quiz";
import type { FieldId } from "@/lib/schemas";
import type { Draft } from "./Wizard";

export function Quiz() {
  const router = useRouter();
  const { quiz, fields } = getCareers();
  const [answers, setAnswers] = useState<(number | undefined)[]>([]);
  const [result, setResult] = useState<QuizResult | null>(null);
  const resultRef = useRef<HTMLElement>(null);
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

      <form
        className="flex flex-col gap-5"
        onSubmit={(e) => {
          e.preventDefault();
          finish();
        }}
      >
        {quiz.map((q, i) => (
          <fieldset key={q.id} className="card flex flex-col gap-2">
            <legend className="float-left mb-2 w-full font-bold">
              {i + 1}. {q.text}
            </legend>
            {q.options.map((o, j) => (
              <label key={j} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-ctl px-2 hover:bg-primary-soft">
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
        ))}
        <button type="submit" className="btn-primary self-start">
          See my result ({answered}/{quiz.length} answered)
        </button>
      </form>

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
                    <li key={id} className="rounded-ctl bg-primary-soft p-3">
                      <p className="font-bold">{f.name}</p>
                      <p className="text-sm">{f.summary}</p>
                      <p className="mt-1 text-sm text-muted">Because you picked: {why(id).join("; ")}</p>
                    </li>
                  );
                })}
              </ol>
              <div className="flex flex-wrap gap-3">
                <button type="button" className="btn-primary" onClick={() => applyFields(result.top)}>
                  Use these fields
                </button>
                <button type="button" className="btn-secondary" onClick={() => applyFields([result.top[0]])}>
                  Use only {fields.find((x) => x.id === result.top[0])!.name}
                </button>
              </div>
            </>
          )}
        </section>
      )}
    </div>
  );
}
