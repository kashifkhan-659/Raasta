"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AlertTriangle, ChevronRight, FileText, Info, Link2, Pencil, Star } from "lucide-react";
import { fmt } from "@/lib/aggregate";
import { getBoard, getBoards, getRoadmap, getTest, getYoutube } from "@/lib/data";
import {
  estimateFor,
  fieldName,
  formulasForProfile,
  groupWarnings,
  milestonesFor,
  oaLevelMilestones,
  scholarshipsFor,
  shortlistOf,
  testsToPrepare,
  type UniMatch,
} from "@/lib/matching";
import { decodeShare, encodeShare, saveProfile } from "@/lib/profile";
import type { Profile } from "@/lib/schemas";
import { ConfidenceBadge } from "./ConfidenceBadge";
import { Disclaimer } from "./Disclaimer";
import { MilestoneTimeline } from "./MilestoneTimeline";
import { SampleButton } from "./SampleButton";
import { SectionNav } from "./SectionNav";
import { SourceLine, domainOf } from "./SourceLine";
import { EmptyState, ExternalLink, UniBadge } from "./Visuals";
import { useProfile } from "./useProfile";

const SECTIONS = [
  ["roadmap", "Roadmap"],
  ["universities", "Universities"],
  ["tests", "Tests"],
  ["scholarships", "Scholarships"],
] as const;

