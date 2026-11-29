import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Phone } from "lucide-react";
import { AggregateCalculator } from "@/components/AggregateCalculator";
import { ConfidenceBadge } from "@/components/ConfidenceBadge";
import { FormulaBar } from "@/components/FormulaBar";
import { SourceList, domainOf } from "@/components/SourceLine";
import { ExternalLink, UniBadge, UniHero } from "@/components/Visuals";
import { SectionNav } from "@/components/SectionNav";
import { getScholarships, getTest, getUniversities, getUniversity } from "@/lib/data";
import { formatDate } from "@/lib/format";

const BASIS = {
  part1: "Uses HSSC Part-I (Class 11) marks",
  full: "Uses full HSSC (Part-I + Part-II) marks",
  "part1-or-full": "Uses HSSC Part-I or full HSSC, whichever is available",
  unknown: "Not confirmed whether Part-I or full HSSC marks are used",
} as const;

export const generateStaticParams = () => getUniversities().map((u) => ({ id: u.id }));

export async function generateMetadata({ params }: PageProps<"/universities/[id]">): Promise<Metadata> {
  const u = getUniversity((await params).id);
  return { title: u ? `${u.name}: formula and calculator` : "Not found" };
}

export default async function UniversityPage({ params }: PageProps<"/universities/[id]">) {
  const u = getUniversity((await params).id);
  if (!u) notFound();
  const testIds = [...new Set([...u.formulas.flatMap((f) => f.testIds), ...(u.testIds ?? [])])];
  const aid = getScholarships().filter((s) => s.universityId === u.id);
  const hasCalc = u.formulas.length > 0;
  const hasEligibility = Boolean(u.minEligibility || u.groupRules?.length || u.fieldsNote);
  const nav = [
    ...(u.noFormula && u.admissionNote ? [{ id: "no-formula", label: "Admission basis" }] : []),
    ...(u.formulas.length ? [{ id: "formula", label: "Merit formula" }] : []),
    ...(hasCalc ? [{ id: "calculator", label: "Calculator" }] : []),
    { id: "tests", label: "Tests accepted" },
    ...(hasEligibility ? [{ id: "eligibility", label: "Eligibility" }] : []),
    ...(aid.length ? [{ id: "aid", label: "Financial aid" }] : []),
    { id: "contact", label: "Official links" },
  ];

  return (
    <div className="lg:grid lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-10">
    <SectionNav items={nav}>
      <ExternalLink href={u.admissionsUrl} className="mx-0 text-sm">
        Official site
      </ExternalLink>
    </SectionNav>
    <article className="flex max-w-[760px] min-w-0 flex-col gap-8">
      <header className="flex flex-col gap-3">
        <Link href="/universities" className="link self-start text-sm">
          ← All universities
        </Link>
        <UniHero id={u.id}>
          <div className="flex items-center gap-4">
            <span className="hidden sm:block">
              <UniBadge id={u.id} name={u.name} size={96} />
            </span>
            <span className="sm:hidden">
              <UniBadge id={u.id} name={u.name} size={64} />
            </span>
            <div className="flex min-w-0 flex-col gap-1.5">
              <h1 className="h1">{u.name}</h1>
              <span>
                <ConfidenceBadge level={u.confidence} />
              </span>
            </div>
          </div>
          <p className="text-muted">
            {u.fullName} · {u.city} · {u.sector}
          </p>
        </UniHero>
        <p className="text-sm text-muted">{u.verifyNote}</p>
        <ExternalLink href={u.admissionsUrl}>Official site: {domainOf(u.admissionsUrl)}</ExternalLink>
      </header>

      {u.noFormula && u.admissionNote && (
        <section id="no-formula" className="card flex scroll-mt-24 flex-col gap-2 bg-info-bg">
          <h2 className="h3">No published aggregate formula</h2>
          <p>{u.admissionNote}</p>
        </section>
      )}

      {u.formulas.length > 0 && (
        <section id="formula" className="flex scroll-mt-24 flex-col gap-4">
          <h2 className="h2">Merit formula{u.formulas.length > 1 ? "s" : ""}</h2>
          {u.formulas.map((f) => (
            <div key={f.id} className="card flex flex-col gap-3">
              <h3 className="font-bold">{f.label}</h3>
              <FormulaBar weights={f.weights} />
              <ul className="flex flex-col gap-1 text-sm">
                {f.weights.hssc !== 0 && <li>{BASIS[f.hsscBasis]}.</li>}
                {f.testScoreType === "percentile" && <li>The test part uses your percentile score, not raw marks.</li>}
                {(f.minSSC !== undefined || f.minHSSC !== undefined) && (
                  <li>
                    Stated minimum:{" "}
                    {[f.minSSC !== undefined && `${f.minSSC}% in Matric`, f.minHSSC !== undefined && `${f.minHSSC}% in HSSC`].filter(Boolean).join(" and ")}.
                  </li>
                )}
                {f.minAggregate !== undefined && <li>At least {f.minAggregate}% aggregate to be considered.</li>}
                {f.testPassPct !== undefined && <li>Test pass mark: {f.testPassPct}%.</li>}
                {!f.computable && <li className="text-warning">Not confirmed, so the calculator is off for this programme.</li>}
              </ul>
              {f.notes && <p className="text-sm text-muted">{f.notes}</p>}
            </div>
          ))}
        </section>
      )}

      {hasCalc && (
        <section id="calculator" className="flex scroll-mt-24 flex-col gap-4">
          <h2 className="h2">Calculator</h2>
          <AggregateCalculator universityId={u.id} />
        </section>
      )}

      <section id="tests" className="flex scroll-mt-24 flex-col gap-3">
        <h2 className="h2">Tests accepted</h2>
        <p className="text-sm text-muted">The first test listed for each programme is the main one; the rest are accepted alternatives.</p>
        <ul className="flex flex-wrap gap-2">
          {testIds.map((t) => {
            const test = getTest(t);
            return (
              <li key={t}>
                <Link href={`/tests/${t}`} className="chip hover-lift min-h-11 px-4">
                  {test?.name ?? t} →
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {hasEligibility && (
        <section id="eligibility" className="flex scroll-mt-24 flex-col gap-2">
          <h2 className="h2">Eligibility notes</h2>
          {u.minEligibility && <p>{u.minEligibility}</p>}
          {u.groupRules?.map((g) => (
            <p key={g}>{g}</p>
          ))}
          {u.fieldsNote && <p className="text-sm text-muted">{u.fieldsNote}</p>}
        </section>
      )}

      {aid.length > 0 && (
        <section id="aid" className="flex scroll-mt-24 flex-col gap-2">
          <h2 className="h2">Financial aid</h2>
          {aid.map((s) => (
            <p key={s.id}>
              <Link href={`/scholarships#${s.id}`} className="link">
                {s.name}
              </Link>
            </p>
          ))}
        </section>
      )}

      <section id="contact" className="card flex scroll-mt-24 flex-col gap-2">
        <h2 className="h3">Official links and contact</h2>
        <ExternalLink href={u.admissionsUrl}>Admissions: {domainOf(u.admissionsUrl)}</ExternalLink>
        {u.applyUrl && <ExternalLink href={u.applyUrl}>Apply: {domainOf(u.applyUrl)}</ExternalLink>}
        {u.contact ? (
          <div className="flex flex-col gap-1">
            {u.contact.phone && (
              <a href={`tel:${u.contact.phone.replace(/[^\d+]/g, "")}`} className="link flex items-center gap-1.5">
                <Phone size={16} aria-hidden /> {u.contact.phone}
              </a>
            )}
            {u.contact.email && (
              <a href={`mailto:${u.contact.email}`} className="link">
                {u.contact.email}
              </a>
            )}
            <span className="text-sm text-muted">
              Contact from{" "}
              <a href={u.contact.sourceUrl} className="link" target="_blank" rel="noopener noreferrer">
                {domainOf(u.contact.sourceUrl)}
              </a>{" "}
              (official page)
            </span>
          </div>
        ) : (
          <p className="text-sm text-muted">Contact not collected yet. Use the official site.</p>
        )}
      </section>

      <footer className="text-sm text-muted">
        Last verified {formatDate(u.lastVerified)}.
        <SourceList sources={u.sources} />
      </footer>
    </article>
    </div>
  );
}
