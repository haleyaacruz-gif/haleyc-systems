# Data Flow Analysis: Problem Tracker (`app/`)

This document traces how data moves through the current `app/` implementation across Supabase Auth, Supabase PostgreSQL, the server-side `/api/quote` route, and the server-side `/api/prioritize` AI route.

---

## 1. Where Data Lives Now

- **Primary Runtime Store:** React state (`session`, `tasks`, `activeTaskId`, `isModalOpen`, `dbError`) in `HomePage` (`app/src/app/page.tsx`).
- **Cloud Persistence Store:** **Supabase PostgreSQL** tables `public.tasks` and `public.sub_steps` (`architecture/schema.sql`), accessed through `app/src/lib/supabase.ts` and `app/src/utils/supabaseTasks.ts` and isolated per user by **Row Level Security (RLS)** (`architecture/policies.sql`).
- **Server-Side Secrets & Configuration:** `app/.env.local` (git-ignored) holds `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and server-only `GEMINI_API_KEY` (plus optional `GEMINI_MODEL`).
- **Legacy / Shared Utilities (`app/src/utils/storage.ts`):** Runtime task persistence no longer reads or writes `window.localStorage`, though `storage.ts` still supplies `INITIAL_SAMPLE_TASKS`, `sortTasks()`, `getDueDateStatus()`, and legacy `loadTasks`/`saveTasks` functions covered by unit tests.

---

## 2. Core Data Flows in the Current Application

### Flow A: Authentication & Initial Hydration
1. **Browser Request:** The user visits the deployed app (or `http://localhost:3000`).
2. **Supabase Client Check:** `HomePage` calls `getSupabaseClient()`. If `NEXT_PUBLIC_SUPABASE_URL` or `NEXT_PUBLIC_SUPABASE_ANON_KEY` is missing, it renders a configuration notice screen.
3. **Session Resolution:** `HomePage` subscribes to `supabase.auth.onAuthStateChange` and calls `supabase.auth.getSession()`. While resolving, it displays `"Loading Problem Tracker..."`.
4. **Auth Gate (`AuthGate.tsx`):** If `session` is `null`, `AuthGate` renders Sign In / Create Account tabs calling `supabase.auth.signInWithPassword` or `supabase.auth.signUp`.
5. **Load User Tasks (`fetchTasksForUser`):** Once `userId` is present, `HomePage` queries `tasks` joined with `sub_steps` (`select` ordered by `created_at desc`), sorts child sub-steps by `step_order` and `created_at`, runs `sortTasks(loaded)`, and sets `activeTaskId` to the top sorted task.

### Flow B: Creating a New Assignment
1. User clicks **`+ New Assignment`**, opening `NewTaskModal` (`app/src/components/NewTaskModal.tsx`).
2. `handleSubmit` trims fields and validates `title.trim()` (error: `'Please enter a task title.'`).
3. `HomePage.handleAddTask` calls `createTaskInDb(supabase, session.user.id, data)`, which uses `buildTaskInsertPayload` to sanitize optional strings/dates (`""` → `null`) and inserts into `public.tasks` with `user_id = session.user.id` and `status = 'Todo'`.
4. On success, `HomePage` prepends the returned `Task`, re-sorts with `sortTasks`, updates `activeTaskId` if the new task ranks first, and closes the modal. On failure, `NewTaskModal` remains open and displays the error.

### Flow C: Sorting & Determining "Today's Focus"
Whenever `tasks` are rendered, `sortTasks(tasks)` in `app/src/utils/storage.ts` orders tasks by:
1. **Completion Status:** Incomplete tasks precede completed tasks (`status === 'Completed'` or all `subSteps` completed).
2. **Priority Weight & Due Date Urgency:** Uses `PRIORITY_WEIGHT` (`High: 3`, `Medium: 2`, `Low: 1`) combined with `dueDate` order when priorities differ (`priorityDiff * 2 - (timeDiff > 0 ? 1 : -1)`), earlier `dueDate` when priorities match, tasks with a `dueDate` before tasks without one, and newer `createdAt` as tie-breaker.
3. **Due-Date Badges:** `TaskHero` and `TaskQueue` call `getDueDateStatus(task.dueDate)` to display `"No due date"`, `"Overdue by ..."`, `"Due Today"`, `"Due Tomorrow (11:59 PM)"`, `"Due in X days"`, or `"Due Mon D"`.

