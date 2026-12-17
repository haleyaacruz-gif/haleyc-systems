# Problem Tracker — System Specification (v1 Spec)

**Project:** Problem Tracker  
**Course:** CPSC 311 Systems Analysis & Design  
**Date:** November 22, 2026  
**Document Version:** 1.0 (MVP)  
**Status:** Approved for Implementation  

---

## 1. Intent

### Purpose of Problem Tracker
Problem Tracker is a lightweight, student-centered academic productivity web application designed to help undergraduate college students manage their coursework, eliminate decision paralysis, and stop chronic procrastination.

### The Problem It Solves
College students typically balance 4 to 5 courses simultaneously alongside personal responsibilities. When facing multiple approaching deadlines from different syllabi, students frequently suffer from:
1. **Decision Paralysis:** Staring at a massive, undifferentiated to-do list makes it difficult to decide which assignment to start first.
2. **Task Intimidation:** Large academic projects (such as multi-page papers, lab reports, or problem sets) feel daunting as a single monolithic block, prompting students to put off starting until the final 24–48 hours.
3. **High-Stress Crunches:** Rushing through assignments at the last minute results in exhaustion, poor learning outcomes, and academic anxiety.

Problem Tracker directly addresses these challenges by organizing assignments in one place, automatically elevating the single most urgent task as **"Today's Focus,"** and guiding students to decompose large assignments into manageable, checkable micro-steps.

---

## 2. Stories and Acceptance Criteria

The system requirements are governed by the three core user stories defined in `specs/user-stories.md`:

### Story 1 (S1 / FR-01): Organize assignments in one place
> *As a college student, I want to add assignments to one centralized task list so that I can keep track of everything I need to complete.*

**Acceptance Criteria:**
- **AC-1.1:** WHEN a student enters a task title and clicks "Add Task" THE SYSTEM SHALL add the task to the task list.
- **AC-1.2:** WHEN a student creates a task THE SYSTEM SHALL allow them to include a description and due date.
- **AC-1.3:** WHEN a student tries to create a task without a title THE SYSTEM SHALL display an error asking them to enter a task title.
- **AC-1.4:** WHEN a student opens the application THE SYSTEM SHALL display their saved tasks.

---

### Story 2 (S2 / FR-02, FR-04): Identify the most important upcoming assignments
> *As a college student, I want to see my tasks organized by priority and due date so that I know what to work on first.*

**Acceptance Criteria:**
- **AC-2.1:** WHEN a student views their task list THE SYSTEM SHALL display the highest-priority and most urgent tasks first.
- **AC-2.2:** WHEN a task has an approaching due date THE SYSTEM SHALL visually identify it as approaching or urgent.
- **AC-2.3:** WHEN a task does not have a due date THE SYSTEM SHALL display "No due date" instead of an empty date.
- **AC-2.4:** WHEN multiple tasks have different priorities THE SYSTEM SHALL display higher-priority tasks before lower-priority tasks.

---

### Story 3 (S3 / FR-03): Break large assignments into smaller steps
> *As a college student, I want to create smaller steps within an assignment so that large projects feel more manageable.*

**Acceptance Criteria:**
- **AC-3.1:** WHEN a student opens a task THE SYSTEM SHALL allow them to add smaller steps to that task.
- **AC-3.2:** WHEN a student marks a sub-step complete THE SYSTEM SHALL visually show that the step is completed.
- **AC-3.3:** WHEN a student tries to add an empty sub-step THE SYSTEM SHALL display an error asking them to enter a step.
- **AC-3.4:** WHEN a student completes all sub-steps THE SYSTEM SHALL display that all steps are completed.

---

## 3. Screens and Flow

Based on the design decision documented in `design/decision.md`, Problem Tracker uses the **Today-Focused** layout (`design/mockups/mockup-2-today-focus.html`).

