import Link from "next/link";
import { AlertTriangle, Info, ShieldCheck } from "lucide-react";
import type { Confidence } from "@/lib/schemas";

export const CONFIDENCE = {
  high: { label: "Verified", Icon: ShieldCheck, cls: "bg-success-bg text-success", title: "Read on the official page" },
  medium: { label: "Reported", Icon: Info, cls: "bg-info-bg text-info", title: "Reported by other sites, not yet confirmed on the official page" },
  low: { label: "Unconfirmed", Icon: AlertTriangle, cls: "bg-warning-bg text-warning", title: "Sources conflict or are unclear, so we don't calculate with it" },
} as const;

export function ConfidenceBadge({ level, link = true }: { level: Confidence; link?: boolean }) {
  const { label, Icon, cls, title } = CONFIDENCE[level];
  const body = (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-sm font-medium whitespace-nowrap ${cls}`} title={title}>
      <Icon size={14} aria-hidden />
      {label}
      <span className="sr-only">: {title}</span>
    </span>
  );
  return link ? (
    <Link href="/about#confidence" className="rounded-full">
      {body}
    </Link>
  ) : (
    body
  );
}
