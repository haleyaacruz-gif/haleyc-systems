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
| **User Stories** | [`specs/user-stories.md`](specs/user-stories.md) | S1 (Organize), S2 (Prioritize), S3 (Decompose) with Acceptance Criteria |
| **Process Flowchart** | [`design/flow.md`](design/flow.md) | Mermaid flowchart of student user journey and error paths |
| **UI Mockups** | [`design/mockups/`](design/mockups/) | 3 throwaway static HTML mockups comparing layout strategies |
| **Design Decision** | [`design/decision.md`](design/decision.md) | Selection rationale for Mockup 2 (Today-Focused) & Nielsen heuristics |
| **System Spec (v1)** | [`specs/v1-spec.md`](specs/v1-spec.md) | Full MVP system blueprint, data models, and scope boundaries |
| **Implementation Tasks** | [`specs/v1-tasks.md`](specs/v1-tasks.md) | Verified implementation task checklist mapped to acceptance criteria |
| **Usability Test Results** | [`labs/lab-04/usability-test-1.md`](labs/lab-04/usability-test-1.md) | Usability test protocol, participant observations, and post-test improvements |
| **Lab 4 Reflection** | [`labs/lab-04/reflection.md`](labs/lab-04/reflection.md) | Student reflection on mockups, specifications, and challenges |

---

## How to Run the Application

### 1. Run the Next.js Development Server
From the repository root:
```bash
cd app
npm run dev
```
Open your web browser and navigate to:
```
http://localhost:3000
```

### 2. Run the Automated Test Suite
From the repository root:
```bash
cd app
npm test
```
This runs the Vitest test suite (`app/tests/task.test.ts`) validating:
- **Story S1:** Centralized task creation, optional fields, title validation errors, and storage.
- **Story S2:** Priority weighting (High > Medium > Low), due date urgency indicators ("Due Today", "Due Tomorrow"), and "No due date" handling.
- **Story S3:** Sub-step addition, step completion toggling, empty step validation, and complete status detection.

### 3. Build for Production
```bash
cd app
npm run build
```

---

## Repository Structure

| Folder | What goes in it |
|---|---|
| `app/` | Next.js (TypeScript) application with Tailwind CSS and Vitest test suite |
| `discovery/` | Interview synthesis and system requirements specification |
| `design/` | User flow, static HTML mockups, design decision, and usability test protocol |
| `specs/` | User stories, acceptance criteria, v1 system specification, and task checklist |
| `labs/` | Weekly course lab deliverables (`lab-01/` through `lab-04/`) |
| `architecture/` | System architecture diagrams, ERDs, SQL schemas |
| `sprints/` | Sprint plans and sprint review documentation |
| `peer-review/` | Peer code review documentation |
