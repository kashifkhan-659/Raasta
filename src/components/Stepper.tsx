/** Progress as a path: teal line up to where you are, yellow dot = you are here (docs/ui.md §1). */
export function Stepper({ step, total, label }: { step: number; total: number; label: string }) {
  const pct = (step / total) * 100;
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm text-muted" aria-live="polite">
        Step {step} of {total}
        <span className="sr-only">: {label}</span>
      </p>
      <div className="relative h-2 rounded-full bg-[repeating-linear-gradient(90deg,var(--border)_0_6px,transparent_6px_12px)]" aria-hidden="true">
        <div className="absolute inset-y-0 left-0 rounded-full bg-primary-fill transition-[width] duration-300" style={{ width: `${pct}%` }} />
        <span
          className="absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-on-accent bg-accent transition-[left] duration-300"
          style={{ left: `${pct}%` }}
        />
      </div>
    </div>
  );
}
