# AI Task Priority Assistant — Feature Specification

**Project:** Problem Tracker  
**Course:** CPSC 311 Systems Analysis & Design  
**Lab:** Lab 8 — AI Feature Design, Evals, and Server-Side Integration  
**Date:** December 12, 2026 (Updated December 16, 2026)  
**Status:** Implemented (Verified via Vitest unit tests & 17 live evaluations in `specs/ai-eval-results.md`)

---

## 1. Feature Overview

### Purpose
Students using Problem Tracker often enter quick, unstructured task descriptions while juggling classes, part-time jobs, and personal errands. The **AI Task Priority Assistant** helps students quickly decide how urgent a task is and where it fits in their life without needing to manually analyze every item.

### Core Capabilities
Given a free-text task description, the assistant uses a server-side call to **Google Gemini** (`DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite'`, overridable via `GEMINI_MODEL`) to:
1. Classify the task **Priority** as `Low`, `Medium`, or `High`.
2. Classify the task **Category** as `School`, `Work`, `Personal`, or `Other`.
3. Provide a **short explanation** explaining why that priority and category make sense.

### Scope & Alignment with Existing System
- Works alongside existing Problem Tracker stories (`S1`–`S5` in `specs/user-stories.md`) as a standalone triage card on the main workspace (`app/src/app/page.tsx`) without modifying or writing to the `public.tasks` or `public.sub_steps` database tables.
- Uses the same `Priority` values (`High`, `Medium`, `Low`) defined in `app/src/types/task.ts` and `architecture/schema.sql`.

---

## 2. Input Specification

| Field | Type | Constraints | Notes |
|---|---|---|---|
| `description` | `string` | Required, trimmed, 1–1000 characters | Enforced both in the UI (`TaskPriorityAssistant.tsx`) and on the server via `PrioritizeRequestSchema` (Zod). Requests over 1000 characters or blank/whitespace-only inputs are rejected with HTTP `400` before calling Gemini. |

### Example Inputs
- `"CPSC 311 Lab 8 reflection and evals due tonight at 11:59 PM"`
- `"Pick up prescription and buy groceries this weekend"`
- `"Finish shift availability sheet for manager by Thursday"`

---

## 3. Structured Output Specification

The server-side API route (`POST /api/prioritize`) requests **structured JSON output** from Google Gemini (`responseMimeType: 'application/json'` and `responseSchema`) and validates the parsed response using **Zod** (`PrioritizeResponseSchema` in `app/src/utils/prioritize.ts`) before returning data to the browser.

### Output Schema
```json
{
  "priority": "High" | "Medium" | "Low",
  "category": "School" | "Work" | "Personal" | "Other",
  "explanation": "string (prompt targets < 240 chars; Zod enforces 1-300 chars)"
}
```

### Field Definitions
- **`priority`**:
  - `High`: Due today or tomorrow, urgent exam/quiz/lab/submission, or major deadline with high consequences if missed.
  - `Medium`: Important upcoming task due within several days to a week, or moderate impact without immediate emergency.
  - `Low`: Routine errand, flexible timeline, no near-term deadline, or non-actionable/off-topic text.
- **`category`**:
  - `School`: Homework, labs, exams, studying, classes, advising, group projects, readings, Canvas/university tasks.
  - `Work`: Job shifts, workplace deliverables, manager emails, schedules, job/internship applications.
  - `Personal`: Groceries, chores, health appointments, family/social plans, bills, personal errands.
  - `Other`: Unclear, off-topic, trivia/chat questions, or gibberish text.
- **`explanation`**: 1–2 concise sentences grounded in the user's input (prompt instructs under 240 characters; Zod enforces 1–300 trimmed characters).

---

## 4. User Experience (UX)

### Implemented Placement (`TaskPriorityAssistant.tsx` on `app/src/app/page.tsx`)
For signed-in students, the **AI Task Priority Assistant** renders as a dedicated card directly above the `"Today's Focus"` hero card:

1. **Idle State:**
   - Displays a textarea (`id="ai-task-description"`, `maxLength={1050}`) with a placeholder example and live character counter (`{trimmedLength}/1000`).
   - Displays an **"Analyze Priority"** submit button. When text, a result, or an error is present, a **"Clear"** button resets the input, result, and error state.
2. **Loading State:**
   - While waiting for `POST /api/prioritize`, the button shows **"Analyzing..."** and the textarea and buttons are disabled to prevent duplicate requests.
