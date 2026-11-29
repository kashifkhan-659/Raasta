# Raasta: Project Memory

> Claude Code: read this first every session. Append to the **Session log** at the end of each work block. Update **Decisions**, **Open questions** and **Data status** when they change. Keep it short and factual.

## Snapshot

- **What:** A web app guiding Pakistani students from Matric/O-levels to university: stage-based roadmap, career quiz, universities + tests + aggregate calculator, scholarships with AI live-check, AI summary.
- **For:** GDG on Campus COMSATS Lahore: *Problem to Product* hackathon (100% virtual, open to all students). Theme 03: Education & Future of Learning.
- **Builder:** solo developer + Claude Code. About 2 days.
- **Stack:** Next.js (App Router, TS) + Tailwind + zod + cheerio + Groq (server-side) + Vitest, deployed on Vercel. No database.

## Hackathon rules that affect code (from the official brief)

- All code written **after kickoff (26 Nov 2026, 8:00 AM PKT)**.
- **New public GitHub repo**, regular pushes every few hours. A single code dump right before the deadline is prohibited.
- **README.md** must explain what the project does, the problem it solves, the tools used, and any test login (we have none).
- **Disqualification:** old projects, copied work, **pre-made full website templates**, single-dump commits, **exposed private API keys**.
- Must have a **live link** judges can use immediately.
- Judging: Technical Execution 25 · Problem & Validation 20 · Solution & Practicality 15 · Design & Ease of Use 15 · Completeness 15 · README 10.
- Submission via the official Google Form: title + theme, problem/solution summary, live link, repo link, optional video/slides.

## Decisions (with reasons)

| # | Decision | Why |
|---|---|---|
| D1 | Name **Raasta** | Urdu for "path"; short; matches the roadmap idea |
| D2 | Start from the student's **current stage** (Class 9–10 / 11 / 12 / finished) | User request; makes the roadmap personal |
| D3 | **No signup, no DB**; profile in localStorage | User request; less to build and secure |
| D4 | Data in **JSON files** with sources + confidence | Accuracy; judges and students can check every number |
| D5 | Boards: **FBISE and Cambridge O/A-levels first**, then Punjab boards, then "Other" | User priority |
| D6 | O/A-level students **enter IBCC equivalence marks**; estimator is P2 | IBCC A* is subject-wise for 2026; exact estimate not possible from the public table |
| D7 | **Low-confidence formulas are not computable** | Wrong aggregates would mislead students |
| D8 | Groq used for (a) scholarship live-check from the **official page we fetch**, (b) summary from **our facts**. Never from model memory | Models can't browse and may hallucinate |
| D9 | Live-check only fetches `checkUrl` from data (allowlist) | Security (SSRF) |
| D10 | Standard summary fallback | Core flow must never dead-end during judging |
| D11 | No closing merits / "chances" | No verified closing-merit data |
| D12 | **Academies not listed** in MVP; YouTube only after human verification | Neutrality and accuracy (user said academies "may not add") |
| D13 | Contacts only from official pages; null otherwise | User wants email/phone, but invented contacts are harmful |
| D14 | Students enter obtained **and** total marks | Totals differ by board/year; avoids hardcoding |
| D15 | `cacheComponents` turned **off** in next.config | App is static JSON + client islands; Cache Components adds Date/Suspense rules with no benefit here |
| D16 | `GROQ_MODEL` optional, defaults to `openai/gpt-oss-120b` | Owner may only supply the key; any Groq failure falls back gracefully anyway. Confirm the model is still Production |
| D17 | Group requirements shown as info; a **mismatch** (HSSC group's soft `fields` hint doesn't include a chosen field) is shown as a warning | PRD: information, never a hard block |
| D18 | AI summary rejected (→ standard) if it contains any 2+ digit / decimal number not present in FACTS | Cheap hallucination guard on numbers |
| D19 | Live-check caches only verified results (12 h, in-memory per instance) | Transient failures shouldn't stick for 12 h |
| D20 | "Report a mistake" link built from `NEXT_PUBLIC_REPO_URL`; hidden until set | Repo URL unknown at build time |
| D21 | **GIKI computable: SSC 5 / HSSC 10 / test 85, medium confidence** | Owner sat the 2026 GIKI test and reports this split; matches a secondary guide. Official table is ambiguous (rows add to 130%). hsscBasis set to part1-or-full |
| D23 | Official logos/photos found at **build time** (next.config.ts → `NEXT_PUBLIC_UNI_ASSETS`); monogram badge otherwise | Client never requests files that don't exist; adding a reviewed `logo.png` + rebuild is enough |
| D24 | Phones get a **bottom tab bar** (Plan · Unis · Tests · Aid · About); hamburger removed; "Start over" in the header | docs/ui.md §5 (thumb reach) |
| D25 | Quiz is **one question per screen** with the path progress bar; landing class picker deep-links `/start?stage=` | docs/ui.md §5 |
| D26 | **Owner asked Claude to add official logos + campus photos** (overrides the "human runs the script" step in CLAUDE.md rule 10 / ui.md §6 for this pass). Logos: university sites via `scripts/fetch-uni-assets.mjs`; NUST, COMSATS, QAU logos from their Wikipedia files (sites returned 403, not bypassed). Photos: CC/PD Wikimedia Commons files (credited on each page) + GIKI's own banner. Every image reviewed by eye; people/watermarked shots rejected. All logos normalised to PNG (no SVG served). UET/UMT white logos on a dark tile | Owner request on 28 Nov |
| D27 | **YouTube prep links added on owner request** (revises D12 "YouTube only after human verification"): 55 playlists/videos (past papers, marathons, mock tests, lectures) from Mathsflix by Hashim Zia, PASS Education System, Physics Ka Manjan (Bilal Zia), Physics In Seconds – Ustaad Jee and Physics Wallah (India, flagged JEE/NEET syllabus), on test pages (70 links). Each link checked to resolve with matching title + channel (oEmbed, or the YouTube page when embedding is off); teaching quality not reviewed; shown with a "not endorsements, may advertise paid courses" note | Owner request on 29 Nov |
| D28 | Owner picked: **section sidebar** ("On this page", scroll-highlighted) on My Plan, university and test pages (desktop ≥1024px); **richer footer** (dark teal band, path motif, Explore + Data & trust columns); **header profile chip** (class · fields → Edit answers) + scroll shadow; **dark mode** (`data-theme`, saved via lib/profile.ts, system default, pre-paint script; print always light). Desktop nav and tab bar now switch at 1024px | Owner choice on 29 Nov |
| D22 | Unconfirmed / no-formula universities show a direct "Check the official site" link (plan row, card, university page header) | Owner request; students need somewhere to go when we can't calculate |

