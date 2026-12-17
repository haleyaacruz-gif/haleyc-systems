# Codebase Analysis: Problem Tracker (`app/`)

This document analyzes the current source code of **Problem Tracker** in `app/`.

---

## 1. Architecture Summary (Current State)

Problem Tracker is a full-stack **Next.js (App Router)** web application built with React, TypeScript, and Tailwind CSS, backed by **Supabase** (Auth + PostgreSQL with Row Level Security) and two **server-side Next.js API Route Handlers** (`/api/quote` and `/api/prioritize`).

- **Rendering & Execution Model:** Client UI components (`page.tsx`, `AuthGate.tsx`, `MotivationQuote.tsx`, `TaskPriorityAssistant.tsx`, `TaskHero.tsx`, `TaskQueue.tsx`, `NewTaskModal.tsx`) use `'use client'`, while external third-party calls to DummyJSON and Google Gemini execute exclusively inside server-side API route handlers (`app/src/app/api/`).
- **Authentication & Persistence:** `AuthGate.tsx` manages email/password sign-in and account creation via `@supabase/supabase-js`. Authenticated users' tasks and sub-steps are stored in Supabase PostgreSQL (`public.tasks` and `public.sub_steps`) via `app/src/utils/supabaseTasks.ts` and protected by Row Level Security (`architecture/policies.sql`).
- **Testing & CI:** Automated unit tests run with **Vitest** (`npm test` runs `vitest run`, passing 45 tests across 4 files) locally and on every `push` / `pull_request` via `.github/workflows/test.yml`.

---

## 2. Technology Stack (`app/package.json`)

| Category | Package / Tool | Version in `package.json` | Purpose |
|---|---|---|---|
| Framework | `next` | `^14.2.18` | Next.js App Router, client pages, and server API route handlers |
| UI Library | `react`, `react-dom` | `^18.3.1` | Component rendering and React state/effect hooks |
| Database & Auth | `@supabase/supabase-js` | `^2.120.0` | Browser Supabase Auth and PostgreSQL CRUD queries |
| Validation | `zod` | `^4.6.7` | Request and structured AI JSON response validation |
| Language | `typescript` | `^5.6.3` | Static typing across components, utils, and API routes |
| Styling | `tailwindcss`, `postcss`, `autoprefixer` | `^3.4.15` | Utility-first styling (`tailwind.config.js`, `globals.css`) |
| Testing | `vitest` | `^2.1.5` | Unit test runner (`app/vitest.config.ts`) |

*(Note: There is no custom `next.config.js` or `next.config.mjs` file in `app/`; Next.js uses its default configuration.)*

---

## 3. Directory & File Breakdown

### App Router Pages & API Routes (`app/src/app/`)

- **`app/src/app/layout.tsx` & `globals.css`**
  - Exports `metadata` (`title: 'Problem Tracker — Today-Focused Student Planner'`) and `RootLayout` importing Tailwind styles.
- **`app/src/app/page.tsx`** (`HomePage`, `'use client'`)
  - Root controller managing `session`, `authLoading`, `tasksLoading`, `tasks`, `activeTaskId`, `isModalOpen`, and `dbError`.
  - Handles missing Supabase config fallback, loading state, `AuthGate` when signed out, and the main workspace (`MotivationQuote`, `TaskPriorityAssistant`, `TaskHero`, `TaskQueue`, `NewTaskModal`).
  - Uses optimistic UI updates with rollback on Supabase errors for sub-step toggles, task completion, and task deletion.
- **`app/src/app/api/quote/route.ts`** (`GET /api/quote`, `dynamic = 'force-dynamic'`)
  - Reads optional `?simulate=` query parameter and delegates to `fetchMotivationQuote()` in `src/utils/quote.ts`, returning `Cache-Control: no-store` responses.
- **`app/src/app/api/prioritize/route.ts`** (`POST /api/prioritize`, `dynamic = 'force-dynamic'`)
  - Parses JSON body (returning `400` on invalid JSON) and delegates to `prioritizeTaskWithGemini()` in `src/utils/prioritize.ts`, returning `Cache-Control: no-store` responses.

### Prompts (`app/prompts/`)

- **`app/prompts/task-priority.ts`**
  - Exports `TASK_PRIORITY_PROMPT_VERSION` (`'v1'`), `TASK_PRIORITY_SYSTEM_PROMPT`, and `buildTaskPriorityUserPrompt(description)` kept separate from UI and API plumbing.

### Supabase Client & Data Types (`app/src/lib/`, `app/src/types/`)

