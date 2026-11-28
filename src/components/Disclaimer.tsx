import { Info } from "lucide-react";

export const DISCLAIMER = "Guidance only, not an admission guarantee. Always confirm on the official website.";

export function Disclaimer({ className = "" }: { className?: string }) {
  return (
    <p className={`flex items-start gap-2 text-sm text-muted ${className}`}>
      <Info size={16} className="mt-0.5 shrink-0" aria-hidden />
      <span>{DISCLAIMER}</span>
    </p>
  );
}