```
+-------------------------------------------------------------+
|  🎯 Problem Tracker            🗓️ Today: Monday, Nov 23     |
+-------------------------------------------------------------+
|                                                             |
|                    Your Focus For Today                     |
|                                                             |
|  +-------------------------------------------------------+  |
|  | 🔥 Priority #1 • Must Finish    ⚠️ Due Tomorrow       |  |
|  | CPSC 311: Systems Analysis                            |  |
|  | Lab 4: Process Flowchart & UI Mockups                 |  |
|  | Progress: [========--------] 66%                      |  |
|  |                                                       |  |
|  | Breakdown Checklist:                                  |  |
|  |  [X] Step 1: Map flowchart in design/flow.md          |  |
|  |  [X] Step 2: Code Mockup 1 & Mockup 2                 |  |
|  |  [ ] Step 3: Code Mockup 3 and user assumptions       |  |
|  |      >>> [ NEXT ACTION ]                              |  |
|  |                                                       |  |
|  |  [+ Add another micro-step...             ] [Add Step]|  |
|  +-------------------------------------------------------+  |
|                                                             |
|  Queued for Later This Week (Hidden from today's focus)     |
|  - MATH 231: Problem Set 7 (Due Thursday)   [Switch Focus]  |
|  - ENGL 101: Annotated Bibliography (Friday)[Switch Focus]  |
|                                                             |
|  [ + Add New Assignment Button ]                            |
+-------------------------------------------------------------+
```

### Main Screen Components:
1. **Header Bar:** Shows app identity and the current calendar date to orient the student.
2. **"Today's Focus" Hero Card:**
   - Highlights the single highest-priority, most urgent assignment.
   - Shows course tag, assignment title, due date, urgency badge, and description.
   - **Interactive Decomposition Checklist:** Checkable sub-steps with strikethrough styling when completed.
   - **Progress Indicator:** Visual bar displaying the percentage of completed sub-steps.
   - **"Next Action" Badge:** Visually highlights the immediate uncompleted sub-step to tell the student exactly where to resume.
   - **Inline Step Adder:** Quick text input and button allowing new steps to be added in under 15 seconds.
3. **Queued for Later Section:**
   - Subordinate, clean list of other upcoming assignments.
   - Keeps future tasks out of view to reduce anxiety while making them accessible.
   - Includes a **"Switch Focus"** button so students can manually elevate a different assignment if their study goals change.
4. **New Task Creation Modal / Form:**
   - Accessible via a floating or dedicated button.
   - Input fields: Assignment Title (required), Course, Description, Due Date, Priority (High, Medium, Low).
   - Validates required title and confirms task addition.

---

## 4. Data Specification

The application will store assignments and their decomposed sub-steps using structured JavaScript objects.

### Data Model

#### 1. Task Entity
| Field Name | Type | Required | Description / Example |
|---|---|---|---|
| `id` | `string` | Yes | Unique identifier (e.g., generated timestamp or UUID: `"task-1700712000"`) |
| `title` | `string` | Yes | Name of assignment (e.g., `"Lab 4: Flowchart & UI Mockups"`) |
| `description` | `string` | No | Optional details or instructions (e.g., `"Generate 3 static HTML mockups"`) |
| `course` | `string` | No | Course code/name (e.g., `"CPSC 311: Systems Analysis"`) |
| `dueDate` | `string` | No | ISO date string or `"No due date"` (e.g., `"2026-11-23"`) |
| `priority` | `string` | Yes | Priority level: `"High" \| "Medium" \| "Low"` (defaults to `"Medium"`) |
| `status` | `string` | Yes | Task state: `"Todo" \| "In Progress" \| "Completed"` |
| `createdAt` | `string` | Yes | ISO creation timestamp |
| `subSteps` | `SubStep[]` | Yes | Array of sub-step objects associated with this task |

#### 2. SubStep Entity
| Field Name | Type | Required | Description / Example |
|---|---|---|---|
| `id` | `string` | Yes | Unique identifier (e.g., `"step-1"`) |
| `text` | `string` | Yes | Actionable micro-step description (e.g., `"Complete flow.md"`) |
| `isCompleted` | `boolean` | Yes | Completion toggle (`true` or `false`) |
| `order` | `number` | Yes | Display sequence index (e.g., `1, 2, 3`) |

---

## 5. Decisions Already Made

To keep the development process smooth and standard across the course environment:
- **Framework:** **Next.js** (React with TypeScript) for a responsive, modular, component-based user interface.
- **Styling:** **Tailwind CSS** for rapid, utility-first styling consistent with Gonzaga course labs.
- **Deployment Platform:** **Vercel** for continuous deployment linked to the student's GitHub repository.
- **Storage for MVP (v1):** **Local browser storage (`localStorage`)**
  - All tasks and sub-steps will be serialized to JSON and stored directly in the browser.
  - This guarantees full persistence across page refreshes and browser restarts without requiring an external database, API keys, or sign-in friction in the first version.

---

## 6. Considered and Rejected

During Lab 4, three distinct architectural layouts were prototyped in static HTML and evaluated against user requirements:

