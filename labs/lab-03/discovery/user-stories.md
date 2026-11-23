
# Problem Tracker — User Stories

## S1 (FR-01): Organize assignments in one place

As a college student, I want to add assignments to one centralized task list so that I can keep track of everything I need to complete.

Acceptance criteria:
- WHEN a student enters a task title and clicks "Add Task" THE SYSTEM SHALL add the task to the task list.
- WHEN a student creates a task THE SYSTEM SHALL allow them to include a description and due date.
- WHEN a student tries to create a task without a title THE SYSTEM SHALL display an error asking them to enter a task title.
- WHEN a student opens the application THE SYSTEM SHALL display their saved tasks.

## S2 (FR-02, FR-04): Identify the most important upcoming assignments

As a college student, I want to see my tasks organized by priority and due date so that I know what to work on first.

Acceptance criteria:
- WHEN a student views their task list THE SYSTEM SHALL display the highest-priority and most urgent tasks first.
- WHEN a task has an approaching due date THE SYSTEM SHALL visually identify it as approaching or urgent.
- WHEN a task does not have a due date THE SYSTEM SHALL display "No due date" instead of an empty date.
- WHEN multiple tasks have different priorities THE SYSTEM SHALL display higher-priority tasks before lower-priority tasks.

## S3 (FR-03): Break large assignments into smaller steps

As a college student, I want to create smaller steps within an assignment so that large projects feel more manageable.

Acceptance criteria:
- WHEN a student opens a task THE SYSTEM SHALL allow them to add smaller steps to that task.
- WHEN a student marks a sub-step complete THE SYSTEM SHALL visually show that the step is completed.
- WHEN a student tries to add an empty sub-step THE SYSTEM SHALL display an error asking them to enter a step.
- WHEN a student completes all sub-steps THE SYSTEM SHALL display that all steps are completed.


