"use client";
import { useId } from "react";

export type MarksDraft = { obtained: string; total: string };

export function marksError(m: MarksDraft): string | null {
  if (!m.obtained && !m.total) return null;
  const o = Number(m.obtained);
  const t = Number(m.total);
  if (m.obtained === "" || m.total === "") return "Enter both obtained and total marks.";
  if (!Number.isFinite(o) || !Number.isFinite(t)) return "Enter numbers only.";
  if (t <= 0) return "Total must be more than 0.";
  if (o < 0) return "Obtained can't be negative.";
  if (o > t) return "Obtained can't be more than total.";
  return null;
}

export const toMarks = (m: MarksDraft) => (m.obtained !== "" && m.total !== "" && !marksError(m) ? { obtained: Number(m.obtained), total: Number(m.total) } : undefined);

export function MarksInput({ label, value, onChange, hint }: { label: string; value: MarksDraft; onChange: (v: MarksDraft) => void; hint?: string }) {
  const id = useId();
  const err = marksError(value);
  const m = toMarks(value);
  return (
    <fieldset className="flex flex-col gap-2" aria-describedby={`${id}-msg`}>
      <legend className="font-medium">{label}</legend>
      {hint && <p className="text-sm text-muted">{hint}</p>}
      <div className="flex items-end gap-2">
        <label className="flex flex-1 flex-col gap-1 text-sm">
          Obtained
          <input
            className="input tabular"
            inputMode="decimal"
            value={value.obtained}
            onChange={(e) => onChange({ ...value, obtained: e.target.value.trim() })}
            aria-invalid={Boolean(err)}
          />
        </label>
        <span className="pb-3 text-muted" aria-hidden>
          /
        </span>
        <label className="flex flex-1 flex-col gap-1 text-sm">
          Total
          <input
            className="input tabular"
            inputMode="decimal"
            value={value.total}
            onChange={(e) => onChange({ ...value, total: e.target.value.trim() })}
            aria-invalid={Boolean(err)}
          />
        </label>
      </div>
      <p id={`${id}-msg`} className={`text-sm ${err ? "text-danger" : "text-muted"}`} aria-live="polite">
        {err ?? (m ? `${((m.obtained / m.total) * 100).toFixed(2)}%` : " ")}
      </p>
    </fieldset>
  );
}

export function PercentileInput({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const id = useId();
  const n = Number(value);
  const err = value !== "" && (!Number.isFinite(n) || n < 0 || n > 100) ? "Percentile must be between 0 and 100." : null;
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="font-medium">
        {label}
      </label>
      <input id={id} className="input tabular" inputMode="decimal" value={value} onChange={(e) => onChange(e.target.value.trim())} aria-invalid={Boolean(err)} aria-describedby={`${id}-msg`} />
      <p id={`${id}-msg`} className={`text-sm ${err ? "text-danger" : "text-muted"}`} aria-live="polite">
        {err ?? "Your percentile score (0–100), not raw marks."}
      </p>
    </div>
  );
}
