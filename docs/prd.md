# Raasta: Product Requirements (PRD)

> **Raasta** (Urdu: "path"). *Matric se university tak, one clear path.*
> Built for **GDG on Campus COMSATS Lahore: Problem to Product** hackathon. Theme **03: Education & Future of Learning**.

## 1. Problem

Pakistani students moving from Matric/O-levels to university must answer, mostly alone:

1. Which field fits me, and which HSSC group do I need for it?
2. Which universities accept which entry test?
3. How is my aggregate calculated at each university, and what test score do I need?
4. When do I register for each test, and when do I apply?
5. Which scholarships can I get, and are they open now?

The information exists but is **scattered across dozens of university pages and PDFs**. The popular prep sites that summarise it often **contradict each other**.

### Evidence we found while researching (honest observation, not a survey)

We collected merit formulas for 15 universities (see `data/universities.json`). For the same university, popular sites published different formulas:

| University | What we found |
|---|---|
| UET Lahore | 17/50/33 (Matric/FSc/ECAT) on most sources. Others show 30/70, 25/45/30 and 10/40/50 |
| NUST | 75/15/10 (NET/FSc/Matric) on most sources. At least two pages show 50/40/10 |
| GIKI | Test 85% on the official page, but the remaining 15% is split differently on every source, and the official table adds to 130% |
| PIEAS | Official FAQ: 60/25/15. Other pages swap the Matric/FSc weights or add a 40% O/A-level slot |
| MDCAT | Official PMDC 2026 notice: 180 MCQs. A site named "pmdc.org.pk" shows 200 MCQs |
| NUST NET pattern | Many sites still show the pre-2025 pattern |

A student who trusts the wrong page calculates the wrong aggregate and sets the wrong test target. **That is the problem Raasta fixes.** Every number in Raasta links to where it came from and shows how confident we are.

### Validation still to do (required for the 20-point criterion)

Interview **5–10 real students** (Class 10–12, mixed boards) and 1–2 parents or teachers. Record answers in `docs/validation.md`. **Never invent quotes.** Use real answers only, with the person's permission, first name or initials.

Interview script (5 minutes each):
1. What class are you in, and what do you want to study?
2. How did you find out which entry tests you need? Which sites or people did you use?
3. Do you know how your aggregate is calculated at your top university? Ask them to explain it.
4. Have you ever found conflicting information? What did you do?
5. (After a 2-minute demo) What was confusing? What would you use again?

## 2. Users

| Persona | Situation | Needs |
|---|---|---|
| **Ayesha, Class 10, FBISE** | Choosing her FSc group; parents want medicine, she likes computers | Which group keeps which doors open; what each field requires |
| **Hamza, Class 12, Pre-Engineering, Punjab board** | Registering for tests | Which tests to take; his aggregate at NUST/UET/FAST; target NET score |
| **Sara, A-levels, Lahore** | Confused by IBCC equivalence | How her grades are converted; which universities and deadlines (LUMS is early) |
| **Bilal, Class 11, low-income family** | Assumes good universities are unaffordable | Scholarships he qualifies for, and when to apply (NOP, NTHP, HEC need-based) |

Primary device: **mobile phone on mobile data.** Secondary: parents on desktop.

## 3. The one core flow (must work end-to-end on the live link)

```
Landing → "Start" → 1. Where are you now? (stage)
                  → 2. Your system, board, group, domicile (optional)
                  → 3. Your goal: pick a field, or take the 2-minute quiz
                  → 4. Your marks (optional; expected marks allowed)
        → My Plan (personalised)
             • Roadmap timeline for the stages ahead
             • Matching universities: tests, formula and YOUR estimated aggregate
             • Star up to 6 universities → the main test for each, plus accepted alternatives
             • Scholarships that fit your stage and domicile
        → University page → calculator ("what NET score do I need for 80%?")
        → Scholarship card → "Check live" (AI reads the official page)
        → "Generate my summary" (AI, with standard fallback) → Print / Save as PDF
```

Also: **"Try with a sample student"** on the landing page loads a labelled demo profile so judges reach My Plan in one tap. No login.

## 4. Requirements

### P0: must ship

