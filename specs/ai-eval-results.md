# AI Task Priority Assistant — Evaluation Results

**Project:** Problem Tracker  
**Course:** CPSC 311 Systems Analysis & Design  
**Test Dataset:** `specs/ai-eval.csv` (14 planned test cases)  
**Model / Provider:** Google Gemini (`gemini-3.5-flash-lite`)  
**Prompt Version:** `v1` (`app/prompts/task-priority.ts`)

> *Note: The three runs recorded below are actual, confirmed live evaluations executed in the local Problem Tracker app (`http://localhost:3000` calling `POST /api/prioritize`) on December 12, 2026. No additional results have been invented for the remaining unrun cases in `specs/ai-eval.csv`.*

---

## Summary Across Runs

| Metric | Run 1 | Run 2 | Run 3 |
|---|---|---|---|
| **Date & Time** | Dec 12, 2026 (live local app) | Dec 12, 2026 (live local app) | Dec 12, 2026 (live local app) |
| **Prompt Version / Notes** | `v1` (`app/prompts/task-priority.ts`) | `v1` (`app/prompts/task-priority.ts`) | `v1` (`app/prompts/task-priority.ts`) |
| **Cases Run in App** | 1 | 1 | 1 |
| **Valid JSON + Zod Schema Pass** | 1 / 1 | 1 / 1 | 1 / 1 |
| **Priority Match** | 1 / 1 | 1 / 1 | 1 / 1 |
| **Category Match** | 1 / 1 | 1 / 1 | 1 / 1 |
| **Overall Result** | 1 / 1 (Pass) | 1 / 1 (Pass) | 1 / 1 (Pass) |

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

## Remaining `specs/ai-eval.csv` Cases Status

The 14-case dataset in `specs/ai-eval.csv` (`E01`–`E14`, including ambiguous, misspelled, short, long, and off-topic edge cases) has **not** yet been run as a full batch. Results for those cases are intentionally left blank rather than invented.
