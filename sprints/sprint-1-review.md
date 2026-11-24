# Sprint 1 Review

## Report

**Plan goal:** No formal sprint plan file (`sprints/sprint-1-plan.md`) was created for Sprint 1. The goal established through the project context in `README.md` and weekly lab milestones was to conduct user research on student procrastination, define requirements and specifications, and build, test, and deploy a working task management web application ("Problem Tracker") with micro-step decomposition by November 23.

**What was produced:**
- **Project Documentation & Public Access:**
  - Context and problem definition in [`README.md`](README.md)
  - Publicly accessible Vercel production deployment: [https://haleyc-systems.vercel.app](https://haleyc-systems.vercel.app)
- **User Research & Requirements (Analysis):**
  - Three real, anonymized student stakeholder interviews in [`discovery/interview-1.md`](discovery/interview-1.md), [`discovery/interview-2.md`](discovery/interview-2.md), and [`discovery/interview-3.md`](discovery/interview-3.md)
  - System Requirements Specification including Problem Statement, JTBD, persona, journey map with mood scores, functional requirements (FR-01 to FR-06), non-functional requirements (NFR-01 to NFR-04), and MVP scope in [`discovery/requirements.md`](discovery/requirements.md)
- **Design & Architecture:**
  - Three user stories (S1: Organize, S2: Prioritize, S3: Decompose) with 12 acceptance criteria in [`specs/user-stories.md`](specs/user-stories.md)
  - Complete v1 System Specification covering data models, layout design, and scope boundaries in [`specs/v1-spec.md`](specs/v1-spec.md)
  - Student user journey and error path flowchart in [`design/flow.md`](design/flow.md)
  - Three static HTML UI mockups evaluating layout architectures in [`design/mockups/`](design/mockups/)
  - Design decision and Nielsen Norman heuristic evaluation in [`design/decision.md`](design/decision.md)
- **Implementation & Testing:**
  - Full Next.js (TypeScript) and Tailwind CSS application in [`app/`](app/) with `localStorage` persistence, Today-Focused priority elevation, and sub-step checklists
  - Vitest automated test suite in [`app/tests/task.test.ts`](app/tests/task.test.ts) covering all user stories with 8 passing tests
  - Usability testing protocol, participant notes, and post-test UI adjustments in [`design/usability-test-1.md`](design/usability-test-1.md)

**When the work happened:**
- 13 total commits across 5 active days during the sprint window (November 10 to November 23, 2026):
  - **Nov 12:** 3 commits (initial starter files, Lab 1 starter planner, and Lab 1 reflection)
  - **Nov 16:** 1 commit (Lab 2 problem tracker experiments)
  - **Nov 17:** 2 commits (Lab 2 conversational tracker and reflection)
  - **Nov 19:** 2 commits (Lab 3 user research and requirements elicitation)
  - **Nov 22:** 5 commits (user stories, flowchart, full Next.js Today-Focused app, usability testing, and Vercel deployment link)
- Busiest day: Sunday, November 22 (5 commits).

**Where it got stuck:**
- **Activity gaps:** There was a 4-day gap between Nov 12 and Nov 16, and a 3-day gap between Nov 19 and Nov 22, concentrating the final implementation, testing, and deployment into a single intensive work session on November 22.
- **Directory naming cleanup:** Commit `17c8605` was needed to fix a directory that was accidentally created with a trailing space (`labs/lab-03/discovery /` moved to `labs/lab-03/discovery/`).
- **Post-test iteration:** After the initial application build in commit `e715a1d`, an immediate follow-up commit (`d87eead`) was required to fix sub-step progress tracking calculations in `TaskHero.tsx` and `TaskQueue.tsx` identified during usability testing.

**SDLC phases covered:**
- **Analysis:** Conducted three student interviews, synthesized recurring pain points, built a user persona and journey map, and drafted 6 functional and 4 non-functional requirements in `discovery/`.
- **Design:** Wrote testable acceptance criteria in `specs/user-stories.md`, mapped application flow logic in `design/flow.md`, prototyped three distinct HTML mockups, and created the technical blueprint in `specs/v1-spec.md`.
- **Implementation:** Developed the Next.js React frontend, modular UI components (`TaskHero`, `TaskQueue`, `NewTaskModal`), and browser storage management in `app/src/`.
- **Testing:** Implemented automated unit tests with Vitest verifying all three stories in `app/tests/task.test.ts` (all 8 tests passing), and conducted a live usability test documented in `design/usability-test-1.md`.
- **Deployment:** Deployed the production application to Vercel at `https://haleyc-systems.vercel.app` and verified live public availability.

**Against the plan:**
Because no formal `sprints/sprint-1-plan.md` was created prior to the sprint, there was no predefined "Done looks like" checklist in the repository. Compared against the sprint goals outlined in `README.md` and the weekly course milestones, all planned deliverables were completed: the requirements and user stories are specified, the process flowchart and mockups are complete, automated tests pass, usability feedback was incorporated, and the system is deployed and publicly accessible.

---

## Retro

1. **Did you hit the goal?**  
   Yes. I created an application that people can access and use to manage their tasks in a faster and more efficient way. The goal was to make the process easier and more organized for users.

2. **About how many hours did you spend on this sprint, all in?**  
   Approximately 4–5 hours.

3. **If the plan changed, why?**  
   Yes. I spent more time coding and fixing issues with the application than I originally expected.

4. **Actual difficulty, 1 to 5, and why it differed from what you predicted.**  
   3. It was challenging to make sure everything was working correctly, but the individual tasks were not necessarily too difficult. The overall process just took longer than expected.

5. **What will you change next sprint (or on your next project)?**  
   I would give myself more time to work through the sprint at a slower pace instead of trying to complete everything within a short timeframe.
