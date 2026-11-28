"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ClipboardList, GraduationCap, HandCoins, Info, Map, RotateCcw } from "lucide-react";
import { Logo } from "./Logo";
import { useProfile } from "./useProfile";
import { clearProfile } from "@/lib/profile";

const LINKS = [
  { href: "/plan", label: "My plan", short: "Plan", Icon: Map },
  { href: "/universities", label: "Universities", short: "Unis", Icon: GraduationCap },
  { href: "/tests", label: "Tests", short: "Tests", Icon: ClipboardList },
  { href: "/scholarships", label: "Scholarships", short: "Aid", Icon: HandCoins },
  { href: "/about", label: "About", short: "About", Icon: Info },
];

export function Header() {
  const path = usePathname();
  const router = useRouter();
  const profile = useProfile();
  const current = (href: string) => (path.startsWith(href) ? "page" : undefined);

  const startOver = () => {
    clearProfile();
    router.push("/start");
  };

  return (
    <>
      <header className="sticky top-0 z-20 border-b border-line bg-bg/90 backdrop-blur">
        <div className="mx-auto flex max-w-[1040px] items-center justify-between gap-3 px-4 py-2.5">
          <Link href="/" aria-label="Raasta home" className="rounded-ctl py-1">
            <Logo />
          </Link>
          <nav aria-label="Main" className="hidden md:block">
            <ul className="flex items-center gap-1">
              {LINKS.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    aria-current={current(l.href)}
                    className="block rounded-full px-4 py-2 text-ink transition-colors hover:bg-primary-soft aria-[current=page]:bg-primary-soft aria-[current=page]:font-bold aria-[current=page]:text-primary"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          {profile && (
            <button type="button" onClick={startOver} className="btn-ghost text-sm text-muted">
              <RotateCcw size={16} aria-hidden /> Start over
            </button>
          )}
        </div>
      </header>

      {/* Phones: thumb-reach tab bar (docs/ui.md §5). */}
      <nav aria-label="Main" className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
        <ul className="grid grid-cols-5">
          {LINKS.map(({ href, short, label, Icon }) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={current(href)}
                aria-label={label}
                className="group flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs text-muted aria-[current=page]:font-bold aria-[current=page]:text-primary"
              >
                <span className="flex h-7 w-12 items-center justify-center rounded-full transition-colors group-aria-[current=page]:bg-primary-soft">
                  <Icon size={20} aria-hidden />
                </span>
                {short}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
