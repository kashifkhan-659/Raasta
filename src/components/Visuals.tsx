import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { logoOnDark, officialAsset, uniTint } from "@/lib/theme";
import type { FieldId, Stage } from "@/lib/schemas";

/** Official logo on a white tile if the owner added one (docs/ui.md §6), else our monogram badge. */
export function UniBadge({ id, name, size = 56, className = "" }: { id: string; name: string; size?: number; className?: string }) {
  const { logo, logoAspect = 1 } = officialAsset(id);
  const ring = uniTint(id).ink;
  // Wide wordmarks get a wider tile (never cropped); square crests stay square.
  const width = logo ? Math.round(size * Math.min(2.4, Math.max(1, logoAspect * 0.8))) : size;
  return (
    <span
      className={`badge-pop inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[22%] ${logo && logoOnDark(id) ? "bg-primary-fill" : "bg-white"} ${className}`}
      style={{ width, height: size, borderRadius: Math.round(size * 0.24), boxShadow: `0 0 0 2px ${ring}33` }}
    >
      {logo ? (
        <Image src={logo} alt={`${name} logo`} width={width} height={size} className="size-full object-contain p-[8%]" />
      ) : (
        <Image src={`/assets/universities/${id}.svg`} alt={`${name} badge`} width={size} height={size} className="size-full" />
      )}
    </span>
  );
}

/** Detail-page header: official campus photo under a teal gradient, else the contours pattern on the university tint. */
export function UniHero({ id, children }: { id: string; children: ReactNode }) {
  const { photo, photoCredit } = officialAsset(id);
  const tint = uniTint(id);
  return (
    <div className="relative overflow-hidden rounded-card border border-line bg-(--tint) dark:bg-surface" style={{ "--tint": tint.soft } as CSSProperties}>
      <div aria-hidden className="h-2" style={{ backgroundColor: tint.ink }} />
      {photo ? (
        <>
          <Image src={photo} alt="" fill sizes="(min-width: 1040px) 1040px, 100vw" className="object-cover" />
          {/* Dark where the text sits (left), photo shows through on the right; text contrast stays >= 4.5:1. */}
          <div aria-hidden className="absolute inset-0 bg-linear-to-t from-primary-fill via-primary-fill/85 to-primary-fill/25 sm:bg-linear-to-r sm:via-primary-fill/80 sm:to-primary-fill/20" />
        </>
      ) : (
        <div aria-hidden className="bg-contours absolute inset-0" />
      )}
      <div className={`relative flex flex-col gap-3 p-5 sm:p-8 ${photo ? "min-h-56 justify-end text-white sm:min-h-72 [&_.text-muted]:text-white/85" : ""}`}>
        {children}
        {photo && photoCredit && (
          <p className="text-xs text-white/80">
            Campus photo:{" "}
            <a href={photoCredit.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-white">
              {photoCredit.author ? `${photoCredit.author}, ` : ""}
              {photoCredit.licence ?? photoCredit.origin}
            </a>
            {photoCredit.licence && photoCredit.origin !== "official website" && ", via Wikimedia Commons"}
            {photoCredit.origin === "official website" && " (official website)"}
          </p>
        )}
      </div>
    </div>
  );
}

const STAGE_FILE: Record<Stage, [string, string]> = {
  matric: ["matric", "o-level"],
  "hssc-1": ["class-11", "a-level"],
  "hssc-2": ["class-12", "a-level"],
  completed: ["done", "done"],
};
export function StageIcon({ stage, cambridge = false, size = 40 }: { stage: Stage | "entry-test"; cambridge?: boolean; size?: number }) {
  const file = stage === "entry-test" ? "entry-test" : STAGE_FILE[stage][cambridge ? 1 : 0];
  return <Image src={`/assets/stages/${file}.svg`} alt="" width={size} height={size} className="shrink-0" />;
}

export function FieldIcon({ field, size = 48 }: { field: FieldId; size?: number }) {
  if (field === "sciences") return <SciencesIcon size={size} />;
  return <Image src={`/assets/fields/${field}.svg`} alt="" width={size} height={size} className="shrink-0" />;
}

// The pack has no "sciences" icon; drawn here in the same style (docs/ui.md §2).
function SciencesIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden className="shrink-0">
      <rect width="64" height="64" rx="16" fill="#E3F1EE" />
      <path d="M26 14h12M28 14v14L17 47a4 4 0 0 0 3.5 6h23a4 4 0 0 0 3.5-6L36 28V14" fill="none" stroke="#0E5E55" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M22 40h20" stroke="#0E5E55" strokeWidth="4" strokeLinecap="round" />
      <circle cx="35" cy="46" r="3" fill="#F2B544" stroke="#16202A" strokeWidth="1.5" />
    </svg>
  );
}

