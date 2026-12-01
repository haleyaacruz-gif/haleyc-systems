# System Architecture Diagrams: Problem Tracker

These diagrams show:
1. The **current** architecture of `/Users/haleyc/haleyc-systems/app/` (Next.js frontend deployed on Vercel with browser `localStorage` persistence and no server database).
2. The **proposed Lab 6** architecture after replacing `localStorage` with **Supabase** (PostgreSQL database + authentication).

---

## 1. Current Architecture (Lab 4 / Sprint 1)

Today, Vercel serves the Next.js/React/Tailwind application to the user's browser. Once loaded, all state (`tasks`, `activeTaskId`) and persistence (`loadTasks`, `saveTasks`) run entirely inside the browser using `localStorage`—there is no backend API or server database.

```mermaid
flowchart LR
    User["Student User"] -->|"1. Opens app URL"| Browser["Web Browser (React Client Components)"]
    Browser -->|"2. HTTPS GET page and JS bundle"| Vercel["Vercel Hosting (Next.js App Router Build)"]
    Vercel -->|"3. Returns HTML, CSS, and React JS"| Browser
    Browser -->|"4. loadTasks() reads JSON ('problem_tracker_tasks_v1')"| LocalStorage["Browser localStorage (Local Device Only)"]
    LocalStorage -->|"5. Returns saved Task[] or seeds INITIAL_SAMPLE_TASKS"| Browser
    Browser -->|"6. saveTasks() writes updated JSON on add/toggle/delete"| LocalStorage
```

### Key Facts About the Current Diagram
- **Browser:** Runs `HomePage` (`src/app/page.tsx`), `TaskHero`, `TaskQueue`, `NewTaskModal`, and `sortTasks()` / `getDueDateStatus()` (`src/utils/storage.ts`).
- **Vercel / Server:** Builds and serves the Next.js app (`https://haleyc-systems.vercel.app`). No custom API routes or database queries run on the server.
- **Storage:** `window.localStorage` in the user's browser holds all `Task` and `SubStep` JSON data.

---

## 2. Proposed Architecture After Adding Supabase (Lab 6)

In Lab 6, browser-only `localStorage` is replaced by **Supabase** so assignments and sub-steps persist in a cloud **PostgreSQL** database across devices and browser sessions.

```mermaid
flowchart LR
    User["Student User"] -->|"1. Interacts with UI"| Browser["Web Browser (Next.js Client UI)"]
    Browser -->|"2. HTTPS page request"| Vercel["Vercel (Next.js App and API / Server Layer)"]
    Vercel -->|"3. Returns rendered UI and app bundle"| Browser
    Browser -->|"4. Auth sign-in and session token"| SupabaseAuth["Supabase Auth"]
    SupabaseAuth -->|"5. Returns authenticated user session"| Browser
    Browser -->|"6. HTTPS CRUD requests (with auth token)"| VercelAPI["Next.js Server / API Routes or Supabase Client"]
    Vercel --> VercelAPI
    VercelAPI -->|"7. SQL queries via Supabase API (RLS enforced)"| SupabaseDB["Supabase PostgreSQL Database (tasks and sub_steps tables)"]
    SupabaseDB -->|"8. Returns persisted rows (JSON)"| VercelAPI
    VercelAPI -->|"9. HTTP JSON response to update React state"| Browser
```

---

## 3. Summary of What Changes in Lab 6

| Layer | Current Architecture (v1) | Proposed Lab 6 Architecture |
|---|---|---|
| **Browser (`app/src/`)** | Holds all state in React and calls `localStorage` directly | Signs in user and sends async requests instead of reading/writing `localStorage` |
| **Vercel (`Next.js`)** | Serves static/client Next.js bundle only | Continues hosting Next.js UI and can run Server Components / API Route Handlers |
| **Storage** | Browser `localStorage` (`problem_tracker_tasks_v1`) on one device | **Supabase PostgreSQL** (`tasks` and `sub_steps` tables with Row Level Security) |
| **Multi-Device Persistence** | Not supported (local to one browser) | Supported across browsers and devices via Supabase Auth + Database |
