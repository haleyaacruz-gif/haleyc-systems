# Lab 6 — Row Level Security (RLS) Verification (`rls-test.md`)

**Database Tables:** `public.tasks`, `public.sub_steps` ([`architecture/schema.sql`](../../architecture/schema.sql))  
**RLS Policies:** [`architecture/policies.sql`](../../architecture/policies.sql) (Option B: `user_id` on both `tasks` and `sub_steps`, plus parent-task ownership verification)

---

## Part 1: Two-Account Isolation Test (Through the Running App)

### Steps to Run
1. Make sure [`architecture/schema.sql`](../../architecture/schema.sql) and [`architecture/policies.sql`](../../architecture/policies.sql) have been executed in Supabase, and start the app locally (`cd app && npm run dev`).
2. **Account A (Browser Window 1):**
   - Open `http://localhost:3000`.
   - Create/sign in as **User A** (for example, a synthetic test email #1).
   - Click **+ New Assignment** and create a task titled `"User A Private Assignment"`.
   - Add a sub-step `"User A Step 1"`.
   - Refresh the page and confirm User A still sees `"User A Private Assignment"`.
3. **Account B (Incognito / Private Browser Window 2):**
   - Open `http://localhost:3000` in a separate Incognito/Private window.
   - Create/sign in as **User B** (a different synthetic test email #2).
   - Observe what tasks appear for User B, then add a task titled `"User B Private Assignment"`.
   - Refresh Window 2 and confirm User B only sees `"User B Private Assignment"`.
4. **Cross-User Check in Window 1:**
   - Refresh Window 1 (User A) and confirm User A still only sees `"User A Private Assignment"` and **not** User B's task.

### Recorded Observations (Part 1)

| Check | Expected Result | Actual Observation |
|---|---|---|
| User A creates task + sub-step and refreshes | Only User A's assignment and sub-step appear | |
| User B signs in (separate window) | User A's assignment is NOT visible; User B sees empty state or only User B's rows | |
| User B creates `"User B Private Assignment"` and refreshes | User B sees only User B's assignment; User A refresh still shows only User A's assignment | |

---

## Part 2: Temporary RLS-Disable Drill (Supabase SQL Editor)

> **WARNING:** Only disable RLS temporarily for this controlled verification drill in development, and **immediately re-enable RLS** before finishing. Never deploy or leave RLS disabled.

### Steps to Run
1. **Temporarily disable RLS** in Supabase **SQL Editor**:
   ```sql
   alter table public.tasks disable row level security;
   alter table public.sub_steps disable row level security;
   ```
2. **Check via unauthenticated REST request (or anon query):**
   - With RLS disabled, query `tasks` using only the publishable key (`GET https://wnrwhlsltpmidbdkjjvq.supabase.co/rest/v1/tasks?select=id,user_id,title`), or refresh/test what an unauthenticated `anon` request returns.
   - Record what happened below.
3. **Immediately re-enable RLS** in Supabase **SQL Editor**:
   ```sql
   alter table public.tasks enable row level security;
   alter table public.sub_steps enable row level security;
   ```
4. **Verify RLS is restored:**
   - Confirm in **Authentication → Policies** (or **Table Editor**) that RLS shows as **Enabled** on both `public.tasks` and `public.sub_steps`, and re-run the unauthenticated `anon` query (`GET .../rest/v1/tasks?select=id,user_id,title`) to confirm it returns `[]` again and signed-in isolation still works.

### Recorded Observations (Part 2)

| Step | Expected Result | Actual Observation |
|---|---|---|
| With RLS temporarily disabled (`anon` query) | Rows from all users (`User A` and `User B`) are exposed without authentication | |
| After re-enabling RLS (`enable row level security`) | Unauthenticated `anon` query returns `[]`; signed-in User A and User B are isolated again | |
| Final Supabase Table Editor / Policies check | RLS is confirmed **Enabled** on both `public.tasks` and `public.sub_steps` | |