3. **Result State:**
   - Validates the HTTP response again on the client with `PrioritizeResponseSchema` and displays color-coded badges for **Priority** (`High` / `Medium` / `Low`) and **Category** (`School` / `Work` / `Personal` / `Other`), plus the **explanation** paragraph.
4. **Error State:**
   - Displays an inline `role="alert"` error box without crashing or hiding the student's tasks, allowing the student to edit or retry.

---

## 5. Architecture, Security & Error Handling

### Server-Side Security Boundaries
- **API Route:** `app/src/app/api/prioritize/route.ts` (`POST`, `dynamic = 'force-dynamic'`, `Cache-Control: no-store`).
- **Business Logic & Validation:** `app/src/utils/prioritize.ts` (`prioritizeTaskWithGemini`, `PrioritizeRequestSchema`, `PrioritizeResponseSchema`, `extractJsonText`, `parseGeminiCandidateText`, `parsePrioritizeModelOutput`).
- **Prompt Management:** `app/prompts/task-priority.ts` (`TASK_PRIORITY_PROMPT_VERSION = 'v1'`, `TASK_PRIORITY_SYSTEM_PROMPT`, `buildTaskPriorityUserPrompt`).
- **Secret Handling:** `GEMINI_API_KEY` is stored in git-ignored `app/.env.local` (and Vercel environment settings for deployment) and read only on the server via `process.env.GEMINI_API_KEY`. No `NEXT_PUBLIC_` prefix is used.

### Implemented Error Handling Matrix
| Condition | HTTP Status | Server Behavior | Returned Message |
|---|---|---|---|
| Malformed JSON request body | `400` | Reject in `route.ts` before calling Gemini | `"Invalid JSON request body."` |
| Empty or whitespace-only `description` | `400` | Reject via `PrioritizeRequestSchema` before calling Gemini | `"Please enter a task description."` |
| `description` > 1000 characters | `400` | Reject via `PrioritizeRequestSchema` before calling Gemini | `"Task description must be 1000 characters or fewer."` |
| Missing `GEMINI_API_KEY` on server | `500` | Return safe config error without printing secret | `"AI assistant is not configured on the server. Add GEMINI_API_KEY to app/.env.local and restart the dev server."` |
| Gemini `429` rate limit | `502` | Map upstream rate limit to safe message | `"AI rate limit reached. Please wait a moment and try again."` |
| Other Gemini non-OK HTTP status | `502` | Map upstream failure to safe message | `"The AI service could not analyze your task right now. Please try again."` |
| Malformed, empty, or non-Zod Gemini response | `502` | Reject unvalidated payload | `"Received an unexpected/empty response..."` or `"The AI response did not match the expected format. Please try again."` |
| Gemini request timeout (`PRIORITIZE_TIMEOUT_MS = 10000`) | `504` | Abort upstream `fetch` via `AbortController` | `"The AI request timed out. Please try again."` |
| Off-topic or gibberish input | `200` | Prompt instructs model to classify safely | Returns `Low` / `Other` with a short explanation |

---

## 6. Verification, Evaluation & Cost Estimate

### Automated Tests & Live Evaluations
- **Unit Tests:** `app/src/utils/prioritize.test.ts` runs 10 Vitest tests covering Zod input/output validation, markdown code-fence stripping, `400`/`500`/`200`/`502`/`504` handling with mocked `fetch`.
- **Evaluation Dataset & Results:** `specs/ai-eval.csv` defines 14 test cases (`E01`–`E14`). `specs/ai-eval-results.md` records **17 live evaluations** against `POST /api/prioritize` (3 initial cases on Dec 12, 2026 + all 14 `E01`–`E14` cases on Dec 16, 2026, with 15 passing overall and 2 documented failures: `E02` priority mismatch and `E03` transient `502`).

### Preliminary Cost Estimate
> *Note: Estimate based on token sizing for `gemini-3.5-flash-lite`; verify current rates on Google AI for Developers pricing before scaling.*

- **Per request:** ~250–350 input tokens + ~50–90 output tokens (~300–440 tokens total; input capped at 1,000 characters).
- **1 evaluation batch (14 cases):** ~5,000–6,000 tokens (< $0.01 on paid tier, or $0 within free-tier limits).
- **Monthly estimate (50 students × 20 requests/month = 1,000 requests):** ~350k input + ~80k output tokens (under ~$0.30/month at illustrative flash-lite rates).
