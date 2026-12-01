# Codebase Analysis: Problem Tracker (`app/`)

This document analyzes the actual source code of the **Problem Tracker** application in `/Users/haleyc/haleyc-systems/app/`.

---

## 1. Architecture Summary (Current State)

Problem Tracker is currently a **100% client-side Next.js web application** built with React, TypeScript, and Tailwind CSS, and deployed on **Vercel** (`https://haleyc-systems.vercel.app`, linked in `README.md`).

- **Rendering & Execution Model:** Every UI file in `app/src/` (`page.tsx`, `TaskHero.tsx`, `TaskQueue.tsx`, `NewTaskModal.tsx`) uses the `'use client'` directive. Vercel builds and serves the Next.js application bundle to the user's browser, where React renders the interface and handles all user interactions.
- **Persistence:** There is **no backend API**, **no server-side database**, and **no authentication** in the current codebase (`app/src/app/api/` does not exist). All assignments and sub-steps are stored locally in the browser using `window.localStorage` under the key `'problem_tracker_tasks_v1'`.
- **Testing:** Automated unit tests run locally with **Vitest** (`npm test` runs `vitest run`).

---

## 2. Technology Stack (`app/package.json`)

| Category | Package / Tool | Version in `package.json` | Purpose |
|---|---|---|---|
| Framework | `next` | `^14.2.18` | Next.js App Router, build pipeline, and Vercel deployment |
| UI Library | `react`, `react-dom` | `^18.3.1` | Component rendering and client-side state hooks (`useState`, `useEffect`) |
| Language | `typescript` | `^5.6.3` | Static typing for `Task`, `SubStep`, `Priority`, and component props |
| Styling | `tailwindcss`, `postcss`, `autoprefixer` | `^3.4.15` | Utility-first styling (`tailwind.config.js`, `globals.css`) |
| Testing | `vitest` | `^2.1.5` | Unit tests for sorting, due-date formatting, and validation rules |

*(Note: There is no custom `next.config.js` or `next.config.mjs` file in `app/`; Next.js uses its default configuration.)*

---

## 3. Directory & File Breakdown

### App Router & Entry Files (`app/src/app/`)

- **`app/src/app/layout.tsx`**
  - Exports `metadata` (`title: 'Problem Tracker — Today-Focused Student Planner'`) and the `RootLayout` component wrapping `{children}` and importing `./globals.css`.
- **`app/src/app/globals.css`**
  - Loads Tailwind CSS base, components, and utility styles.
- **`app/src/app/page.tsx`** (`HomePage`, `'use client'`)
  - Acts as the **root state controller** for the entire application.
  - Manages four React state variables:
    - `tasks: Task[]` — Full list of assignments loaded from `localStorage`.
    - `activeTaskId: string | null` — ID of the assignment currently shown in the `"Today's Focus"` hero card.
    - `isModalOpen: boolean` — Controls visibility of `NewTaskModal`.
    - `mounted: boolean` — Prevents reading `localStorage` during server-side pre-rendering and shows `"Loading Problem Tracker..."` until browser hydration completes.
  - Computes derived state on every render:
    - `sortedTasks = sortTasks(tasks)`
    - `activeTask` — Matches `activeTaskId`, or falls back to the first incomplete task in `sortedTasks`, or `sortedTasks[0]`, or `null`.
    - `queuedTasks` — All `sortedTasks` except `activeTask`.
  - Defines all state-mutation handlers:
    - `handleAddTask(data)`
    - `handleToggleSubStep(taskId, stepId)`
    - `handleAddSubStep(taskId, text)`
    - `handleCompleteTask(taskId)`
    - `handleDeleteTask(taskId)`
    - `handleResetSampleTasks()`

### Data Types (`app/src/types/`)

- **`app/src/types/task.ts`**
  - `Priority`: `'High' | 'Medium' | 'Low'`
  - `TaskStatus`: `'Todo' | 'In Progress' | 'Completed'`
  - `SubStep`: `{ id: string; text: string; isCompleted: boolean; order: number }`
  - `Task`: `{ id: string; title: string; description?: string; course?: string; dueDate?: string; priority: Priority; status: TaskStatus; createdAt: string; subSteps: SubStep[] }`

