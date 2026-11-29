"use client";
import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, Lock } from "lucide-react";
import { computeAggregate, fmt, requiredTestPct, type AggInput } from "@/lib/aggregate";
import { getTest, getUniversity } from "@/lib/data";
import { loadProfile } from "@/lib/profile";
import { MarksInput, PercentileInput, toMarks, type MarksDraft } from "./MarksInput";
import { EmptyState, ExternalLink } from "./Visuals";

const LABEL = { ssc: "Matric", hssc: "HSSC", test: "Test" } as const;
// Same colours as FormulaBar so the result reads against the formula.
const SEG_CLS = { ssc: "bg-accent", hssc: "bg-info-fill", test: "bg-primary-fill" } as const;
const EMPTY: MarksDraft = { obtained: "", total: "" };

export function AggregateCalculator({ universityId }: { universityId: string }) {
  const u = getUniversity(universityId)!;
  const [formulaId, setFormulaId] = useState(u.formulas.find((f) => f.computable)?.id ?? u.formulas[0]?.id);
  const f = u.formulas.find((x) => x.id === formulaId);
  const [testId, setTestId] = useState(f?.testIds[0]);
  const [ssc, setSsc] = useState<MarksDraft>(EMPTY);
  const [hssc, setHssc] = useState<MarksDraft>(EMPTY);
  const [basis, setBasis] = useState<"part1" | "full">("part1");
  const [test, setTest] = useState<MarksDraft>(EMPTY);
  const [pct, setPct] = useState("");
  const [target, setTarget] = useState("80");
  const [prefilled, setPrefilled] = useState(false);

  const defaultTotal = (tid?: string) => {
    const t = f?.defaultTestTotal ?? (tid ? getTest(tid)?.format?.totalMarks : undefined);
    return t ? String(t) : "";
  };

  // Prefill once from the saved profile.
  useEffect(() => {
    const p = loadProfile();
    if (!p?.marks || !f) return;
    const m = p.marks;
    const tid = f.testIds.find((t) => m.tests?.[t]);
    /* eslint-disable react-hooks/set-state-in-effect -- one-time hydration from localStorage */
    if (m.ssc) setSsc({ obtained: String(m.ssc.obtained), total: String(m.ssc.total) });
    if (m.hssc) {
      setHssc({ obtained: String(m.hssc.obtained), total: String(m.hssc.total) });
      setBasis(m.hssc.basis);
    }
    if (tid) {
      const t = m.tests![tid];
      setTestId(tid);
      if ("percentile" in t) setPct(String(t.percentile));
      else setTest({ obtained: String(t.obtained), total: String(t.total) });
    }
    setPrefilled(true);
    /* eslint-enable react-hooks/set-state-in-effect */
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const input: AggInput = useMemo(() => {
    const h = toMarks(hssc);
    const n = Number(pct);
    const t = f?.testScoreType === "percentile" ? (pct !== "" && Number.isFinite(n) ? { percentile: n } : undefined) : toMarks(test.total ? test : { ...test, total: defaultTotal(testId) });
    return { ssc: toMarks(ssc), hssc: h ? { ...h, basis } : undefined, test: t };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ssc, hssc, basis, test, pct, f, testId]);

  if (!f) return null;

  const pickFormula = (id: string) => {
    const nf = u.formulas.find((x) => x.id === id)!;
    setFormulaId(id);
    setTestId(nf.testIds[0]);
  };

  const picker =
    u.formulas.length > 1 ? (
      <label className="flex flex-col gap-1">
        <span className="font-medium">Programme</span>
        <select className="input" value={formulaId} onChange={(e) => pickFormula(e.target.value)}>
          {u.formulas.map((x) => (
            <option key={x.id} value={x.id}>
              {x.label}
              {x.computable ? "" : " (not confirmed)"}
            </option>
          ))}
        </select>
      </label>
    ) : null;

  if (!f.computable || Object.values(f.weights).some((w) => w === null)) {
    return (
      <div className="flex flex-col gap-4">
        {picker}
        <div className="flex gap-3 rounded-ctl bg-warning-bg p-4 text-warning">
          <Lock className="mt-0.5 shrink-0" size={20} aria-hidden />
          <div className="flex flex-col gap-1">
            <p className="font-bold">Calculator off for this programme</p>
            <p>We couldn&apos;t confirm the full formula, so we don&apos;t calculate it. A wrong aggregate would set a wrong test target.</p>
            {f.notes && <p className="text-sm">{f.notes}</p>}
            <ExternalLink href={u.admissionsUrl}>Check the official admissions page</ExternalLink>
          </div>
        </div>
      </div>
    );
  }

  const r = computeAggregate(f, input);
  const tNum = Number(target);
  const req = requiredTestPct(f, input, tNum);
  const testName = testId ? getTest(testId)?.name : "the test";
  const testTotal = f.testScoreType === "marks" ? Number(test.total || defaultTotal(testId)) : NaN;
  const used = (["ssc", "hssc", "test"] as const).filter((c) => (f.weights[c] ?? 0) > 0);

  return (
    <div className="flex flex-col gap-5">
      {picker}
      {prefilled && <p className="text-sm text-muted">Filled in from your saved marks. Change anything to try other numbers.</p>}

      {used.includes("ssc") && <MarksInput label="Matric / SSC (or O-level equivalence)" value={ssc} onChange={setSsc} />}
      {used.includes("hssc") && (
        <div className="flex flex-col gap-2">
          <MarksInput label="HSSC / FSc (or A-level equivalence)" value={hssc} onChange={setHssc} />
          <fieldset className="flex flex-wrap gap-2">
            <legend className="mb-1 w-full text-sm font-medium">These HSSC marks are</legend>
            {(
              [
                ["part1", "Part-I only"],
                ["full", "Full HSSC"],
              ] as const
            ).map(([v, l]) => (
              <label key={v} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-ctl border border-line-strong px-3">
                <input type="radio" name={`basis-${u.id}`} className="size-4 accent-[var(--primary)]" checked={basis === v} onChange={() => setBasis(v)} />
                {l}
              </label>
            ))}
          </fieldset>
        </div>
      )}
      {used.includes("test") && (
        <div className="flex flex-col gap-3">
          {f.testIds.length > 1 && (
            <label className="flex flex-col gap-1">
              <span className="font-medium">Which test?</span>
              <select
                className="input"
                value={testId}
                onChange={(e) => {
                  setTestId(e.target.value);
                  setTest(EMPTY);
                }}
              >
                {f.testIds.map((t) => (
                  <option key={t} value={t}>
                    {getTest(t)?.name ?? t}
                  </option>
                ))}
              </select>
            </label>
          )}
          {f.testScoreType === "percentile" ? (
            <PercentileInput label={`${testName} percentile`} value={pct} onChange={setPct} />
          ) : (
            <MarksInput label={`${testName} score`} value={test.total ? test : { ...test, total: defaultTotal(testId) }} onChange={setTest} />
          )}
        </div>
      )}

      <section aria-live="polite" className="rounded-card border-2 border-primary bg-primary-soft p-4 sm:p-6">
        {r.status === "ok" ? (
          <div className="flex flex-col gap-4">
            <p className="flex flex-col">
              <span className="text-sm font-medium text-muted">Estimated aggregate</span>
              <strong className="text-5xl leading-tight font-bold tracking-tight text-primary tabular sm:text-6xl">{fmt(r.aggregate)}%</strong>
            </p>
            {/* What each part adds, out of 100. The table below has the same numbers as text. */}
            <div aria-hidden className="flex h-4 w-full overflow-hidden rounded-full bg-surface ring-1 ring-line">
              {r.parts.map((p) => (
                <span key={p.component} className={SEG_CLS[p.component]} style={{ width: `${p.contribution}%` }} title={`${LABEL[p.component]} adds ${fmt(p.contribution)}`} />
              ))}
            </div>
            <ul aria-hidden className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
              {r.parts.map((p) => (
                <li key={p.component} className="flex items-center gap-1.5">
                  <span className={`size-3 rounded-full ${SEG_CLS[p.component]}`} /> {LABEL[p.component]} +{fmt(p.contribution)}
                </li>
              ))}
            </ul>
            <table className="w-full text-left text-sm tabular">
              <caption className="sr-only">How your estimated aggregate is made</caption>
              <thead>
                <tr className="text-muted">
                  <th className="py-1 font-medium">Part</th>
                  <th className="py-1 font-medium">Your %</th>
                  <th className="py-1 font-medium">Weight</th>
                  <th className="py-1 text-right font-medium">Adds</th>
                </tr>
              </thead>
              <tbody>
                {r.parts.map((p) => (
                  <tr key={p.component} className="border-t border-line">
                    <td className="py-1">{LABEL[p.component]}</td>
                    <td className="py-1">{fmt(p.pct)}%</td>
                    <td className="py-1">{p.weight}%</td>
                    <td className="py-1 text-right">{fmt(p.contribution)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : r.status === "missing-input" ? (
          <EmptyState kind="calculator" title="Your estimated aggregate shows here">
            <p>Enter your {r.missing.map((m) => LABEL[m]).join(", ")} marks above.</p>
          </EmptyState>
        ) : r.status === "invalid" ? (
          <p className="text-danger">{r.errors.join(" ")}</p>
        ) : null}
        {r.status === "ok" &&
          r.warnings.map((w) => (
            <p key={w} className="mt-2 flex items-start gap-2 text-sm text-warning">
              <AlertTriangle size={16} className="mt-0.5 shrink-0" aria-hidden /> {w}
            </p>
          ))}
      </section>

      {used.includes("test") && (
        <section className="card flex flex-col gap-3">
          <h3 className="font-bold">What test score do I need?</h3>
          <div className="flex flex-wrap items-end gap-4">
            <label className="flex w-28 flex-col gap-1">
              <span className="text-sm font-medium">Target (%)</span>
              <input className="input tabular" inputMode="decimal" value={target} onChange={(e) => setTarget(e.target.value.trim())} />
            </label>
            <label className="flex min-w-48 flex-1 flex-col gap-1">
              <span className="text-sm font-medium">Slide to try targets</span>
              <input
                type="range"
                min={50}
                max={100}
                step={0.5}
                value={Number.isFinite(tNum) ? Math.min(100, Math.max(50, tNum)) : 80}
                onChange={(e) => setTarget(e.target.value)}
                className="h-11 w-full accent-[var(--primary)]"
              />
            </label>
          </div>
          <p aria-live="polite">
            {req.status === "ok" ? (
              req.anyScore ? (
                <>Your Matric and HSSC marks already reach {fmt(tNum)}%. Any passing test score reaches this target (check the test&apos;s pass mark).</>
              ) : req.reachable ? (
                <>
                  You need <strong className="rounded-ctl bg-accent/35 px-1.5 text-2xl tabular">{fmt(req.requiredPct)}%</strong> in {testName}
                  {Number.isFinite(testTotal) && testTotal > 0 && (
                    <span className="tabular">
                      {" "}
                      (≈{fmt((req.requiredPct * testTotal) / 100)} of {testTotal} marks)
                    </span>
                  )}{" "}
                  for an estimated aggregate of {fmt(tNum)}%.
                </>
              ) : (
                <>
                  Not reachable with these marks: you would need {fmt(req.requiredPct)}% in the test. Try a lower target.
                </>
              )
            ) : req.status === "missing-input" ? (
              <>Enter your {req.missing.map((m) => LABEL[m]).join(" and ")} marks first.</>
            ) : req.status === "invalid" ? (
              <span className="text-danger">{req.errors.join(" ")}</span>
            ) : null}
          </p>
        </section>
      )}
      <p className="text-sm text-muted">This is an estimated aggregate, not an admission decision. Formula: {f.label}.</p>
    </div>
  );
}
