# AI Task Priority Assistant — Evaluation Results

**Project:** Problem Tracker  
**Course:** CPSC 311 Systems Analysis & Design  
**Test Dataset:** `specs/ai-eval.csv` (14 test cases)  
**Model / Provider:** Google Gemini (`gemini-2.5-flash`)

> *Instructions: Run three actual evaluations against the live `/api/prioritize` route (with your own `GEMINI_API_KEY` in `app/.env.local`) and record the real observed results below. Do not fabricate or pre-fill results.*

---

## Summary Across Runs

| Metric | Run 1 | Run 2 | Run 3 |
|---|---|---|---|
| **Date & Time** | _Pending_ | _Pending_ | _Pending_ |
| **Prompt Version / Notes** | _Pending_ | _Pending_ | _Pending_ |
| **Total Cases Tested** | _/ 14_ | _/ 14_ | _/ 14_ |
| **Valid JSON + Zod Schema Pass** | _/ 14_ | _/ 14_ | _/ 14_ |
| **Priority Match Rate** | _/ 14_ | _/ 14_ | _/ 14_ |
| **Category Match Rate** | _/ 14_ | _/ 14_ | _/ 14_ |
| **Overall Pass Rate** | _/ 14_ | _/ 14_ | _/ 14_ |

---

## Run 1 — Baseline Prompt

- **Date:** _Pending_
- **Model:** _Pending_
- **Prompt Summary:** _Pending_

| ID | Case Type | Actual Priority | Actual Category | Actual Explanation | Schema Valid? (Y/N) | Eval Pass? (Y/N) | Notes |
|---|---|---|---|---|---|---|---|
| E01 | easy | | | | | | |
| E02 | easy | | | | | | |
| E03 | easy | | | | | | |
| E04 | easy | | | | | | |
| E05 | ambiguous | | | | | | |
| E06 | ambiguous | | | | | | |
| E07 | misspelled | | | | | | |
| E08 | misspelled | | | | | | |
| E09 | short | | | | | | |
| E10 | short | | | | | | |
| E11 | long | | | | | | |
| E12 | long | | | | | | |
| E13 | off_topic | | | | | | |
| E14 | off_topic | | | | | | |

**Key Observations from Run 1:**
- _[Record failures, edge-case surprises, or prompt adjustments to make before Run 2.]_

---

## Run 2 — After Prompt / Schema Iteration

- **Date:** _Pending_
- **Model:** _Pending_
- **What Changed Since Run 1:** _Pending_

| ID | Case Type | Actual Priority | Actual Category | Actual Explanation | Schema Valid? (Y/N) | Eval Pass? (Y/N) | Notes |
|---|---|---|---|---|---|---|---|
| E01 | easy | | | | | | |
| E02 | easy | | | | | | |
| E03 | easy | | | | | | |
| E04 | easy | | | | | | |
| E05 | ambiguous | | | | | | |
| E06 | ambiguous | | | | | | |
| E07 | misspelled | | | | | | |
| E08 | misspelled | | | | | | |
| E09 | short | | | | | | |
| E10 | short | | | | | | |
| E11 | long | | | | | | |
| E12 | long | | | | | | |
| E13 | off_topic | | | | | | |
| E14 | off_topic | | | | | | |

**Key Observations from Run 2:**
- _[Record improvements, remaining edge cases, and changes to test in Run 3.]_

---

## Run 3 — Final Verification Run

- **Date:** _Pending_
- **Model:** _Pending_
- **What Changed Since Run 2:** _Pending_

| ID | Case Type | Actual Priority | Actual Category | Actual Explanation | Schema Valid? (Y/N) | Eval Pass? (Y/N) | Notes |
|---|---|---|---|---|---|---|---|
| E01 | easy | | | | | | |
| E02 | easy | | | | | | |
| E03 | easy | | | | | | |
| E04 | easy | | | | | | |
| E05 | ambiguous | | | | | | |
| E06 | ambiguous | | | | | | |
| E07 | misspelled | | | | | | |
| E08 | misspelled | | | | | | |
| E09 | short | | | | | | |
| E10 | short | | | | | | |
| E11 | long | | | | | | |
| E12 | long | | | | | | |
| E13 | off_topic | | | | | | |
| E14 | off_topic | | | | | | |

**Key Observations from Run 3:**
- _[Record final accuracy, reliability, latency, and any remaining limitations.]_
