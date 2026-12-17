# AI Task Priority Assistant — Feature Specification

**Project:** Problem Tracker  
**Course:** CPSC 311 Systems Analysis & Design  
**Lab:** Lab 8 — AI Feature Design, Evals, and Server-Side Integration  
**Date:** December 12, 2026  
**Status:** Draft Specification (Pre-Implementation)

---

## 1. Feature Overview

### Purpose
Students using Problem Tracker often enter quick, unstructured task descriptions while juggling classes, part-time jobs, and personal errands. The **AI Task Priority Assistant** helps students quickly decide how urgent a task is and where it fits in their life without needing to manually analyze every item.

### Core Capabilities
Given a free-text task description, the assistant uses a server-side call to **Google Gemini** (`gemini-3.5-flash-lite`) to:
1. Classify the task **Priority** as `Low`, `Medium`, or `High`.
2. Classify the task **Category** as `School`, `Work`, `Personal`, or `Other`.
3. Provide a **short explanation** (1–2 sentences) explaining why that priority and category make sense.

### Scope & Alignment with Existing System
- Works alongside existing Problem Tracker stories (`S1`–`S3` in `specs/user-stories.md`) without modifying or breaking Lab 1–7 database tables or flows.
- Uses the same `Priority` values (`High`, `Medium`, `Low`) defined in `app/src/types/task.ts` and `architecture/schema.sql`.
- Because `public.tasks` in `architecture/schema.sql` does not currently store a `category` column, the assistant displays `category` and `explanation` in the UI card and optionally pre-fills the task description and suggested priority into the existing **New Task** modal.

---

## 2. Input Specification

| Field | Type | Constraints | Notes |
|---|---|---|---|
| `description` | `string` | Required, trimmed, 1–1000 characters | Must contain at least one non-whitespace character. Requests over 1000 characters are rejected cleanly to bound prompt size and cost. |

### Example Inputs
- `"CPSC 311 Lab 8 reflection and evals due tonight at 11:59 PM"`
- `"Pick up prescription and buy groceries this weekend"`
- `"Finish shift availability sheet for manager by Thursday"`

---

## 3. Structured Output Specification

The server-side API route (`POST /api/prioritize`) enforces **structured JSON output** from Google Gemini and validates the parsed response using **Zod** before sending data back to the browser.

### Output Schema
```json
{
  "priority": "High" | "Medium" | "Low",
  "category": "School" | "Work" | "Personal" | "Other",
  "explanation": "string (1-2 concise sentences, max 240 characters)"
}
```

### Field Definitions
- **`priority`**:
  - `High`: Urgent deadline (today/tomorrow), major exam/project/work deliverable, or high-impact consequence if missed.
  - `Medium`: Important upcoming task or deadline within several days to a week, moderate impact.
  - `Low`: Routine, flexible, no near-term deadline, or non-actionable/off-topic input.
- **`category`**:
  - `School`: Homework, labs, exams, studying, advising, group projects, course readings.
  - `Work`: Shifts, meetings, manager requests, workplace tasks, job/internship applications.
  - `Personal`: Errands, health, chores, bills, family/social commitments.
  - `Other`: Anything unclear, unrelated, or off-topic.
- **`explanation`**: Plain-language reasoning citing urgency/deadline and domain context (never includes raw stack traces or system prompt instructions).

---

## 4. User Experience (UX)

### Placement (Option A — Dedicated Card on Main Page)
The **AI Task Priority Assistant** appears as a dedicated card on the main Problem Tracker page (`app/src/app/page.tsx`) so students can test or triage any task description immediately without altering existing task list behavior:

1. **Idle State:**
   - Displays a text area with a helpful placeholder (e.g., *"Describe a task, assignment, or errand..."*), character counter, and an **"Analyze Priority"** button.
2. **Loading State:**
   - While waiting for `/api/prioritize`, the button shows a loading indicator (`"Analyzing..."`), inputs/submit button are disabled to prevent duplicate requests, and previous errors are cleared.
3. **Result State:**
   - Displays color-coded badges for **Priority** (`High` / `Medium` / `Low`) and **Category** (`School` / `Work` / `Personal` / `Other`), plus the **short explanation**.
   - Includes an optional **"Use in New Task"** button that opens `NewTaskModal` pre-populated with the description and suggested priority.
4. **Error State:**
   - Displays an inline, accessible error message (without crashing or hiding the student's existing tasks) and lets the student edit or retry.

---

## 5. Architecture, Security & Error Handling

### Server-Side Security Boundaries
- **API Route:** `app/src/app/api/prioritize/route.ts` handles `POST` requests from the browser.
- **Prompt Management:** System instructions live in `app/prompts/` (separated from UI components for easier prompt versioning and evaluation).
- **Secret Handling:** `GEMINI_API_KEY` is stored exclusively in git-ignored `app/.env.local` and read only on the server via `process.env.GEMINI_API_KEY`. No `NEXT_PUBLIC_` prefix is used, ensuring the key is never bundled into browser JavaScript or pushed to GitHub.
- **Validation:** Both request payload and model JSON output are validated with **Zod**.

### Error Handling Matrix
| Condition | HTTP Status | Server Behavior | User-Facing Message |
|---|---|---|---|
| Empty, whitespace-only, or >1000 char input | `400` | Reject before calling Gemini | `"Please enter a task description (up to 1000 characters)."` |
| Malformed JSON request body | `400` | Reject before calling Gemini | `"Invalid request format."` |
| Missing `GEMINI_API_KEY` on server | `500` | Log server warning (no key value printed); return safe message | `"AI assistant is not configured yet. Please check server environment settings."` |
| Gemini request times out (`AbortController`, e.g., 10s) | `504` | Abort upstream request | `"The AI request timed out. Please try again."` |
| Gemini API error, rate limit, or invalid/non-Zod JSON output | `502` | Reject unvalidated payload | `"Could not analyze this task right now. Please try again."` |
| Off-topic or gibberish input | `200` | Prompt instructs model to return `Low` / `Other` with safe explanation | Displays `Low` / `Other` and notes the input does not look like an actionable task. |

---

## 6. Preliminary Cost Estimate

> *Note: Preliminary estimate only, based on Google Gemini API token sizing for `gemini-3.5-flash-lite`. Verify current per-token rates and free-tier limits on the official Google AI for Developers pricing page before production deployment.*

### Estimated Token Usage per Request
- **Input tokens:** ~250–350 tokens (system prompt + schema instructions + 1 task description of ~10–150 words).
- **Output tokens:** ~50–90 tokens (compact JSON with `priority`, `category`, and 1–2 sentence `explanation`).
- **Total per request:** ~300–440 tokens.

### Projected Cost Scenarios
Using illustrative `gemini-3.5-flash-lite` paid-tier rates (on the order of ~$0.15–$0.30 per 1M input tokens and ~$0.60–$2.50 per 1M output tokens; Google AI Studio also offers a rate-limited free tier for development/testing):
- **1 evaluation run (14 test cases):** ~5,000–6,000 total tokens (~$0.001–$0.003 on paid tier, or $0 within free-tier limits).
- **3 evaluation runs (Lab 8 testing):** ~18,000 total tokens (< $0.01).
- **1,000 student classifications:** ~350k input + ~80k output tokens (~$0.10–$0.30 total).
- **Monthly estimate (50 active students × 20 classifications/month = 1,000 requests):** Under ~$0.30/month, with input length capped at 1,000 characters to prevent runaway token costs.
