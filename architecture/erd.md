# Entity-Relationship Diagram (ERD): Problem Tracker

**Project:** Problem Tracker (CPSC 311 Systems Analysis & Design — Lab 6, Part A)  
**Source Documents:** `discovery/requirements.md`, `specs/v1-spec.md`, `specs/user-stories.md`, `architecture/diagram.md`, `architecture/data-flow.md`, `app/src/types/task.ts`  
**Status:** Finalized Data Model (Ready for Part B SQL Implementation)

---

## 1. Overview & Design Decisions

This data model transitions **Problem Tracker** from browser-only `localStorage` (`problem_tracker_tasks_v1`) to a cloud **PostgreSQL** database in **Supabase**, while preserving every feature of the existing Today-Focused application:

1. **Minimal, Requirement-Driven Entities:** Only two application tables are needed—`tasks` and `sub_steps`—connected to Supabase Auth's built-in `auth.users` table. No custom `users` or `profiles` table is created (aligned with **NFR-02**, which avoids collecting personal names or student IDs).
2. **Ownership on Both Tables (Option B):** Both `tasks` and `sub_steps` include a `user_id` foreign key referencing `auth.users(id)` to keep Supabase **Row Level Security (RLS)** policies simple and direct. Every sub-step's `user_id` must match its parent task's `user_id`.
3. **Course as Optional Text:** `course` remains a single nullable `text` column on `tasks` (rather than a separate `courses` table) to match `NewTaskModal.tsx` and keep task creation under 15 seconds (**NFR-01**).
4. **No Redundant Calculated Columns:** Derived UI values such as `progressPercent`, `completedSteps`, `allStepsCompleted`, and `activeTaskId` remain computed in the React frontend and are not stored in the database.

---

## 2. Entity-Relationship Diagram

```mermaid
erDiagram
    AUTH_USERS {
        uuid id PK "Built-in Supabase Auth user ID"
    }

    TASKS {
        uuid id PK "Default gen_random_uuid()"
        uuid user_id FK "References auth.users(id)"
        text title "NOT NULL (required by AC-1.3)"
        text description "Optional task details"
        text course "Optional course label"
        date due_date "Nullable; NULL means No due date"
        text priority "High | Medium | Low (default Medium)"
        text status "Todo | In Progress | Completed (default Todo)"
        timestamptz created_at "NOT NULL, default now()"
    }

    SUB_STEPS {
        uuid id PK "Default gen_random_uuid()"
        uuid task_id FK "References tasks(id) ON DELETE CASCADE"
        uuid user_id FK "References auth.users(id); must match parent task"
        text text "NOT NULL (required by AC-3.3)"
        boolean is_completed "NOT NULL, default false"
        integer step_order "NOT NULL, default 1"
        timestamptz created_at "NOT NULL, default now()"
    }

    AUTH_USERS ||--o{ TASKS : "owns (1:N)"
    AUTH_USERS ||--o{ SUB_STEPS : "owns (1:N)"
    TASKS ||--o{ SUB_STEPS : "contains (1:N)"
```

