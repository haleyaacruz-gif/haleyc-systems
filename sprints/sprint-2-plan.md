# Sprint 2 Plan

**Goal:** Deliver a working, publicly deployed Problem Tracker application (`https://haleyc-systems.vercel.app`) that builds on the Sprint 1 `localStorage` Next.js MVP by adding user authentication, cloud persistence in Supabase (PostgreSQL with Row Level Security), server-side API routes (`/api/quote` and `/api/prioritize`), and the AI Task Priority Assistant—supported by updated architecture and feature specifications, verified database security, at least 10 actual AI evaluation results, and automated tests running in GitHub Actions CI.

**Why this:** User discovery in Sprint 1 (`discovery/requirements.md`) showed that college students balancing multiple courses struggle with scattered deadlines and decision paralysis. While Sprint 1 delivered a working single-browser prototype, students need secure, multi-device persistence so their assignments are saved reliably across devices, plus clear prioritization help when entering quick, unstructured school or personal tasks. Adding Supabase Auth/PostgreSQL, Row Level Security, and the server-side AI Task Priority Assistant makes the system secure, reliable, and genuinely usable in daily student life.

**Done looks like:**
- **Sprint 1 Baseline (already completed):** Next.js/TypeScript/Tailwind UI (`app/`), user interviews and requirements (`discovery/`), v1 specs and mockups (`specs/user-stories.md`, `specs/v1-spec.md`, `design/`), and initial Vercel setup.
- **Working App & Deployment (planned / in progress to merge and verify):** On `https://haleyc-systems.vercel.app`, a student can sign in via Supabase Auth, create/update/complete/delete tasks and sub-steps that persist in Supabase across refreshes and devices, view the Study Motivation banner (`/api/quote`), and use the AI Task Priority Assistant (`/api/prioritize`) with live Gemini responses.
- **Architecture & Specifications:** `architecture/` (`diagram.md`, `data-flow.md`, `code-base-analysis.md`, `erd.md`, `schema.sql`, `policies.sql`) and `specs/` reflect the actual live architecture and document every feature added across Labs 4–8.
- **Database Security Verification:** Supabase has RLS enabled on every application table (`public.tasks` and `public.sub_steps`), with real observed drill results recorded in `labs/lab-06/rls-test.md` and `labs/lab-06/api-test.md`.
- **AI Evaluations:** `specs/ai-eval.csv` defines the test suite and `specs/ai-eval-results.md` documents at least **10 actual live evaluation results** (expanding beyond the 3 initial runs currently recorded).
- **Automated Tests, CI & GitHub PRs:** `.github/workflows/test.yml` passes at least 3 automated tests on every push to GitHub (currently 42 Vitest tests locally on `lab-08`, 32 on `main`), and at least **2 Pull Requests** are merged into `main` (merging `feature/lab07-ui-change` and `lab-08` alongside PR `#1`).
- **Sprint 2 Closeout:** `sprints/sprint-2-review.md` is completed at the end of the sprint with the factual report and all retrospective answers (5 questions plus the production next-steps paragraph).

**Predicted difficulty:** 4 (a lot new, path unclear). While Sprint 1 covered the frontend UI and basic local tests, Sprint 2 adds several new full-stack and external-service requirements: PostgreSQL modeling and Row Level Security in Supabase, server-side Next.js API routes with timeout and Zod validation, GitHub Actions CI and Pull Request merges, and live Google Gemini AI integration with 10+ documented evaluations.

**Changes:** none yet
