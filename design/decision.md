# Design Decision: Today-Focused Interface (Mockup 2)

**Project:** Problem Tracker  
**Course:** CPSC 311 Systems Analysis & Design  
**Date:** November 22, 2026  
**Status:** Approved for Implementation  

---

## 1. Chosen Design Direction & Selection Rationale

After designing and evaluating three distinct static HTML prototypes in `design/mockups/`, I have selected **Mockup 2: Today-Focused** (`design/mockups/mockup-2-today-focus.html`) as the interface direction for Problem Tracker.

### Why Mockup 2 Was Selected
- **Organizes assignments one at a time:** Rather than forcing the student to process a long, intimidating list of deadlines across all courses at once, Mockup 2 presents the single most critical task right at the center of the screen.
- **Makes the interface easier to navigate:** By eliminating cluttered multi-column layouts, sidebars, and dense tables, the interface provides a calm, direct, and intuitive user journey where the student immediately knows where to look and what to do next.
- **Helps students work through larger assignments by breaking them into smaller steps:** Mockup 2 treats task decomposition as a first-class feature. Big academic projects are broken into concrete, manageable micro-steps with visible progress tracking, lowering the activation energy required to get started.
- **Directly eliminates decision paralysis:** The primary finding from our discovery research was that students delay starting assignments because they are unsure which task to tackle first. By elevating one high-priority, urgent assignment as "Today's Focus," the system solves the prioritization dilemma for the student.

---

## 2. Lessons Learned from Comparing All Three Mockups

Evaluating three different functional layouts side-by-side highlighted important trade-offs between information density and cognitive load:

| Mockup Prototype | Layout Approach | Strengths | Drawbacks / Why It Was Not Chosen |
|---|---|---|---|
| **Mockup 1: Traditional Dashboard** | Sidebar navigation, summary metric cards, full priority task list, upcoming schedule rail | Gives a high-density, panoramic overview of all courses and deadlines simultaneously. | **High cognitive load:** Presenting every upcoming deadline and metric at once triggers the exact anxiety and decision paralysis identified in our user persona. |
| **Mockup 2: Today-Focused** *(Selected)* | Single-column focus card, prominent step-by-step checklist, subordinated upcoming queue | Eliminates clutter, spotlights the immediate next action, and encourages task decomposition. | **Restricted visibility:** Future assignments are subordinate, requiring a conscious switch to view items beyond the immediate horizon (an intentional trade-off to preserve focus). |
| **Mockup 3: Course-Based Hub** | Multi-column grid organized by course (CPSC 311, MATH 231, ENGL 101, BFIN 320) with pacing meters | Excellent alignment with how students think during dedicated course study blocks. | **Fragmented prioritization:** Fails to clearly answer "What should I work on first across all my classes?", leaving the student to compare priorities across separate course boxes. |

**Key Takeaway:** For an overwhelmed college student, *more information is not better information*. While Mockups 1 and 3 provided thorough overviews, Mockup 2 was the only design that directly solved the core problem statement: preventing procrastination through clear prioritization and decomposition.

---

## 3. Core Features & Layout Elements to Keep

The following features and layout structures from Mockup 2 will be carried forward into the application implementation:

1. **"Today's Focus" Hero Card:**
   - Prominently positioned card at the top of the interface displaying the single highest-priority and most urgent assignment.
   - Includes course code, assignment title, due date urgency badge (e.g., "Due Tomorrow at 11:59 PM"), and brief description.
2. **Interactive Decomposition Checklist:**
   - A step-by-step micro-task checklist directly inside the hero card.
   - Visual progress bar showing completion percentage (e.g., "2 of 3 micro-steps completed (66%)").
   - Highlighted "Next Action" indicator on the active, uncompleted step so the student knows exactly where to resume work.
3. **Low-Friction In-Place Step Addition:**
   - A quick "+ Add Step" input directly beneath the checklist so breaking down assignments takes under 15 seconds (satisfying NFR-01).
4. **Subordinated "Queued for Later" Section:**
   - A simplified, collapsed list beneath the main hero card showing upcoming assignments for later in the week without crowding the active workspace.
   - Quick action to swap or promote an item into the "Today's Focus" slot when priorities change.

---

## 4. Alignment with Nielsen Usability Heuristics

The Today-Focused design strongly adheres to two foundational Nielsen Usability Heuristics:

### Heuristic 1: Recognition Rather Than Recall (Nielsen Heuristic #6)
> *"Minimize the user's memory load by making elements, actions, and options visible. The user should not have to remember information from one part of the interface to another."*

- **How Mockup 2 Applies This Heuristic:**
  - In a traditional to-do app, a student must mentally remember which course an assignment belongs to, recall where they left off, or remember what intermediate step needs to be done next.
  - Mockup 2 makes this completely visible at a glance: the course tag, due date, assignment context, and the exact sub-step labeled **"Next Action"** are displayed simultaneously.
  - When returning to the application after a study break or class, the student does not have to recall their thought process; the checked-off steps and active step immediately communicate their current progress.

### Heuristic 2: Aesthetic and Minimalist Design (Nielsen Heuristic #8)
> *"Interfaces should not contain information that is irrelevant or rarely needed. Every extra unit of information in an interface competes with the relevant units of information and diminishes their relative visibility."*

- **How Mockup 2 Applies This Heuristic:**
  - Mockup 2 deliberately omits extraneous visual noise—such as complex multi-level menus, dense analytical charts, and long backlogs of future weeks—that compete for the student's attention.
  - By subordinating future assignments to a clean "Queued for Later" drawer and giving visual prominence only to the task of the day, the interface ensures that the most critical information (the active task and its next step) receives 100% of the user's visual focus.
  - This minimalism reduces cognitive fatigue and directly prevents the visual clutter that triggers academic anxiety and procrastination.
