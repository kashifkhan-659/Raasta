"use client";
import Link from "next/link";
import { EmptyState } from "@/components/Visuals";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div role="alert" className="mx-auto flex max-w-[560px] flex-col gap-4 py-10">
      <h1 className="h1 text-center">Something went wrong</h1>
      <EmptyState kind="offline" title="This page couldn't load">
        <p>Check your connection and try again. Your saved answers are safe in your browser.</p>
        <div className="flex flex-wrap justify-center gap-3">
          <button type="button" className="btn-primary btn-shine" onClick={reset}>
            Try again
          </button>
          <Link href="/" className="btn-secondary">
            Go home
          </Link>
        </div>
      </EmptyState>
    </div>
  );
}
