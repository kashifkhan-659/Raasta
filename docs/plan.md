# Raasta: Build Plan (solo, about 48 hours)

Times are **relative hours (H0 = start)**, so the plan works whatever the exact deadline is. Each task ends with **commit + push** (the hackathon checks steady GitHub progress, and a single code dump before the deadline is disqualified). Vercel redeploys on every push, so **check the live URL after every phase.**

Legend: ☐ task · ✅ acceptance check · 📦 commit message

---

## Phase 0: Setup and deploy a blank app (H0–H2)

☐ Create a **public** GitHub repo `raasta`. Copy in `CLAUDE.md`, `docs/`, `data/`, `tests/fixtures/`, `README.md`, `.env.example`.
☐ `npx create-next-app@latest .` with TypeScript, App Router, Tailwind, ESLint, `src/` directory, alias `@/*`.
☐ Make sure `.gitignore` contains `.env*` and `!.env.example`, **before** creating `.env.local`.
☐ Install: `zod cheerio lucide-react` and dev `vitest`. Add scripts `test`, `typecheck`. Add the tsconfig alias `@data/*`.
☐ Import the repo into Vercel; add `GROQ_API_KEY` and `GROQ_MODEL` env vars (choose a Production model from console.groq.com/docs/models).
✅ Live URL shows the default page; `npm run build` passes locally.
📦 `chore: scaffold Next.js app and project docs`

## Phase 1: Data layer and calculator, test-first (H2–H6)

☐ `lib/schemas.ts`: zod schemas for every data file (see architecture §4) and API bodies.
☐ `lib/data.ts`: import JSON, parse, export typed getters (`getUniversities()`, `getUniversity(id)`, `getTests()`, …).
☐ `lib/aggregate.ts` + `aggregate.test.ts` from `tests/fixtures/aggregate-vectors.json`.
☐ `data.test.ts` (the integrity rules in architecture §10).
✅ `npm test` green; `npm run typecheck` clean.
📦 `feat: data schemas and tested aggregate calculator`

## Phase 2: Layout, design tokens, landing (H6–H8)

☐ Tokens in `globals.css` (design §3), DM Sans via next/font, `Header`, footer with `Disclaimer`, SVG logo.
☐ Landing page with both CTAs; `About` page (method, confidence levels, AI rules).
✅ Looks right at 360 px and 1280 px; Lighthouse accessibility ≥ 95 on landing.
📦 `feat: design tokens, layout, landing and about pages`

## Phase 3: Wizard, quiz and profile (H8–H12)

☐ `lib/profile.ts`: types, `loadProfile`/`saveProfile` (try/catch), `SAMPLE_PROFILE` (Hamza: Class 12, FBISE, Pre-Engineering, engineering + computing, marks SSC 950/1100, HSSC Part-I 480/550, NET 140/200, `isSample: true`).
☐ `/start` 4-step wizard with `Stepper`, `ChoiceCard`, `MarksInput`; "Start over".
☐ `lib/quiz.ts` + `/quiz` (from `careers.json`), result → "Use this field".
✅ Refresh keeps progress; back/next works; keyboard-only works; sample button lands on `/plan`.
📦 `feat: onboarding wizard, career quiz and profile storage`

## Phase 4: My Plan, universities and tests (H12–H18)

☐ `lib/matching.ts` + tests (3 personas).
☐ `/plan`: MilestoneTimeline, matched universities with estimates, tests to prepare, scholarship teaser, "Generate my summary" CTA.
☐ `/universities` (filters) and `/universities/[id]` with `FormulaBar`, `AggregateCalculator` (incl. required-score), notes, sources, contact.
☐ `/tests` and `/tests/[id]` (sourced facts only + resources).
✅ The full journey Landing → Wizard → Plan → University → calculator works on the **live URL** on a phone.
📦 `feat: personalised plan page` · `feat: university pages with calculator` · `feat: entry test pages` (separate commits)

**Sleep here.** A tired solo builder ships bugs.

## Phase 5: Scholarships and live-check (H22–H28)

