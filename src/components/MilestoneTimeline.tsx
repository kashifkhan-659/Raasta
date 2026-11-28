import Link from "next/link";
import type { StageGroup } from "@/lib/matching";
import type { getRoadmap } from "@/lib/data";
import { ConfidenceBadge } from "./ConfidenceBadge";
import { SourceLine } from "./SourceLine";

type OaItem = ReturnType<typeof getRoadmap>["oaLevelMilestones"][number];

const DERIVED_TEXT = {
  matricWeights: "Matric is part of the final merit at most universities. Its weight for your fields:",
  part1Users: "These universities use (or accept) your Part-I marks in merit, so Class 11 results matter a lot.",
} as const;

function Kind({ kind }: { kind: string }) {
  return kind === "advice" ? (
    <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-bold text-ink">Tip</span>
  ) : (
    <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-bold text-white">Fact</span>
  );
}

export function MilestoneTimeline({ groups, oa }: { groups: StageGroup[]; oa: OaItem[] }) {
  return (
    <ol className="flex flex-col">
      {groups.map((g) => (
        <li key={g.stage} className="relative border-l-2 border-dashed border-line-strong pb-6 pl-6 last:border-transparent">
          <span
            aria-hidden
            className={`absolute top-1 -left-[9px] size-4 rounded-full border-2 ${g.current ? "border-primary bg-accent" : "border-line-strong bg-surface"}`}
          />
          <details open={g.current} className="group">
            <summary className="cursor-pointer list-none">
              <h3 className="inline text-lg font-bold">
                {g.label}
                {g.current && <span className="ml-2 text-sm font-medium text-primary">(now)</span>}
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
        <li className="relative pl-6">
          <span aria-hidden className="absolute top-1 -left-[9px] size-4 rounded-full border-2 border-info bg-info-bg" />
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