export function PlanView() {
  const p = useProfile();
  // Opening a share link (#p=...) loads that plan into this browser, then cleans the URL.
  useEffect(() => {
    const m = location.hash.match(/^#p=([\w-]+)$/);
    if (!m) return;
    const shared = decodeShare(m[1]);
    if (shared) saveProfile(shared);
    history.replaceState(null, "", location.pathname);
  }, []);
  if (p === undefined) return <p className="text-muted">Loading your plan…</p>;
  if (p === null)
    return (
      <div className="card flex max-w-[720px] flex-col items-start gap-4 py-8">
        <h1 className="h2">Tell us where you are to see your plan</h1>
        <p className="text-muted">Four short steps. No signup; your answers stay in your browser.</p>
        <div className="flex flex-wrap gap-3">
          <Link href="/start" className="btn-primary btn-shine">
            Start
          </Link>
          <SampleButton />
        </div>
      </div>
    );
  return <Plan p={p} />;
}

function Plan({ p }: { p: Profile }) {
  const [msg, setMsg] = useState<string | null>(null);
  const [shared, setShared] = useState(false);
  const share = () => {
    const url = `${location.origin}/plan#p=${encodeShare(p)}`;
    navigator.clipboard
      .writeText(url)
      .then(() => setShared(true))
      .catch(() => window.prompt("Copy this link", url));
  };
  const stage = getRoadmap().stages.find((s) => s.id === p.stage)!;
  const group = getBoards().groups.hssc.find((g) => g.id === p.hsscGroup);
  const matches = formulasForProfile(p);
  const shortlist = shortlistOf(p);
  const { main, alsoAccepted } = testsToPrepare(p);
  const warnings = groupWarnings(p);
  const mismatch = warnings.some((w) => w.kind === "mismatch");
  const scholarships = scholarshipsFor(p);

  const toggle = (id: string) => {
    const on = shortlist.includes(id);
    if (!on && shortlist.length >= 6) {
      setMsg("You can star up to 6 universities. Remove one first.");
      return;
    }
    setMsg(null);
    saveProfile({ ...p, shortlist: on ? shortlist.filter((x) => x !== id) : [...shortlist, id] });
  };

  const starred = matches.filter((m) => shortlist.includes(m.university.id));
  const others = matches.filter((m) => !shortlist.includes(m.university.id));

  const navItems = [
    ...(warnings.length ? [{ id: "groups-sec", label: mismatch ? "Check your group" : "Group requirements" }] : []),
    ...SECTIONS.map(([id, label]) => ({ id, label })),
  ];

  return (
    <div className="lg:grid lg:grid-cols-[210px_minmax(0,1fr)] lg:gap-10">
    <SectionNav items={navItems}>
      <div className="flex flex-col gap-2 border-t border-line pt-4">
        <Link href="/summary" className="btn-primary btn-shine">
          <FileText size={18} aria-hidden /> Generate my summary
        </Link>
        <button type="button" className="btn-secondary" onClick={share}>
          <Link2 size={16} aria-hidden /> {shared ? "Link copied" : "Share plan"}
        </button>
        <Link href="/start" className="btn-ghost">
          <Pencil size={16} aria-hidden /> Edit answers
        </Link>
      </div>
    </SectionNav>
    <div className="flex min-w-0 flex-col gap-10 pb-24 lg:pb-0">
      <header className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="h1">Your plan</h1>
          <div className="no-print flex flex-wrap gap-2 lg:hidden">
            <button type="button" className="btn-secondary" onClick={share} aria-describedby="share-note">
              <Link2 size={16} aria-hidden /> {shared ? "Link copied" : "Share plan"}
            </button>
            <Link href="/start" className="btn-secondary">
              <Pencil size={16} aria-hidden /> Edit answers
            </Link>
          </div>
        </div>
        <p className="text-muted">
          {[stage.label, group?.label, getBoard(p.boardId)?.name, p.fields.map(fieldName).join(" + ")].filter(Boolean).join(" · ")}
        </p>
        {p.isSample && (
          <p className="flex items-start gap-2 rounded-ctl bg-warning-bg p-3 text-warning" role="note">
            <AlertTriangle size={18} className="mt-0.5 shrink-0" aria-hidden />
            <span>
              <strong>Sample student</strong> (Hamza, Class 12, FBISE, Pre-Engineering) with made-up marks. <Link href="/start" className="link">Enter your own</Link>.
            </span>
          </p>
        )}
        <p id="share-note" className="sr-only">
          The share link includes your stage, group and fields, but not your marks.
        </p>
        <nav aria-label="Plan sections" className="no-print flex flex-wrap gap-2 lg:hidden">
          {SECTIONS.map(([id, label]) => (
            <a key={id} href={`#${id}`} className="chip min-h-11 px-4 hover:border-primary">
              {label}
            </a>
          ))}
        </nav>
      </header>

      {warnings.length > 0 && (
        <section
          id="groups-sec"
          aria-labelledby="groups"
          className={`card flex scroll-mt-24 flex-col gap-2 ${mismatch ? "border-warning bg-warning-bg" : "border-info bg-info-bg"}`}
        >
          <h2 id="groups" className={`h3 flex items-center gap-2 ${mismatch ? "text-warning" : "text-info"}`}>
            {mismatch ? <AlertTriangle size={20} aria-hidden /> : <Info size={20} aria-hidden />}
            {mismatch ? "Check your group" : "Group requirements for your fields"}
          </h2>
          <p className="text-sm">Information only, not a decision about your eligibility.</p>
          <ul className="flex flex-col gap-2">
            {warnings.map((w) => (
              <li key={w.text} className="flex flex-col gap-0.5">
                <span className={w.kind === "mismatch" ? "font-bold" : ""}>{w.text}</span>
                {w.sources[0] && <SourceLine source={w.sources[0]} />}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section id="roadmap" aria-labelledby="roadmap-h" className="reveal flex scroll-mt-24 flex-col gap-4">
        <h2 id="roadmap-h" className="h2">
          Roadmap
        </h2>
        <MilestoneTimeline groups={milestonesFor(p)} oa={oaLevelMilestones(p)} cambridge={p.system === "cambridge"} />
      </section>

      <section id="universities" aria-labelledby="uni-h" className="flex scroll-mt-24 flex-col gap-4">
        <div>
          <h2 id="uni-h" className="h2">
            Universities for {p.fields.map(fieldName).join(" + ")}
          </h2>
          <p className="text-muted">Star up to 6 for your shortlist. Your tests and summary follow the shortlist.</p>
        </div>
        {msg && (
          <p role="alert" className="text-danger">
            {msg}
          </p>
        )}
        {shortlist.length === 0 && (
          <EmptyState kind="shortlist" title="No universities starred yet">
            <p>Tap the star next to a university below. Your tests and summary follow your shortlist.</p>
          </EmptyState>
        )}
        <ul className="flex flex-col gap-3">
          {[...starred, ...others].map((m) => (
            <UniRow key={m.university.id} m={m} p={p} starred={shortlist.includes(m.university.id)} onToggle={() => toggle(m.university.id)} />
          ))}
        </ul>
      </section>

      <section id="tests" aria-labelledby="tests-h" className="flex scroll-mt-24 flex-col gap-4">
        <h2 id="tests-h" className="h2">
          Tests to prepare
        </h2>
        {main.length === 0 ? (
          <p className="text-muted">Star some universities above to see which tests they use.</p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {main.map((g) => (
              <li key={g.test.id}>
                <Link href={`/tests/${g.test.id}`} className="card hover-lift flex h-full items-center justify-between gap-2">
                  <span>
                    <span className="block font-bold">{g.test.name}</span>
                    <span className="text-sm text-muted">Main test for {g.universities.map((u) => u.name).join(", ")}</span>
                    {getYoutube(g.test.id).length > 0 && (
                      <span className="block text-sm text-primary">{getYoutube(g.test.id).length} free YouTube links (past papers, marathons, mocks)</span>
                    )}
                  </span>
                  <ChevronRight className="shrink-0 text-primary" size={18} aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        )}
        {alsoAccepted.length > 0 && (
          <p className="text-sm">
            <span className="font-medium">Also accepted: </span>
            {alsoAccepted.map((g, i) => (
              <span key={g.test.id}>
                {i > 0 && ", "}
                <Link href={`/tests/${g.test.id}`} className="link">
                  {g.test.name}
                </Link>{" "}
                <span className="text-muted">({g.universities.map((u) => u.name).join(", ")})</span>
              </span>
            ))}
          </p>
        )}
      </section>

      <section id="scholarships" aria-labelledby="sch-h" className="flex scroll-mt-24 flex-col gap-4">
        <h2 id="sch-h" className="h2">
          Scholarships that fit you
        </h2>
        {scholarships.length === 0 ? (
          <EmptyState kind="scholarships" title="No matching scholarships yet">
            <p>None in our list match your stage and domicile. Browse all of them to plan ahead.</p>
          </EmptyState>
        ) : (
          <ul className="flex flex-col gap-2">
            {scholarships.map(({ scholarship: s, timing, notes }) => (
              <li key={s.id} className="card flex flex-wrap items-center justify-between gap-2">
                <span>
                  <Link href={`/scholarships#${s.id}`} className="link font-bold">
                    {s.name}
                  </Link>
                  <span className="block text-sm text-muted">
                    {s.provider}
                    {timing === "later" && " · for later"}
                    {notes.map((n) => ` · ${n}`)}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        )}
        <Link href="/scholarships" className="link self-start">
          All scholarships and live check →
        </Link>
      </section>

      <Disclaimer />

      <div className="no-print fixed inset-x-0 bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-20 border-t border-line bg-bg/95 p-3 backdrop-blur lg:hidden">
        <Link href="/summary" className="btn-primary btn-shine w-full text-lg">
          <FileText size={20} aria-hidden /> Generate my summary
        </Link>
      </div>
    </div>
    </div>
  );
}

function UniRow({ m, p, starred, onToggle }: { m: UniMatch; p: Profile; starred: boolean; onToggle: () => void }) {
  const u = m.university;
  const f = m.formulas.find((x) => x.computable) ?? m.formulas[0];
  const est = f ? estimateFor(p, f) : null;
  const tests = f ? f.testIds : (u.testIds ?? []);
  const testNames = tests.map((t) => getTest(t)?.name.replace(/\s*\(.*\)$/, "") ?? t);

  let status: React.ReactNode;
  if (!f) status = <span className="text-muted">No published formula. See requirements.</span>;
  else if (est?.result.status === "ok")
    status = (
      <span>
        Your estimate <strong className="text-lg tabular">{fmt(est.result.aggregate)}%</strong>
      </span>
    );
  else if (est?.result.status === "not-computable") status = <span className="text-warning">Formula not confirmed, see why</span>;
  else if (est?.result.status === "missing-input")
    status = (
      <span className="text-muted">
        Add {est.result.missing.includes("test") ? `your ${testNames.slice(0, 3).join(" or ")} score` : "your marks"} to estimate
      </span>
    );
  else status = <span className="text-danger">Check the marks you entered</span>;

  return (
    <li className={`card flex items-start gap-3 ${starred ? "border-primary/40 bg-primary-soft/40" : ""}`}>
      <button
        type="button"
        onClick={onToggle}
        aria-pressed={starred}
        aria-label={`${starred ? "Remove" : "Add"} ${u.name} ${starred ? "from" : "to"} shortlist`}
        className="flex size-11 shrink-0 items-center justify-center rounded-ctl hover:bg-primary-soft"
      >
        <Star size={22} className={starred ? "fill-accent text-warning" : "text-muted"} aria-hidden />
      </button>
      <UniBadge id={u.id} name={u.name} size={40} />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <Link href={`/universities/${u.id}#calculator`} className="flex min-w-0 flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <span className="min-w-0">
          <span className="flex flex-wrap items-center gap-2">
            <span className="font-bold">{u.name}</span>
            <ConfidenceBadge level={u.confidence} link={false} />
          </span>
          <span className="block text-sm text-muted">
            {testNames.join(" / ")}
            {f && m.formulas.length > 1 && ` · ${f.label}`}
          </span>
        </span>
        <span className="flex items-center gap-1 text-sm">
          {status}
          <ChevronRight size={18} className="shrink-0 text-primary" aria-hidden />
        </span>
        </Link>
        {(!f || !f.computable) && (
          <ExternalLink href={u.admissionsUrl} className="text-sm">
            Verify on the official site: {domainOf(u.admissionsUrl)}
          </ExternalLink>
        )}
      </div>
    </li>
  );
}
