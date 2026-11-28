# CLAUDE.md: Raasta

Raasta is a mobile-first web app that guides Pakistani students from Matric/O-levels to university. The student says where they are now, picks a field (or takes a quiz), and gets a personal roadmap, matching universities with an aggregate calculator, the entry tests to prepare, scholarships (live-checked by AI from official pages), and a printable AI summary. Built solo in about 48 hours for the GDG on Campus COMSATS Lahore "Problem to Product" hackathon.

## Read these first, in order

1. `docs/memory.md`: decisions, data status, open questions, session log. **Update it at the end of every work block.**
2. `docs/prd.md`: what to build, P0/P1/P2, non-goals, AI rules.
3. `docs/architecture.md`: stack, folders, types, calculator spec, API specs, security, tests.
4. `docs/design.md`: tokens, components, screens, copy, accessibility.
5. `docs/ui.md`: look and feel, original asset pack in `public/assets/`, hover/motion rules, the UI prompt for Phase 1.
6. `docs/plan.md`: phases, acceptance checks, commit messages, cut list.
7. `data/README.md`: data dictionary and how to verify facts.

## Commands

```bash
npm run dev        # local dev server
npm test           # vitest run (calculator, data integrity, matching, live-check, summary)
npm run typecheck  # tsc --noEmit
npm run lint
npm run build      # must pass before every push
```

## Golden rules

1. **Never invent facts.** Every number, date, formula, URL, phone or email shown to users comes from `data/*.json` with a source. Unknown stays `null` or goes in a `todo`. Do not "fill in" from memory. If you need a fact, read the official page, then update the JSON per `data/README.md`.
2. **Components never hardcode data.** Import through `lib/data.ts` only.
3. **Low confidence ⇒ not computable.** Never compute an aggregate from a formula with `computable: false` or any `null` weight.
4. **AI is grounded.** Groq only sees (a) text we fetched from a `checkUrl` in our data, or (b) a facts JSON our code built. Validate every AI output with zod. Live-check evidence must be a substring of the page text. Status is decided by server code. Always keep the non-AI fallback working.
5. **Secrets stay server-side.** `GROQ_API_KEY` only in `.env.local` (git-ignored) and Vercel env. Never `NEXT_PUBLIC_`. Never log it. Never commit `.env*` except `.env.example`.
6. **Never fetch a URL from the client.** The server fetches only allowlisted `checkUrl`s.
7. **Hackathon rules:** small, frequent commits pushed every 1–3 hours (no single dump); no pre-made full website templates; public repo; README kept current.
8. **Scope:** build P0 first. Check the cut list in `docs/plan.md` before adding anything. No accounts, no database, no "chance of admission", no academies.
9. **Copy:** "estimated aggregate", never "your merit" or "your chance". Show the disclaimer on the plan and summary.
10. **Images:** no photos of people, and never copy layouts or design artwork from other websites. Allowed: `public/assets/` (original), `lucide-react`, and university logos/campus photos in `public/assets/universities-official/<id>/` (`logo.png`, `photo.jpg`). Claude may fetch these when the owner asks, only from (a) the university's official website or (b) freely licensed (CC/PD) files on Wikimedia Commons/Wikipedia; never bypass a block (403, bot check). Review every image by eye before keeping it, convert logos to PNG (no SVG served), and record each file's source, author and licence in `credits.json` (shown on the page) and `data/README.md`. Fall back to the monogram badge if a file is missing.

## Code conventions

- TypeScript strict; no `any` in `lib/`. zod schemas in `lib/schemas.ts`; infer types from them.
- `lib/` is pure and tested (no React). UI in `src/components/` (PascalCase files). Server components by default; add `"use client"` only for interactive islands.
- localStorage access only via `lib/profile.ts`, wrapped in try/catch.
- API routes: validate the body, return `{ ok: false, error }` with the right status, no stack traces to the client.
- Tailwind classes use the design tokens, not raw hex.
- Accessibility per `docs/design.md` §8 (labels, focus, aria-live, radio semantics).

## Definition of done (every task)

- [ ] Meets the acceptance check in `docs/plan.md`
- [ ] `npm test`, `npm run typecheck`, `npm run build` pass
- [ ] Works at 360 px wide and with the keyboard
- [ ] No new hardcoded facts; sources shown where facts appear
- [ ] Committed with a clear message and pushed; live URL checked after each phase
- [ ] `docs/memory.md` session log updated

## When unsure

- About a **fact**: don't guess. Show "not confirmed", add a `todo`, note it in memory.md Open questions.
- About **scope or UX**: follow the PRD, then design.md; if still unclear, pick the simpler option and record the decision in memory.md.
- About a **library API**: check the installed version's docs. Don't assume APIs from older versions.

## Test fixtures you must pass

`tests/fixtures/aggregate-vectors.json` holds Python-computed expected results (for example NUST: SSC 950/1100, HSSC Part-I 480/550, NET 140/200 → **74.23%**; 80% target needs **77.70%** in NET). Tolerance 0.01.
