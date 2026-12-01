# Data Flow Analysis: Problem Tracker (`app/`)

This document traces how data actually moves through `/Users/haleyc/haleyc-systems/app/` today, using the real functions and state hooks in the codebase, followed by how that flow will change when Supabase is added in Lab 6.

---

## 1. Where Data Lives Today

- **Primary Runtime Store:** React state (`tasks` and `activeTaskId`) in `HomePage` (`app/src/app/page.tsx`).
- **Browser Persistence Store:** `window.localStorage` under `STORAGE_KEY = 'problem_tracker_tasks_v1'` (`app/src/utils/storage.ts`).
- **Hosting / Delivery:** Vercel serves the compiled Next.js pages and client JavaScript bundle over HTTPS to the user's browser. Vercel does **not** store user assignments or run a database for this app.

---

## 2. Core Data Flows in the Current Application

### Flow A: Initial Load & Hydration
1. **Browser Request:** The user visits `https://haleyc-systems.vercel.app` (or `http://localhost:3000` locally).
2. **Initial Render:** `HomePage` renders with `mounted === false`, displaying `"Loading Problem Tracker..."` while the page hydrates in the browser.
3. **Read from `localStorage`:** The mount `useEffect` in `app/src/app/page.tsx` calls `loadTasks()` (`app/src/utils/storage.ts`):
   - Checks `localStorage.getItem('problem_tracker_tasks_v1')`.
   - If empty, writes `INITIAL_SAMPLE_TASKS` to `localStorage` and returns those 3 sample tasks.
   - Otherwise parses the JSON array from `localStorage`.
4. **Sort & Set Focus:** `HomePage` runs `sortTasks(loaded)`, calls `setTasks(sorted)`, sets `activeTaskId` to `sorted[0].id` (if non-empty), and sets `mounted` to `true`.
5. **Render UI:** `TaskHero` displays `activeTask`, and `TaskQueue` displays `queuedTasks`.

### Flow B: Creating a New Assignment
1. User clicks **`+ New Assignment`** in `HomePage`, setting `isModalOpen = true` and opening `NewTaskModal` (`app/src/components/NewTaskModal.tsx`).
2. User enters `title` (required), `course`, `dueDate`, `priority`, and `description`, then clicks **`Add Task`**.
3. `handleSubmit` in `NewTaskModal` trims inputs and checks `if (!title.trim())`:
   - If blank: sets `error` to `'Please enter a task title.'` and stops.
   - If valid: calls `onAddTask(...)` (`handleAddTask` in `app/src/app/page.tsx`).
4. `handleAddTask` builds a new `Task` object (`id: 'task-' + Date.now()`, `status: 'Todo'`, `createdAt: new Date().toISOString()`, `subSteps: []`), prepends it to `tasks`, runs `sortTasks(updated)`, calls `setTasks(sorted)`, and updates `activeTaskId` if the new task is the only task or sorted to index `0`.
5. The `[tasks, mounted]` `useEffect` in `HomePage` automatically runs `saveTasks(tasks)`, serializing the updated array with `JSON.stringify(tasks)` into `localStorage`.

### Flow C: Sorting & Determining "Today's Focus"
Whenever `tasks` are loaded, added, or re-evaluated, `sortTasks(tasks)` in `app/src/utils/storage.ts` produces a sorted copy using these rules in order:
1. **Completion Status:** Incomplete tasks come before completed tasks (`status === 'Completed'` or all `subSteps` have `isCompleted === true`).
2. **Priority Weight & Due Date Urgency:** Uses `PRIORITY_WEIGHT` (`High: 3`, `Medium: 2`, `Low: 1`). When both tasks have a `dueDate` and their priorities differ, it combines priority difference and due-date order (`priorityDiff * 2 - (timeDiff > 0 ? 1 : -1)`). When priorities match, earlier `dueDate` comes first. Tasks with a `dueDate` sort before tasks without one.
3. **Fallbacks:** Higher `priorityDiff`, then newer `createdAt`.
4. **Due-Date Labels:** `TaskHero` and `TaskQueue` call `getDueDateStatus(task.dueDate)` to compute `{ text, isUrgent, isApproaching }` relative to today's local date (`"No due date"`, `"Overdue by ..."`, `"Due Today"`, `"Due Tomorrow (11:59 PM)"`, `"Due in X days"`, or `"Due Mon D"`).

### Flow D: Updating Assignments & Sub-Steps
All updates modify the `tasks` array in React state via `setTasks(...)`, which triggers the `useEffect` hook to call `saveTasks(tasks)`:
- **Add Sub-Step (`handleAddSubStep`):** `TaskHero` `handleAddStepSubmit` validates `newStepText.trim()` (error: `'Please enter a step description.'`), then `handleAddSubStep` appends `{ id: 'step-...', text, isCompleted: false, order: task.subSteps.length + 1 }` to the matching task's `subSteps`.
- **Toggle Sub-Step (`handleToggleSubStep`):** Clicking a checklist row in `TaskHero` flips `step.isCompleted` for that `stepId`. `TaskHero` recalculates `completedSteps`, `progressPercent`, `allStepsCompleted`, and `nextActionStepId`.
- **Complete Assignment (`handleCompleteTask`):** Sets `status: 'Completed'` and marks every `SubStep` `isCompleted: true`, then sets `activeTaskId` to the next highest-priority incomplete task from `sortTasks(remaining)`.
- **Switch Focus (`onSelectFocus`):** Clicking **`Switch Focus`** in `TaskQueue` calls `setActiveTaskId(id)` in `HomePage` (UI-only state; does not rewrite `tasks`).
- **Delete Assignment (`handleDeleteTask`):** Removes the task from `tasks`; if it was the `activeTaskId`, picks the top task from `sortTasks(remaining)` or `null`.
- **Reset Sample Data (`handleResetSampleTasks`):** Restores `INITIAL_SAMPLE_TASKS`, sets `activeTaskId` to `INITIAL_SAMPLE_TASKS[0].id`, and calls `saveTasks(INITIAL_SAMPLE_TASKS)`.

---

## 3. How Data Flow Will Change in Lab 6 (Proposed Supabase Integration)

Currently, all persistence is synchronous and local to one browser (`localStorage.getItem` / `localStorage.setItem`). When migrating to **Supabase** in Lab 6:

1. **Authentication:** The browser will sign in through **Supabase Auth** so each student's tasks are scoped to their user account.
2. **Reads (`loadTasks` replacement):** On load, the app (via Supabase client or Next.js API/Server routes) will send an asynchronous HTTPS `SELECT` query to **Supabase PostgreSQL** (joining or querying `tasks` and `sub_steps`) instead of reading `localStorage`.
3. **Writes (`handleAddTask`, `handleAddSubStep`, `handleToggleSubStep`, `handleCompleteTask`, `handleDeleteTask`):** Each handler will send an asynchronous `INSERT`, `UPDATE`, or `DELETE` request to Supabase PostgreSQL, protected by **Row Level Security (RLS)** policies, and update React state from the persisted database response.
4. **Result:** Assignments and sub-steps will persist across devices, browsers, and browser cache clears instead of living only in one browser's `localStorage`.
