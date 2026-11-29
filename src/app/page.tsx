import Link from "next/link";
import { ArrowRight, Calculator, CheckCircle2, ClipboardList, GraduationCap, Map, ShieldCheck } from "lucide-react";
import { SampleButton } from "@/components/SampleButton";
import { HeroPath, StageIcon } from "@/components/Visuals";
import { getRoadmap, getScholarships, getTests, getUniversities } from "@/lib/data";

export default function Home() {
  const unis = getUniversities().filter((u) => u.sector !== "mixed").length;
  const features = [
    { Icon: Map, title: "A roadmap from where you are", text: "Class 9–10, 11, 12 or finished: see what to do now and what comes next." },
    { Icon: Calculator, title: "Your estimated aggregate", text: "Each university's own formula, and the test score you need for a target." },
    { Icon: ClipboardList, title: "Tests to prepare", text: `${getTests().length} entry tests, grouped by the universities on your shortlist.` },
    { Icon: GraduationCap, title: "Scholarships, live-checked", text: "AI reads the official page on demand and quotes what it found." },
  ];
  return (
    <div className="flex flex-col gap-14">
      <section className="relative -mx-4 overflow-hidden px-4 pt-4 pb-6 sm:pt-10">
        <div aria-hidden className="bg-contours absolute inset-0 -z-10 opacity-80" />
        <div className="grid items-center gap-8 md:grid-cols-[1.2fr_1fr]">
          <div className="reveal flex flex-col gap-5">
            <h1 className="text-[34px] leading-[1.1] font-bold tracking-tight sm:text-[44px]">
              Matric se university tak,
              <br />
              <span className="text-primary">one clear path.</span>
            </h1>
            <p className="text-lg text-muted">
              Find your entry tests, calculate your estimated aggregate, and see scholarships for Pakistani universities, with a source for every number.
            </p>
            <div className="flex flex-col gap-3">
              <h2 className="font-bold">Which class are you in?</h2>
              <ul className="grid grid-cols-2 gap-3">
                {getRoadmap().stages.map((st) => (
                  <li key={st.id}>
                    <Link
                      href={`/start?stage=${st.id}`}
                      className="hover-lift flex min-h-16 items-center gap-3 rounded-card border border-line bg-surface p-3 font-bold"
                    >
                      <StageIcon stage={st.id} size={40} />
                      <span className="leading-tight">{st.label.replace("–", "–\u2060") /* keep "9–10" together */}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <SampleButton />
                <Link href="/quiz" className="link inline-flex min-h-11 items-center gap-1">
                  Not sure what to study? Take the quiz <ArrowRight size={16} aria-hidden />
                </Link>
              </div>
            </div>
          </div>
          <div className="reveal mx-auto w-full max-w-[520px]">
            <HeroPath />
          </div>
        </div>
        <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-muted">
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

      <section aria-labelledby="what" className="flex flex-col gap-5">
        <h2 id="what" className="h2">
          What you get
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2">
          {features.map(({ Icon, title, text }) => (
            <li key={title} className="card reveal flex gap-4">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-ctl bg-primary-soft text-primary">
                <Icon aria-hidden />
              </span>
              <div>
                <h3 className="font-bold">{title}</h3>
                <p className="text-muted">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="why" className="relative overflow-hidden rounded-card bg-primary-fill p-6 text-white sm:p-8">
        <div aria-hidden className="bg-dots absolute inset-0 opacity-40 invert" />
        <div className="relative flex flex-col gap-3">
          <h2 id="why" className="h3 flex items-center gap-2">
            <ShieldCheck className="text-accent" aria-hidden /> Why trust Raasta?
          </h2>
          <p className="max-w-prose">
            Popular prep sites often disagree. We found UET&apos;s formula listed four different ways and an MDCAT pattern that the official PMDC notice contradicts. Raasta shows where every number came from, how sure we are, and refuses to calculate with formulas we couldn&apos;t confirm.
          </p>
          <p className="text-sm text-white/85">
            {getUniversities().length} admission routes, {getTests().length} tests and {getScholarships().length} scholarships, each with sources.
          </p>
          <Link href="/about" className="self-start font-bold text-white underline underline-offset-4 hover:text-accent">
            How we check our data →
          </Link>
        </div>
      </section>
    </div>
  );
}
