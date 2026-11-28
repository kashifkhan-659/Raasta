export function Stepper({ step, total, label }: { step: number; total: number; label: string }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm text-muted" aria-live="polite">
        Step {step} of {total}
        <span className="sr-only">: {label}</span>
      </p>
      <div className="flex gap-1.5" aria-hidden="true">
        {Array.from({ length: total }, (_, i) => (
          <span key={i} className={`h-1.5 flex-1 rounded-full ${i < step ? "bg-primary" : "bg-line"}`} />
        ))}
      </div>
    </div>
  );
}
