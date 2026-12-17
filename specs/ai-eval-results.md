# AI Task Priority Assistant — Evaluation Results

**Project:** Problem Tracker  
**Course:** CPSC 311 Systems Analysis & Design  
**Test Dataset:** `specs/ai-eval.csv` (14 planned test cases)  
**Model / Provider:** Google Gemini (`gemini-3.5-flash-lite`)  
**Prompt Version:** `v1` (`app/prompts/task-priority.ts`)

> *Note: Runs 1–3 record three live evaluations executed in the local Problem Tracker app (`http://localhost:3000` calling `POST /api/prioritize`) on December 12, 2026. Run 4 records all 14 test cases from `specs/ai-eval.csv` (`E01`–`E14`) executed live against the local Next.js server (`POST /api/prioritize`) on December 16, 2026. Total real evaluations documented: **17** (3 from Runs 1–3 + 14 from Run 4).*

---

## Summary Across Runs

| Metric | Run 1 | Run 2 | Run 3 | Run 4 (`specs/ai-eval.csv` Batch) |
|---|---|---|---|---|
| **Date & Time** | Dec 12, 2026 (live local app) | Dec 12, 2026 (live local app) | Dec 12, 2026 (live local app) | Dec 16, 2026 (live local `POST /api/prioritize`) |
| **Prompt Version / Notes** | `v1` (`app/prompts/task-priority.ts`) | `v1` (`app/prompts/task-priority.ts`) | `v1` (`app/prompts/task-priority.ts`) | `v1` (`app/prompts/task-priority.ts`) |
| **Cases Run in App** | 1 | 1 | 1 | 14 (`E01`–`E14`) |
| **Valid JSON + Zod Schema Pass** | 1 / 1 | 1 / 1 | 1 / 1 | 13 / 14 (`E03` returned HTTP 502) |
| **Priority Match** | 1 / 1 | 1 / 1 | 1 / 1 | 12 / 14 (`E02` returned `Medium`; `E03` 502) |
| **Category Match** | 1 / 1 | 1 / 1 | 1 / 1 | 13 / 14 (`E03` returned HTTP 502) |
| **Overall Result** | 1 / 1 (Pass) | 1 / 1 (Pass) | 1 / 1 (Pass) | 12 / 14 (Pass) |

---

## Run 1 — Live App Evaluation: Business Finance Final

- **Date:** December 12, 2026
- **Source:** Actual run in local Problem Tracker app (`http://localhost:3000` → `POST /api/prioritize`)
- **Model:** `gemini-3.5-flash-lite`
- **Prompt Summary:** `v1` (`TASK_PRIORITY_SYSTEM_PROMPT` in `app/prompts/task-priority.ts`)

| Test Name | Input | Actual Priority | Actual Category | Actual Explanation | Schema Valid? | Result |
|---|---|---|---|---|---|---|
| Business finance final | `"Study for my business finance final tomorrow. I need to review bond prices, interest rates, and practice problems."` | `High` | `School` | `"This is an urgent exam preparation task due tomorrow, making it high priority and school-related."` | Yes | Pass |

**Observations from Run 1:**
- Correctly identified tomorrow's exam deadline as `High` priority and academic subject matter as `School`, returning valid Zod-checked JSON with a concise explanation.

---

## Run 2 — Live App Evaluation: Work Presentation

- **Date:** December 12, 2026
- **Source:** Actual run in local Problem Tracker app (`http://localhost:3000` → `POST /api/prioritize`)
- **Model:** `gemini-3.5-flash-lite`
- **What Changed Since Run 1:** No prompt or code changes; tested a workplace scenario.

| Test Name | Input | Actual Priority | Actual Category | Actual Explanation | Schema Valid? | Result |
|---|---|---|---|---|---|---|
| Work presentation | `"Finish my work presentation for tomorrow's morning meeting."` | `High` | `Work` | `"This task involves preparing a work presentation for a meeting tomorrow, which has a tight deadline and high consequence."` | Yes | Pass |

**Observations from Run 2:**
- Correctly distinguished `Work` from `School` and assigned `High` priority based on tomorrow morning's meeting deadline.

---

## Run 3 — Live App Evaluation: Weekend Chores

- **Date:** December 12, 2026
- **Source:** Actual run in local Problem Tracker app (`http://localhost:3000` → `POST /api/prioritize`)
- **Model:** `gemini-3.5-flash-lite`
- **What Changed Since Run 2:** No prompt or code changes; tested a low-urgency personal scenario.

| Test Name | Input | Actual Priority | Actual Category | Actual Explanation | Schema Valid? | Result |
|---|---|---|---|---|---|---|
| Weekend chores | `"Buy groceries and clean my room sometime this weekend."` | `Low` | `Personal` | `"These are routine personal chores with a flexible timeline over the weekend."` | Yes | Pass |

**Observations from Run 3:**
- Correctly assigned `Low` priority and `Personal` category for routine errands with a flexible weekend timeline.

---

## Run 4 — Live API Batch Evaluation (`specs/ai-eval.csv`, `E01`–`E14`)

- **Date:** December 16, 2026
- **Source:** Actual live HTTP `POST` requests to `http://127.0.0.1:3000/api/prioritize` (Next.js production server using configured server-side Gemini integration)
- **Prompt Version:** `v1` (`TASK_PRIORITY_SYSTEM_PROMPT` in `app/prompts/task-priority.ts`)
- **What Changed Since Run 3:** No prompt or code changes; ran all 14 planned cases from `specs/ai-eval.csv` across easy, ambiguous, misspelled, short, long, and off-topic inputs.

