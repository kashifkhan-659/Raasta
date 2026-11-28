"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Logo } from "./Logo";
import { useProfile } from "./useProfile";
import { clearProfile } from "@/lib/profile";

const LINKS = [
  { href: "/plan", label: "My plan" },
  { href: "/universities", label: "Universities" },
  { href: "/tests", label: "Tests" },
  { href: "/scholarships", label: "Scholarships" },
  { href: "/about", label: "About" },
];

export function Header() {
  const [openAt, setOpenAt] = useState<string | null>(null);
  const path = usePathname();
  const open = openAt === path; // closes automatically on navigation
  const router = useRouter();
  const profile = useProfile();

  const startOver = () => {
    clearProfile();
    router.push("/start");
  };

  const nav = (cls: string) => (
    <ul className={cls}>
      {LINKS.map((l) => (
        <li key={l.href}>
          <Link
            href={l.href}
            aria-current={path.startsWith(l.href) ? "page" : undefined}
            className="block rounded-ctl px-3 py-2.5 text-ink hover:bg-primary-soft aria-[current=page]:font-bold aria-[current=page]:text-primary"
          >
            {l.label}
          </Link>
        </li>
      ))}
      {profile && (
        <li>
          <button type="button" onClick={startOver} className="block w-full rounded-ctl px-3 py-2.5 text-left text-muted hover:bg-primary-soft">
            Start over
          </button>
        </li>
      )}
    </ul>
  );

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-bg/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1040px] items-center justify-between px-4 py-2">
        <Link href="/" aria-label="Raasta home" className="rounded-ctl py-1">
          <Logo />
        </Link>
        <nav aria-label="Main" className="hidden md:block">
          {nav("flex items-center gap-1")}
        </nav>
        <button
          type="button"
          className="btn-ghost md:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpenAt(open ? null : path)}
        >
          {open ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />}
          <span>Menu</span>
        </button>
      </div>
      {open && (
        <nav id="mobile-nav" aria-label="Main menu" className="border-t border-line px-4 pb-3 md:hidden">
          {nav("flex flex-col pt-2")}
        </nav>
      )}
    </header>
  );
}
