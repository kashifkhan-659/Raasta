import type { Formula } from "@/lib/schemas";

const SEG = [
  { key: "ssc", label: "Matric", cls: "bg-accent text-on-accent" },
  { key: "hssc", label: "HSSC", cls: "bg-info-fill text-white" },
  { key: "test", label: "Test", cls: "bg-primary-fill text-white" },
] as const;

/** Stacked bar of weights with text labels. Unknown (null) weights are listed, never drawn. */
export function FormulaBar({ weights }: { weights: Formula["weights"] }) {
  const known = SEG.filter((s) => (weights[s.key] ?? 0) > 0);
  const zero = SEG.filter((s) => weights[s.key] === 0);
  const unknown = SEG.filter((s) => weights[s.key] === null);
  const text = SEG.map((s) => `${s.label} ${weights[s.key] === null ? "not confirmed" : `${weights[s.key]}%`}`).join(", ");
  return (
    <div>
      <div className="flex h-9 w-full overflow-hidden rounded-ctl border border-line" role="img" aria-label={`Formula: ${text}`}>
        {known.map((s) => (
          <div
            key={s.key}
            className={`flex min-w-0 items-center justify-center px-1 text-sm font-medium whitespace-nowrap ${s.cls}`}
            style={{ width: `${weights[s.key]}%` }}
          >
            <span className="truncate">
              {s.label} {weights[s.key]}%
            </span>
          </div>
        ))}
        {unknown.length > 0 && (
          <div className="flex min-w-0 flex-1 items-center justify-center bg-warning-bg px-1 text-sm text-warning">
            <span className="truncate">{unknown.map((s) => s.label).join(" + ")}: not confirmed</span>
          </div>
        )}
      </div>
      <p className="mt-1 text-sm text-muted tabular">
        {text}.{zero.length > 0 && ` ${zero.map((s) => s.label).join(" and ")} not used.`}
      </p>
    </div>
  );
}