const EMPTY = {
  shortlist: "/assets/illustrations/empty-shortlist.svg",
  scholarships: "/assets/illustrations/empty-scholarships.svg",
  calculator: "/assets/illustrations/empty-calculator.svg",
  offline: "/assets/illustrations/offline-error.svg",
} as const;
export function EmptyState({ kind, title, children }: { kind: keyof typeof EMPTY; title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-card border border-dashed border-line-strong bg-surface p-6 text-center">
      <Image src={EMPTY[kind]} alt="" width={160} height={120} className="rounded-ctl bg-paper" />
      <p className="text-lg font-bold">{title}</p>
      {children && <div className="flex max-w-prose flex-col items-center gap-3 text-muted">{children}</div>}
    </div>
  );
}

/** Official sites, apply pages, YouTube: grows on hover with a nudging arrow. Opens in a new tab. */
export function ExternalLink({ href, children, className = "" }: { href: string; children: ReactNode; className?: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={`link-grow -mx-3 self-start font-medium text-primary underline-offset-2 hover:underline ${className}`}>
      {children}
      <ArrowUpRight size={16} className="arrow shrink-0" aria-hidden />
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}

/** Landing illustration (from public/assets/illustrations/hero-path.svg), inline so the path can draw itself. */
export function HeroPath() {
  const d = "M60 400 C170 330 190 410 300 340 S440 240 520 280 S650 170 740 100";
  return (
    <svg viewBox="0 0 800 480" role="img" aria-label="A winding path from Matric to university" className="h-auto w-full">
      <rect width="800" height="480" rx="28" fill="#E3F1EE" />
      <path d="M0 410 C140 330 160 440 300 360 S470 250 560 290 S700 150 820 90 V480 H0Z" fill="#0E5E55" opacity="0.10" />
      <g className="draw-path">
        <path d={d} fill="none" stroke="#0E5E55" strokeWidth="16" strokeLinecap="round" />
      </g>
      <g className="reveal" style={{ animationDelay: "1.2s" }}>
        <path d={d} fill="none" stroke="#FBFAF7" strokeWidth="3" strokeDasharray="2 14" strokeLinecap="round" />
        <g fontFamily="var(--font-dm-sans), system-ui, sans-serif" fontSize="20" fontWeight="700" fill="#16202A">
          <circle cx="60" cy="400" r="18" fill="#FBFAF7" stroke="#0E5E55" strokeWidth="5" />
          <text x="30" y="445">Matric</text>
          <circle cx="300" cy="340" r="18" fill="#FBFAF7" stroke="#0E5E55" strokeWidth="5" />
          <text x="262" y="385">Class 12</text>
          <circle cx="520" cy="280" r="18" fill="#FBFAF7" stroke="#0E5E55" strokeWidth="5" />
          <text x="478" y="325">Entry test</text>
          <circle cx="740" cy="100" r="22" fill="#F2B544" stroke="#16202A" strokeWidth="4" />
          <text x="660" y="62">University</text>
        </g>
      </g>
      <g fill="#0E5E55" opacity="0.5">
        <circle cx="120" cy="90" r="5" />
        <circle cx="170" cy="130" r="3" />
        <circle cx="90" cy="150" r="3" />
      </g>
      <g transform="translate(600 60)" fill="none" stroke="#16202A" strokeWidth="3" strokeLinejoin="round">
        <path d="M0 40 L40 20 L80 40 L40 60Z" fill="#FBFAF7" />
        <path d="M16 48 V66 C30 76 50 76 64 66 V48" />
        <path d="M80 40 V62" />
      </g>
    </svg>
  );
}
