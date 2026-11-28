# Raasta: Matric se university tak, one clear path

> **Live demo:** `<ADD VERCEL URL>` · **No login needed.** Tap **"Try with a sample student"** to see a full plan instantly.
> **Theme:** 03: Education & Future of Learning · GDG on Campus COMSATS Lahore, *Problem to Product* 2026

<!-- Add a screenshot or GIF of the core flow here -->

## The problem

After Matric or O-levels, Pakistani students must work out which field fits them, which HSSC group they need, which entry tests each university accepts, how their aggregate is calculated, and which scholarships they can get. That information is spread across dozens of university pages and PDFs, and popular prep sites often contradict each other.

While building our dataset we found, for example:

- UET Lahore's formula is listed as 17/50/33 on most sources, but other sites show 30/70, 25/45/30 or 10/40/50.
- NUST's formula is mostly 75/15/10, but some pages show 50/40/10.
- The official PMDC 2026 notice says MDCAT has 180 MCQs. Some sites still show 200.

**What students told us:** `<ADD 3–5 REAL QUOTES FROM YOUR INTERVIEWS. Initials only, with permission. See docs/validation.md>`

## What Raasta does

1. **Starts where you are:** Class 9–10, 11, 12, or finished. Pakistani boards (FBISE first) or O/A-levels.
2. **Helps you pick a field:** six fields, or a 2-minute interest quiz.
3. **Builds your plan:** a roadmap of what to do at each stage, the universities that match, and the main test for each university on your shortlist.
4. **Calculates your estimated aggregate** with each university's formula, and the **test score you need** for a target aggregate.
5. **Scholarships, live-checked:** AI reads the scholarship's official page on demand and reports the deadline and status, quoting evidence from that page.
6. **Your summary:** an AI-written plan from our verified facts (with a standard fallback), printable as a PDF.

**Trust layer:** every number shows its source, a confidence badge (Verified / Reported / Unconfirmed) and the date we last checked it. Unconfirmed formulas are never used to calculate.

## Tech stack

| Part | Tools |
|---|---|
| App | Next.js (App Router) · TypeScript · Tailwind CSS |
| Validation | zod |
| AI | Groq API (server-side only) for scholarship live-check and summaries |
| Page parsing | cheerio |
| Tests | Vitest |
| Hosting | Vercel |
| Data | Versioned JSON files with sources (no database, no signup) |

## Folder structure

```
data/          universities, tests, scholarships, roadmap, careers, resources, boards (+ data/README.md)
docs/          prd, architecture, design, plan, memory, validation
src/app/       pages (landing, start, quiz, plan, universities, tests, scholarships, summary, about) and API routes
src/components UI components
src/lib/       calculator, matching, data loading, Groq client, live-check, summary
tests/         fixtures (Python-computed calculator expectations)
```

## Run locally

```bash
git clone <REPO URL> && cd raasta
npm install
cp .env.example .env.local   # add your own GROQ_API_KEY and GROQ_MODEL
npm run dev                  # http://localhost:3000
npm test
```

Without a Groq key the app still works: live-check shows "couldn't verify" and the summary uses the standard template.

## Demo notes for judges

- No login or test credentials needed.
- Fastest path: Landing → **Try with a sample student** → My Plan → NUST → calculator → Scholarships → **Check live** → **Generate my summary**.

## How we keep data honest

- Formulas, tests and scholarships were collected from official university, PMDC, HEC and IBCC pages wherever possible; secondary sites were used only to corroborate.
- Confidence: **Verified** = read on the official page · **Reported** = several secondary sources agree · **Unconfirmed** = conflicting or unclear (not used to calculate).
- AI never answers from memory. It only reads the official page we fetch or the facts our code computed, and its output is validated.
- Spotted a mistake? Open an issue: `<REPO URL>/issues`.

## Limitations

- Guidance only, not an admission guarantee. Always confirm on the official website.
- Data was last researched on 28 Nov 2026; formulas and dates change every cycle.
- No closing merits or admission chances (no verified data).
- O/A-level students enter their IBCC equivalence marks; an automatic estimator is planned.

## Built by

`<YOUR NAME>`, with AI coding assistance (Claude), as allowed by the hackathon rules.
