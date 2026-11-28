import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { ConfidenceBadge } from "@/components/ConfidenceBadge";
import { SourceLine, SourceList, domainOf } from "@/components/SourceLine";
import { getResources, getTest, getTests, getUniversity, lastResearched } from "@/lib/data";
import { formatDate } from "@/lib/format";

export const generateStaticParams = () => getTests().map((t) => ({ id: t.id }));

export async function generateMetadata({ params }: PageProps<"/tests/[id]">): Promise<Metadata> {
  const t = getTest((await params).id);
  return { title: t ? t.name : "Not found" };
}

export default async function TestPage({ params }: PageProps<"/tests/[id]">) {
  const t = getTest((await params).id);
  if (!t) notFound();
  const f = t.format;
  const rows: [string, string][] = f
    ? ([
        ["MCQs", f.mcqs?.toString()],
        ["Total marks", f.totalMarks?.toString()],
        ["Marks per MCQ", f.marksPerMcq?.toString()],
        ["Duration", f.durationMin ? `${f.durationMin} minutes` : undefined],
        ["Negative marking", f.negativeMarking === undefined ? undefined : f.negativeMarking ? "Yes" : "No"],
        ["Calculator allowed", f.calculator === undefined ? undefined : f.calculator ? "Yes" : "No"],
        ["Pass mark", f.passPct ? `${f.passPct}%` : undefined],
        ["Mode", f.mode],
      ].filter((r): r is [string, string] => r[1] !== undefined) as [string, string][])
    : [];
  const resources = getResources().filter((r) => r.forTests?.includes(t.id));

  return (
    <article className="flex max-w-[720px] flex-col gap-8">
      <header className="flex flex-col gap-2">
        <Link href="/tests" className="link text-sm">
          ← All tests
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="h1">{t.name}</h1>
          <ConfidenceBadge level={t.confidence} />
        </div>
        <p className="text-muted">
          Conducted by {t.conductedBy}
          {t.cycle && ` · Pattern as of ${t.cycle}`}
        </p>
      </header>

      {t.notes && <p className="rounded-ctl bg-info-bg p-3 text-info">{t.notes}</p>}

      {rows.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="h2">Format</h2>
          <table className="w-full text-left tabular">
            <tbody>
              {rows.map(([k, v]) => (
                <tr key={k} className="border-b border-line">
                  <th scope="row" className="py-2 pr-4 font-medium">
                    {k}
                  </th>
                  <td className="py-2">{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {t.sections?.map((s) => (
        <section key={s.stream} className="flex flex-col gap-3">
          <h2 className="h3">Subjects: {s.stream}</h2>
          <table className="w-full text-left tabular">
            <thead>
              <tr className="border-b border-line-strong text-sm text-muted">
                <th className="py-2 font-medium">Subject</th>
                {s.parts.some((p) => p.mcqs !== undefined) && <th className="py-2 font-medium">MCQs</th>}
                {s.parts.some((p) => p.marks !== undefined) && <th className="py-2 font-medium">Marks</th>}
                {s.parts.some((p) => p.weightPct !== undefined) && <th className="py-2 font-medium">Weight</th>}
              </tr>
            </thead>
            <tbody>
              {s.parts.map((p) => (
                <tr key={p.subject} className="border-b border-line">
                  <td className="py-2">{p.subject}</td>
                  {s.parts.some((x) => x.mcqs !== undefined) && <td className="py-2">{p.mcqs ?? "–"}</td>}
                  {s.parts.some((x) => x.marks !== undefined) && <td className="py-2">{p.marks ?? "–"}</td>}
                  {s.parts.some((x) => x.weightPct !== undefined) && <td className="py-2">{p.weightPct !== undefined ? `${p.weightPct}%` : "–"}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ))}

      {(t.categories || t.passMarks || t.attempts || t.scoring || t.subjectsNote) && (
        <section className="flex flex-col gap-2">
          <h2 className="h2">Good to know</h2>
          {t.categories && <p>Categories: {t.categories.join(", ")}.</p>}
          {t.passMarks && (
            <p>
              Pass marks: {t.passMarks.mbbsPct}% for MBBS, {t.passMarks.bdsPct}% for BDS <ConfidenceBadge level={t.passMarks.confidence} />
            </p>
          )}
          {t.attempts && <p>{t.attempts}</p>}
          {t.scoring && <p>{t.scoring}</p>}
          {t.subjectsNote && <p>{t.subjectsNote}</p>}
        </section>
      )}

      <section className="flex flex-col gap-2">
        <h2 className="h2">Used by</h2>
        <ul className="flex flex-wrap gap-2">
          {t.usedBy.map((u) => (
            <li key={u}>
              <Link href={`/universities/${u}`} className="chip min-h-11 px-4 hover:border-primary">
                {getUniversity(u)?.name ?? u} →
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="card flex flex-col gap-2">
        <h2 className="h3">Official information</h2>
        {t.officialUrl ? (
          <a href={t.officialUrl} className="link flex items-center gap-1.5" target="_blank" rel="noopener noreferrer">
            <ExternalLink size={16} aria-hidden /> {domainOf(t.officialUrl)}
          </a>
        ) : (
          <p className="text-sm text-muted">Official page not confirmed yet.</p>
        )}
        {t.noticeUrl && (
          <a href={t.noticeUrl} className="link flex items-center gap-1.5" target="_blank" rel="noopener noreferrer">
            <ExternalLink size={16} aria-hidden /> Official notice ({domainOf(t.noticeUrl)})
          </a>
        )}
      </section>

      {resources.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="h2">Free resources</h2>
          <ul className="flex flex-col gap-2">
            {resources.map((r) => (
              <li key={r.id} className="card flex flex-col gap-1">
                <a href={r.url} className="link font-medium" target="_blank" rel="noopener noreferrer">
                  {r.title}
                </a>
                <span className="text-sm text-muted">{r.provider}</span>
                {r.note && <span className="text-sm">{r.note}</span>}
                {r.sources[0] && <SourceLine source={r.sources[0]} />}
              </li>
            ))}
          </ul>
        </section>
      )}

      <footer className="text-sm text-muted">
        Researched {formatDate(lastResearched)}.
        <SourceList sources={t.sources} />
      </footer>
    </article>
  );
}
