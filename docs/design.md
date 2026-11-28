# Raasta: Design

## 1. Principles

1. **Trust is the feature.** Every fact shows where it came from and how sure we are. Never hide uncertainty.
2. **One next step per screen.** One primary button per screen. A first-time user should never wonder what to tap.
3. **Phone first, data-light.** Designed at 360 px wide; no photos, one font, little JavaScript.
4. **Plain words.** Write for a 15-year-old: short sentences, no jargon without a one-line explanation (aggregate, HSSC Part-I, IBCC).
5. **Calm, not salesy.** No "guaranteed", no "chance", no countdown pressure.

## 2. Brand

- **Name:** Raasta (lowercase wordmark `raasta`).
- **Logo:** inline SVG made by us. A dotted path with three milestone dots ending in a filled dot (stages → university). No university logos anywhere (trademarks).
- **Tagline:** *Matric se university tak, one clear path.*

## 3. Colour tokens (WCAG contrast checked)

| Token | Hex | Use | Contrast (checked) |
|---|---|---|---|
| `--bg` | `#FBFAF7` | page background (warm paper) | — |
| `--surface` | `#FFFFFF` | cards, inputs | — |
| `--ink` | `#16202A` | main text | 15.8:1 on bg |
| `--muted` | `#5B6672` | secondary text | 5.6:1 on bg, 5.9:1 on white |
| `--primary` | `#0E5E55` | primary buttons, links, active step | 7.6:1 on white (white text on it: 7.6:1) |
| `--primary-soft` | `#E3F1EE` | selected cards, highlights | primary text on it 6.6:1 |
| `--accent` | `#F2B544` | milestone dots, small highlights (fill only, dark text) | ink on it 9.0:1 |
| `--success` / `--success-bg` | `#1F7A3A` / `#E6F4EA` | high confidence, "open" | 5.4:1 / 4.7:1 |
| `--info` / `--info-bg` | `#1E5AA8` / `#E8F0FB` | medium confidence, info notes | 6.8:1 / 5.9:1 |
| `--warning-text` / `--warning-bg` | `#8A5A00` / `#FFF4D6` | low confidence, "verify" | 5.4:1 |
| `--danger` / `--danger-bg` | `#B42318` / `#FDECEA` | errors, "deadline passed" | 6.6:1 / 5.8:1 |
| `--border` | `#D9DDE1` | card borders (decorative) | — |
| `--border-strong` | `#8C96A0` | input borders, focus-adjacent UI | 3.0:1 (meets 3:1 for UI) |

Define these as CSS variables in `globals.css` and map them into Tailwind's theme (`@theme` in Tailwind v4, or `theme.extend.colors` in v3, whichever create-next-app installed).

**Never use colour alone.** Status always has an icon and a word as well.

## 4. Type, spacing, shape

- **Font:** DM Sans via `next/font/google` (weights 400, 500, 700). Numbers use `font-variant-numeric: tabular-nums`.
- **Scale:** 14 (captions) / 16 (body, minimum) / 18 (lead) / 22 (h3) / 28 (h2) / 36 (h1 on desktop, 30 on mobile). Line-height 1.5 for body.
- **Spacing:** 4-point grid (4, 8, 12, 16, 24, 32, 48).
- **Radius:** 12 px for cards, 10 px for buttons and inputs, full for chips.
- **Width:** reading content max 720 px; lists and grids max 1040 px.
- **Touch targets:** at least 44 × 44 px.
- **Motion:** 150–200 ms ease-out for hover and expand only; respect `prefers-reduced-motion`.

## 5. Components

| Component | Notes |
|---|---|
| `Header` | Wordmark, links: Plan, Universities, Tests, Scholarships, About. On mobile, a menu button. "Start over" when a profile exists |
| `Stepper` | "Step 2 of 4" text + 4 segments; current step announced to screen readers |
| `ChoiceCard` | Large tappable card (radio semantics) for stage, field, group; selected = `primary-soft` bg + check icon + border |
| `MarksInput` | Two number inputs "Obtained / Total" + live % hint; inline error ("Obtained can't be more than total"); `inputmode="decimal"` |
| `ConfidenceBadge` | `Verified` (success, shield-check icon) = high; `Reported` (info, info icon) = medium; `Unconfirmed` (warning, alert icon) = low. Tooltip/popover explains each level and links to About |
| `SourceLine` | "Source: nu.edu.pk · official · checked 28 Nov 2026". Domain shown, full URL in link, `rel="noopener"` |
| `FormulaBar` | Horizontal stacked bar of weights (Matric / HSSC / Test) with **text labels and %** on or beside each segment; 0% segments omitted with a note "Matric not used" |
| `AggregateCalculator` | Formula picker (if more than one) → inputs (only components with weight > 0) → big result "Estimated aggregate **74.23%**" with breakdown table → "Target aggregate" input → "You need **77.70%** in NET (≈155/200)" or "Not reachable with these marks". Result region `aria-live="polite"`. Disabled state with reason when not computable + contact/verify link |
| `UniversityCard` | Name, city, sector, field chips, test chips, ConfidenceBadge, "your estimate" if marks given |
| `TestCard` / `TestSections` | MCQs, duration, negative marking (yes/no in words), subject split as a simple table; "Pattern as of 2026" |
| `MilestoneTimeline` | Vertical timeline grouped by stage; current stage expanded; each item shows **Fact** (with SourceLine) or **Tip** label |
| `ScholarshipCard` | Name, provider, who can apply, how to apply, official link, `LiveCheck` |
| `LiveCheck` | Button "Check live" → states: *Checking official page…* (spinner) → **Open** (deadline …) / **Deadline passed** / **Not stated on page** / **Couldn't verify right now**. Each shows evidence quote(s), source domain and "checked 2 min ago". Footnote: "Read by AI from the official page. Confirm before applying." |
| `SummaryView` | Sections: headline, where you stand, next steps (numbered), test plan, university notes, scholarships, disclaimer. Label "AI summary" or "Standard summary". Buttons: Print / Save as PDF (`window.print()`), Copy text |
| `Disclaimer` | Footer and summary: "Guidance only, not an admission guarantee. Always confirm on the official website." |
| `EmptyState` | "Tell us where you are to see your plan" + Start button |
| `ErrorState` | Friendly text + retry; never a stack trace |

