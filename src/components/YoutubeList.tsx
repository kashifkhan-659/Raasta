import { ArrowUpRight, ListVideo, PlayCircle } from "lucide-react";
import { getYoutube } from "@/lib/data";
import { formatDate } from "@/lib/format";
import type { YoutubeLink } from "@/lib/schemas";

const GROUPS: { key: YoutubeLink["category"]; label: string }[] = [
  { key: "mock-test", label: "Mock tests" },
  { key: "marathon", label: "Marathons and EndGames" },
  { key: "past-papers", label: "Past papers, solved" },
  { key: "lectures", label: "Lectures and guides" },
];

/** Free YouTube prep for one test, grouped by type. Links were checked to resolve and match their title/channel. */
export function YoutubeList({ testId }: { testId: string }) {
  const links = getYoutube(testId);
  if (!links.length) return null;
  const checked = links.map((l) => l.verifiedOn).sort()[0];
  const channels = [...new Map(links.map((l) => [l.channelUrl, l.channel])).entries()];
  return (
    <section id="youtube" aria-labelledby="yt-h" className="flex scroll-mt-24 flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 id="yt-h" className="h2">
          Free on YouTube
        </h2>
        <p className="text-sm text-muted">
          Past papers, marathons and mock tests from popular coaching channels. Free to watch; the channels may also advertise paid courses. We checked
          each link opens and matches its title on {formatDate(checked)}. We don&apos;t review teaching quality.
        </p>
      </div>
      {GROUPS.map(({ key, label }) => {
        const items = links.filter((l) => l.category === key);
        if (!items.length) return null;
        return (
          <div key={key} className="flex flex-col gap-2">
            <h3 className="font-bold">{label}</h3>
            <ul className="grid gap-2 sm:grid-cols-2">
              {items.map((l) => (
                <li key={l.id}>
                  <a
                    href={l.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={l.youtubeTitle}
                    className="card hover-lift flex h-full items-start gap-3 p-3 sm:p-4"
                  >
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-ctl bg-danger-bg text-danger">
                      {l.kind === "playlist" ? <ListVideo size={20} aria-hidden /> : <PlayCircle size={20} aria-hidden />}
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="font-medium">{l.title}</span>
                      <span className="text-sm text-muted">
                        {l.channel} · {l.kind === "playlist" ? `playlist${l.videosAtCheck ? `, ${l.videosAtCheck} videos` : ""}` : "video"}
                      </span>
                      {l.note && <span className="mt-1 text-xs text-warning">{l.note}</span>}
                    </span>
                    <ArrowUpRight size={16} className="mt-1 shrink-0 text-primary" aria-hidden />
                    <span className="sr-only">(opens YouTube in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
      <p className="text-sm text-muted">
        Channels:{" "}
        {channels.map(([url, name], i) => (
          <span key={url}>
            {i > 0 && " · "}
            <a href={url} target="_blank" rel="noopener noreferrer" className="link">
              {name}
            </a>
          </span>
        ))}
      </p>
    </section>
  );
}