*(Note: `AUTH_USERS` represents Supabase's built-in `auth.users` table, which is managed automatically by Supabase Auth.)*

---

## 3. Table & Column Specifications

### Table 1: `tasks`
Stores each assignment or problem tracked by a student (`Task` in `app/src/types/task.ts`).

| Column | Maps From (`app/`) | PostgreSQL Type | Nullable | Default / Constraint | Purpose |
|---|---|---|---|---|---|
| `id` | `Task.id` | `uuid` | `NOT NULL` | **PK**, `gen_random_uuid()` | Uniquely identifies each assignment |
| `user_id` | *(new for Lab 6)* | `uuid` | `NOT NULL` | **FK** → `auth.users(id)` `ON DELETE CASCADE` | Establishes row ownership for the signed-in student |
| `title` | `Task.title` | `text` | `NOT NULL` | — | Required assignment title (**AC-1.1**, **AC-1.3**) |
| `description` | `Task.description` | `text` | Nullable | — | Optional notes or instructions (**AC-1.2**) |
| `course` | `Task.course` | `text` | Nullable | — | Optional freeform course label (e.g., `"CPSC 311: Systems Analysis"`) |
| `due_date` | `Task.dueDate` | `date` | Nullable | `NULL` | Calendar due date (`YYYY-MM-DD`). `NULL` renders as `"No due date"` (**AC-2.3**) |
| `priority` | `Task.priority` | `text` | `NOT NULL` | `'Medium'`, `CHECK (priority IN ('High', 'Medium', 'Low'))` | Priority weight for sorting Today's Focus (**AC-2.1**, **AC-2.4**) |
| `status` | `Task.status` | `text` | `NOT NULL` | `'Todo'`, `CHECK (status IN ('Todo', 'In Progress', 'Completed'))` | Overall completion state (**FR-01**, **FR-06**) |
| `created_at` | `Task.createdAt` | `timestamptz` | `NOT NULL` | `now()` | Creation timestamp used as a sorting tie-breaker |

### Table 2: `sub_steps`
Stores the smaller, checkable micro-steps inside an assignment (`SubStep` in `app/src/types/task.ts`).

| Column | Maps From (`app/`) | PostgreSQL Type | Nullable | Default / Constraint | Purpose |
|---|---|---|---|---|---|
| `id` | `SubStep.id` | `uuid` | `NOT NULL` | **PK**, `gen_random_uuid()` | Uniquely identifies each sub-step |
| `task_id` | *(replaces nested array)* | `uuid` | `NOT NULL` | **FK** → `tasks(id)` `ON DELETE CASCADE` | Links the sub-step to its parent task |
| `user_id` | *(new for Lab 6)* | `uuid` | `NOT NULL` | **FK** → `auth.users(id)` `ON DELETE CASCADE` | Direct owner ID for RLS; must match `tasks.user_id` |
| `text` | `SubStep.text` | `text` | `NOT NULL` | — | Required micro-step description (**AC-3.1**, **AC-3.3**) |
| `is_completed` | `SubStep.isCompleted` | `boolean` | `NOT NULL` | `false` | Completion checkbox toggle (**AC-3.2**) |
| `step_order` | `SubStep.order` | `integer` | `NOT NULL` | `1` | Display sequence (`1, 2, 3...`). Renamed from `order` to avoid the SQL reserved keyword `ORDER` |
| `created_at` | *(new for Lab 6)* | `timestamptz` | `NOT NULL` | `now()` | Creation timestamp for auditing and deterministic ordering |

---

## 4. Relationships & Integrity Rules

1. **`auth.users` → `tasks` (One-to-Many, `1:N`)**
   - One student account can own zero, one, or many rows in `tasks`.
   - Each row in `tasks` belongs to exactly one user via `tasks.user_id`.
   - `ON DELETE CASCADE` removes a user's tasks if their auth account is deleted.

2. **`tasks` → `sub_steps` (One-to-Many, `1:N`)**
   - One task can contain zero, one, or many rows in `sub_steps`.
   - Each row in `sub_steps` belongs to exactly one task via `sub_steps.task_id`.
   - `ON DELETE CASCADE` automatically deletes all child sub-steps when a parent task is deleted (matching `handleDeleteTask` in `app/src/app/page.tsx`).

3. **`auth.users` → `sub_steps` (One-to-Many, `1:N`) & Ownership Consistency**
   - `sub_steps.user_id` references `auth.users(id)` (`ON DELETE CASCADE`) so RLS policies can evaluate `auth.uid() = user_id` directly on `sub_steps`.
   - **Ownership Invariant:** Every sub-step's `user_id` must match its parent task's `user_id`. In Part B, both application logic and RLS `WITH CHECK` policies (verifying the parent `task_id` belongs to `auth.uid()`) will enforce this invariant so a user can never attach a sub-step to someone else's task.

---

## 5. Normalization Verification (1NF, 2NF, 3NF)

| Normal Form | Status | Explanation & Corrections Applied |
|---|---|---|
| **1NF** (Atomic values; no repeating groups) | **Pass** | In the v1 `localStorage` model, `Task.subSteps` was a nested array (`SubStep[]`). Extracting sub-steps into the separate `sub_steps` table eliminates repeating groups so every column holds a single atomic value. |
| **2NF** (In 1NF; no partial dependencies on a composite key) | **Pass** | Both `tasks` and `sub_steps` use a single-column `uuid` primary key (`id`). No non-key column depends on only part of a primary key, and task-level fields (`title`, `course`, `due_date`, `priority`) are stored only in `tasks`. |
| **3NF** (In 2NF; no transitive dependencies or derivable columns) | **Pass (with documented RLS trade-off)** | **Corrections applied:** (1) `due_date` stores `NULL` instead of the string `"No due date"` so date sorting and typing remain clean; (2) no derived columns (`progress_percent`, `completed_steps_count`) are stored in `tasks`; (3) `course` has no dependent sub-attributes, so keeping it as optional `text` satisfies 3NF while preserving low-friction entry. **Intentional trade-off:** Storing `user_id` on `sub_steps` alongside `task_id` introduces a controlled transitive dependency (`sub_steps.id` → `task_id` → `tasks.user_id`), chosen deliberately to simplify Supabase RLS policies and guarded by matching-owner checks. |

---

## 6. Traceability to Existing App & Requirements

- **Centralized Task Organization (`FR-01`, `S1`):** Supported by `tasks` (`title`, `description`, `course`, `due_date`, `status`).
- **Priority & Deadline Focus (`FR-02`, `FR-04`, `S2`):** Supported by `tasks.priority`, `tasks.due_date`, `tasks.status`, and `tasks.created_at`, matching `sortTasks()` and `getDueDateStatus()` in `app/src/utils/storage.ts`.
- **Task Decomposition (`FR-03`, `FR-06`, `S3`):** Supported by `sub_steps` (`task_id`, `text`, `is_completed`, `step_order`), matching `TaskHero.tsx` progress calculation and "Next Action" highlighting.
- **Privacy & Multi-Device Persistence (`NFR-02`, `NFR-03`):** Supported by `auth.users(id)` ownership without storing names, emails, or student IDs in application tables.
