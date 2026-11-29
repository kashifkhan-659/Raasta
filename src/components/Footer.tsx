import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { DISCLAIMER } from "./Disclaimer";
import { REPORT_URL, REPO_URL } from "@/lib/site";
import { getScholarships, getTests, getUniversities, lastResearched } from "@/lib/data";
import { formatDate } from "@/lib/format";

const EXPLORE = [
  { href: "/start", label: "Start my plan" },
  { href: "/plan", label: "My plan" },
  { href: "/universities", label: "Universities" },
  { href: "/tests", label: "Entry tests" },
  { href: "/scholarships", label: "Scholarships" },
  { href: "/quiz", label: "Career quiz" },
];

function Col({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <h2 className="text-xs font-bold tracking-wider text-white/80 uppercase">{title}</h2>
      <ul className="flex flex-col gap-2">{children}</ul>
    </div>
  );
}
const linkCls = "inline-flex items-center gap-1 text-white/90 underline-offset-4 hover:text-accent hover:underline";

export function Footer() {
  return (
    <footer className="mt-20 bg-primary-fill pb-20 text-white lg:pb-0 print:bg-transparent print:text-ink">
      {/* The path motif: a dashed road ending in the yellow goal dot. */}
      <svg aria-hidden viewBox="0 0 1200 24" preserveAspectRatio="none" className="block h-6 w-full -translate-y-px bg-bg">
        <path d="M0 24 C 300 4, 600 24, 900 10 S 1150 4, 1200 6 V24 H0Z" className="fill-primary-fill" />
        <path d="M0 22 C 300 2, 600 22, 900 8 S 1150 2, 1188 4" fill="none" stroke="var(--accent)" strokeWidth="2" strokeDasharray="2 10" strokeLinecap="round" />
        <circle cx="1190" cy="4" r="4" fill="var(--accent)" />
      </svg>
      <div className="mx-auto grid max-w-[1040px] gap-10 px-4 py-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr]">
        <div className="flex flex-col gap-3">
          <p className="flex items-center gap-2 text-2xl font-bold">
            <svg width="28" height="28" viewBox="0 0 64 64" aria-hidden>
              <path d="M10 52 C10 36 28 40 30 28 C32 16 46 20 54 10" fill="none" stroke="white" strokeWidth="6" strokeLinecap="round" />
              <circle cx="54" cy="10" r="6" fill="var(--accent)" />
            </svg>
            Raasta
          </p>
          <p className="text-white/85">Matric se university tak, one clear path. Free, no signup, a source for every number.</p>
          <p className="text-sm text-white/80">
            {getUniversities().length} admission routes · {getTests().length} entry tests · {getScholarships().length} scholarships
          </p>
        </div>
        <Col title="Explore">
          {EXPLORE.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className={linkCls}>
                {l.label}
              </Link>
            </li>
          ))}
        </Col>
        <Col title="Data and trust">
          <li>
            <Link href="/about" className={linkCls}>
              How we check our data
            </Link>
          </li>
          <li>
            <Link href="/about#confidence" className={linkCls}>
              Confidence badges explained
            </Link>
          </li>
          {REPORT_URL && (
            <li>
              <a href={REPORT_URL} className={linkCls} target="_blank" rel="noopener noreferrer">
                Report a mistake <ArrowUpRight size={14} aria-hidden />
              </a>
            </li>
          )}
          {REPO_URL && (
            <li>
              <a href={REPO_URL} className={linkCls} target="_blank" rel="noopener noreferrer">
                Source code on GitHub <ArrowUpRight size={14} aria-hidden />
              </a>
            </li>
          )}
        </Col>
      </div>
      <div className="border-t border-white/15">
        <div className="mx-auto flex max-w-[1040px] flex-col gap-2 px-4 py-6 text-sm text-white/85">
          <p>{DISCLAIMER}</p>
          <p>
            Data last researched {formatDate(lastResearched)}. Logos and photos belong to their respective universities and photographers and are used for
            identification only. No tracking.
          </p>
          <p>Built for GDG on Campus COMSATS Lahore, Problem to Product 2026.</p>
        </div>
      </div>
    </footer>
  );
}
