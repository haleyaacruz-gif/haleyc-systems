# Requirements: Student Task Organizer

## Problem Statement

College students struggle with procrastination, motivation, and organizing assignments across multiple classes and responsibilities. In three student interviews, participants described using different tools, including Apple Calendar, Canvas, Google Calendar, Notes, booklets, and alarms to manage their work. Students reported difficulty starting assignments because of distractions, lack of motivation, and fear of doing poorly. These challenges can result in stress, mistakes, and rushed assignments. One practice interviewee also described missing an assignment because they did not have a reminder. (Interviews 1–3; Practice Interview)

## Job to Be Done

When I'm managing multiple assignments and responsibilities, I want to organize my tasks, deadlines, and smaller steps in one place, so I can stay motivated, know where to start, and complete my work on time.

## Users and Stakeholders

| Role | Who (initials or title) | What they need from the system |
|---|---|---|
| Primary user | College students | An organized place to manage assignments, deadlines, reminders, and schedules |
| Stakeholder | Student users | A simple system that helps them stay organized and complete responsibilities |

**Not for:** Faculty members, university administrators, or people looking for a full learning management system.

## User Context

Based on the three student interviews, students currently use tools such as Canvas, Google Calendar, Apple Calendar, Notes, planners, and phone alarms. Their main challenges include procrastination, distractions, motivation, and keeping assignments organized. They want clearer deadlines, reminders, and ways to organize their responsibilities.

## Current Process (As-Is)

1. Receive assignments and deadlines through Canvas or class instructions.
2. Record assignments in different places, such as Notes, a planner, or a calendar.
3. Try to remember deadlines and schedule time to complete assignments.
4. Get distracted by phones, other activities, or personal responsibilities.
5. Sometimes delay starting assignments because of low motivation or fear of doing poorly.
6. Realize deadlines are approaching and rush to complete the work.
7. Experience stress, mistakes, or missed deadlines.

## Journey Map

```mermaid
journey
  title College Student Managing Assignments
  section Receiving Assignments
    Check Canvas and class assignments: 4: Student
    Record deadlines in different apps: 3: Student
  section Planning Work
    Organize tasks and schedules: 2: Student
    Decide which assignment to start: 2: Student
  section Completing Work
    Get distracted or procrastinate: 1: Student
    Rush to finish assignments: 2: Student
  section Meeting Deadlines
    Submit completed assignments: 3: Student
    Reflect on unfinished or rushed work: 2: Student
```

*Journey mood scores are preliminary estimates based on interview findings and should be validated with users.*

## Functional Requirements

| ID | The system shall... | Priority | Source |
|---|---|---|---|
| FR-1 | Allow users to add and organize assignments in one place. | Must | Interviews 1–3 |
| FR-2 | Allow users to enter assignment deadlines and due dates. | Must | Interviews 1–3 |
| FR-3 | Allow users to set reminders for upcoming deadlines. | Must | Interview 3; Practice Interview |
| FR-4 | Display an organized list of tasks and responsibilities. | Must | Interviews 1–3 |
| FR-5 | Allow users to break larger assignments into smaller steps. | Should | Interview 1; Practice Interview |
| FR-6 | Allow users to schedule time blocks for completing assignments. | Should | Interview 1; Practice Interview |
| FR-7 | Allow users to prioritize tasks based on deadlines. | Could | Further validation needed |

## Non-Functional Requirements

| ID | Category | Requirement | Source |
|---|---|---|---|
| NFR-1 | Usability | The system should be easy to navigate and keep information organized. | Interview 2 |
| NFR-2 | Usability | Users should be able to enter and find assignments without unnecessary steps. | Interviews 1–3 |
| NFR-3 | Performance | Reminders should be delivered reliably and in time for upcoming deadlines. | Interview 3; Practice Interview |

## Riskiest Assumption

The biggest assumption is that college students will consistently use a centralized task organizer instead of continuing to use their existing calendars, Notes apps, and planners. Even if students experience disorganization and procrastination, having everything in one place may not automatically improve their motivation or help them complete assignments.

**How I will test it:** Give three to five students a simple task organizer to use for several days. Ask whether it helped them organize assignments, remember deadlines, identify what to work on first, and complete tasks on time.

## MVP Scope

**In:**
- Add assignments and responsibilities.
- Enter assignment deadlines.
- View an organized task list.
- Set reminders for upcoming deadlines.

**Out:**
- Automatic Canvas assignment imports, because integration adds complexity before the basic idea is validated.
- AI-powered scheduling, because it is not necessary to test the core problem.
- Social features and student collaboration, because the initial focus is individual task organization.
- Advanced analytics and productivity tracking, because these features can be considered after testing the MVP.