☐ `/scholarships` list + filters.
☐ `lib/html-to-text.ts`, `lib/groq.ts`, `lib/cache.ts`, `lib/rate-limit.ts`, `lib/live-check.ts` + tests (stubbed fetch/Groq).
☐ `POST /api/scholarship-check` + `LiveCheck` component with all states.
✅ "Check live" works for the 6 items that have a `checkUrl` (or shows "couldn't verify" cleanly); no key in client bundle (search the build output for `gsk_`).
📦 `feat: scholarships page` · `feat: AI live-check of official scholarship pages`

## Phase 6: Summary (H28–H32)

☐ `lib/summary.ts`: `buildFacts`, `standardSummary`, `validateAiSummary` + tests.
☐ `POST /api/summary`; `/summary` page with SummaryView, print stylesheet, copy button.
✅ With `GROQ_API_KEY` removed locally, the standard summary still appears (fallback proven).
📦 `feat: AI summary with standard fallback and print view`

## Phase 7: Verify data, test with real students, polish (H32–H40)

☐ **Data pass** (each a separate `data:` commit). Open the official pages and upgrade or fix:
  NUST formula (ugadmissions.nust.edu.pk) · UET formula (UET portal) · GIKI 5/10 split (owner-reported; confirm with GIKI to raise to high) · Bahria BS formula · ITU per-programme · contacts for the 8 main universities (official contact pages only) · NAT pattern (nts.org.pk) · PEEF official site · Benazir scholarship current page.
☐ **Validation:** run the 5-minute interview + demo with 5–10 students; write `docs/validation.md` (real answers only). Fix the top 3 confusions you hear.
☐ **Manual QA on the live URL** (phone + desktop):
  - [ ] Sample student → plan → NUST calculator shows 74.23% and "77.70% needed for 80"
  - [ ] Fresh profile for each stage (4) and both systems (Pakistani board, O/A-levels)
  - [ ] Pre-Medical + engineering shows the group warning
  - [ ] Bahria/PU calculator disabled with reason; LUMS shows "no published formula"
  - [ ] Live-check: one success, one "couldn't verify"
  - [ ] Summary: AI and fallback
  - [ ] Print summary; 320 px width; keyboard-only; 200% zoom
  - [ ] No console errors; 404 page works
📦 `fix: …` / `data: …` / `docs: add validation interviews`

## Phase 8: README, demo, submit (H40–H46)

☐ Finish README (template provided): live link, screenshots/GIF, problem + evidence + interview highlights, stack, folder structure, setup, data method, AI rules, limitations, credits.
☐ Optional: 2-minute demo video (screen recording of the core flow) and 5 slides.
☐ Final checks: repo public; no secrets (`git log -p | grep -i gsk_` returns nothing); env vars set on Vercel; live URL works in an incognito window.
☐ Submit the Google Form: title + theme 03, problem/solution summary, live link, repo link, video/slides.
📦 `docs: final README and demo assets`

**H46–H48: buffer.** Don't start new features.

---

## Cut list (if behind, cut in this order)

1. Quiz → keep the simple field picker only.
2. Test detail pages → show test facts inside university pages.
3. Compare view and charts (P1).
4. AI summary → ship the standard summary only (still a full flow).
5. Live-check → keep the official link + last manual check date.

**Never cut:** wizard → plan → calculator → sources/confidence → deployed live link → README.

## Suggested Claude Code prompts per phase

- P1: "Read CLAUDE.md and docs/architecture.md §4–5 and §10. Implement lib/schemas.ts, lib/data.ts and lib/aggregate.ts test-first using tests/fixtures/aggregate-vectors.json. Run npm test until green, then commit."
- P3: "Read docs/design.md §5–6 and docs/prd.md P0-1/P0-2. Build the /start wizard and /quiz. Keep the profile in localStorage via lib/profile.ts. Commit when keyboard and refresh tests pass."
- P5: "Implement architecture §7 /api/scholarship-check exactly, including the evidence-substring check and server-side date logic. Write the stubbed tests first."
- After every phase: "Update docs/memory.md (decisions, gotchas, what's next) and commit."