1. **Mockup 1: Traditional Dashboard (`design/mockups/mockup-1-dashboard.html`)**
   - *Considered:* Full multi-panel dashboard with sidebar navigation, metric cards, priority table, and upcoming deadlines calendar rail.
   - *Why Rejected:* Presenting 15+ pieces of simultaneous information across all courses overwhelmed the user. It increased cognitive load and directly triggered the "prioritization paralysis" that the app is supposed to resolve.

2. **Mockup 3: Course-Based Hub (`design/mockups/mockup-3-course-based.html`)**
   - *Considered:* Multi-column layout grouping tasks by enrolled university courses (CPSC 311, MATH 231, ENGL 101, BFIN 320) with syllabus pacing meters.
   - *Why Rejected:* While helpful for subject-specific study blocks, grouping solely by course fragmented cross-course priorities. A student still had to mentally compare CPSC vs. Math vs. English tasks to figure out which assignment was due first overall.

---

## 7. Out of Scope (Deferred to Future Versions)

To ensure version 1 remains achievable as a focused, high-quality MVP, the following features are explicitly out of scope:
- **LMS Integrations:** Automated syllabus importing or scraping from Canvas, Blackboard, or Google Classroom.
- **Multi-User Collaboration:** Shared group task boards, peer task delegation, or public profile viewing.
- **Push Notifications / SMS Reminders:** Native device alerts, email notifications, or SMS text alerts.
- **Gantt Charts / Advanced Project Management:** Dependency tracking, billable hours, or burndown velocity charts.

---

## 8. Open Questions

The following implementation and design questions remain open for exploration during upcoming sprints:

1. **Automated Priority Calculation vs. Manual Sorting:**
   - *Question:* Should the "Today's Focus" hero task be determined automatically by sorting algorithm (closest due date + highest priority rating), or should students have a drag-and-drop / manual pin option to override it?
2. **Empty State Experience:**
   - *Question:* When a student first opens the app with 0 tasks, or after they check off every step for the day, what celebratory graphic and guidance should be displayed?
3. **Database Migration Timing:**
   - *Question:* In which lab/sprint should Supabase user authentication and PostgreSQL database storage replace `localStorage` to enable multi-device synchronization?
4. **Course Management:**
   - *Question:* Should courses be typed as freeform text (simple, low friction) or managed via a preset course list with color tags?

---

## 9. Sprint 2 Evolution (v2 — Supabase, Server APIs, CI & AI)

Following Sprint 1 (v1 `localStorage` MVP), Sprint 2 implemented the following additions while preserving the Today-Focused UX (`Mockup 2`) and all `S1`–`S3` behaviors:

- **Cloud Persistence & Auth (Lab 6, Story `S4`):** Replaced runtime `localStorage` task storage with **Supabase Auth** (`AuthGate.tsx`) and **Supabase PostgreSQL** (`public.tasks` and `public.sub_steps` via `app/src/utils/supabaseTasks.ts`). Database schema, foreign keys, triggers, and **Row Level Security (RLS)** policies are defined in `architecture/erd.md`, `architecture/schema.sql`, and `architecture/policies.sql`. `course` remains optional freeform `text` to preserve low-friction entry (`NFR-01`), and `due_date` stores `NULL` for `"No due date"`.
- **Server-Side Quote API (Lab 6 Part E, Story `S5`):** Added `GET /api/quote` (`app/src/app/api/quote/route.ts`, `app/src/utils/quote.ts`, `MotivationQuote.tsx`) to proxy DummyJSON server-side with a 5-second `AbortController` timeout and development-only `?simulate=` testing.
- **Automated Tests & CI (Lab 7):** Expanded Vitest coverage from 1 file (`app/tests/task.test.ts`) to 4 files (42 tests total across `task.test.ts`, `storage.test.ts`, `supabaseTasks.test.ts`, and `prioritize.test.ts`) running automatically on `push` and `pull_request` via `.github/workflows/test.yml`.
- **AI Task Priority Assistant (Lab 8, Story `S6`):** Added `TaskPriorityAssistant.tsx`, `POST /api/prioritize`, `app/src/utils/prioritize.ts`, and `app/prompts/task-priority.ts` using server-side Google Gemini calls and Zod structured output validation. Full details are documented in `specs/ai-feature.md`, `specs/ai-eval.csv`, and `specs/ai-eval-results.md`.
- **Updated Architecture Reference:** See `architecture/diagram.md`, `architecture/data-flow.md`, and `architecture/code-base-analysis.md`.
