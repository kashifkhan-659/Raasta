"use client";
import { useEffect, useState, type ReactNode } from "react";

export type SectionItem = { id: string; label: string };

/** Desktop "On this page" sidebar: sticky, highlights the section in view. Hidden below lg (pages keep their own mobile nav). */
export function SectionNav({ items, children }: { items: SectionItem[]; children?: ReactNode }) {
  const [active, setActive] = useState(items[0]?.id);

  useEffect(() => {
    // Active = the last section whose top has scrolled above the line just under the sticky header.
    const update = () => {
      let current = items[0]?.id;
      for (const i of items) {
        const el = document.getElementById(i.id);
        if (el && el.getBoundingClientRect().top <= 140) current = i.id;
      }
      // At the very bottom, the last section wins even if it is short.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = items[items.length - 1]?.id;
      setActive(current);
    };
    const raf = requestAnimationFrame(update);
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", update);
    };
  }, [items]);

  return (
    <aside className="no-print hidden lg:block">
      <div className="sticky top-24 flex flex-col gap-5">
        <nav aria-label="On this page" className="flex flex-col gap-1">
          <p className="mb-1 px-3 text-xs font-bold tracking-wider text-muted uppercase">On this page</p>
          {items.map((i) => (
            <a
              key={i.id}
              href={`#${i.id}`}
              aria-current={active === i.id ? "location" : undefined}
              className="relative rounded-ctl px-3 py-2 text-sm text-muted transition-colors hover:bg-primary-soft hover:text-ink aria-[current=location]:bg-primary-soft aria-[current=location]:font-bold aria-[current=location]:text-primary"
            >
              {active === i.id && <span aria-hidden className="absolute top-2 bottom-2 left-0 w-1 rounded-full bg-accent" />}
              {i.label}
            </a>
          ))}
        </nav>
        {children}
      </div>
    </aside>
  );
}
