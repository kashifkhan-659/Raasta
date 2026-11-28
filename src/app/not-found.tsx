import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex max-w-[720px] flex-col gap-4 py-10">
      <h1 className="h1">Page not found</h1>
      <p className="text-muted">This page doesn&apos;t exist or has moved.</p>
      <div className="flex flex-wrap gap-3">
        <Link href="/" className="btn-primary">
          Go home
        </Link>
        <Link href="/universities" className="btn-secondary">
          Browse universities
        </Link>
      </div>
    </div>
  );
}