### Flow D: Updating Assignments & Sub-Steps in Supabase
- **Add Sub-Step (`handleAddSubStep` → `addSubStepInDb`):** `TaskHero` validates non-blank step text (`'Please enter a step description.'`), calculates `nextOrder`, inserts into `public.sub_steps` with both `task_id` and `user_id`, and updates React state including `deriveTaskStatusFromSubSteps`.
- **Toggle Sub-Step (`handleToggleSubStep` → `toggleSubStepInDb`):** Optimistically flips `step.isCompleted` and updates `status` (`Todo` / `In Progress` / `Completed` via `deriveTaskStatusFromSubSteps`), writes both `sub_steps.is_completed` and `tasks.status` to Supabase, and rolls back UI state with a `dbError` banner if the query fails.
- **Complete Assignment (`handleCompleteTask` → `completeTaskInDb`):** Optimistically marks the task `Completed` and all child sub-steps `isCompleted: true`, advances `activeTaskId` to the next incomplete task, updates `tasks` and `sub_steps` in Supabase, and rolls back on error.
- **Delete Assignment (`handleDeleteTask` → `deleteTaskInDb`):** Optimistically removes the task and sends `DELETE` on `public.tasks` (`ON DELETE CASCADE` deletes child `sub_steps`), rolling back on error.
- **Reset Sample Assignments (`handleResetSampleTasks` → `seedSampleTasksInDb`):** Prompts for confirmation if tasks exist, optionally deletes existing user tasks, inserts `INITIAL_SAMPLE_TASKS` and their sub-steps into Supabase, and reloads tasks.
- **Switch Focus (`onSelectFocus`):** Updates local `activeTaskId` UI state without mutating database rows.

### Flow E: Study Motivation Quote (`GET /api/quote`)
1. On mount (or when clicking **`New Quote`** / **`Try Again`**), `MotivationQuote.tsx` sends `GET /api/quote` (`cache: 'no-store'`).
2. `app/src/app/api/quote/route.ts` passes any `?simulate=` query param to `fetchMotivationQuote` (`app/src/utils/quote.ts`). Failure simulation (`unavailable`, `timeout`, `invalid`) is strictly restricted to `NODE_ENV === 'development'`.
3. In normal execution, the server requests `https://dummyjson.com/quotes/random` with a 5,000 ms `AbortController` timeout, validates `{ quote, author }` via `parseDummyJsonQuote`, and returns `200`, `502` (unavailable/invalid payload), or `504` (timeout).
4. `MotivationQuote.tsx` renders the quote or an inline warning without interrupting task tracking.

### Flow F: AI Task Priority Assistant (`POST /api/prioritize`)
1. User enters a free-text task description in `TaskPriorityAssistant.tsx` and clicks **`Analyze Priority`**.
2. Client validation checks for non-empty text and `<= 1000` characters, then sends `POST /api/prioritize` with `{ description }`.
3. `app/src/app/api/prioritize/route.ts` parses JSON (returning `400` on invalid JSON) and calls `prioritizeTaskWithGemini` (`app/src/utils/prioritize.ts`).
4. `prioritizeTaskWithGemini` validates the input with `PrioritizeRequestSchema` (Zod, `400` on failure), verifies `process.env.GEMINI_API_KEY` (`500` if missing), and sends a server-side `POST` to Google Gemini's `generateContent` endpoint with `TASK_PRIORITY_SYSTEM_PROMPT` (`app/prompts/task-priority.ts`), `responseMimeType: 'application/json'`, `responseSchema`, and a 10,000 ms `AbortController` timeout.
5. The server extracts candidate text, strips optional markdown fences, validates `{ priority, category, explanation }` with `PrioritizeResponseSchema` (Zod), and returns `200` JSON (or safe `502` / `504` error messages).
6. `TaskPriorityAssistant.tsx` validates the HTTP response again with `PrioritizeResponseSchema` and renders color-coded **Priority** and **Category** badges plus the explanation.
