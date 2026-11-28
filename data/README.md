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

## University logos and campus photos

Logos and photos belong to their respective universities or photographers and are used for identification only. Logos come from each university's official website where it allowed our fetch script, otherwise from the logo file on the university's Wikipedia article. Campus photos are freely licensed (CC / public domain) files from Wikimedia Commons, except GIKI (official website). Every photo is credited on its university page. Files and sources: `public/assets/universities-official/` and `credits.json`. No photos of people.

| University | Logo source | Campus photo |
|---|---|---|
| nust | [Wikimedia Commons / Wikipedia](https://en.wikipedia.org/wiki/File:NUST_Vector.svg) | [Knowfahad, CC BY-SA 4.0](https://commons.wikimedia.org/wiki/File:NUST_MainOffice.png) |
| fast | [official website](https://nu.edu.pk/Content/images/Footer-Logo.png) | [Pakieditor, CC BY-SA 4.0](https://commons.wikimedia.org/wiki/File:FAST_Islamabad.jpg) |
| giki | [official website](https://giki.edu.pk/wp-content/uploads/2023/03/cropped-giki-logo-updated-192x192.png) | [official website](https://giki.edu.pk/wp-content/uploads/2023/03/Picture1.png) |
| comsats | [Wikimedia Commons / Wikipedia](https://commons.wikimedia.org/wiki/File:COMSATS_new_logo.jpg) | [Tahirakram, PD](https://en.wikipedia.org/wiki/File:Ciitlhr_front.jpg) |
| uet-lahore | [official website](https://uet.edu.pk/gallery/uet-lahore-white-logo.png) | [Aahmed7, CC BY-SA 4.0](https://commons.wikimedia.org/wiki/File:Mainblock2.jpg) |
| pieas | [official website](https://pieas.edu.pk/images/logo.png) | [Pakieditor, CC BY-SA 4.0](https://commons.wikimedia.org/wiki/File:PIEAS_Auditorium.jpg) |
| ned | [official website](https://www.neduet.edu.pk/logo_300x200.png) | [Syed Osaid Haq, CC BY-SA 3.0](https://commons.wikimedia.org/wiki/File:Campus_NED_Aerial_view.jpg) |
| air | [official website](https://au.edu.pk/assets/images/AULogoBlue.png) | [Atta Aslam, CC BY-SA 4.0](https://commons.wikimedia.org/wiki/File:Air_University_Main_Campus,_Islamabad.jpg) |
| umt | [official website](https://umt.edu.pk/images/umt-logo.png) | [Zahid9910, CC0](https://commons.wikimedia.org/wiki/File:UMT_Main_Campus.jpg) |
| bahria | [official website](https://bahria.edu.pk/Content/images/bu_logo.png) | [UzEE, CC BY-SA 3.0](https://commons.wikimedia.org/wiki/File:Bahria_nc_isb.jpg) |
| pu | [official website](https://pu.edu.pk/temp1/img/logo.png) | [Muhammad Dawood Jawad, CC BY-SA 4.0](https://commons.wikimedia.org/wiki/File:Punjab_University.jpg) |
| itu | [official website](https://itu.edu.pk/wp-content/uploads/2025/01/cropped-favicon-512X512-192x192.png) | none (pattern fallback) |
| qau | [Wikimedia Commons / Wikipedia](https://en.wikipedia.org/wiki/File:Quaid-i-Azam_University_logo.png) | [Izharkasi, CC BY-SA 4.0](https://commons.wikimedia.org/wiki/File:C.L_Quaid-e-Azam_University_Islamabad.jpg) |
| lums | [official website](https://lums.edu.pk/sites/default/files/inline-images/LUMS%20Logo.png) | [Osman198, CC BY-SA 4.0](https://commons.wikimedia.org/wiki/File:Syed_Babar_Ali_School_Of_Science_And_Engineering.jpg) |
| iba | [official website](https://iba.edu.pk/images-2026/logo-iba.jpg) | none (pattern fallback) |
