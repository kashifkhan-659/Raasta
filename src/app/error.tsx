"use client";
import Link from "next/link";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div role="alert" className="flex max-w-[720px] flex-col gap-4 py-10">
      <h1 className="h1">Something went wrong</h1>
      <p className="text-muted">This page couldn&apos;t load. Your saved answers are safe in your browser.</p>
      <div className="flex flex-wrap gap-3">
        <button type="button" className="btn-primary" onClick={reset}>
          Try again
        </button>
        <Link href="/" className="btn-secondary">
          Go home
        </Link>
      </div>
    </div>
  );
}
