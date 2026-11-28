# Raasta UI brief and Claude Code prompt

Read after `design.md`. `design.md` owns colours, fonts and components. This file owns the **look and feel, assets and motion**. If they ever disagree, `design.md` wins on tokens and this file wins on motion and assets.

## 0. What we decided and why

| Idea | Decision | Why |
|---|---|---|
| Scrape images from inspiration sites (Dribbble, Mobbin, Behance...) | **No** | Other designers' copyrighted work. Hackathon rules forbid pre-made templates. Judges check. |
| Clone another website's design | **No. Take patterns only** (a vertical stepper, a stacked result bar), never layouts or artwork | Same rules. A recognisable clone also scores badly on originality. |
| University logos and campus photos | **Yes, official ones, fetched by the user's script from each university's own site** (section 6). Monogram badges are the fallback. | The user wants real logos and campus pictures. Used for identification with credit. |
| Each university page wearing that university's own website UI | **No** | Inconsistent, copyright risk, and it would break the one-product feel. Use a *tint* per university instead (section 3). |
| Grow-on-hover effect | **Yes.** It is called a hover scale / lift micro-interaction | Ready in `public/assets/motion.css`. |

## 1. Theme in one line

Calm, trustworthy, student-friendly: warm off-white paper, deep teal ink, one warm yellow accent, a winding path as the recurring motif. Every screen should feel like part of the same map.

Motif rules:
- The **path** (dashed line with a yellow end-dot) appears in the logo, hero, roadmap, progress bars and loading states.
- Yellow `#F2B544` is only for "the goal / you are here / the highlighted result". Never for body text.
- Rounded corners 16 to 24px, soft teal-tinted shadows, generous spacing. Nothing cramped, nothing sloppy.

## 2. Asset inventory (all original, already in `public/assets/`)

| Folder | Files | Use |
|---|---|---|
| `brand/` | `logo.svg`, `logo-mark.svg`, `favicon.svg`, `og-image.svg` | Header, favicon, link preview. Convert `og-image.svg` to a 1200x630 PNG for `<meta og:image>`. |
| `illustrations/` | `hero-path`, `empty-shortlist`, `empty-scholarships`, `empty-calculator`, `offline-error` | Landing hero and empty/error states. |
| `stages/` | `matric`, `o-level`, `class-11`, `class-12`, `a-level`, `entry-test`, `done` | Roadmap step icons and the "which class are you in" picker. |
| `fields/` | `engineering`, `computing`, `medical`, `business`, `social-sciences`, `arts-design` | Career quiz results and field cards. |
| `universities/` | one monogram badge per id in `data/universities.json` (16) | University cards, shortlist, test pages. Always load by `university.id`. |
| `patterns/` | `dots`, `grid`, `contours` | Section backgrounds via `background-image`. Keep them at low opacity. |
| `motion.css` | hover lift, link grow, button shine, badge pop, path draw, reveal | Import once in `app/globals.css`. |

Icons beyond this: use `lucide-react` (already in the stack). No other icon or image packages.

If a screen needs an illustration that is missing, **draw a new inline SVG in the same style** (2 to 3px ink stroke, flat teal/soft fills, one yellow detail). Do not download one.

## 3. Per-university feel without cloning

Each university gets a badge (monogram) and the same card layout. To make pages feel different but consistent:
- Show the badge at 56px on cards and 96px on the detail header.
- Tint only the **header strip and badge ring** with a hue from a fixed map in `lib/theme.ts`: `{ nust: teal, fast: blue, giki: amber, ... }` (the hues match the badge tints already generated). Body, buttons and text stay in Raasta colours.
- Never copy a university's real colours, crest or website layout.

## 4. Motion rules (the "grow on hover" effect)

- Cards the user can open: class `hover-lift` (rises 4px, grows 3%, teal border, soft-teal fill).
- External links, YouTube and official-site links: class `link-grow` with an `<ArrowUpRight className="arrow" />` icon. It grows 8%, washes teal, and the arrow nudges.
- Primary buttons: `btn-shine`. University badges: `badge-pop`.
- Hero and roadmap path: wrap the SVG in `.draw-path` so the line draws itself once on load. Lists and sections: `.reveal`.
- Keep durations 180 to 240ms (the path draw is 1.6s, once). Nothing loops forever.
- Already handled in the CSS: `prefers-reduced-motion` disables everything, touch screens skip hover lifts, and focus-visible shows a blue ring. Do not remove these.
- Colour on interaction must keep contrast above 4.5:1 for text (checked tokens in `design.md`).

## 5. Pages and the pattern we borrow for each

Borrow the *idea*, draw it ourselves.

