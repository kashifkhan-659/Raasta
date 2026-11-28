import type { Metadata } from "next";
import { ScholarshipBrowser } from "@/components/ScholarshipBrowser";

export const metadata: Metadata = { title: "Scholarships" };

export default function ScholarshipsPage() {
  return (
    <div className="flex max-w-[720px] flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h1 className="h1">Scholarships and aid</h1>
        <p className="text-muted">
          Amounts and deadlines change every cycle. Tap <strong>Check live</strong> and our server reads the official page for you, quoting what it found.
        </p>
      </header>
      <ScholarshipBrowser />
    </div>
  );
}
