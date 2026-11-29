import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { ConfidenceBadge } from "@/components/ConfidenceBadge";
import { StageIcon } from "@/components/Visuals";
import { getTests, getUniversity, getYoutube } from "@/lib/data";
import { testFormatFacts } from "@/lib/summary";

export const metadata: Metadata = { title: "Entry tests" };

export default function TestsPage() {
  return (
    <div className="flex flex-col gap-6">
      <header className="flex max-w-[720px] flex-col gap-2">
        <h1 className="h1">Entry tests</h1>
        <p className="text-muted">Format and subject split only where we found a source. Patterns change, so always check the official link.</p>
      </header>
      <ul className="grid gap-4 md:grid-cols-2">
        {getTests().map((t) => (
          <li key={t.id}>
            <Link href={`/tests/${t.id}`} className="card hover-lift flex h-full flex-col gap-2">
              <div className="flex items-start justify-between gap-2">
                <h2 className="flex items-center gap-3 text-lg font-bold">
                  <StageIcon stage="entry-test" size={36} />
                  {t.name}
                </h2>
                <ConfidenceBadge level={t.confidence} link={false} />
              </div>
              <p className="text-sm text-muted">By {t.conductedBy}</p>
              {testFormatFacts(t).length > 0 && <p className="text-sm tabular">{testFormatFacts(t).join(" · ")}</p>}
              {getYoutube(t.id).length > 0 && <p className="text-sm text-primary">{getYoutube(t.id).length} free YouTube links: past papers, marathons, mocks</p>}
              <p className="mt-auto flex items-center justify-between text-sm">
                <span>Used by: {t.usedBy.map((u) => getUniversity(u)?.name ?? u).join(", ")}</span>
                <ChevronRight size={18} className="shrink-0 text-primary" aria-hidden />
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
