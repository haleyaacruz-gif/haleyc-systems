# Problem Tracker — Usability Test Protocol & Results

**Project:** Problem Tracker  
**Course:** CPSC 311 Systems Analysis & Design  
**Date:** November 22, 2026  
**Test Duration:** ~5 minutes  
**Tester / Student:** Haley Cruz  
**Participant Role:** Undergraduate college student (unfamiliar with this application)  
**Status:** Completed  

---

## 1. Five-Minute Usability Test Plan

### Test Objective
Observe an unfamiliar college student interacting with Problem Tracker to evaluate whether the Today-Focused interface reduces decision paralysis, whether task creation and sub-step decomposition are intuitive, and where points of friction or hesitation occur.

### Script & Facilitator Instructions (1 minute)
> *"Hi! Thank you for helping me test this prototype for my Systems Analysis class. We're testing a tool called Problem Tracker, designed to help students organize assignments, figure out what to work on first, and break large projects into smaller steps.*  
>  
> *Please think out loud as you use it. Say whatever comes into your head—what you're looking at, what you expect to happen, and anything that feels confusing or easy. Remember, we are testing the application, not you. You cannot do anything wrong.*  
>  
> *Ready? Let's get started."*

---

## 2. Test Task for the Participant (~3–4 minutes)

1. **Add Three Upcoming Assignments:**
   - Add a high-priority assignment: *CPSC 311 Lab 4*, due tomorrow.
   - Add a medium-priority assignment: *MATH 231 Problem Set 7*, due in 3 days.
   - Add a low-priority assignment: *ENGL 101 Reading Response*, due next week.
2. **Identify What to Work on First:**
   - Look at the screen and state which assignment the system suggests working on first and why.
3. **Decompose an Assignment:**
   - For *CPSC 311 Lab 4*, break the assignment into two smaller steps:
     - Step A: *"Review requirements and flowchart"*
     - Step B: *"Build interface and run tests"*
4. **Complete a Step:**
   - Check off Step A as completed and observe what changes on the screen.

---

## 3. Observation & Observation Recording Sheet

### Participant Information
- **Participant Major / Year:** Not recorded
- **Device / Browser Used:** Not recorded
- **Total Time to Complete:** Approximately 5 minutes

### Task Completion & Behavioral Observations

| Evaluation Criteria | Completed? | Notes, Hesitations & Dead Clicks |
|---|---|---|
| **1. Add 3 assignments** | Yes | The participant successfully created all three assignments in the application. |
| **2. Identify what to work on first** | Not recorded | The participant's response to which assignment should be completed first was not recorded. |
| **3. Break assignment into smaller steps** | Not recorded | Completion of this task was not confirmed. |
| **4. Check off a step** | Yes | The participant successfully checked off tasks in the application. Individual sub-step completion was not confirmed. |

### Qualitative Observations

- **Notable User Quotes:**
  - The participant said they liked the setup and found it easy to work through.
- **Hesitations & Friction Points:**
  - No major difficulties were reported during the tasks they completed.
- **Dead Clicks:**
  - No dead clicks were reported.

---

## 4. Top Two Recommended Improvements

1. **Make Task Priorities and Deadlines Easy to Identify**
   - **Observation:** The participant found the overall setup easy to work through. Making the most urgent assignment stand out helps students quickly decide what to work on first.
   - **Actionable Fix:** Keep the highest-priority and most urgent assignment clearly displayed in the Today's Focus section with prominent badges.

2. **Make Assignment Progress Easy to Track**
   - **Observation:** The participant successfully added assignments and checked off tasks. Clear progress indicators can make it easier to manage larger assignments.
   - **Actionable Fix:** Keep the sub-step checklist, completion count, and progress bar visible so students can see what they have completed and what remains.

---

## 5. Summary of Usability Test

The participant successfully added three assignments and checked off tasks in Problem Tracker. They said they liked the setup and found it easy to work through. The participant was able to complete the actions they attempted without reporting major difficulties. Overall, the test provided positive initial feedback about the Today-Focused layout and its ease of use.

---

## 6. Changes and Improvements Implemented After Testing

Based on the participant's feedback and the second recommended improvement (*"Make Assignment Progress Easy to Track"*), the following concrete usability enhancements were implemented in the application:

1. **Queued Task Visual Progress Bars (`app/src/components/TaskQueue.tsx`):**
   - Added a mini horizontal progress bar and percentage indicator directly to each queued assignment card.
   - *Impact:* Students can now immediately see how far along they are on *all* assignments in their backlog without having to switch focus to view each card individually.

2. **Decomposition Header Completion Badge (`app/src/components/TaskHero.tsx`):**
   - Added an immediate status pill (`X/Y done`) in the "Breakdown Checklist" section header right next to the title.
   - *Impact:* Provides immediate visual confirmation whenever a step is checked off, making progress feel rewarding and easily visible at a glance.

**Verification:** The application was rebuilt and tested against the full automated test suite (`npm test` and `npm run build`), confirming that all 8 tests pass and the new visual progress indicators render cleanly.
