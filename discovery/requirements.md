# Problem Tracker: System Requirements Specification

## 1. Problem Statement
College students juggling multiple courses and responsibilities struggle to keep track of their tasks, identify which assignments to begin first, and break large, daunting assignments into manageable steps. This lack of clear prioritization and task decomposition leads to decision paralysis, chronic procrastination, and stressful last-minute rushes.

---

## 2. Job to Be Done (JTBD)
> "When I'm juggling multiple assignments and responsibilities, I want to organize my tasks, know what I need to work on first, and break bigger tasks into smaller steps, so I can stay on track and avoid leaving everything until the last minute."

---

## 3. Users & Stakeholders
- **Primary User:** College student actively enrolled in coursework and balancing academic deadlines with personal responsibilities.
- **Secondary Stakeholders:** Course instructors and teaching assistants who evaluate and receive student submissions.

---

## 4. "Not For"
- **Not for enterprise project management:** Does not include client billing, timesheet approvals, or Gantt chart dependencies.
- **Not for software engineering team sprints:** Not intended as a Jira or GitHub Issues replacement for developer backlogs.
- **Not a complex social network:** No social feeds, public profile sharing, or group messaging.

---

## 5. User Persona: The Overwhelmed Student
- **Profile:** Undergraduate balancing 4–5 simultaneous courses alongside extracurriculars or work.
- **Goals:** Clearly see what needs attention today, start earlier on complex projects, and reduce academic anxiety.
- **Frustrations:** Getting overwhelmed by large assignments; not knowing which task to tackle first; forgetting deadlines until the last minute.

---

## 6. Current Process (As-Is Workflow)
1. **Assignment Intake:** Assignments and readings are assigned across different syllabi or course pages.
2. **Scattered Organization:** Deadlines are stored in memory, on scattered sticky notes, or left in syllabi.
3. **Prioritization Paralysis:** Facing several deadlines simultaneously, the student is unsure where to start and delays starting.
4. **Deadline Pressure:** Procrastination continues until the deadline is immediate (24–48 hours away).
5. **Last-Minute Crunch:** The student rushes through the assignment under high stress, submitting right before the deadline.

---

## 7. User Journey Map (with Mood Scores)
*(Mood scores range from 1 = High Stress/Low Satisfaction to 5 = Calm/High Satisfaction)*

```mermaid
journey
  title Student Task & Procrastination Journey
  section Task Intake
    Check syllabi across courses: 3: Student
    Realize volume of overlapping work: 2: Student
  section Decision Paralysis
    Unsure which task to begin first: 1: Student
    Intimidated by size of large assignments: 1: Student
    Delay starting / Procrastinate: 1: Student
  section Deadline Pressure
    Deadline approaches within 24 hours: 1: Student
    Rush to complete without sub-steps: 2: Student
  section Completion
    Turn in work stressed and exhausted: 2: Student
```

---

## 8. Functional Requirements

To ensure clear traceability, this section separates **Direct Student-Stated Needs** (what students explicitly described) from **Inferred Design Features** (how the system is designed to fulfill those needs).

| ID | Explicit Student-Stated Need | Inferred System Design Feature | Priority | Source |
|---|---|---|---|---|
| **FR-01** | Organize tasks in one centralized place | Unified problem/task list with title, description, and status | Must | JTBD & Student Interviews |
| **FR-02** | Know what to work on first | Priority and deadline-based sorting (clear indication of immediate next action) | Must | JTBD & Student Interviews |
| **FR-03** | Break bigger tasks into smaller steps | Sub-step checklist or milestone breakdown on each task card | Must | JTBD & Student Interviews |
| **FR-04** | Track upcoming deadlines | Visual deadline dates with approaching/urgent indicators | Must | JTBD & Student Interviews |
| **FR-05** | Update or adjust tasks as plans change | In-place editing of task details, priorities, and sub-steps | Should | Student Interviews & Lab 2 |
| **FR-06** | Track completed work | Checkbox completion toggle with visual confirmation | Should | Lab 1 & 2 Prototype |

---

## 9. Non-Functional Requirements
- **NFR-01 (Low Friction):** Creating a new task or sub-step shall require under 15 seconds so tracking does not become another chore.
- **NFR-02 (Data Privacy):** The application shall not collect real student names, email addresses, or student IDs.
- **NFR-03 (Data Persistence):** All entered tasks, sub-steps, and priorities must persist across browser reloads and sessions.
- **NFR-04 (Clarity & Simplicity):** The interface must immediately show the single highest-priority next task without clutter.

---

## 10. Riskiest Assumption & Smallest Test
- **Riskiest Assumption:** Organizing tasks, deadlines, and smaller steps in one place will help students decide where to start and reduce procrastination.
- **Smallest Test:** Provide a lightweight prototype to 3 students with upcoming deadlines, ask them to break down their biggest active assignment into 3 smaller sub-steps, and measure whether they begin working on Step 1 within 24 hours.

---

## 11. MVP (Minimum Viable Product) Scope
- **In Scope (v1 MVP):**
  - Centralized task creation and editing.
  - Priority ordering to clearly highlight "what to work on first".
  - Sub-step checklist for decomposing larger assignments.
  - Due date tracking with approaching deadline flags.
  - Local browser persistence.
- **Out of Scope (Deferred to Future Iterations):**
  - Automated LMS (Canvas/Blackboard) syllabus parsing.
  - Multi-user collaboration or group task assignments.
  - Push notifications or SMS reminders.
