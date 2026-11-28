"use client";
import { useState } from "react";
import { getBoards, getCareers, getRoadmap, getScholarships, getUniversity } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { scholarshipsFor } from "@/lib/matching";
import type { Scholarship, Stage } from "@/lib/schemas";
import { ConfidenceBadge } from "./ConfidenceBadge";
import { LiveCheck } from "./LiveCheck";
import { SourceList } from "./SourceLine";
import { useProfile } from "./useProfile";
import { EmptyState, ExternalLink, UniBadge } from "./Visuals";

export function ScholarshipBrowser() {
  const profile = useProfile();
  const [stage, setStage] = useState<Stage | "">("");
  const [domicile, setDomicile] = useState<string>("");
  const [touched, setTouched] = useState(false);
  const { stages } = getRoadmap();
  const { domiciles } = getBoards();

  // Default the filters to the saved profile until the student changes them.
  const st = touched ? stage : (profile?.stage ?? "");
  const dom = touched ? domicile : (profile?.domicile ?? "");

  const all = getScholarships();
  const matched = st ? scholarshipsFor({ stage: st, domicile: dom || undefined, fields: getCareers().fields.map((f) => f.id) }) : null;
  const list: { s: Scholarship; later?: boolean; notes: string[] }[] = matched
    ? matched.map((m) => ({ s: m.scholarship, later: m.timing === "later", notes: m.notes }))
    : all.filter((s) => !dom || s.region !== "punjab" || dom === "Punjab" || dom === "Prefer not to say").map((s) => ({ s, notes: s.region === "punjab" ? ["Punjab domicile only"] : [] }));

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="flex flex-1 flex-col gap-1">
          <span className="font-medium">Your stage</span>
          <select
            className="input"
            value={st}
            onChange={(e) => {
              setTouched(true);
              setStage(e.target.value as Stage | "");
              setDomicile(dom);
            }}
          >
            <option value="">Any stage</option>
            {stages.map((x) => (
              <option key={x.id} value={x.id}>
                {x.label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-1 flex-col gap-1">
          <span className="font-medium">Domicile</span>
          <select
            className="input"
            value={dom}
            onChange={(e) => {
              setTouched(true);
              setDomicile(e.target.value);
              setStage(st);
            }}
          >
            <option value="">Any</option>
            {domiciles.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="text-sm text-muted" aria-live="polite">
        {list.length} of {all.length} shown
      </p>
      {list.length === 0 && (
        <EmptyState kind="scholarships" title="Nothing matches these filters">
          <p>Try &ldquo;Any stage&rdquo; or another domicile.</p>
        </EmptyState>
      )}
      <ul className="flex flex-col gap-4">
        {list.map(({ s, later, notes }) => (
          <li key={s.id} id={s.id} className="scroll-mt-20">
            <ScholarshipCard s={s} later={later} notes={notes} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function ScholarshipCard({ s, later, notes }: { s: Scholarship; later?: boolean; notes: string[] }) {
  const uni = s.universityId ? getUniversity(s.universityId) : undefined;
  const stageLabels = s.stages.map((x) => getRoadmap().stages.find((y) => y.id === x)?.label ?? x).join(", ");
  return (
    <article className="card flex flex-col gap-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-start gap-3">
          {uni && <UniBadge id={uni.id} name={uni.name} size={44} />}
          <div>
          <h2 className="text-lg font-bold">{s.name}</h2>
          <p className="text-sm text-muted">
            {s.provider}
            {uni && ` · for ${uni.name} students`}
          </p>
          </div>
        </div>
        <ConfidenceBadge level={s.confidence} link={false} />
      </div>
      <p className="flex flex-wrap gap-1.5">
        <span className="chip">When: {stageLabels}</span>
        {later && <span className="chip bg-info-bg text-info">For later</span>}
        {notes.map((n) => (
          <span key={n} className="chip bg-warning-bg text-warning">
            {n}
          </span>
        ))}
      </p>
      <div>
        <h3 className="font-medium">Who can apply</h3>
        <ul className="list-disc pl-5">
          {s.whoCanApply.map((w) => (
            <li key={w}>{w}</li>
          ))}
        </ul>
      </div>
      {s.benefits.length > 0 && (
        <div>
          <h3 className="font-medium">What you get</h3>
          <ul className="list-disc pl-5">
            {s.benefits.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        </div>
      )}
      <div>
        <h3 className="font-medium">How to apply</h3>
        <p>{s.howToApply}</p>
      </div>
      {s.statusNote && <p className="rounded-ctl bg-info-bg p-3 text-sm text-info">{s.statusNote}</p>}
      {s.contact && (
        <p className="text-sm">
          Contact: {[s.contact.email, s.contact.phone].filter(Boolean).join(" · ")} (from the official page)
        </p>
      )}
      {s.applyUrl ? (
        <ExternalLink href={s.applyUrl}>Official page</ExternalLink>
      ) : (
        <p className="text-sm text-muted">Official page not confirmed yet. Ask your institution.</p>
      )}
      {s.checkUrl ? (
        <LiveCheck id={s.id} checkUrl={s.checkUrl} />
      ) : (
        <p className="text-sm text-muted">Live check not available for this one. Check the official page.</p>
      )}
      <div className="text-sm text-muted">
        Last checked by us {formatDate(s.lastManualCheck)}.
        <SourceList sources={s.sources} />
      </div>
    </article>
  );
}
