import type { Metadata } from "next";
import { UniversityBrowser } from "@/components/UniversityBrowser";

export const metadata: Metadata = { title: "Universities" };

export default function UniversitiesPage() {
  return (
    <div className="flex flex-col gap-6">
      <header className="flex max-w-[720px] flex-col gap-2">
        <h1 className="h1">Universities</h1>
        <p className="text-muted">Merit formulas, accepted tests and eligibility notes, each with its sources and how sure we are.</p>
      </header>
      <UniversityBrowser />
    </div>
  );
}