| ID | Requirement | Acceptance criteria |
|---|---|---|
| P0-1 | Wizard (4 steps) | Back/next on every step; progress indicator; state kept on refresh (localStorage); "Start over" |
| P0-2 | Field picker + quiz | 6 fields from `careers.json`; quiz of 8 questions gives top 2 fields with "why"; skippable |
| P0-3 | My Plan page | Shows roadmap for the current and later stages, matching universities, tests, scholarships; empty state if no profile |
| P0-4 | Aggregate calculator | Uses `lib/aggregate.ts`; passes all vectors in `tests/fixtures/aggregate-vectors.json`; shows breakdown per component; "required test score for target" with unreachable message; Part-I vs full HSSC warning; disabled with reason when `computable=false` |
| P0-5 | University list and detail | Filter by field; detail shows formulas, tests, eligibility notes, confidence badge, sources, last verified, contact or "contact not collected yet" |
| P0-6 | Test list and detail | Format and subject split only where sourced; "Pattern as of <cycle>"; official link; resources |
| P0-7 | Scholarships + live-check | List filtered by stage/domicile; "Check live" calls `/api/scholarship-check`; states: checking / open / deadline passed / not stated / couldn't verify; always shows the source link and checked time |
| P0-8 | AI summary + fallback | `/api/summary` uses Groq server-side; facts-only prompt; validated output; a standard summary when AI fails; disclaimer; printable |
| P0-9 | Trust layer | Confidence badges, source links, "last verified" on every fact; About page explaining method; "Report a mistake" link (GitHub issue) |
| P0-10 | Deployed and documented | Live Vercel URL; README meets the hackathon checklist; no secrets in the repo; regular commits |

### P1: if time allows

- Compare 2–3 universities side by side (aggregate, test, weights).
- Shareable plan link (profile encoded in the URL, no server storage).
- "How much does each component matter?" chart (formula weights) on the university page.
- Curated YouTube list (after human verification).

### P2: later

- IBCC grade → marks estimator (`ibcc.json`, labelled estimate).
- Urdu / Roman Urdu interface.
- More universities and boards; scheduled re-verification.

## 5. Non-goals (say no to these during the hackathon)

- No accounts, no database, no saving data on a server.
- No "chance of admission" and no closing merits. We have no verified closing-merit data.
- No applying to universities through Raasta.
- No academies or paid courses in the MVP (we can't verify quality, and listing them looks like endorsement).
- No hosting of PDFs or books. We only link to free, legal, official sources.
- AI never answers from its own memory about admissions. It only reads our data or the fetched official page.

## 6. AI features: rules

1. **Scholarship live-check**: the server fetches the scholarship's `checkUrl` (from our data, never from the browser), extracts text and asks Groq to extract the deadline, status and eligibility as JSON. Each answer must quote evidence from the page, and the server checks the quote really appears in the page text. If not, the status is "couldn't verify". Open or closed status is decided by the server comparing dates, not by the model.
2. **Summary**: Groq gets a JSON of facts computed by our code (aggregates, tests, milestones, scholarships). It writes a short structured plan using only those facts. Output is schema-validated, and unknown universities or tests are dropped. If anything fails, the standard template summary is shown.
3. The disclaimer is added by the UI, not by the model: *"Guidance only, not an admission guarantee. Always confirm on the official website."*

## 7. Success criteria for the hackathon (maps to judging)

| Judging criterion (points) | How Raasta earns it |
|---|---|
| Technical Execution (25) | No crashes; tested calculator; graceful AI fallback; steady commits |
| Problem & Validation (20) | Documented conflicting-formula evidence + 5–10 real interviews |
| Solution & Practicality (15) | One place, sourced numbers, reverse "required score" calculator, live-checked scholarships |
| Design & Ease of Use (15) | 4-step wizard, one primary action per screen, mobile-first, accessible |
| Completeness (15) | Core flow works end-to-end on the live link; sample-student button |
| README (10) | Purpose, problem, stack, folder structure, setup, demo notes, data method |

## 8. Risks

| Risk | Mitigation |
|---|---|
| Groq rate limit or outage during judging | Standard summary fallback; live-check falls back to "couldn't verify, open the official page" |
| University site blocks or times out the fetch | 8 s timeout; clear message; `lastManualCheck` date still shown |
| Wrong data | Confidence badges, sources, low-confidence formulas not computable, report-a-mistake link |
| Time runs out | Cut list in `docs/plan.md`. Never cut: wizard → plan → calculator → sources |
| Submission deadline | Confirm with organisers (see `docs/memory.md`) |
