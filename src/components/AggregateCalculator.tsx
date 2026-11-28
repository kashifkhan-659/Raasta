"use client";
import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, Lock } from "lucide-react";
import { computeAggregate, fmt, requiredTestPct, type AggInput } from "@/lib/aggregate";
import { getTest, getUniversity } from "@/lib/data";
import { loadProfile } from "@/lib/profile";
import { MarksInput, PercentileInput, toMarks, type MarksDraft } from "./MarksInput";

const LABEL = { ssc: "Matric", hssc: "HSSC", test: "Test" } as const;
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
            <a href={u.admissionsUrl} className="link self-start" target="_blank" rel="noopener noreferrer">
              Check the official admissions page
            </a>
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

      <section aria-live="polite" className="rounded-card border-2 border-primary bg-primary-soft p-4">
        {r.status === "ok" ? (
          <div className="flex flex-col gap-3">
            <p className="text-lg">
              Estimated aggregate <strong className="text-3xl tabular">{fmt(r.aggregate)}%</strong>
            </p>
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
          <p>Enter your {r.missing.map((m) => LABEL[m]).join(", ")} marks to see your estimated aggregate.</p>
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
        <section className="flex flex-col gap-3 rounded-card border border-line p-4">
          <h3 className="font-bold">What test score do I need?</h3>
          <label className="flex max-w-56 flex-col gap-1">
            <span className="text-sm font-medium">Target aggregate (%)</span>
            <input className="input tabular" inputMode="decimal" value={target} onChange={(e) => setTarget(e.target.value.trim())} />
          </label>
          <p aria-live="polite">
            {req.status === "ok" ? (
              req.anyScore ? (
                <>Your Matric and HSSC marks already reach {fmt(tNum)}%. Any passing test score reaches this target (check the test&apos;s pass mark).</>
              ) : req.reachable ? (
                <>
                  You need <strong className="tabular">{fmt(req.requiredPct)}%</strong> in {testName}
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
