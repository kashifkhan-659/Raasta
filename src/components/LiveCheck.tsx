"use client";
import { useState } from "react";
import { AlertTriangle, CheckCircle2, HelpCircle, Loader2, RefreshCw, XCircle } from "lucide-react";
import type { LiveResult, LiveStatus } from "@/lib/live-check";
import { domainOf } from "./SourceLine";

const VIEW: Record<LiveStatus, { label: string; Icon: typeof CheckCircle2; cls: string }> = {
  open: { label: "Open", Icon: CheckCircle2, cls: "bg-success-bg text-success" },
  "deadline-passed": { label: "Deadline passed", Icon: XCircle, cls: "bg-danger-bg text-danger" },
  closed: { label: "Closed (the page says so)", Icon: XCircle, cls: "bg-danger-bg text-danger" },
  "not-stated": { label: "Not stated on page", Icon: HelpCircle, cls: "bg-info-bg text-info" },
  unverified: { label: "Couldn't verify right now", Icon: AlertTriangle, cls: "bg-warning-bg text-warning" },
};

function ago(iso: string) {
  const min = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  return min < 1 ? "just now" : min < 60 ? `${min} min ago` : `${Math.round(min / 60)} h ago`;
}

export function LiveCheck({ id, checkUrl }: { id: string; checkUrl: string }) {
  const [state, setState] = useState<"idle" | "checking" | "done">("idle");
  const [r, setR] = useState<LiveResult | null>(null);

  const run = async () => {
    setState("checking");
    try {
      const res = await fetch("/api/scholarship-check", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const j = (await res.json()) as LiveResult | { ok: false; error: string };
      setR(
        j.ok
          ? j
          : { ok: true, status: "unverified", deadlineText: null, eligibility: [], evidence: [], sourceUrl: checkUrl, checkedAt: new Date().toISOString(), reason: j.error === "rate-limited" ? "Too many checks from your network. Try again later." : undefined },
      );
    } catch {
      setR({ ok: true, status: "unverified", deadlineText: null, eligibility: [], evidence: [], sourceUrl: checkUrl, checkedAt: new Date().toISOString(), reason: "You seem to be offline." });
    }
    setState("done");
  };

  const v = r ? VIEW[r.status] : null;
  return (
    <div className="flex flex-col gap-2">
      <div className="no-print">
        <button type="button" className="btn-secondary" onClick={run} disabled={state === "checking"}>
          {state === "checking" ? (
            <>
              <Loader2 size={18} className="animate-spin" aria-hidden /> Checking official page…
            </>
          ) : state === "done" ? (
            <>
              <RefreshCw size={18} aria-hidden /> Check again
            </>
          ) : (
            "Check live"
          )}
        </button>
      </div>
      <div aria-live="polite">
        {r && v && (
          <div className="flex flex-col gap-2 rounded-ctl border border-line p-3">
            <p className={`inline-flex items-center gap-1.5 self-start rounded-full px-3 py-1 font-medium ${v.cls}`}>
              <v.Icon size={16} aria-hidden /> {v.label}
              {r.status === "open" && r.deadlineText && <span>: deadline {r.deadlineText}</span>}
            </p>
            {r.status === "deadline-passed" && r.deadlineText && <p className="text-sm">Deadline on the page: {r.deadlineText}</p>}
            {r.reason && r.status === "unverified" && <p className="text-sm">{r.reason} Open the official page instead.</p>}
            {r.evidence.length > 0 && (
              <div className="text-sm">
                <p className="font-medium">From the page:</p>
                <ul className="flex flex-col gap-1">
                  {r.evidence.map((e) => (
                    <li key={e}>
                      <q className="italic">{e}</q>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {r.eligibility.length > 0 && (
              <div className="text-sm">
                <p className="font-medium">Eligibility the AI read on the page:</p>
                <ul className="list-disc pl-5">
                  {r.eligibility.map((e) => (
                    <li key={e}>{e}</li>
                  ))}
                </ul>
              </div>
            )}
            <p className="text-sm text-muted">
              <a href={r.sourceUrl || checkUrl} className="link" target="_blank" rel="noopener noreferrer">
                {domainOf(r.sourceUrl || checkUrl)}
              </a>{" "}
              · checked {ago(r.checkedAt)}
            </p>
            <p className="text-xs text-muted">Read by AI from the official page. Confirm before applying.</p>
          </div>
        )}
      </div>
    </div>
  );
}
