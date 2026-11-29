"use client";
import Link from "next/link";
import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { fmt } from "@/lib/aggregate";
import { getCareers, getTest, getUniversities } from "@/lib/data";
import { estimateFor } from "@/lib/matching";
import type { FieldId, University } from "@/lib/schemas";
import { ConfidenceBadge } from "./ConfidenceBadge";
import { domainOf } from "./SourceLine";
import { useProfile } from "./useProfile";
import { UniBadge } from "./Visuals";
import Image from "next/image";
import { officialAsset, uniTint } from "@/lib/theme";

export function UniversityBrowser() {
  const profile = useProfile();
  const [field, setField] = useState<FieldId | "all">("all");
  const { fields } = getCareers();
  const list = getUniversities().filter((u) => field === "all" || u.fields.includes(field));

  return (
    <div className="flex flex-col gap-5">
      <fieldset>
        <legend className="mb-2 font-medium">Filter by field</legend>
        <div className="flex flex-wrap gap-2">
          {[{ id: "all" as const, name: "All" }, ...fields].map((f) => (
            <label key={f.id} className="cursor-pointer">
              <input type="radio" name="field" className="peer sr-only" checked={field === f.id} onChange={() => setField(f.id)} />
              <span className="chip min-h-11 px-4 transition-colors hover:border-primary peer-checked:border-primary peer-checked:bg-primary-fill peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary">
                {f.name}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <p className="text-sm text-muted" aria-live="polite">
        {list.length} result{list.length === 1 ? "" : "s"}
      </p>
      <ul className="grid gap-4 md:grid-cols-2">
        {list.map((u) => (
          <li key={u.id}>
            <UniversityCard u={u} estimate={profile ? bestEstimate(u, profile) : null} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function bestEstimate(u: University, p: NonNullable<ReturnType<typeof useProfile>>) {
  for (const f of u.formulas.filter((x) => x.fields.some((y) => p.fields.includes(y)))) {
    const { result } = estimateFor(p, f);
    if (result.status === "ok") return { value: result.aggregate, label: f.label };
  }
  return null;
}

export function UniversityCard({ u, estimate }: { u: University; estimate?: { value: number; label: string } | null }) {
  const testIds = [...new Set([...u.formulas.flatMap((f) => f.testIds), ...(u.testIds ?? [])])];
  const photo = officialAsset(u.id).photo;
  return (
    <Link href={`/universities/${u.id}`} className="card hover-lift relative flex h-full flex-col gap-3 overflow-hidden pt-5">
      {photo ? (
        <div aria-hidden className="relative -mx-4 -mt-5 h-28 sm:-mx-6">
          <Image src={photo} alt="" fill sizes="(min-width: 768px) 500px, 100vw" className="object-cover" />
          <div className="absolute inset-0 bg-linear-to-t from-surface via-surface/10 to-transparent" />
        </div>
      ) : (
        <span aria-hidden className="absolute inset-x-0 top-0 h-1.5" style={{ backgroundColor: uniTint(u.id).ink }} />
      )}
      <div className="flex items-start gap-3">
        <UniBadge id={u.id} name={u.name} size={56} className={`relative shadow-soft ${photo ? "-mt-10" : ""}`} />
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-bold">{u.name}</h2>
          <p className="text-sm text-muted">
            {u.city} · {u.sector}
          </p>
          <span className="mt-1 inline-block">
            <ConfidenceBadge level={u.confidence} link={false} />
          </span>
        </div>
      </div>
      <p className="flex flex-wrap gap-1.5" aria-label="Tests">
        {testIds.slice(0, 5).map((t) => (
          <span key={t} className="chip">
            {getTest(t)?.name.replace(/\s*\(.*\)$/, "") ?? t}
          </span>
        ))}
      </p>
      <p className="mt-auto flex items-center justify-between text-sm">
        {estimate ? (
          <span>
            Your estimated aggregate <strong className="rounded-full bg-accent/30 px-2 py-0.5 text-base tabular">{fmt(estimate.value)}%</strong>
          </span>
        ) : u.noFormula ? (
          <span className="text-muted">No published formula · see {domainOf(u.admissionsUrl)}</span>
        ) : u.formulas.every((f) => !f.computable) ? (
          <span className="text-warning">Formula not confirmed · check {domainOf(u.admissionsUrl)}</span>
        ) : (
          <span className="text-muted">Calculator available</span>
        )}
        <ChevronRight size={18} className="text-primary" aria-hidden />
      </p>
    </Link>
  );
}
