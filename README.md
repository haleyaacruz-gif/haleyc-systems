# Problem Tracker: Systems Analysis and Design Project

A student-centered academic task management web application designed to eliminate decision paralysis, prevent procrastination, and break daunting college assignments into actionable micro-steps.

---

## Context

- **My user:** Undergraduate college students balancing 4–5 concurrent courses alongside personal responsibilities.
- **Their problem:** When facing overlapping deadlines from different syllabi, students struggle to identify which assignment to tackle first and feel intimidated by large projects, leading to decision paralysis, chronic procrastination, and stressful last-minute crunches.
- **The system:** A lightweight, "Today-Focused" web application that organizes assignments in one place, automatically elevates the single most critical task as "Today's Focus," and enables students to break large assignments into checkable micro-steps with visual progress tracking.
- **Working alone or in a pair:** Working alone (Haley Cruz).

---

## Where the Work Lives

| What | Link | Description |
|---|---|---|
| **Live Demo** | [https://haleyc-systems.vercel.app](https://haleyc-systems.vercel.app) | Production deployment on Vercel |
| **System Code** | [`app/`](app/) | Next.js, TypeScript, Tailwind CSS application |
| **Requirements** | [`discovery/requirements.md`](discovery/requirements.md) | Problem statement, JTBD, user persona, functional requirements |
| **User Stories** | [`specs/user-stories.md`](specs/user-stories.md) | Stories S1–S6 (Organize, Prioritize, Decompose, Cloud Auth, Quote API, AI Triage) |
| **Process Flowchart** | [`design/flow.md`](design/flow.md) | Mermaid flowchart of student user journey and error paths |
| **UI Mockups** | [`design/mockups/`](design/mockups/) | 3 throwaway static HTML mockups comparing layout strategies |
| **Design Decision** | [`design/decision.md`](design/decision.md) | Selection rationale for Mockup 2 (Today-Focused) & Nielsen heuristics |
| **System Spec (v1 + v2)** | [`specs/v1-spec.md`](specs/v1-spec.md) | MVP blueprint, data models, scope boundaries, and Sprint 2 evolution |
| **AI Feature Spec & Evals** | [`specs/ai-feature.md`](specs/ai-feature.md) | AI Task Priority Assistant spec ([eval cases](specs/ai-eval.csv), [results](specs/ai-eval-results.md)) |
| **Architecture & Database** | [`architecture/diagram.md`](architecture/diagram.md) | System diagram, [data flow](architecture/data-flow.md), [ERD](architecture/erd.md), [SQL schema](architecture/schema.sql), [RLS policies](architecture/policies.sql) |
| **Implementation Tasks** | [`specs/v1-tasks.md`](specs/v1-tasks.md) | Verified v1 implementation task checklist mapped to acceptance criteria |
| **Usability Test Results** | [`labs/lab-04/usability-test-1.md`](labs/lab-04/usability-test-1.md) | Usability test protocol, participant observations, and post-test improvements |
| **Sprint Plans & Reviews** | [`sprints/`](sprints/) | Sprint 1 review and Sprint 2 plan/review documentation |

---

## How to Run the Application

### 1. Configure Local Environment Variables
Copy `app/.env.example` to `app/.env.local` (git-ignored) and set:
- `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` (for Supabase Auth & PostgreSQL)
- `GEMINI_API_KEY` (server-side key for `POST /api/prioritize`)

### 2. Run the Next.js Development Server
From the repository root:
```bash
cd app
npm run dev
```
Open your web browser and navigate to:
```
http://localhost:3000
```

### 3. Run the Automated Test Suite
From the repository root:
```bash
cd app
npm test
```
This runs the 4 Vitest suites (45 tests total; also executed automatically on `push` and `pull_request` by `.github/workflows/test.yml`):
- `app/tests/task.test.ts` — Stories S1–S3, Supabase payload/mapping helpers, and `/api/quote` logic
- `app/src/utils/storage.test.ts` — Priority/due-date sorting, urgency indicators, and storage fallback helpers
- `app/src/utils/supabaseTasks.test.ts` — Supabase `tasks` and `sub_steps` CRUD operations
- `app/src/utils/prioritize.test.ts` — AI Task Priority Assistant Zod validation and error/timeout handling

### 4. Build for Production
```bash
cd app
npm run build
```

---

## Repository Structure

| Folder | What goes in it |
|---|---|
| `app/` | Next.js (TypeScript) application, API routes (`/api/quote`, `/api/prioritize`), Tailwind CSS, and Vitest tests |
| `discovery/` | Interview synthesis and system requirements specification |
| `design/` | User flow, static HTML mockups, design decision, and usability test protocol |
| `specs/` | User stories, system specifications, AI feature spec, and AI evaluation cases/results |
| `labs/` | Weekly course lab deliverables (`lab-01/`–`lab-06/`, `lab-08/`) |
| `architecture/` | System architecture diagrams, data flow, codebase analysis, ERDs, and SQL schemas/RLS policies |
| `sprints/` | Sprint plans and sprint review documentation |
| `peer-review/` | Peer code review documentation |
| `.github/workflows/` | GitHub Actions CI workflow (`test.yml`) running `npm test` on every push and PR |
