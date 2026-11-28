import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, Phone } from "lucide-react";
import { AggregateCalculator } from "@/components/AggregateCalculator";
import { ConfidenceBadge } from "@/components/ConfidenceBadge";
import { FormulaBar } from "@/components/FormulaBar";
import { SourceList, domainOf } from "@/components/SourceLine";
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

  return (
    <article className="flex max-w-[720px] flex-col gap-8">
      <header className="flex flex-col gap-2">
        <Link href="/universities" className="link text-sm">
          ← All universities
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="h1">{u.name}</h1>
          <ConfidenceBadge level={u.confidence} />
        </div>
        <p className="text-muted">
          {u.fullName} · {u.city} · {u.sector}
        </p>
        <p className="text-sm text-muted">{u.verifyNote}</p>
        <a href={u.admissionsUrl} className="link flex items-center gap-1.5 self-start" target="_blank" rel="noopener noreferrer">
          <ExternalLink size={16} aria-hidden /> Official site: {domainOf(u.admissionsUrl)}
        </a>
      </header>

      {u.noFormula && u.admissionNote && (
        <section className="card flex flex-col gap-2 bg-info-bg">
          <h2 className="h3">No published aggregate formula</h2>
          <p>{u.admissionNote}</p>
        </section>
      )}

      {u.formulas.length > 0 && (
        <section className="flex flex-col gap-4">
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
        <section id="calculator" className="flex scroll-mt-20 flex-col gap-4">
          <h2 className="h2">Calculator</h2>
          <AggregateCalculator universityId={u.id} />
        </section>
      )}

      <section className="flex flex-col gap-3">
        <h2 className="h2">Tests accepted</h2>
        <p className="text-sm text-muted">The first test listed for each programme is the main one; the rest are accepted alternatives.</p>
        <ul className="flex flex-wrap gap-2">
          {testIds.map((t) => {
            const test = getTest(t);
            return (
              <li key={t}>
                <Link href={`/tests/${t}`} className="chip min-h-11 px-4 hover:border-primary">
                  {test?.name ?? t} →
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {(u.minEligibility || u.groupRules?.length || u.fieldsNote) && (
        <section className="flex flex-col gap-2">
          <h2 className="h2">Eligibility notes</h2>
          {u.minEligibility && <p>{u.minEligibility}</p>}
          {u.groupRules?.map((g) => (
            <p key={g}>{g}</p>
          ))}
          {u.fieldsNote && <p className="text-sm text-muted">{u.fieldsNote}</p>}
        </section>
      )}

      {aid.length > 0 && (
        <section className="flex flex-col gap-2">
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

      <section className="card flex flex-col gap-2">
        <h2 className="h3">Official links and contact</h2>
        <a href={u.admissionsUrl} className="link flex items-center gap-1.5" target="_blank" rel="noopener noreferrer">
          <ExternalLink size={16} aria-hidden /> Admissions: {domainOf(u.admissionsUrl)}
        </a>
        {u.applyUrl && (
          <a href={u.applyUrl} className="link flex items-center gap-1.5" target="_blank" rel="noopener noreferrer">
            <ExternalLink size={16} aria-hidden /> Apply: {domainOf(u.applyUrl)}
          </a>
        )}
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
  );
}
