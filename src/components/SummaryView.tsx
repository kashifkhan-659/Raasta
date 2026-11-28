"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Copy, Printer, Sparkles, FileText } from "lucide-react";
import { getScholarship, getTest, getUniversity } from "@/lib/data";
import type { Profile } from "@/lib/schemas";
import { buildFacts, standardSummary, type Facts, type Summary } from "@/lib/summary";
import { DISCLAIMER, Disclaimer } from "./Disclaimer";
import { SampleButton } from "./SampleButton";
import { ExternalLink, UniBadge } from "./Visuals";
import { useProfile } from "./useProfile";

type State = { kind: "loading" } | { kind: "done"; source: "ai" | "standard"; summary: Summary; facts: Facts };

export function SummaryPage() {
  const p = useProfile();
  if (p === undefined) return <p className="text-muted">Loading…</p>;
  if (p === null)
    return (
      <div className="card flex max-w-[720px] flex-col items-start gap-4 py-8">
        <h1 className="h2">No plan yet</h1>
        <p className="text-muted">Answer four short questions first, then come back for your summary.</p>
        <div className="flex flex-wrap gap-3">
          <Link href="/start" className="btn-primary btn-shine">
            Start
          </Link>
          <SampleButton />
        </div>
      </div>
    );
  return <SummaryLoader p={p} />;
}

function SummaryLoader({ p }: { p: Profile }) {
  const [s, setS] = useState<State>({ kind: "loading" });
  const [copied, setCopied] = useState(false);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const fallback = () => {
      const facts = buildFacts(p);
      return { kind: "done" as const, source: "standard" as const, summary: standardSummary(facts), facts };
    };
    fetch("/api/summary", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ profile: p }) })
      .then((r) => r.json())
      .then((j: { ok: boolean; source?: "ai" | "standard"; summary?: Summary; facts?: Facts }) =>
        setS(j.ok && j.summary && j.facts && j.source ? { kind: "done", source: j.source, summary: j.summary, facts: j.facts } : fallback()),
      )
      .catch(() => setS(fallback()));
  }, [p]);

  if (s.kind === "loading")
    return (
      <div className="flex max-w-[720px] flex-col gap-4" aria-busy="true">
        <p className="text-muted" role="status">
          Writing your summary…
        </p>
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-24 animate-pulse rounded-card bg-line" />
        ))}
      </div>
    );

  const { summary: sm, facts, source } = s;
  const copyText = () => {
    const lines = [
      sm.headline,
      "",
      sm.whereYouStand,
      "",
      "Next steps:",
      ...sm.nextSteps.map((x, i) => `${i + 1}. ${x}`),
      "",
      "Tests:",
      ...sm.testPlan.map((t) => `- ${getTest(t.testId)?.name ?? t.testId}: ${t.why}`),
      "",
      "Universities:",
      ...sm.universityNotes.map((u) => `- ${getUniversity(u.universityId)?.name ?? u.universityId}: ${u.note}`),
      "",
      "Scholarships:",
      ...sm.scholarshipNotes.map((x) => `- ${getScholarship(x.scholarshipId)?.name ?? x.scholarshipId}: ${x.note}`),
      "",
      DISCLAIMER,
    ];
    navigator.clipboard
      .writeText(lines.join("\n"))
      .then(() => setCopied(true))
      .catch(() => setCopied(false));
  };

  return (
    <article className="flex max-w-[720px] flex-col gap-6">
      <header className="flex flex-col gap-3">
        <p className={`inline-flex items-center gap-1.5 self-start rounded-full px-3 py-1 text-sm font-medium ${source === "ai" ? "bg-primary-soft text-primary" : "bg-info-bg text-info"}`}>
          {source === "ai" ? <Sparkles size={14} aria-hidden /> : <FileText size={14} aria-hidden />}
          {source === "ai" ? "AI summary, written only from your plan's facts" : "Standard summary"}
        </p>
        <h1 className="h1">{sm.headline}</h1>
        {p.isSample && <p className="text-sm text-warning">Sample student with made-up marks.</p>}
        <div className="no-print flex flex-wrap gap-2">
          <button type="button" className="btn-primary btn-shine btn-shine" onClick={() => window.print()}>
            <Printer size={18} aria-hidden /> Print / Save as PDF
          </button>
          <button type="button" className="btn-secondary" onClick={copyText}>
            <Copy size={18} aria-hidden /> {copied ? "Copied" : "Copy text"}
          </button>
          <Link href="/plan" className="btn-ghost">
            Back to my plan
          </Link>
        </div>
      </header>

      <section className="flex flex-col gap-2">
        <h2 className="h3">Where you stand</h2>
        <p>{sm.whereYouStand}</p>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="h3">Next steps</h2>
        <ol className="list-decimal space-y-1 pl-6">
          {sm.nextSteps.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ol>
      </section>

      {sm.testPlan.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="h3">Test plan</h2>
          <ul className="flex flex-col gap-2">
            {sm.testPlan.map((t) => {
              const ft = facts.tests.find((x) => x.id === t.testId);
              return (
                <li key={t.testId} className="card flex flex-col gap-1">
                  <Link href={`/tests/${t.testId}`} className="link font-bold">
                    {getTest(t.testId)?.name ?? t.testId}
                  </Link>
                  <span>{t.why}</span>
                  {ft && ft.format.length > 0 && <span className="text-sm text-muted tabular">{ft.format.join(" · ")}</span>}
                  {ft?.officialUrl && (
                    <ExternalLink href={ft.officialUrl} className="text-sm">
                      Official page
                    </ExternalLink>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {sm.universityNotes.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="h3">Universities on your shortlist</h2>
          <ul className="flex flex-col gap-2">
            {sm.universityNotes.map((u) => {
              const fu = facts.universities.find((x) => x.id === u.universityId);
              const uni = getUniversity(u.universityId);
              return (
                <li key={u.universityId} className="card flex flex-col gap-1">
                  <Link href={`/universities/${u.universityId}`} className="link flex items-center gap-3 font-bold">
                    <UniBadge id={u.universityId} name={uni?.name ?? u.universityId} size={40} />
                    {uni?.name ?? u.universityId}
                  </Link>
                  <span>{u.note}</span>
                  {fu?.weights && <span className="text-sm text-muted tabular">Formula: {fu.weights}</span>}
                  {uni && (
                    <ExternalLink href={uni.admissionsUrl} className="text-sm">
                      Official admissions page
                    </ExternalLink>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {sm.scholarshipNotes.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="h3">Scholarships</h2>
          <ul className="flex flex-col gap-2">
            {sm.scholarshipNotes.map((x) => {
              const sch = getScholarship(x.scholarshipId);
              return (
                <li key={x.scholarshipId} className="card flex flex-col gap-1">
                  <span className="font-bold">{sch?.name ?? x.scholarshipId}</span>
                  <span>{x.note}</span>
                  {sch?.applyUrl && (
                    <ExternalLink href={sch.applyUrl} className="text-sm">
                      Official page
                    </ExternalLink>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {facts.groupWarnings.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="h3">Group requirements to check</h2>
          <ul className="list-disc space-y-1 pl-6">
            {facts.groupWarnings.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </section>
      )}

      <Disclaimer className="rounded-ctl border border-line p-3 text-base" />
    </article>
  );
}
