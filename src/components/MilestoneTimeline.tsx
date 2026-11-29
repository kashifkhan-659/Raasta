import Link from "next/link";
import type { StageGroup } from "@/lib/matching";
import type { getRoadmap } from "@/lib/data";
import { ConfidenceBadge } from "./ConfidenceBadge";
import { SourceLine } from "./SourceLine";
import { StageIcon } from "./Visuals";

type OaItem = ReturnType<typeof getRoadmap>["oaLevelMilestones"][number];

const DERIVED_TEXT = {
  matricWeights: "Matric is part of the final merit at most universities. Its weight for your fields:",
  part1Users: "These universities use (or accept) your Part-I marks in merit, so Class 11 results matter a lot.",
} as const;

function Kind({ kind }: { kind: string }) {
  return kind === "advice" ? (
    <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-bold text-on-accent">Tip</span>
  ) : (
    <span className="rounded-full bg-primary-fill px-2 py-0.5 text-xs font-bold text-white">Fact</span>
  );
}

export function MilestoneTimeline({ groups, oa, cambridge = false }: { groups: StageGroup[]; oa: OaItem[]; cambridge?: boolean }) {
  return (
    <ol className="flex flex-col">
      {groups.map((g) => (
        <li key={g.stage} className={`relative ml-5 border-l-[3px] border-dashed pb-8 pl-7 last:border-transparent sm:pl-9 ${g.current ? "border-primary" : "border-line-strong"}`}>
          <span aria-hidden className={`absolute -top-1 -left-[21px] rounded-full bg-bg ${g.current ? "ring-4 ring-accent" : ""}`}>
            <StageIcon stage={g.stage} cambridge={cambridge} size={40} />
          </span>
          <details open={g.current} className="group">
            <summary className="cursor-pointer list-none">
              <h3 className="inline text-lg font-bold">
                {g.label}
                {g.current && <span className="ml-2 rounded-full bg-accent px-2.5 py-0.5 align-middle text-xs font-bold text-on-accent">You are here</span>}
              </h3>
              <span className="ml-2 text-sm text-muted group-open:hidden">
                {g.items.length} item{g.items.length === 1 ? "" : "s"}, tap to open
              </span>
            </summary>
            <ul className="mt-3 flex flex-col gap-3">
              {g.items.map((m) => (
                <li key={m.id} className="card flex flex-col gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Kind kind={m.kind} />
                    <h4 className="font-bold">{m.title}</h4>
                  </div>
                  {m.kind === "derived" && m.derive ? (
                    <>
                      <p>{DERIVED_TEXT[m.derive]}</p>
                      <ul className="flex flex-col text-sm tabular">
                        {m.derivedRows?.map((r) => (
                          <li key={r.universityId + r.formula} className="flex justify-between gap-3 border-t border-line py-1">
                            <Link href={`/universities/${r.universityId}`} className="link">
                              {r.university}
                              <span className="sr-only"> ({r.formula})</span>
                            </Link>
                            <span>{r.value}</span>
                          </li>
                        ))}
                      </ul>
                      <span className="text-sm text-muted">Calculated from each university&apos;s formula in our data.</span>
                    </>
                  ) : (
                    <p>{m.body}</p>
                  )}
                  {m.kind === "fact" && (
                    <div className="flex flex-col gap-1">
                      {m.confidence && (
                        <span>
                          <ConfidenceBadge level={m.confidence} />
                        </span>
                      )}
                      {m.sources?.map((s) => <SourceLine key={s} source={s} />)}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </details>
        </li>
      ))}
      {oa.length > 0 && (
        <li className="relative ml-5 pl-7 sm:pl-9">
          <span aria-hidden className="absolute -top-1 -left-[20px] rounded-full bg-bg">
            <StageIcon stage="entry-test" size={40} />
          </span>
          <h3 className="text-lg font-bold">For O/A-level students</h3>
          <ul className="mt-3 flex flex-col gap-3">
            {oa.map((m) => (
              <li key={m.id} className="card flex flex-col gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Kind kind="fact" />
                  <h4 className="font-bold">{m.title}</h4>
                  <ConfidenceBadge level={m.confidence} />
                </div>
                <p>{m.body}</p>
                {m.sources.map((s) => (
                  <SourceLine key={s} source={s} />
                ))}
              </li>
            ))}
          </ul>
        </li>
      )}
    </ol>
  );
}