| Screen | Pattern | Notes |
|---|---|---|
| Landing | One headline, one primary action (class picker), `hero-path` on the right, `contours` pattern behind | No stock photos. |
| Roadmap | Vertical stepper, "You are here" marker, milestones tagged fact/advice/derived | Use `stages/*` icons. Mobile: full width, sticky "next step" bar. |
| Quiz | One question per screen, progress bar, large tap targets | Result uses `fields/*`. |
| Calculator | Big result number, stacked bar (Matric / Inter / Test), confidence chip, "needed test %" slider | Label "estimated aggregate". Show `empty-calculator` before input. |
| My Plan | Starred shortlist cards with badge, main test, "verify on official site" link | `empty-shortlist` when empty. |
| Scholarships | Cards with status badge (Open, Closed, Couldn't verify), "checked on" date and source link | `empty-scholarships` when none. |
| Errors | `offline-error` with a retry button | Plain language, never a stack trace. |

Mobile first: design at 375px, bottom tab bar, thumb-sized buttons (min 44px).

## 6. Real university logos and campus photos

Either the human runs the script below, or Claude fetches them when the owner asks (CLAUDE.md rule 10: official site or CC/PD Wikimedia files only, never bypassing a block). The script:

```
node scripts/fetch-uni-assets.mjs
```

It reads each university's official homepage, saves the logo, favicon and banner image into `public/assets/universities-official/<id>/` (`logo-1.png`, `icon-1.png`, `banner-1.jpg`...), and writes `manifest.json` with the source URL of every file plus a Wikimedia Commons search link for freely licensed campus photos.

Human steps after running it:
1. Open each folder. Keep ONE best logo as `logo.<ext>` and ONE campus photo as `photo.<ext>`. Delete the rest. Banners are often the homepage hero and may not be a campus photo. If so, use the Commons link in the manifest and note the author and licence.
2. If a university failed (errors in the manifest), save its logo by hand from its website or press page. Leave it missing and the monogram badge is used.
3. Add a footer line: "Logos and photos belong to their respective universities and are used for identification only."
4. Credit any Commons photo in `data/README.md` (author, licence, URL).

Claude Code rules:
- `<UniBadge id/>` uses `/assets/universities-official/{id}/logo.*` if the file exists, otherwise the monogram in `/assets/universities/{id}.svg`. Never hotlink another site's image, and never generate a fake logo.
- `<UniHero id/>` uses `photo.*` with a soft teal gradient overlay so text stays readable (contrast >= 4.5:1) and falls back to the `contours` pattern.
- Show logos on a white rounded tile (never recolour or crop them), at least 40px tall, `alt="{University name} logo"`.
- Photos: `next/image`, lazy loaded, `sizes` set, no layout shift.
- Do not commit anything to `universities-official/` that was not reviewed by eye (by the human, or by Claude when the owner delegated it), and keep `credits.json` in sync with the files.

## 7. Claude Code prompt (paste this at the start of Phase 1)

```
Read CLAUDE.md, then docs/design.md and docs/ui.md.

Build the visual layer for Raasta. Rules:
1. Use ONLY the assets in public/assets (all original). Do not download, scrape
   or copy images, icons or layouts from any website. Draw missing SVGs by hand
   in the same style.
2. Import public/assets/motion.css in app/globals.css. Apply hover-lift to
   openable cards, link-grow to every external link (YouTube and official
   sites, with an ArrowUpRight icon), btn-shine to primary buttons, badge-pop
   to university badges, draw-path to the hero and roadmap SVG, reveal to
   stacked sections.
3. Create components: <Logo/>, <UniBadge id/>, <StageIcon stage/>,
   <FieldIcon field/>, <EmptyState kind/>, <ExternalLink/>, <ConfidenceChip/>.
   UniBadge shows the official logo from /assets/universities-official/{id}/
   if the file exists, else the monogram /assets/universities/{id}.svg. Tint
   the header strip from lib/theme.ts. Add <UniHero id/> for campus photos.
   Follow docs/ui.md section 6.
4. Theme: warm off-white background, deep teal primary, one yellow accent for
   goal and highlight only. Tokens come from design.md. Rounded 16-24px, soft
   teal shadows, 8px spacing scale. Mobile first at 375px, 44px tap targets.
5. Accessibility: visible focus ring, alt text or aria-label on every image,
   text contrast >= 4.5:1, respect prefers-reduced-motion.
6. Quality bar: no placeholder boxes, no lorem ipsum, no layout shift, no
   unstyled states. Every screen needs loading, empty and error states.
7. After building, run typecheck, lint and build, then screenshot the landing,
   roadmap, calculator and my-plan screens at 375px and 1280px and fix anything
   that looks cramped, misaligned or inconsistent.
Commit as "feat(ui): visual layer, assets and motion".
```
