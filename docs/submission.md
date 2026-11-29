# Submission form text

Copy each block into the matching field of the official Google Form.

## Project title

Raasta: Matric se university tak, one clear path

## Theme

03: Education & Future of Learning

## Short summary (if the field is small)

Raasta is a free, mobile-first web app that takes a Pakistani student from Matric or O-levels to university. They say which class they are in and pick a field (or take a 2-minute quiz), and get a personal roadmap, matching universities with an estimated-aggregate calculator, the entry tests to prepare (with free past papers, marathons and mock tests), scholarships checked live from official pages, and a printable AI summary. Every number shows its source and how sure we are.

## Problem

After Matric or O-levels, students must work out which field suits them, which FSc/ICS group they need, which entry test each university uses, how their aggregate is calculated, and which scholarships they qualify for. That information is spread across dozens of university pages and PDFs, and popular prep sites contradict each other. While building our dataset we found UET Lahore's merit formula listed four different ways, NUST's two ways, and a site that looks official showing a 200-MCQ MDCAT when the official 2026 PMDC notice says 180. Students who cannot afford consultants guess, and a wrong formula means a wrong test target.

## Solution

Raasta starts from where the student is (Class 9–10, 11, 12 or finished; FBISE, Punjab boards or O/A-levels) and builds one plan:

- **Roadmap** for the current and later stages, each item tagged Fact (with source) or Tip.
- **Universities** that match the chosen fields (15 universities plus MBBS/BDS) with official logos, campus photos and a shortlist of up to 6.
- **Estimated aggregate calculator** using each university's own formula, with a per-part breakdown and the reverse question: "what test score do I need for my target?" Formulas we could not confirm are locked, with the reason, instead of guessed.
- **Tests to prepare** (19 entry tests): format and subject split where an official source exists, plus 70 free YouTube past-paper playlists, marathons and mock tests from five popular channels, each link checked.
- **Scholarships, live-checked:** our server fetches only the official page stored in our data, AI extracts the deadline and status, and every quote must appear word for word on that page or the result is marked "couldn't verify".
- **AI summary** written only from the facts our code computed, number-checked, with a standard fallback, printable as a PDF.

No signup and no database: answers stay in the browser, and a share link carries stage and fields but never marks. Works on any phone, in light or dark mode.

## How it's built

Next.js 16 (App Router, TypeScript), Tailwind CSS 4, zod for every data file and AI response, Groq (server-side only) for the live check and summary, and Vitest with 71 tests, including Python-computed calculator fixtures (for example NUST 950/1100, 480/550, NET 140/200 gives 74.23%). Deployed on Vercel. Facts live in versioned JSON files with sources, a confidence level and a last-verified date. The API key never reaches the browser, and the server never fetches a URL sent by the client.

## Live link

https://raasta-topaz-rho.vercel.app (no login; tap "Try with a sample student")

## Repository

https://github.com/kashifkhan-659/Raasta

## Validation

<!-- Add 2–3 sentences from your real student interviews (initials only, with permission). See docs/validation.md. Do not submit invented quotes. -->

## Demo video

<!-- Add the link after uploading demo-video/out/raasta-demo.mp4 (YouTube unlisted or Google Drive, "anyone with the link"). -->