- **`app/src/lib/supabase.ts`**
  - Exports `getSupabaseClient()`, caching a browser `SupabaseClient` when `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are set, or returning `null`.
- **`app/src/types/task.ts`**
  - Defines `Priority` (`'High' | 'Medium' | 'Low'`), `TaskStatus` (`'Todo' | 'In Progress' | 'Completed'`), `SubStep`, and `Task`.

### Business Logic & API Helpers (`app/src/utils/`)

- **`app/src/utils/supabaseTasks.ts`**
  - Database row types (`DbTaskRow`, `DbSubStepRow`), input sanitizers (`sanitizeOptionalText`, `sanitizeDueDate`, `validateNonBlank`), payload builders (`buildTaskInsertPayload`, `buildSubStepInsertPayload`), mappers (`mapDbTaskToTask`, `mapDbSubStepToSubStep`), `deriveTaskStatusFromSubSteps()`, and async CRUD operations (`fetchTasksForUser`, `createTaskInDb`, `addSubStepInDb`, `toggleSubStepInDb`, `completeTaskInDb`, `deleteTaskInDb`, `seedSampleTasksInDb`).
- **`app/src/utils/storage.ts`**
  - Exports `INITIAL_SAMPLE_TASKS` (used by `seedSampleTasksInDb`), `sortTasks()`, `getDueDateStatus()`, and legacy `loadTasks()`/`saveTasks()` helpers.
- **`app/src/utils/quote.ts`**
  - Exports `fetchMotivationQuote()`, `parseDummyJsonQuote()`, and `resolveSimulationMode()` (`QUOTE_TIMEOUT_MS = 5000`, simulation restricted to `NODE_ENV === 'development'`).
- **`app/src/utils/prioritize.ts`**
  - Exports Zod schemas (`PrioritizeRequestSchema`, `PrioritizeResponseSchema`), `DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite'`, `PRIORITIZE_TIMEOUT_MS = 10000`, `MAX_TASK_DESCRIPTION_LENGTH = 1000`, `extractJsonText()`, `parseGeminiCandidateText()`, `parsePrioritizeModelOutput()`, and `prioritizeTaskWithGemini()`.

### UI Components (`app/src/components/`)

- **`AuthGate.tsx`**: Email/password Sign In and Create Account form backed by Supabase Auth.
- **`MotivationQuote.tsx`**: Fetches `/api/quote` on load and on **`New Quote`** / **`Try Again`** click.
- **`TaskPriorityAssistant.tsx`**: Textarea (`1000` char counter), **`Analyze Priority`** and **`Clear`** buttons, client-side validation, loading/error states, and Priority/Category/Explanation result card.
- **`TaskHero.tsx`**: `"Today's Focus"` card with priority/urgency badges, decomposition progress bar, `"X/Y done"` pill, `"All steps are completed!"` banner, `"Next Action"` badge, inline step adder, and complete/delete buttons.
- **`TaskQueue.tsx`**: `"Queued for Later This Week"` list with mini progress bars, **`Switch Focus`** button, and delete button.
- **`NewTaskModal.tsx`**: Modal form for adding a new assignment with title validation, loading state (`Saving...`), and error display.

### Automated Tests (`app/tests/` & `app/src/utils/*.test.ts`)

- **`app/vitest.config.ts`**: Configures Vitest in Node environment (`environment: 'node'`, `globals: true`).
- **`app/tests/task.test.ts`** (16 tests): Covers Stories S1–S3, Supabase payload/mapping helpers, and `/api/quote` logic.
- **`app/src/utils/storage.test.ts`** (7 tests): Covers `sortTasks()`, `getDueDateStatus()`, and `localStorage` fallback helpers.
- **`app/src/utils/supabaseTasks.test.ts`** (12 tests): Covers Supabase task/sub-step CRUD functions and error logging with a mocked `SupabaseClient`.
- **`app/src/utils/prioritize.test.ts`** (10 tests): Covers Zod request/response schemas, fence stripping, missing key (`500`), invalid input (`400`), valid Gemini parsing (`200`), upstream errors (`502`), and timeouts (`504`).

---

## 4. Environment Variables (`app/.env.example`)

- `NEXT_PUBLIC_SUPABASE_URL` — Public Supabase project URL (browser + client queries).
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Public/publishable Supabase key (safe for browser because RLS enforces per-user access).
- `GEMINI_API_KEY` — Server-only Google Gemini API key (read exclusively in `app/src/utils/prioritize.ts`, never prefixed with `NEXT_PUBLIC_`).
- Optional `GEMINI_MODEL` — Optional server-side model override in `prioritize.ts` (defaults to `'gemini-3.5-flash-lite'`).
