# Problem Tracker — v1 Implementation Tasks

**Project:** Problem Tracker  
**Course:** CPSC 311 Systems Analysis & Design  
**Date:** November 22, 2026  
**Status:** Completed & Verified  

This checklist tracks the implementation of the Problem Tracker MVP, directly tied to the user stories in `specs/user-stories.md` and the system specifications in `specs/v1-spec.md`.

---

## Phase 1: Project Setup & Data Types
- [x] **T1.1 (Setup):** Initialize Next.js project with TypeScript and Tailwind CSS inside `app/`.
- [x] **T1.2 (Types):** Define TypeScript interfaces for `Task` and `SubStep` in `app/src/types/task.ts`.
- [x] **T1.3 (Storage):** Create local storage helper functions in `app/src/utils/storage.ts` to save and load tasks safely with fallback seeds.

---

## Phase 2: S1 — Organize Assignments in One Place
*Goal: Allow students to add assignments to a centralized task list with titles, descriptions, courses, priorities, and due dates.*
- [x] **T2.1 (AC-1.1):** Build "Add Assignment" modal or form with title, course, description, priority, and due date inputs.
- [x] **T2.2 (AC-1.2):** Ensure optional fields (description, course, due date) are properly saved alongside the task.
- [x] **T2.3 (AC-1.3):** Implement validation to display an error when a student attempts to submit a task without a title.
- [x] **T2.4 (AC-1.4):** On initial load, retrieve and render all saved tasks from browser `localStorage`.
- [x] **T2.5 (Empty State):** Render a friendly, encouraging empty state when no tasks are currently saved.

---

## Phase 3: S2 — Identify Most Important Upcoming Assignments
*Goal: Calculate and display the single most important task as "Today's Focus" and organize remaining tasks in "Queued for Later".*
- [x] **T3.1 (AC-2.1):** Implement priority and due-date sorting algorithm that evaluates urgency (Due Date + Priority weighting) to elevate the #1 task.
- [x] **T3.2 (Hero Card):** Render the #1 assignment prominently in the "Today's Focus" hero card following Mockup 2.
- [x] **T3.3 (AC-2.2):** Add visual urgency badges ("Due Today", "Due Tomorrow", "Approaching", "Overdue") based on due dates.
- [x] **T3.4 (AC-2.3):** Handle assignments with no due date, displaying "No due date" cleanly instead of empty dates.
- [x] **T3.5 (AC-2.4):** Ensure High priority tasks precede Medium and Low priority tasks in sorting and display.
- [x] **T3.6 (Queue):** Render remaining tasks in the subordinated "Queued for Later" section with a "Switch Focus" option.

---

## Phase 4: S3 — Break Large Assignments into Smaller Steps
*Goal: Decompose complex assignments into actionable micro-steps with progress tracking.*
- [x] **T4.1 (AC-3.1):** Allow students to add sub-steps to any task directly within the interface.
- [x] **T4.2 (AC-3.2):** Implement sub-step checkbox toggle that updates completion state and styles completed steps with strikethrough.
- [x] **T4.3 (AC-3.3):** Add validation displaying an error message if the student submits an empty sub-step.
- [x] **T4.4 (AC-3.4):** Display a completion banner or status when all sub-steps on a task are finished.
- [x] **T4.5 (Progress):** Add a visual percentage progress bar for decomposed sub-steps.
- [x] **T4.6 (Next Action):** Visually highlight the immediate next uncompleted step with a "Next Action" indicator.

---

## Phase 5: Verification & Polish
- [x] **T5.1:** Verify responsive layout across mobile and desktop viewports.
- [x] **T5.2:** Test data persistence by refreshing browser and verifying state remains intact.
- [x] **T5.3:** Run automated build (`npm run build`) and test suite (`npm test`).
- [x] **T5.4:** Document running instructions in `README.md`.
