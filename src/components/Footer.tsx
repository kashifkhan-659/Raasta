import Link from "next/link";
import { Disclaimer } from "./Disclaimer";
import { REPORT_URL } from "@/lib/site";
import { lastResearched } from "@/lib/data";
import { formatDate } from "@/lib/format";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-line">
      <div className="mx-auto flex max-w-[1040px] flex-col gap-3 px-4 py-8 text-sm text-muted">
        <Disclaimer />
        <p>
          Data last researched {formatDate(lastResearched)}. Every number links to its source.{" "}
          <Link href="/about" className="link">
            How we check our data
          </Link>
          {REPORT_URL && (
            <>
              {" · "}
              <a href={REPORT_URL} className="link" target="_blank" rel="noopener noreferrer">
                Report a mistake
              </a>
            </>
          )}
        </p>
        <p>Built for GDG on Campus COMSATS Lahore, Problem to Product 2026. No university logos. No tracking.</p>
      </div>
    </footer>
  );
}
