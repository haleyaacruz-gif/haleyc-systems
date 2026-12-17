# Sprint 2 Review

## Report

**Plan goal:** Deliver a working, publicly deployed Problem Tracker application (`https://haleyc-systems.vercel.app`) that builds on the Sprint 1 `localStorage` Next.js MVP by adding user authentication, cloud persistence in Supabase (PostgreSQL with Row Level Security), server-side API routes (`/api/quote` and `/api/prioritize`), and the AI Task Priority Assistant—supported by updated architecture and feature specifications, verified database security, at least 10 actual AI evaluation results, and automated tests running in GitHub Actions CI.

**What was produced:**
- **Lab 5 Systems Analysis & Message Wall:**
  - Client-server Node/Express/SQLite app in [`labs/lab-05/message-wall/`](labs/lab-05/message-wall/server.js)
  - Initial architecture analysis in [`architecture/diagram.md`](architecture/diagram.md), [`architecture/data-flow.md`](architecture/data-flow.md), and [`architecture/code-base-analysis.md`](architecture/code-base-analysis.md)
  - Website teardown, network trace, and reflection in [`labs/lab-05/teardown.md`](labs/lab-05/teardown.md), [`labs/lab-05/trace.md`](labs/lab-05/trace.md), and [`labs/lab-05/reflection.md`](labs/lab-05/reflection.md)
- **Database, Authentication & Cloud Persistence (Lab 6):**
  - Entity-Relationship Diagram, SQL schema, RLS policies, and seed data in [`architecture/erd.md`](architecture/erd.md), [`architecture/schema.sql`](architecture/schema.sql), [`architecture/policies.sql`](architecture/policies.sql), and [`architecture/seed.sql`](architecture/seed.sql)
  - Supabase Auth gate and cloud CRUD client in [`app/src/components/AuthGate.tsx`](app/src/components/AuthGate.tsx), [`app/src/lib/supabase.ts`](app/src/lib/supabase.ts), and [`app/src/utils/supabaseTasks.ts`](app/src/utils/supabaseTasks.ts)
  - SQL queries and Lab 6 templates in [`labs/lab-06/queries.sql`](labs/lab-06/queries.sql), [`labs/lab-06/api-test.md`](labs/lab-06/api-test.md), [`labs/lab-06/rls-test.md`](labs/lab-06/rls-test.md), and [`labs/lab-06/reflection.md`](labs/lab-06/reflection.md)
- **Server-Side Quote API (Lab 6 Part E):**
  - Next.js API route handler and UI banner in [`app/src/app/api/quote/route.ts`](app/src/app/api/quote/route.ts), [`app/src/utils/quote.ts`](app/src/utils/quote.ts), and [`app/src/components/MotivationQuote.tsx`](app/src/components/MotivationQuote.tsx)
