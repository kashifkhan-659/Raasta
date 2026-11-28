import { formatDate } from "@/lib/format";
import type { Source } from "@/lib/schemas";

export const domainOf = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};

/** "Source: nu.edu.pk · official · checked 28 Nov 2026" */
export function SourceLine({ source, checked }: { source: Source | string; checked?: string }) {
  const s: { url: string; kind?: string; note?: string } = typeof source === "string" ? { url: source } : source;
  return (
    <span className="text-sm text-muted">
      Source:{" "}
      <a href={s.url} className="link break-all" target="_blank" rel="noopener noreferrer">
        {domainOf(s.url)}
      </a>
      {s.kind && ` · ${s.kind}`}
      {s.note && ` · ${s.note}`}
      {checked && ` · checked ${formatDate(checked)}`}
    </span>
  );
}

export function SourceList({ sources, checked, title = "Sources" }: { sources: (Source | string)[]; checked?: string; title?: string }) {
  if (!sources.length) return null;
  return (
    <details className="mt-3">
      <summary className="cursor-pointer text-sm text-primary">
        {title} ({sources.length}){checked && ` · last verified ${formatDate(checked)}`}
      </summary>
      <ul className="mt-2 flex flex-col gap-1 pl-1">
        {sources.map((s, i) => (
          <li key={i}>
            <SourceLine source={s} />
          </li>
        ))}
      </ul>
    </details>
  );
}
