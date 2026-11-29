"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSyncExternalStore } from "react";
import { ClipboardList, GraduationCap, HandCoins, Info, Map, Moon, Pencil, RotateCcw, Sun } from "lucide-react";
import { Logo } from "./Logo";
import { useProfile } from "./useProfile";
import { getRoadmap } from "@/lib/data";
import { fieldName } from "@/lib/matching";
import { clearProfile, saveTheme } from "@/lib/profile";

const LINKS = [
  { href: "/plan", label: "My plan", short: "Plan", Icon: Map },
  { href: "/universities", label: "Universities", short: "Unis", Icon: GraduationCap },
  { href: "/tests", label: "Tests", short: "Tests", Icon: ClipboardList },
  { href: "/scholarships", label: "Scholarships", short: "Aid", Icon: HandCoins },
  { href: "/about", label: "About", short: "About", Icon: Info },
];

// Small external stores: page scroll (header shadow) and the <html data-theme> attribute (toggle state).
const onScroll = (cb: () => void) => {
  window.addEventListener("scroll", cb, { passive: true });
  return () => window.removeEventListener("scroll", cb);
};
const onThemeChange = (cb: () => void) => {
  const o = new MutationObserver(cb);
  o.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => o.disconnect();
};

export function Header() {
  const path = usePathname();
  const router = useRouter();
  const profile = useProfile();
  const scrolled = useSyncExternalStore(onScroll, () => window.scrollY > 8, () => false);
  const dark = useSyncExternalStore(onThemeChange, () => document.documentElement.dataset.theme === "dark", () => false);
  const current = (href: string) => (path.startsWith(href) ? "page" : undefined);

  const startOver = () => {
    clearProfile();
    router.push("/start");
  };
  const stage = profile ? getRoadmap().stages.find((s) => s.id === profile.stage)?.label : undefined;
  const chip = profile ? [stage, profile.fields.map(fieldName).join(" + ")].filter(Boolean).join(" · ") : null;

  return (
    <>
      <header className={`sticky top-0 z-20 border-b bg-bg/90 backdrop-blur transition-shadow ${scrolled ? "border-line shadow-soft" : "border-transparent"}`}>
        <div className="mx-auto flex max-w-[1040px] items-center gap-2 px-4 py-2.5">
          <Link href="/" aria-label="Raasta home" className="mr-auto rounded-ctl py-1">
            <Logo />
          </Link>
          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {LINKS.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    aria-current={current(l.href)}
                    className="block rounded-full px-3 py-2 whitespace-nowrap text-ink transition-colors hover:bg-primary-soft aria-[current=page]:bg-primary-soft aria-[current=page]:font-bold aria-[current=page]:text-primary"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          {chip && (
            <Link
              href="/start"
              title="Edit your answers"
              className="hidden max-w-[240px] items-center gap-1.5 truncate rounded-full border border-line bg-surface px-3 py-1.5 text-sm text-muted transition-colors hover:border-primary hover:text-primary sm:inline-flex lg:hidden xl:inline-flex"
            >
              <span className="size-2 shrink-0 rounded-full bg-accent" aria-hidden />
              <span className="truncate">{chip}</span>
              <Pencil size={13} className="shrink-0" aria-hidden />
              <span className="sr-only">(edit answers)</span>
            </Link>
          )}
          <button
            type="button"
            onClick={() => saveTheme(dark ? "light" : "dark")}
            aria-pressed={dark}
            aria-label="Dark mode"
            title={dark ? "Switch to light mode" : "Switch to dark mode"}
            className="btn-ghost size-11 px-0 text-muted"
          >
            {dark ? <Sun size={18} aria-hidden /> : <Moon size={18} aria-hidden />}
          </button>
          {profile && (
            <button type="button" onClick={startOver} className="btn-ghost px-2 text-sm text-muted sm:px-3" title="Clear your answers and start again">
              <RotateCcw size={16} aria-hidden />
              <span className="sr-only sm:not-sr-only lg:sr-only xl:not-sr-only">Start over</span>
            </button>
          )}
        </div>
      </header>

      {/* Phones and tablets: thumb-reach tab bar (docs/ui.md §5). */}
      <nav aria-label="Main" className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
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