## Data status (as of 2026-11-28)

**Computable (high/medium):** NUST, GIKI (owner-reported split), FAST (computing/business/engineering), COMSATS, UET Lahore (ECAT), PIEAS, NED, Air (engineering/non-engineering), UMT (general), MBBS/BDS (MDCAT).
**Not computable (needs verification):** Bahria BS, PU, ITU, QAU, UMT engineering.
**No published formula (show requirements only):** LUMS, IBA.
**Contacts collected (official pages):** UET, UMT, LUMS admissions, LUMS NOP. All others null.
**Live-check enabled:** HEC Need-Based, Honhaar, LUMS NOP, IBA NTHP, GIKI aid, LUMS aid. Disabled: Benazir/Ehsaas, PEEF (no official HTML page found yet).

## Open questions

0. **Live:** https://raasta-topaz-rho.vercel.app (Vercel, auto-deploys from main; GROQ_API_KEY set; AI summary confirmed working live on 29 Nov).
1. **Build window (owner, 28 Nov):** 28 Nov 2026 8:00 PM PKT → 30 Nov 2026 8:00 PM PKT. Owner plans the "first commit" at 8 PM. The base app was built earlier on 28 Nov (13 local commits exist): confirm with organisers that this is allowed under "all code written after kickoff".
2. GIKI: confirm SSC 5 / HSSC 10 with GIKI admissions (and Part-I vs full HSSC) to raise to high.
3. NUST and UET: read the official merit pages to upgrade to high.
4. IBCC Feb-2026 rule change (compulsory subjects only for 2026+ O-levels): confirm on ibcc.edu.pk.
5. Benazir (ex-Ehsaas) scholarship: is a 2026-27 round open? Official page URL?
6. PEEF official website URL.
7. Do we add academies later? (User undecided. Default: no.)
8. HEC Need-Based `checkUrl` returns no readable text (SharePoint page). Find an HEC page with plain HTML text, or disable live-check for it.
9. Honhaar `checkUrl` (punjab.gov.pk/node/6433) still describes session 2024-25: find the current page.
10. IBA NTHP page says the form is open "7 October 2026 to 15 December 2027" (likely a typo on IBA's page). We show it verbatim.

## Gotchas learned during research

- `pmdc.org.pk` looks like a third-party guide site, **not** the official PMDC (`pmdc.pk`). It shows a 200-MCQ MDCAT; the official 2026 notice says 180.
- Many prep sites show **outdated** NUST NET patterns and UET/NUST formulas. Prefer official pages.
- Several universities use **HSSC Part-I** marks (NUST allows it; UET, PIEAS, NED use it). The calculator must ask which marks the student has.
- PIEAS uses the **test percentile**, not raw marks.
- NED does **not** use Matric (weight 0).
- LUMS deadlines are early (27 Jan 2026 for the Fall 2026 intake).
- University sites can be slow or block bots. Always time out and fall back.
- **Next 16.4 / Tailwind 4.3 / zod 4 / vitest 5.** Tailwind v4: custom classes must be `@utility`, not `@layer components`, to be `@apply`-able. `LayoutProps`/`PageProps` are generated: `typecheck` runs `next typegen` first.
- **Windows:** vitest fails ("Cannot read properties of undefined (reading 'config')") when cwd has a lowercase drive letter (`d:\`). `npm test` runs `scripts/test.mjs`, which re-spawns vitest with the true path casing.
- vitest 5 needs `@types/node` ≥ 22 (we use ^24).

## Session log

- **2026-11-28:** Research and docs prepared (PRD, architecture, design, plan, memory, data files, calculator fixtures). Next: Phase 0 in `docs/plan.md`.
- **2026-11-28 (build):** Phases 0–6 built locally in one block: scaffold, schemas/data/calculator (all fixtures pass), matching/quiz/live-check/summary (65 tests), layout + landing + about, wizard + quiz, plan, universities + calculator, tests, scholarships + live-check API, summary API + print view. Lint, typecheck and build clean. QA'd on a local prod server: sample → plan → NUST 74.23% / 77.70% for 80 ✓; wizard → plan with Pre-Medical+engineering warning ✓; no-key fallbacks for summary and live-check ✓; no horizontal overflow at 360 px on any page ✓; no console errors ✓.
  **Not done yet (needs the owner):** create the public GitHub repo and push; import into Vercel; set `GROQ_API_KEY` (+ optional `GROQ_MODEL`, `NEXT_PUBLIC_REPO_URL`); test live-check/AI summary with a real key; real student interviews (`docs/validation.md`); Phase 7 data verification pass; README live URL, screenshots, quotes, name.
- **2026-11-28 (tweaks, uncommitted):** GIKI made computable (5/10/85, D21) + data test; "Check the official site" links for unconfirmed/no-formula universities (D22); README/plan GIKI references updated; `.gitattributes` (`eol=lf`) added because the repo has mixed CRLF/LF. Lint, typecheck, 68 tests, build pass; checked in browser. **Not committed**, per owner (first commit at 8 PM). Next: owner gives Groq key → test AI paths; full UI redesign.
- **2026-11-28 (night, pushed to GitHub):** Repo live at github.com/kashifkhan-659/Raasta. Groq key in `.env.local`. AI summary works (~3 s, source "ai"); AI sometimes skips a section, so skipped sections now fall back to standard text. Live-check: LUMS NOP open (evidence ok), IBA NTHP open, GIKI open, LUMS aid ok, Honhaar not-stated, HEC unverified (no readable text). **Groq free tier rate-limits (429) after ~4 rapid calls**: one short retry added; beyond that the app falls back cleanly. Upgrade Groq tier or space out demo clicks.
- **2026-11-28 (late, UI pass):** Owner added docs/ui.md + original asset pack. Installed assets, motion.css, favicon (app/icon.svg) and OG image (PNG from og-image.svg via sharp). New `components/Visuals.tsx` (UniBadge, UniHero, StageIcon, FieldIcon, EmptyState, ExternalLink, HeroPath) and `lib/theme.ts` (per-uni tint). Restyled landing (class picker + drawing hero path), wizard/quiz icons, path-style stepper, one-question quiz, plan (badges, empty states, You-are-here timeline), uni cards/detail (tint strip, 96px badge), calculator (big number, contribution bar, slider, empty state), tests, scholarships, summary, error/404. Checked at 375 px and 1280 px, no overflow, no console errors. **Not done:** official logos/photos (owner runs `node scripts/fetch-uni-assets.mjs`, reviews, keeps `logo.*`/`photo.*`); "sciences" field icon drawn inline (pack has none).
- **2026-11-28 (night, media):** Added 15 official logos and 13 campus photos to `public/assets/universities-official/` with `credits.json`; badge tiles widen for wordmarks; detail hero shows the photo with a directional overlay and credit line; university cards get a photo banner. ITU and IBA have no free campus photo (pattern fallback). NUST photo is low-res (295px source); replace if the owner has a better licensed one.
- **2026-11-29:** Deployed on Vercel (owner). Live smoke test: all pages 200, AI summary returns source "ai". Added `youtube` to data/resources.json (zod-validated, tested) and a "Free on YouTube" section per test page, counts on /tests and the plan. README live URL filled.
- **2026-11-29:** Added Physics In Seconds – Ustaad Jee (226K, Pakistani MDCAT/ECAT/NET; teacher shown as "Sir Faraz", surname not confirmed on the channel: owner asked for "Sir Faraz Shakeel", confirm) and Physics Wallah (Indian JEE/NEET, 3 revision/marathon playlists with a syllabus note). 70 YouTube links, all re-verified.
- **2026-11-29:** UI tweaks: SectionNav, new Footer, Header chip/shadow/theme toggle, dark tokens (`--primary-fill`, `--info-fill`, `--on-accent`, `--paper`; motion.css hovers routed through tokens). Checked light/dark at 1280px and 375px.
- **2026-11-29:** README screenshots (headless Chrome via DevTools protocol, sample student, light + dark, desktop + 390px) in docs/screenshots/*.webp. Remaining owner items: interview quotes, Built by name, confirm Physics In Seconds = Sir Faraz Shakeel, submission form by 30 Nov 8 PM.
- **2026-11-29:** Submission text in docs/submission.md. Demo video: Remotion project in demo-video/ (14 scenes, real screenshots via headless Chrome, Remotion SFX), rendered to demo-video/out/raasta-demo.mp4 (1920x1080, 1:53.5, 47 MB, git-ignored). Owner to upload (YouTube unlisted / Drive) and paste the link into the form.
