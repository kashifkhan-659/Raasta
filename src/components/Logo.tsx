/** Our own mark: a dotted path through milestones, ending in a filled dot. */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <svg width="34" height="20" viewBox="0 0 34 20" aria-hidden="true">
        <path d="M3 16 C 10 16, 10 4, 17 4 S 24 16, 31 10" fill="none" stroke="var(--primary)" strokeWidth="2" strokeDasharray="2 3" strokeLinecap="round" />
        <circle cx="3" cy="16" r="2.5" fill="var(--accent)" />
        <circle cx="17" cy="4" r="2.5" fill="var(--accent)" />
        <circle cx="31" cy="10" r="3.5" fill="var(--primary)" />
      </svg>
      <span className="text-xl font-bold tracking-tight text-primary">raasta</span>
    </span>
  );
}
