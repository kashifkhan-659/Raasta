import Link from "next/link";
import { Calculator, CheckCircle2, ClipboardList, GraduationCap, Map, ShieldCheck } from "lucide-react";
import { SampleButton } from "@/components/SampleButton";
import { getScholarships, getTests, getUniversities } from "@/lib/data";

export default function Home() {
  const unis = getUniversities().filter((u) => u.sector !== "mixed").length;
  const features = [
    { Icon: Map, title: "A roadmap from where you are", text: "Class 9–10, 11, 12 or finished: see what to do now and what comes next." },
    { Icon: Calculator, title: "Your estimated aggregate", text: "Each university's own formula, and the test score you need for a target." },
    { Icon: ClipboardList, title: "Tests to prepare", text: `${getTests().length} entry tests, grouped by the universities on your shortlist.` },
    { Icon: GraduationCap, title: "Scholarships, live-checked", text: "AI reads the official page on demand and quotes what it found." },
  ];
  return (
    <div className="flex flex-col gap-12">
      <section className="flex max-w-[720px] flex-col gap-5 pt-4 sm:pt-10">
        <h1 className="h1">
          Matric se university tak,
          <br />
          <span className="text-primary">one clear path.</span>
        </h1>
        <p className="text-lg text-muted">
          Find your entry tests, calculate your estimated aggregate, and see scholarships for Pakistani universities, with a source for every number.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link href="/start" className="btn-primary text-lg">
            Start, takes 2 minutes
          </Link>
          <SampleButton />
        </div>
        <ul className="flex flex-wrap gap-x-5 gap-y-2 text-muted">
          <li className="flex items-center gap-1.5">
            <CheckCircle2 size={18} className="text-success" aria-hidden /> {unis} universities + MBBS/BDS
          </li>
          <li className="flex items-center gap-1.5">
            <CheckCircle2 size={18} className="text-success" aria-hidden /> every number sourced
          </li>
          <li className="flex items-center gap-1.5">
            <CheckCircle2 size={18} className="text-success" aria-hidden /> no signup
          </li>
        </ul>
      </section>

      <section aria-labelledby="what" className="flex flex-col gap-4">
        <h2 id="what" className="h2">
          What you get
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2">
          {features.map(({ Icon, title, text }) => (
            <li key={title} className="card flex gap-4">
              <Icon className="mt-1 shrink-0 text-primary" aria-hidden />
              <div>
                <h3 className="font-bold">{title}</h3>
                <p className="text-muted">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="why" className="card flex flex-col gap-3 bg-primary-soft">
        <h2 id="why" className="h3 flex items-center gap-2">
          <ShieldCheck className="text-primary" aria-hidden /> Why trust Raasta?
        </h2>
        <p>
          Popular prep sites often disagree. We found UET&apos;s formula listed four different ways and an MDCAT pattern that the official PMDC notice contradicts. Raasta shows where every number came from, how sure we are, and refuses to calculate with formulas we couldn&apos;t confirm.
        </p>
        <p className="text-sm text-muted">
          {getUniversities().length} admission routes, {getTests().length} tests and {getScholarships().length} scholarships, each with sources.
        </p>
        <Link href="/about" className="link self-start">
          How we check our data →
        </Link>
      </section>
    </div>
  );
}
