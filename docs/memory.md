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

## Data status (as of 2026-11-28)

**Computable (high/medium):** NUST, FAST (computing/business/engineering), COMSATS, UET Lahore (ECAT), PIEAS, NED, Air (engineering/non-engineering), UMT (general), MBBS/BDS (MDCAT).
**Not computable (needs verification):** GIKI (15% split), Bahria BS, PU, ITU, QAU, UMT engineering.
**No published formula (show requirements only):** LUMS, IBA.
**Contacts collected (official pages):** UET, UMT, LUMS admissions, LUMS NOP. All others null.
**Live-check enabled:** HEC Need-Based, Honhaar, LUMS NOP, IBA NTHP, GIKI aid, LUMS aid. Disabled: Benazir/Ehsaas, PEEF (no official HTML page found yet).

## Open questions

1. **Deadline.** The brief says submissions close **28 Nov 2026, 8:00 AM PKT**. On 28 Nov (~10:00 PKT) the user said they have 2 days. Confirm the extension with organisers and record it here.
2. GIKI: how is the non-test 15% split? (Email/call GIKI admissions.)
3. NUST and UET: read the official merit pages to upgrade to high.
4. IBCC Feb-2026 rule change (compulsory subjects only for 2026+ O-levels): confirm on ibcc.edu.pk.
5. Benazir (ex-Ehsaas) scholarship: is a 2026-27 round open? Official page URL?
6. PEEF official website URL.
7. Do we add academies later? (User undecided. Default: no.)

## Gotchas learned during research

- `pmdc.org.pk` looks like a third-party guide site, **not** the official PMDC (`pmdc.pk`). It shows a 200-MCQ MDCAT; the official 2026 notice says 180.
- Many prep sites show **outdated** NUST NET patterns and UET/NUST formulas. Prefer official pages.
- Several universities use **HSSC Part-I** marks (NUST allows it; UET, PIEAS, NED use it). The calculator must ask which marks the student has.
- PIEAS uses the **test percentile**, not raw marks.
- NED does **not** use Matric (weight 0).
- LUMS deadlines are early (27 Jan 2026 for the Fall 2026 intake).
- University sites can be slow or block bots. Always time out and fall back.

## Session log

- **2026-11-28:** Research and docs prepared (PRD, architecture, design, plan, memory, data files, calculator fixtures). Next: Phase 0 in `docs/plan.md`.
