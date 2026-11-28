import Link from "next/link";
import { EmptyState } from "@/components/Visuals";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-[560px] flex-col gap-4 py-10">
      <h1 className="h1 text-center">Page not found</h1>
      <EmptyState kind="offline" title="This path doesn't lead anywhere">
        <p>The page doesn&apos;t exist or has moved.</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn-primary">
            Go home
          </Link>
          <Link href="/universities" className="btn-secondary">
            Browse universities
          </Link>
        </div>
      </EmptyState>
    </div>
  );
}
