
# Problem Tracker — User Stories

## S1 (FR-01): Organize assignments in one place

As a college student, I want to add assignments to one centralized task list so that I can keep track of everything I need to complete.

Acceptance criteria:
- WHEN a student enters a task title and clicks "Add Task" THE SYSTEM SHALL add the task to the task list.
- WHEN a student creates a task THE SYSTEM SHALL allow them to include a description and due date.
- WHEN a student tries to create a task without a title THE SYSTEM SHALL display an error asking them to enter a task title.
- WHEN a student opens the application THE SYSTEM SHALL display their saved tasks.

## S2 (FR-02, FR-04): Identify the most important upcoming assignments

As a college student, I want to see my tasks organized by priority and due date so that I know what to work on first.

Acceptance criteria:
- WHEN a student views their task list THE SYSTEM SHALL display the highest-priority and most urgent tasks first.
- WHEN a task has an approaching due date THE SYSTEM SHALL visually identify it as approaching or urgent.
- WHEN a task does not have a due date THE SYSTEM SHALL display "No due date" instead of an empty date.
- WHEN multiple tasks have different priorities THE SYSTEM SHALL display higher-priority tasks before lower-priority tasks.

## S3 (FR-03): Break large assignments into smaller steps

As a college student, I want to create smaller steps within an assignment so that large projects feel more manageable.

Acceptance criteria:
- WHEN a student opens a task THE SYSTEM SHALL allow them to add smaller steps to that task.
- WHEN a student marks a sub-step complete THE SYSTEM SHALL visually show that the step is completed.
- WHEN a student tries to add an empty sub-step THE SYSTEM SHALL display an error asking them to enter a step.
- WHEN a student completes all sub-steps THE SYSTEM SHALL display that all steps are completed.

## S4 (Lab 6 — Auth & Cloud Persistence): Sign in and sync assignments securely

As a college student, I want to sign in to my own account and store my assignments in a cloud database so that my tasks stay private and synced across devices.

Acceptance criteria:
- WHEN an unauthenticated user opens the application THE SYSTEM SHALL display a sign-in and account-creation screen (`AuthGate`) instead of another user's tasks.
- WHEN a user submits the auth form with a blank email or password THE SYSTEM SHALL display `"Please enter both your email and password."`.
- WHEN a student creates an account and email confirmation is required THE SYSTEM SHALL display a confirmation notice and switch back to sign-in mode.
- WHEN a signed-in student creates, updates, completes, or deletes an assignment or sub-step THE SYSTEM SHALL persist the change to Supabase (`public.tasks` and `public.sub_steps`) scoped to their `user_id` and enforced by Row Level Security (RLS).
- WHEN a student checks or unchecks sub-steps on a task with sub-steps THE SYSTEM SHALL automatically derive the task's `status` (`Todo`, `In Progress`, or `Completed`).
- WHEN a database request fails THE SYSTEM SHALL preserve data consistency (rolling back optimistic updates) and display a dismissible error banner without crashing.
- WHEN a student clicks `"Reset Sample Assignments"` (with existing tasks) or `"Load Sample College Tasks"` (when empty) THE SYSTEM SHALL load the 3 sample tasks into their Supabase account (confirming before replacing existing tasks).
- WHEN `NEXT_PUBLIC_SUPABASE_URL` or `NEXT_PUBLIC_SUPABASE_ANON_KEY` is missing THE SYSTEM SHALL display a clear configuration notice.

## S5 (Lab 6 Part E — Study Motivation API): View a study motivation quote safely

As a college student, I want a brief motivational quote above my focus task so that I feel encouraged to start studying without slowing down or breaking my task list.

Acceptance criteria:
- WHEN the workspace loads or the student clicks `"New Quote"` THE SYSTEM SHALL fetch a quote from its own server-side route (`GET /api/quote`) rather than calling `dummyjson.com` directly from the browser.
- WHEN DummyJSON returns a valid `{ quote, author }` response within 5 seconds THE SYSTEM SHALL display the quote and author in the `"Study Motivation"` banner.
- WHEN the upstream quote request fails, returns unexpected JSON, or times out after 5 seconds THE SYSTEM SHALL return HTTP `502` or `504` and display an inline warning with a `"Try Again"` button while keeping the task planner fully usable.
- WHEN `?simulate=unavailable|timeout|invalid` is passed in production (`NODE_ENV !== 'development'`) THE SYSTEM SHALL ignore the simulation parameter and perform a normal fetch.

## S6 (Lab 8 — AI Task Priority Assistant): Triage unstructured tasks with AI

As a college student, I want to paste an unstructured assignment or errand description and receive a suggested priority, category, and short explanation so that I can quickly decide what to work on first.

Acceptance criteria (detailed in `specs/ai-feature.md`):
- WHEN a signed-in student submits a valid task description (1–1000 characters) THE SYSTEM SHALL call `POST /api/prioritize` on the server (keeping `GEMINI_API_KEY` out of the browser) and return Zod-validated JSON containing `priority` (`High` | `Medium` | `Low`), `category` (`School` | `Work` | `Personal` | `Other`), and a concise `explanation`.
- WHEN the input is empty, whitespace-only, or over 1000 characters THE SYSTEM SHALL display a validation error and return HTTP `400` without calling Google Gemini.
- WHEN Gemini times out (10 seconds), returns an error/rate limit, or produces invalid JSON THE SYSTEM SHALL return HTTP `502` or `504` with a safe inline error message without crashing the task workspace.
