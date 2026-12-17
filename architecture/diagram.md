# System Architecture Diagrams: Problem Tracker

These diagrams reflect the **current** architecture of `app/` (Next.js App Router frontend and server-side API routes deployed on Vercel, authenticated cloud persistence in Supabase PostgreSQL with Row Level Security, and server-side integrations with DummyJSON and Google Gemini).

---

## 1. Current System Architecture (Labs 6–8 / Sprint 2)

Vercel builds and serves the Next.js application. In the browser, students sign in through **Supabase Auth** (`AuthGate`) and perform assignment and sub-step CRUD operations directly against **Supabase PostgreSQL** (`public.tasks` and `public.sub_steps`), protected by **Row Level Security (RLS)** policies. External API calls never run directly from the browser: `MotivationQuote` calls `/api/quote` (proxying DummyJSON) and `TaskPriorityAssistant` calls `/api/prioritize` (calling Google Gemini with `GEMINI_API_KEY` kept strictly on the server).

```mermaid
flowchart LR
    User["Student User"] -->|"1. Opens app URL"| Browser["Web Browser (React Client Components in app/src/)"]
    Browser -->|"2. HTTPS page and JS bundle"| Vercel["Vercel Hosting (Next.js App Router)"]
    Vercel -->|"3. Returns HTML, CSS, and React JS"| Browser

    Browser -->|"4. Email/password sign-in or sign-up"| SupabaseAuth["Supabase Auth"]
    SupabaseAuth -->|"5. Returns JWT session"| Browser

    Browser -->|"6. CRUD queries via @supabase/supabase-js (with user JWT)"| SupabaseDB["Supabase PostgreSQL (public.tasks & public.sub_steps, RLS enabled)"]
    SupabaseDB -->|"7. Returns user-scoped rows"| Browser

    Browser -->|"8. GET /api/quote"| QuoteAPI["Next.js API Route (/api/quote)"]
    QuoteAPI -->|"9. Server fetch (5s timeout)"| DummyJSON["DummyJSON Quotes API"]
    DummyJSON -->|"10. JSON quote"| QuoteAPI
    QuoteAPI -->|"11. Validated {quote, author} or 502/504"| Browser

    Browser -->|"12. POST /api/prioritize"| PrioritizeAPI["Next.js API Route (/api/prioritize)"]
    PrioritizeAPI -->|"13. Server POST with GEMINI_API_KEY (10s timeout)"| Gemini["Google Gemini API"]
    Gemini -->|"14. Structured JSON response"| PrioritizeAPI
    PrioritizeAPI -->|"15. Zod-validated {priority, category, explanation} or error"| Browser
```

---

## 2. Architecture Evolution: Sprint 1 (v1) vs. Current (Sprint 2)

| Layer | Sprint 1 (Lab 4 / v1) | Current Implementation (Labs 6–8 / Sprint 2) |
|---|---|---|
| **Authentication** | None | **Supabase Auth** (`AuthGate.tsx`) with email/password sign-in, account creation, and sign-out |
| **Database & Persistence** | Browser `localStorage` (`problem_tracker_tasks_v1`) on one device | **Supabase PostgreSQL** (`public.tasks` and `public.sub_steps` via `supabaseTasks.ts`) with **Row Level Security** (`architecture/policies.sql`) |
| **Server-Side APIs (`app/src/app/api/`)** | None | `GET /api/quote` (DummyJSON proxy with 5s `AbortController` timeout) and `POST /api/prioritize` (Google Gemini proxy with 10s timeout and Zod validation) |
| **AI & Prompts** | None | Server-side prompt in `app/prompts/task-priority.ts` and UI card in `TaskPriorityAssistant.tsx` |
| **Testing & CI** | 1 Vitest file (`app/tests/task.test.ts`), run manually | 4 Vitest files (45 tests total) + `tsc --noEmit` run automatically on `push` and `pull_request` via `.github/workflows/test.yml` |
