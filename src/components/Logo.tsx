/** Brand mark from public/assets/brand/logo-mark.svg (inline so the word uses our DM Sans). */
export function Logo({ className = "" }: { className?: string }) {
  const d = "M10 52 C10 36 28 40 30 28 C32 16 46 20 54 10";
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <svg width="32" height="32" viewBox="0 0 64 64" aria-hidden="true">
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={d} stroke="var(--primary)" strokeWidth="6" />
          <path d={d} stroke="var(--bg)" strokeWidth="1.6" strokeDasharray="1 7" />
        </g>
        <circle cx="10" cy="52" r="5" fill="var(--primary)" />
        <circle cx="54" cy="10" r="6" fill="var(--accent)" stroke="var(--ink)" strokeWidth="1.5" />
      </svg>
      <span className="text-[22px] font-bold tracking-tight text-ink">Raasta</span>
    </span>
  );
}
