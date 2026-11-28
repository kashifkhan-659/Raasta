import { getCareers } from "./data";
import type { FieldId } from "./schemas";

export type QuizResult = { scores: Record<FieldId, number>; top: FieldId[]; broad: boolean };

/** answers[i] = chosen option index for question i (or undefined if skipped). */
export function scoreQuiz(answers: (number | undefined)[]): QuizResult {
  const { fields, quiz } = getCareers();
  const scores = Object.fromEntries(fields.map((f) => [f.id, 0])) as Record<FieldId, number>;
  quiz.forEach((q, i) => {
    const a = answers[i];
    const opt = a === undefined ? undefined : q.options[a];
    for (const [f, pts] of Object.entries(opt?.points ?? {})) scores[f as FieldId] += pts ?? 0;
  });
  // Stable sort keeps the fields-array order on ties.
  const top = fields
    .map((f) => f.id)
    .sort((a, b) => scores[b] - scores[a])
    .slice(0, 2);
  return { scores, top, broad: scores[top[0]] < 4 };
}