- **Automated Testing, CI & UI Update (Lab 7 / PR #1 & PR #2):**
  - GitHub Actions workflow running `npm test` on `push` and `pull_request` in [`.github/workflows/test.yml`](.github/workflows/test.yml)
  - Expanded Vitest test suites in [`app/tests/task.test.ts`](app/tests/task.test.ts), [`app/src/utils/storage.test.ts`](app/src/utils/storage.test.ts), and [`app/src/utils/supabaseTasks.test.ts`](app/src/utils/supabaseTasks.test.ts)
  - `"CPSC 311 • Today Focus"` header badge in [`app/src/app/page.tsx`](app/src/app/page.tsx) and [`app/src/components/AuthGate.tsx`](app/src/components/AuthGate.tsx)
- **AI Task Priority Assistant & Evaluations (Lab 8 / PR #3):**
  - Versioned prompt, Gemini API helper with Zod validation, route handler, UI card, and unit tests in [`app/prompts/task-priority.ts`](app/prompts/task-priority.ts), [`app/src/utils/prioritize.ts`](app/src/utils/prioritize.ts), [`app/src/app/api/prioritize/route.ts`](app/src/app/api/prioritize/route.ts), [`app/src/components/TaskPriorityAssistant.tsx`](app/src/components/TaskPriorityAssistant.tsx), and [`app/src/utils/prioritize.test.ts`](app/src/utils/prioritize.test.ts)
  - AI specification, 14-case evaluation dataset, 17 recorded live evaluation runs, and reflection in [`specs/ai-feature.md`](specs/ai-feature.md), [`specs/ai-eval.csv`](specs/ai-eval.csv), [`specs/ai-eval-results.md`](specs/ai-eval-results.md), and [`labs/lab-08/reflection.md`](labs/lab-08/reflection.md)
- **Sprint 2 Planning & Updated Specs/Architecture (PR #4):**
  - [`sprints/sprint-2-plan.md`](sprints/sprint-2-plan.md), updated [`architecture/diagram.md`](architecture/diagram.md), [`architecture/data-flow.md`](architecture/data-flow.md), [`architecture/code-base-analysis.md`](architecture/code-base-analysis.md), [`specs/user-stories.md`](specs/user-stories.md) (`S4`–`S6`), [`specs/v1-spec.md`](specs/v1-spec.md) (Section 9), and [`README.md`](README.md)

**When the work happened:**
- After Sprint 1 review (`600b1b0`), `main` received **6 commits** across **4 active dates** (with additional branch commits on `ci/tests` and `lab-08`):
  - **Dec 1:** 1 commit (`5ddd235` — Lab 5 systems analysis and message wall)
  - **Dec 3:** 1 commit (`e6b5b67` — Lab 6 database, auth, and `/api/quote`)
  - **Dec 10:** 1 squashed PR commit on `main` (`1a624d3`, PR #1 — CI workflow and tests, summarizing 4 commits on `ci/tests`)
  - **Dec 12:** 2 commits on branch `lab-08` (`d35d724` and `39c4eb9` — AI feature spec, eval plan, and implementation)
  - **Dec 16:** 3 merged PR commits on `main` (`2df9337` PR #2, `337bec6` PR #3, and `fcf6245` PR #4) — busiest day on `main` (3 merged PRs).
- Inside the nominal Nov 24–Dec 11 Sprint 2 window specifically, 3 commits landed on `main` (Dec 1, Dec 3, Dec 10), with Lab 8 authored on Dec 12 and PRs #2–#4 merged on Dec 16.

**Where it got stuck:**
- **Multi-day gaps between merges:** On `main`, there was a 7-day gap between Dec 3 (`e6b5b67`) and Dec 10 (`1a624d3`), and a 6-day gap between Dec 10 and Dec 16 (`2df9337`, `337bec6`, `fcf6245`).
- **Intentional CI failure-and-fix cycle (Dec 10):** Commit `e67d12d` (`test: demonstrate CI failure for broken expectation`) introduced a failing expectation before `6b42c59` (`test: restore no due date expectation`) fixed it prior to merging PR #1.
- **Gemini model & evaluation edge cases:** [`labs/lab-08/reflection.md`](labs/lab-08/reflection.md) records switching from an initially unavailable Gemini model to a supported model, and Run 4 in [`specs/ai-eval-results.md`](specs/ai-eval-results.md) recorded 2 failures out of 14 cases (`E02` rated `Medium` instead of `Low`; `E03` returned upstream `502`).
- **Live Vercel environment variable snapshot:** Production at `https://haleyc-systems.vercel.app` showed `"Supabase Configuration Missing"` and `500` on `/api/prioritize` until Vercel Production environment variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `GEMINI_API_KEY`) were configured and redeployed.
- **Unfilled Lab 6 verification templates & missing Lab 7/peer-review folders:** [`labs/lab-06/rls-test.md`](labs/lab-06/rls-test.md) observation cells, [`labs/lab-06/api-test.md`](labs/lab-06/api-test.md) Tests 5–6, and [`labs/lab-06/reflection.md`](labs/lab-06/reflection.md) `[...]` prompts remain unfilled in the repository; `labs/lab-07/` and `peer-review/` contain no deliverables.

**SDLC phases covered:**
- **Analysis:** No changes occurred in `discovery/`; Sprint 2 analysis focused on codebase and data-flow reverse-engineering in [`architecture/code-base-analysis.md`](architecture/code-base-analysis.md) and [`architecture/data-flow.md`](architecture/data-flow.md), plus 5 discovery-grounded SQL queries in [`labs/lab-06/queries.sql`](labs/lab-06/queries.sql).
- **Design:** No changes occurred in `design/`; Sprint 2 design produced [`architecture/diagram.md`](architecture/diagram.md), [`architecture/erd.md`](architecture/erd.md), [`architecture/schema.sql`](architecture/schema.sql), [`architecture/policies.sql`](architecture/policies.sql), [`specs/ai-feature.md`](specs/ai-feature.md), and Stories `S4`–`S6` in [`specs/user-stories.md`](specs/user-stories.md).
- **Implementation:** Replaced runtime `localStorage` with Supabase Auth and PostgreSQL CRUD (`AuthGate.tsx`, `supabaseTasks.ts`), added server-side `/api/quote` and `/api/prioritize` routes, added `TaskPriorityAssistant.tsx`, and added the `"CPSC 311 • Today Focus"` UI badge.
- **Testing:** Expanded Vitest coverage to 42 passing tests across 4 files, added GitHub Actions CI in [`.github/workflows/test.yml`](.github/workflows/test.yml), recorded 17 live AI evaluations in [`specs/ai-eval-results.md`](specs/ai-eval-results.md), and verified `npm test` and `npm run build` locally. (`labs/lab-06/rls-test.md` and Tests 5–6 of `api-test.md` remain blank.)
- **Deployment:** Merged 4 Pull Requests (`#1`–`#4`) into `main` and deployed to Vercel at `https://haleyc-systems.vercel.app` (linked in [`README.md`](README.md)).

**Against the plan:**
- **Working App & Deployment:** Code for Supabase Auth, PostgreSQL tasks/sub-steps, `/api/quote`, and `/api/prioritize` is merged on `main`, and `https://haleyc-systems.vercel.app` serves the production build.
- **Architecture & Specifications:** `architecture/` (`diagram.md`, `data-flow.md`, `code-base-analysis.md`, `erd.md`, `schema.sql`, `policies.sql`) and `specs/` (`user-stories.md`, `v1-spec.md`, `ai-feature.md`) are updated on `main`.
- **Database Security Verification:** `schema.sql` and `policies.sql` define RLS on `public.tasks` and `public.sub_steps`, while the observation tables in `labs/lab-06/rls-test.md` and Tests 5–6 in `labs/lab-06/api-test.md` remain blank in the repo.
- **AI Evaluations:** `specs/ai-eval.csv` defines 14 cases and `specs/ai-eval-results.md` documents 17 actual live evaluation runs (exceeding the 10-case target, with 15 passing and 2 failing).
- **Automated Tests, CI & GitHub PRs:** `.github/workflows/test.yml` runs 42 Vitest tests on push and PR, and 4 Pull Requests (`#1`–`#4`) are merged into `main` (exceeding the 2-PR target).
- **Sprint 2 Closeout:** `sprints/sprint-2-review.md` is completed with the factual report and all 6 Sprint 2 retrospective answers.

---

## Retro

1. **Did you hit the goal? Yes, partly, or no, and why.**  
   Yes, for the most part. I completed and deployed the main features, including Supabase authentication, cloud database storage, the quote API, and the AI Task Priority Assistant. I also completed the architecture and specification updates, automated tests, CI workflow, and AI evaluations.

2. **About how many hours did you spend on this sprint, all in?**  
   4+ hours per lab.

3. **If the plan changed, why?**  
   The overall goal stayed the same, but the work took longer than expected because I ran into issues with Supabase configuration, deployment environment variables, and getting the AI feature working with a supported Gemini model. I also had to spend additional time updating documentation and verifying that the production deployment worked correctly.

4. **Actual difficulty, 1 to 5, and why it differed from what you predicted.**  
   5/5. There were several unfamiliar technologies and debugging issues, and I had to work through authentication, database security, API integrations, AI evaluations, GitHub pull requests, and deployment. It was more challenging than I initially expected and took longer.

5. **What will you change next sprint (or on your next project)?**  
   I would start earlier, break the work into smaller milestones, and test each feature as I build it instead of waiting until the end to verify everything. I would also make sure documentation and testing are completed alongside implementation so there is less work left to finish at the deadline.

6. **If this system were going into production for your user, what would you do next, and why?**  
   I would focus on improving reliability, security, and the user experience. I would complete and document the remaining RLS and API verification tests, investigate the failed AI evaluation cases, and add better monitoring for API errors. I would also test the application with more users to identify issues with authentication, task management, and AI recommendations before making it available more broadly.