## 6. Screens (mobile wireframes)

### Landing `/`
```
[raasta logo]                         [Menu]
Matric se university tak,
one clear path.
Find your tests, calculate your aggregate,
and see scholarships, with sources.
[ Start, takes 2 minutes ]   (primary)
[ Try with a sample student ] (secondary)
✓ 15 universities  ✓ every number sourced  ✓ no signup
How we check our data →
```

### Wizard `/start` (step 1 of 4)
```
Step 1 of 4  ■□□□
Where are you now?
( ) Class 9–10      Matric / SSC, or O-levels
( ) Class 11        FSc / ICS / I.Com / FA Part-I, or AS
( ) Class 12        Part-II, or A2
( ) Finished Class 12
[ Next ]                       ‹ Back
```
Step 2: system (Pakistani board / O-A levels) → board dropdown (FBISE and Cambridge first) → group → domicile (optional, "only used to show scholarships").
Step 3: six field cards + link "Not sure? Take the 2-minute quiz".
Step 4: marks (optional). Toggle "These are expected marks". Skip link: "I'll add marks later".

### My Plan `/plan`
```
Your plan · Class 12 · Pre-Engineering · FBISE   [Edit]
⚠ Sample student (if demo)
[ Roadmap ] [ Universities ] [ Tests ] [ Scholarships ]   (tabs or sections)
Roadmap
 ● Class 12 (now)
   Fact · LUMS deadlines come early …   Source …
   Tip · Register for more than one test
 ○ Finished Class 12 …
Universities for Engineering + Computing      (☆ = add to shortlist)
 ★ NUST · NET · Reported         Your estimate 74.23%  ›
 ★ FAST · FAST test / SAT / NAT · Verified   Add a FAST, SAT or NAT score to estimate ›
 ☆ GIKI · GIKI test · Unconfirmed   Formula not confirmed, see why ›
Tests to prepare (your shortlist)
 NET (NUST) · FAST test (FAST) · …     Also accepted: SAT, NAT
[ Generate my summary ]  (primary, sticky on mobile)
```

### University `/universities/[id]`
```
NUST · Islamabad · public        [Reported]
Formula: [Matric 10% | HSSC 15% | Test 75%]
Uses HSSC Part-I or full · Min 60% Matric & HSSC
Calculator  … (see component)
Tests accepted: NET (pattern ›)  SAT
Notes · Sources · Last verified 28 Nov 2026
Contact: not collected yet. Use the official site ›
```

### Scholarships `/scholarships`
Filters: stage, domicile. Cards with LiveCheck. Items without `checkUrl` show "Check the official page" (no button).

### Summary `/summary`
Loading: "Writing your summary…" (skeleton). Result as in SummaryView. Print stylesheet hides nav and buttons and shows the source URLs in full.

### About `/about`
How data was collected, the three confidence levels, why we don't show "chances", AI rules, last research date, report a mistake (GitHub issue link), credits.

## 7. Copy rules

- Say "estimated aggregate", never "your merit" or "your chance".
- Say "Reported by other sites, not yet confirmed on the official page" instead of "maybe".
- Dates: "In the 2026 cycle…". Never imply next year's dates.
- Use the names universities use (NET, ECAT, MDCAT, NAT) and explain each once.
- Errors say what happened and what to do: "We couldn't reach hec.gov.pk. Open the official page ›".

## 8. Accessibility checklist

- Semantic landmarks (`header`, `main`, `nav`, `footer`); one `h1` per page.
- Every input has a visible label; errors linked with `aria-describedby`.
- Visible focus ring (2 px `--primary` + 2 px offset).
- ChoiceCards are real radio inputs (keyboard: arrow keys); quiz the same.
- Calculator result and live-check status in `aria-live="polite"` regions.
- Contrast as in the token table; status never by colour alone.
- Works at 200% zoom; no horizontal scroll at 320 px.

## 9. Don'ts

- No university logos, no stock photos of people, no celebrity images.
- No pre-made full website or landing-page templates (hackathon rule). Build our own layout. Small primitives are fine.
- No dark patterns, pop-ups or cookie walls (we store no cookies).