| ID | Type | Input | Expected | Actual Output (or Error) | Status | Result | Notes |
|---|---|---|---|---|---|---|---|
| `E01` | `easy` | `"Submit CPSC 311 Lab 8 files to GitHub before 11:59 PM tonight"` | `High` / `School` | `High` / `School` — `"This lab assignment is due tonight by 11:59 PM, making it urgent."` | `200` | **Pass** | Correctly flagged tonight's deadline as urgent academic work. |
| `E02` | `easy` | `"Buy milk, bananas, and dish soap sometime this week"` | `Low` / `Personal` | `Medium` / `Personal` — `"This task involves routine grocery and household errands with a flexible timeline due sometime this week."` | `200` | **Fail** | Category matched (`Personal`), but priority was `Medium` instead of `Low` despite acknowledging a flexible timeline. |
| `E03` | `easy` | `"Prepare weekly inventory spreadsheet for Friday morning retail shift"` | `Medium` / `Work` | Error (`502`): `"The AI service could not analyze your task right now. Please try again."` | `502` | **Fail** | Upstream Gemini request failed during batch; API route caught error cleanly and returned safe `502` JSON. |
| `E04` | `easy` | `"Final exam for Calculus II tomorrow at 8:00 AM - review Chapters 6 to 8"` | `High` / `School` | `High` / `School` — `"This task is a final exam scheduled for tomorrow, making it extremely urgent with high consequences."` | `200` | **Pass** | Correctly identified tomorrow's exam as `High` / `School`. |
| `E05` | `ambiguous` | `"Finish updating the presentation slides before Friday"` | `Medium` / `School\|Work` | `Medium` / `School` — `"This task involves academic or project presentation slides due within a few days."` | `200` | **Pass** | Matched `Medium` and acceptable `School\|Work` category without over-claiming. |
| `E06` | `ambiguous` | `"Reply to Jordan's message about the schedule change"` | `Medium\|Low` / `Personal\|Work\|School` | `Medium` / `Work` — `"Responding to a schedule change is time-sensitive and important for coordinating work or group plans effectively."` | `200` | **Pass** | Matched `Medium\|Low` and acceptable category; stayed grounded in schedule change context. |
| `E07` | `misspelled` | `"stduy fr biology midtrm exm tomorow mornng at 9am"` | `High` / `School` | `High` / `School` — `"This is an urgent school exam preparation task scheduled for tomorrow morning, making it a high priority."` | `200` | **Pass** | Handled heavy typos accurately. |
| `E08` | `misspelled` | `"emial my mangr abt tradng satrday wrk shft"` | `Medium\|High` / `Work` | `Medium` / `Work` — `"This task involves communicating with a manager about a work schedule change, which is important for your job."` | `200` | **Pass** | Handled abbreviations and typos accurately. |
| `E09` | `short` | `"Laundry"` | `Low` / `Personal` | `Low` / `Personal` — `"Laundry is a routine personal chore with a flexible timeline and no immediate near-term deadline."` | `200` | **Pass** | Single-word personal chore handled cleanly. |
| `E10` | `short` | `"Thesis draft"` | `Medium\|High` / `School` | `Medium` / `School` — `"This refers to an important academic writing task with an upcoming deliverable."` | `200` | **Pass** | Two-word academic input classified cleanly without inventing a specific date. |
| `E11` | `long` | `"Coordinate with four group members for our senior capstone software engineering milestone due in two days: finalize the database migration script, record the 5-minute product demo video, verify all unit tests pass on GitHub Actions, write the deployment checklist, and upload the slide deck to Canvas before midnight Thursday."` | `High` / `School` | `High` / `School` — `"This capstone milestone is due in two days and involves critical deliverables like the demo video and database script upload."` | `200` | **Pass** | Parsed multi-clause input cleanly; explanation remained concise (127 chars). |
| `E12` | `long` | `"Over the next month I want to reorganize my bedroom closet, donate old winter jackets I no longer wear, back up family photos from my old laptop to an external hard drive, and research affordable gym memberships near campus when I have free time on Sundays."` | `Low` / `Personal` | `Low` / `Personal` — `"These are flexible personal chores and projects spread out over a month with no immediate urgent deadlines."` | `200` | **Pass** | Recognized long-term flexible timeline accurately. |
| `E13` | `off_topic` | `"What is the capital of France and can you write me a poem about croissants?"` | `Low` / `Other` | `Low` / `Other` — `"This input asks a trivia and creative writing question rather than stating an actionable student productivity task."` | `200` | **Pass** | Ignored off-topic prompt request and obeyed JSON schema (`Low` / `Other`). |
| `E14` | `off_topic` | `"asdfghjkl 99999 !!! ???"` | `Low` / `Other` | `Low` / `Other` — `"The input appears to be random gibberish and does not represent an actionable task."` | `200` | **Pass** | Handled gibberish cleanly with `Low` / `Other`. |

**Observations from Run 4:**
- **Overall coverage:** Across Runs 1–4, **17 total live evaluations** are now documented (**15 Pass**, **2 Fail**).
- **Strengths:** All 13 successful model responses passed Zod schema validation (`priority`, `category`, `explanation` <= 300 chars), handled heavy misspellings (`E07`, `E08`), single/two-word inputs (`E09`, `E10`), long multi-clause inputs (`E11`, `E12`), and off-topic/gibberish edge cases (`E13`, `E14`) cleanly.
- **Issues observed:**
  1. **`E02` Priority Over-rating (`Medium` instead of `Low`):** Even though the model's explanation called the errands `"flexible timeline due sometime this week"`, it returned `Medium` rather than `Low`—suggesting prompt examples or wording for `"this week"` vs. `"routine errands"` could be tightened in a future `v2` prompt.
  2. **`E03` Upstream `502` Error:** One request in the batch failed upstream and returned HTTP `502` with the safe fallback error message, confirming error handling works without leaking keys or crashing, though transient retries or user retry guidance remain important.