### Persistence & Business Logic (`app/src/utils/`)

- **`app/src/utils/storage.ts`**
  - `STORAGE_KEY = 'problem_tracker_tasks_v1'`
  - `INITIAL_SAMPLE_TASKS: Task[]` — Three default sample college assignments (`Lab 4: Process Flowchart & UI Mockups`, `Problem Set 7: Mathematical Induction`, `Annotated Bibliography: Tech Ethics Paper`) seeded on first visit.
  - `loadTasks(): Task[]` — Guards against SSR (`typeof window === 'undefined'`), reads JSON from `localStorage`, seeds `INITIAL_SAMPLE_TASKS` if no saved value exists, and safely catches JSON parse errors.
  - `saveTasks(tasks: Task[]): void` — Guards against SSR and writes `JSON.stringify(tasks)` to `localStorage`.
  - `sortTasks(tasks: Task[]): Task[]` — Pure sorting function ordering incomplete tasks before completed tasks, then weighting `PRIORITY_WEIGHT` (`High: 3`, `Medium: 2`, `Low: 1`), `dueDate` urgency, and `createdAt` (newest first).
  - `getDueDateStatus(dueDate?: string): DueDateStatus` — Converts a `YYYY-MM-DD` due date into `{ text, isUrgent, isApproaching }` labels (`"No due date"`, `"Overdue by ..."`, `"Due Today"`, `"Due Tomorrow (11:59 PM)"`, `"Due in X days"`, or `"Due Mon D"`).

### UI Components (`app/src/components/`)

- **`app/src/components/TaskHero.tsx`** (`'use client'`)
  - Renders the `"Today's Focus"` main card for `activeTask`.
  - Displays priority badge, due-date urgency badge (via `getDueDateStatus`), course name, title, description, decomposition progress bar (`completedSteps`, `totalSteps`, `progressPercent`), and an `"All steps are completed!"` banner with a `"Mark Done"` button when `allStepsCompleted` is `true`.
  - Highlights the first uncompleted sub-step with a `"Next Action"` badge (`nextActionStepId`).
  - Includes an inline form (`handleAddStepSubmit`) that validates non-empty step text before calling `onAddSubStep`, plus `"✓ Complete entire assignment"` and `"Delete assignment"` actions.
- **`app/src/components/TaskQueue.tsx`** (`'use client'`)
  - Renders `"Queued for Later This Week"` for `queuedTasks` (returns `null` when empty).
  - Shows each task's course, priority indicator, title, due-date status (`getDueDateStatus`), mini sub-step progress bar, a `"Switch Focus"` button (`onSelectFocus`), and a delete button (`onDeleteTask`).
- **`app/src/components/NewTaskModal.tsx`** (`'use client'`)
  - Modal form for creating a new assignment (`title`, `course`, `dueDate`, `priority`, `description`).
  - `handleSubmit` validates that `title.trim()` is non-empty (showing `"Please enter a task title."` if empty), calls `onAddTask(...)`, resets local form state, and closes the modal.

### Automated Tests (`app/tests/`)

- **`app/tests/task.test.ts`** and **`app/vitest.config.ts`**
  - Runs in Node environment (`environment: 'node'`).
  - Verifies data structures, title/sub-step validation logic, `sortTasks()` priority/due-date ordering, and `getDueDateStatus()` formatting against Stories S1, S2, and S3.

---

## 4. Current Strengths & Architectural Limits

- **Strengths of v1:** Clean separation between React UI components (`src/components/`), state orchestration (`src/app/page.tsx`), TypeScript types (`src/types/task.ts`), and pure storage/sorting helpers (`src/utils/storage.ts`). Zero network latency and no login friction.
- **Limitations of `localStorage` (Motivating Lab 6):**
  - Data lives only inside one browser on one device—opening the Vercel URL on a phone or different computer will not show saved assignments.
  - Clearing browser site data erases all tasks.
  - There is no user authentication or server-side PostgreSQL storage yet.
