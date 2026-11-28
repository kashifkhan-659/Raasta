import type { Metadata } from "next";
import Link from "next/link";
import { CONFIDENCE, ConfidenceBadge } from "@/components/ConfidenceBadge";
import { DISCLAIMER } from "@/components/Disclaimer";
import { getUniversities, lastResearched } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { REPORT_URL, REPO_URL } from "@/lib/site";

export const metadata: Metadata = { title: "About and method" };

export default function About() {
  const unis = getUniversities();
  return (
    <article className="flex max-w-[720px] flex-col gap-8">
      <header className="flex flex-col gap-2">
        <h1 className="h1">How Raasta checks its data</h1>
        <p className="text-lg text-muted">Data last researched {formatDate(lastResearched)}. Formulas and dates change every admission cycle.</p>
      </header>

      <section className="flex flex-col gap-3">
        <h2 className="h2">Where the numbers come from</h2>
        <p>
          Every formula, test pattern and scholarship was collected from official university, PMDC, HEC and IBCC pages wherever we could find them. Secondary sites (prep and news sites) were used only to corroborate, and each item lists every source we used.
        </p>
        <p>If we do not know something, Raasta says &ldquo;not confirmed&rdquo; instead of guessing. Phone numbers and emails appear only when we read them on an official page.</p>
      </section>

      <section id="confidence" className="flex scroll-mt-20 flex-col gap-3">
        <h2 className="h2">Confidence levels</h2>
        <ul className="flex flex-col gap-3">
          {(["high", "medium", "low"] as const).map((l) => (
            <li key={l} className="card flex flex-col gap-1">
              <ConfidenceBadge level={l} link={false} />
              <p>{CONFIDENCE[l].title}.</p>
            </li>
          ))}
        </ul>
        <p>
          <strong>Unconfirmed formulas are never used to calculate.</strong> A wrong aggregate would set a wrong test target, which is worse than no number.
        </p>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="h2">What we found while researching</h2>
        <p>The same university&apos;s formula often appears differently on different sites. Our notes for each:</p>
        <ul className="flex flex-col gap-2">
          {unis.map((u) => (
            <li key={u.id} className="card flex flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <Link href={`/universities/${u.id}`} className="link font-bold">
                  {u.name}
                </Link>
                <ConfidenceBadge level={u.confidence} link={false} />
              </div>
              <p className="text-muted">{u.verifyNote}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="h2">Why we don&apos;t show &ldquo;chances&rdquo;</h2>
        <p>
          We have no verified closing-merit data, so Raasta never says &ldquo;your chance&rdquo; or &ldquo;your merit&rdquo;. It shows an <strong>estimated aggregate</strong> using the university&apos;s published formula, and the test score you would need for a target you choose.
        </p>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="h2">How the AI is used</h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong>Scholarship live-check:</strong> our server fetches the scholarship&apos;s official page (only addresses stored in our data), and the AI pulls out the deadline and status. Every answer must quote the page, and the server checks the quote really appears there. Open or closed is decided by our code comparing dates, not by the AI.
          </li>
          <li>
            <strong>Your summary:</strong> the AI only sees facts our code computed (your estimated aggregates, tests, milestones, scholarships). Anything it mentions that isn&apos;t in those facts is dropped. If the AI fails, you get a standard summary instead.
          </li>
          <li>The AI never answers from its own memory about admissions.</li>
        </ul>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="h2">Privacy</h2>
        <p>No signup and no database. Your answers stay in your browser (localStorage). When you ask for a summary, your profile is sent once to our server to build it and is not stored or logged.</p>
      </section>

      <section id="report" className="card flex scroll-mt-20 flex-col gap-2 bg-primary-soft">
        <h2 className="h3">Spotted a mistake?</h2>
        {REPORT_URL ? (
          <p>
            Please{" "}
            <a href={REPORT_URL} className="link" target="_blank" rel="noopener noreferrer">
              open an issue on GitHub
            </a>{" "}
            with the official page that shows the right value.
          </p>
        ) : (
          <p>Tell us with a link to the official page that shows the right value.</p>
        )}
        {REPO_URL && (
          <p className="text-sm text-muted">
            Code and data:{" "}
            <a href={REPO_URL} className="link" target="_blank" rel="noopener noreferrer">
              {REPO_URL.replace(/^https?:\/\//, "")}
            </a>
          </p>
        )}
      </section>

      <p className="text-muted">{DISCLAIMER}</p>
    </article>
  );
}
