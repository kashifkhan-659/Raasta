# Data guide

All facts shown in Raasta come from these JSON files. Components never hardcode a number, date, formula or URL.

| File | What it holds | Used by |
|---|---|---|
| `universities.json` | Universities, merit formulas, accepted tests, eligibility notes, contacts, confidence, sources | calculator, university pages, plan, summary |
| `tests.json` | Entry tests: format, subject split, attempts, official links | test pages, plan, summary |
| `scholarships.json` | Scholarships/aid: who can apply, how, official URLs, `checkUrl` for live-check | scholarships page, plan, live-check API |
| `roadmap.json` | Stages, group requirements, milestones (fact / advice / derived) | plan timeline |
| `careers.json` | Fields of study and the interest quiz | quiz, field picker |
| `resources.json` | Free, legal study resources (official first); YouTube list (empty until curated) | test pages, plan |
| `boards.json` | Systems, boards, SSC/HSSC groups, domicile options | wizard |
| `ibcc.json` | IBCC grade → marks table (estimate-only, P2) | optional estimator |
| `../tests/fixtures/aggregate-vectors.json` | Python-computed expected results for the calculator | unit tests |

## Confidence levels

- **high**: read on the university's or authority's own page.
- **medium**: several secondary sources agree; official page not read directly.
- **low**: sources conflict or unclear. **Low-confidence formulas are never computable.**

The UI shows a badge for each level (see `docs/design.md`).

## How to verify or change a fact

1. Open the **official** page (university, PMDC, HEC, IBCC, board). Do not use prep sites as the only source.
2. Confirm the exact value. If it differs, change the JSON.
3. Add the URL to `sources` with `"kind": "official"`, raise `confidence`, set `lastVerified` (or `lastManualCheck`) to today.
4. If a formula now has all weights known and confidence is high or medium, set `"computable": true`.
5. Run `npm test`. The data test checks weights sum to 100, ids resolve and computable rules hold.
6. Commit: `data: verify <id> from official page`.

## Things that must never happen

- Inventing a number, date, phone, email or URL. Unknown stays `null` or goes in `todo`.
- Using `pmdc.org.pk` as a source. It looks like a third-party guide site, not the official PMDC (`pmdc.pk`), and it shows an outdated 200-MCQ MDCAT pattern.
- Linking pirated books or unverified YouTube videos.
- Showing closing merits or "chance of admission". We have no verified closing-merit data.
