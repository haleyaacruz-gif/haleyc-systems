# Lab 6: Personal Reflection

**Student:** Haley Cruz  
**Course:** CPSC 311 Systems Analysis & Design  
**Date:** December 3, 2026

> *Note: Technical facts below summarize your actual Lab 6 design and security files. Fill in the `[Your observation / reflection in your own words]` sections after completing the Supabase, RLS, and API drills.*

---

### Question 1: How did you model Problem Tracker's data for PostgreSQL, and what normalization or design trade-offs did you make?

**Actual design implemented (`architecture/erd.md` and `architecture/schema.sql`):**
- Split the v1 nested `Task.subSteps` array into two tables: `public.tasks` and `public.sub_steps` (satisfying **1NF** by removing repeating groups, and **2NF** with single-column `uuid` primary keys).
- Kept `course` as a nullable `text` column on `tasks` instead of creating a separate `courses` table to preserve fast task entry (`NFR-01`), used `NULL` for missing `due_date` values (`AC-2.3`), and omitted derived progress/step-count columns (`3NF`).
- Chose **Option B** (`user_id` on both `tasks` and `sub_steps`), trading strict 3NF purity on `sub_steps` for simpler RLS rules while enforcing parent-owner matching via `enforce_sub_step_task_owner` and RLS `WITH CHECK` policies.

**Your reflection (in your own words):**
> [Explain in your own words why separating `sub_steps`, keeping `course` as optional text, or choosing Option B made sense for your app.]

---

### Question 2: How does Row Level Security (RLS) protect student data, and what did you observe during your two-account and temporary-RLS-disable drills?

**Actual security implemented (`architecture/policies.sql` and `app/.env.local`):**
- RLS is enabled on both `public.tasks` and `public.sub_steps` with `SELECT`, `INSERT`, `UPDATE`, and `DELETE` policies scoped `to authenticated` using `auth.uid() = user_id` (plus parent-task ownership verification on `sub_steps`).
- The browser uses only the public/publishable key stored in git-ignored `app/.env.local` (never a `service_role`/secret key).

**Your personal drill observation (complete after running `labs/lab-06/rls-test.md`):**
> [Record in your own words what happened when you tested Account A vs. Account B, and what changed when you temporarily disabled and then re-enabled RLS in Supabase.]

---

### Question 3: Why does the app call a server-side Next.js API route (`/api/quote`) instead of calling DummyJSON directly from the browser, and what happened during your API failure tests?

**Actual implementation (`app/src/app/api/quote/route.ts` and `app/src/utils/quote.ts`):**
- The browser calls only `/api/quote` via [`MotivationQuote.tsx`](../../app/src/components/MotivationQuote.tsx); the server route calls `https://dummyjson.com/quotes/random` with a 5-second `AbortController` timeout, validates `{ quote, author }`, and returns `502` (unavailable/unexpected response) or `504` (timeout) without breaking the task planner.
- Failure simulation (`?simulate=unavailable|timeout|invalid`) is restricted strictly to `NODE_ENV === 'development'`.

**Your personal drill observation (complete after running `labs/lab-06/api-test.md`):**
> [Record in your own words why keeping external API calls on the server helps reliability/validation/security, and what you observed when testing the normal quote and failure modes.]
