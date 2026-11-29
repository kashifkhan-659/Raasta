# Raasta: Matric se university tak, one clear path

> **Live demo:** https://raasta-topaz-rho.vercel.app · **No login needed.** Tap **"Try with a sample student"** to see a full plan instantly.
> **Theme:** 03: Education & Future of Learning · GDG on Campus COMSATS Lahore, *Problem to Product* 2026

![Raasta landing page: pick your class, see the path from Matric to university](docs/screenshots/landing.webp)

<table>
  <tr>
    <td width="25%"><img src="docs/screenshots/m-plan.webp" alt="My Plan on a phone: roadmap with You are here marker and Fact tags" /></td>
    <td width="25%"><img src="docs/screenshots/m-calculator.webp" alt="Calculator on a phone: estimated aggregate 74.23% with breakdown and test score needed for 80%" /></td>
    <td width="25%"><img src="docs/screenshots/m-summary.webp" alt="AI summary on a phone, written only from the plan's facts, with print and copy buttons" /></td>
    <td width="25%"><img src="docs/screenshots/m-dark-test.webp" alt="MDCAT page in dark mode: free YouTube mock tests and marathons" /></td>
  </tr>
  <tr>
    <td align="center">My plan</td>
    <td align="center">Aggregate calculator</td>
    <td align="center">AI summary</td>
    <td align="center">Free YouTube prep (dark mode)</td>
  </tr>
</table>

<details>
<summary><strong>More screenshots (desktop)</strong></summary>

**My plan:** "On this page" sidebar, starred shortlist with official logos and estimated aggregates
![My plan on desktop](docs/screenshots/plan.webp)

**University page:** campus photo (credited), confidence badge, official site link
![NUST page](docs/screenshots/university.webp)

**Entry test page:** free past papers, marathons and mock tests on YouTube, each link checked
![NUST NET page with YouTube resources](docs/screenshots/youtube.webp)

**Dark mode:** university list with campus photos
![Universities in dark mode](docs/screenshots/dark-universities.webp)

</details>

Screenshots use the built-in sample student (Hamza, made-up marks).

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
6. **Free prep on YouTube:** each test page lists past-paper playlists, marathons and mock tests from popular coaching channels (Hashim Zia/Mathsflix, PASS Education System, Bilal Zia, Physics In Seconds/Ustaad Jee, Physics Wallah), each link checked to open and match its title.
7. **Your summary:** an AI-written plan from our verified facts (with a standard fallback), printable as a PDF.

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
data/                 universities, tests, scholarships, roadmap, careers, resources, boards (+ data/README.md)
docs/                 prd, architecture, design, ui, plan, memory, validation, screenshots
src/app/              pages: / · start · quiz · plan · universities/[id] · tests/[id] · scholarships · summary · about
src/app/api/          scholarship-check (AI live-check) · summary (AI summary with fallback)
src/components/       UI (wizard, calculator, timeline, live-check, summary view, badges…)
src/lib/              pure, tested logic: schemas, data, aggregate, matching, quiz, live-check, summary, groq
tests/fixtures/       Python-computed calculator expectations
scripts/test.mjs      vitest wrapper (fixes a Windows drive-letter casing issue)
scripts/fetch-uni-assets.mjs   run by a human: saves official logos/photos for review (docs/ui.md §6)
public/assets/        our own SVG illustrations, stage/field icons, monogram badges, patterns, motion.css
```

## Run locally

```bash
git clone https://github.com/kashifkhan-659/Raasta.git && cd Raasta
npm install
cp .env.example .env.local   # add your own GROQ_API_KEY (GROQ_MODEL optional)
npm run dev                  # http://localhost:3000
npm test                     # 71 unit tests: calculator fixtures, data integrity, matching, live-check, summary
npm run typecheck && npm run lint && npm run build
```

| Variable | Where | Notes |
|---|---|---|
| `GROQ_API_KEY` | server only | Never prefixed with `NEXT_PUBLIC_`; never committed |
| `GROQ_MODEL` | server only | Optional; defaults to `openai/gpt-oss-120b`. Pick a Production model on console.groq.com |
| `NEXT_PUBLIC_REPO_URL` | public | Enables the "Report a mistake" link (GitHub issues) |

Without a Groq key the app still works: live-check shows "couldn't verify" and the summary uses the standard template.

## How it's tested

- **Calculator:** every vector in `tests/fixtures/aggregate-vectors.json` (e.g. NUST 950/1100, 480/550, NET 140/200 → **74.23%**; 80% target needs **77.70%** in NET), plus validation, HSSC Part-I/full warnings and the reverse calculation.
- **Data integrity:** computable formulas have known weights summing to 100; low confidence is never computable; all ids resolve; every scholarship has an official source; no `pmdc.org.pk` links.
- **AI guards:** stubbed fetch/Groq tests prove that evidence not found on the page gives "couldn't verify", past dates give "deadline passed" (decided by our code), timeouts fail safely, and AI summaries with unknown ids or invented numbers are dropped.

## Security

- The Groq key lives only in server env vars. The client bundle is checked for it before each release.
- The live-check server fetches **only** `checkUrl` values stored in `data/scholarships.json`; it never accepts a URL from the browser (no SSRF).
- Fetched pages are treated as untrusted: the prompt says so, output is schema-validated, quotes must match the page, and AI text is rendered as plain text.
- Best-effort rate limits and body-size caps on both API routes. No accounts, no database, no analytics.

## Demo notes for judges

- No login or test credentials needed.
- Fastest path: Landing → **Try with a sample student** → My Plan → NUST → calculator → Scholarships → **Check live** → **Generate my summary**.
- Unconfirmed formulas show a locked calculator with the reason (try Bahria or PU). LUMS and IBA show requirements only, because they publish no formula.

## How we keep data honest

- Formulas, tests and scholarships were collected from official university, PMDC, HEC and IBCC pages wherever possible; secondary sites were used only to corroborate.
- Confidence: **Verified** = read on the official page · **Reported** = several secondary sources agree · **Unconfirmed** = conflicting or unclear (not used to calculate).
- AI never answers from memory. It only reads the official page we fetch or the facts our code computed, and its output is validated.
- Spotted a mistake? Open an issue: https://github.com/kashifkhan-659/Raasta/issues.

## Limitations

- Guidance only, not an admission guarantee. Always confirm on the official website.
- Data was last researched on 28 Nov 2026; formulas and dates change every cycle.
- No closing merits or admission chances (no verified data).
- O/A-level students enter their IBCC equivalence marks; an automatic estimator is planned.

## Built by

`<YOUR NAME>`, with AI coding assistance (Claude), as allowed by the hackathon rules.
