
# Problem Tracker — Main User Flow

```mermaid
flowchart TD
    A[Student opens Problem Tracker] --> B{Are saved tasks available?}

    B -- No --> C[Display empty state]
    C --> D[Prompt student to add first task]
    D --> E[Enter task title and details]

    B -- Yes --> F[Display task list]
    F --> G[Sort tasks by priority and due date]
    G --> H[Highlight most urgent task]

    E --> I{Is task title valid?}
    I -- No --> J[Display error: Enter a task title]
    J --> E
    I -- Yes --> K[Save new task]
    K --> F

    H --> L[Student selects a task]
    L --> M[View task details]
    M --> N{Add smaller steps?}

    N -- Yes --> O[Enter a sub-step]
    O --> P{Is sub-step valid?}
    P -- No --> Q[Display error: Enter a step]
    Q --> O
    P -- Yes --> R[Save sub-step]
    R --> S[Display sub-step checklist]

    N -- No --> T[Continue working on task]
    S --> U{Are all steps complete?}
    U -- No --> V[Continue working on remaining steps]
    V --> S
    U -- Yes --> W[Display all steps completed]
```
