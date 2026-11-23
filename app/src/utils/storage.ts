import { Task, Priority } from '../types/task';

const STORAGE_KEY = 'problem_tracker_tasks_v1';

export const INITIAL_SAMPLE_TASKS: Task[] = [
  {
    id: 'task-1',
    title: 'Lab 4: Process Flowchart & UI Mockups',
    description: 'Complete the user flow diagram and build three distinct static HTML mockups demonstrating layout alternatives.',
    course: 'CPSC 311: Systems Analysis',
    dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0], // Tomorrow
    priority: 'High',
    status: 'In Progress',
    createdAt: new Date().toISOString(),
    subSteps: [
      { id: 'step-1-1', text: 'Map flowchart in design/flow.md and refine user stories', isCompleted: true, order: 1 },
      { id: 'step-1-2', text: 'Code Mockup 1 (Dashboard) and Mockup 2 (Today Focus)', isCompleted: true, order: 2 },
      { id: 'step-1-3', text: 'Create Mockup 3 (Course-based) and add 2-sentence user assumptions', isCompleted: false, order: 3 },
    ],
  },
  {
    id: 'task-2',
    title: 'Problem Set 7: Mathematical Induction',
    description: 'Complete questions 1 through 6 on strong induction and well-ordering principle from Chapter 5.',
    course: 'MATH 231: Discrete Mathematics',
    dueDate: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0], // In 3 days
    priority: 'High',
    status: 'Todo',
    createdAt: new Date().toISOString(),
    subSteps: [
      { id: 'step-2-1', text: 'Review induction proofs from lecture notes', isCompleted: true, order: 1 },
      { id: 'step-2-2', text: 'Solve base cases and induction steps for Q1-Q3', isCompleted: false, order: 2 },
      { id: 'step-2-3', text: 'Write final solutions for Q4-Q6 neatly for PDF scan', isCompleted: false, order: 3 },
    ],
  },
  {
    id: 'task-3',
    title: 'Annotated Bibliography: Tech Ethics Paper',
    description: 'Find five scholarly peer-reviewed articles discussing algorithmic bias and write 150-word summaries for each.',
    course: 'ENGL 101: College Composition',
    dueDate: new Date(Date.now() + 86400000 * 5).toISOString().split('T')[0], // In 5 days
    priority: 'Medium',
    status: 'Todo',
    createdAt: new Date().toISOString(),
    subSteps: [
      { id: 'step-3-1', text: 'Find 5 peer-reviewed sources on Google Scholar', isCompleted: false, order: 1 },
      { id: 'step-3-2', text: 'Draft summaries and check APA format citations', isCompleted: false, order: 2 },
    ],
  },
];

export function loadTasks(): Task[] {
  if (typeof window === 'undefined') return INITIAL_SAMPLE_TASKS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_SAMPLE_TASKS));
      return INITIAL_SAMPLE_TASKS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    console.error('Failed to load tasks from localStorage', e);
    return [];
  }
}

export function saveTasks(tasks: Task[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (e) {
    console.error('Failed to save tasks to localStorage', e);
  }
}

const PRIORITY_WEIGHT: Record<Priority, number> = {
  High: 3,
  Medium: 2,
  Low: 1,
};

/**
 * Sorts tasks so the highest priority and most urgent tasks come first.
 * Acceptance Criteria AC-2.1 & AC-2.4
 */
export function sortTasks(tasks: Task[]): Task[] {
  return [...tasks].sort((a, b) => {
    // 1. Incomplete tasks come before completed tasks
    const aCompleted = a.status === 'Completed' || (a.subSteps.length > 0 && a.subSteps.every(s => s.isCompleted));
    const bCompleted = b.status === 'Completed' || (b.subSteps.length > 0 && b.subSteps.every(s => s.isCompleted));
    if (aCompleted !== bCompleted) {
      return aCompleted ? 1 : -1;
    }

    // 2. Priority weighting (High > Medium > Low)
    const priorityDiff = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];

    // 3. Due date urgency (earliest due date first)
    if (a.dueDate && b.dueDate) {
      if (a.dueDate !== b.dueDate) {
        // If due dates differ significantly, earlier due date takes precedence
        // But High priority with near due date stays ahead of Low priority
        const timeDiff = new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
        if (priorityDiff !== 0) {
          // If priority differs, combine priority weight with urgency
          return priorityDiff * 2 - (timeDiff > 0 ? 1 : -1);
        }
        return timeDiff;
      }
    } else if (a.dueDate && !b.dueDate) {
      return -1; // Having a due date is more urgent than none
    } else if (!a.dueDate && b.dueDate) {
      return 1;
    }

    // Fall back to priority difference
    if (priorityDiff !== 0) return priorityDiff;

    // Fall back to creation date (newest first)
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
}

export interface DueDateStatus {
  text: string;
  isUrgent: boolean;
  isApproaching: boolean;
}

export function getDueDateStatus(dueDate?: string): DueDateStatus {
  if (!dueDate || dueDate.trim() === '') {
    return { text: 'No due date', isUrgent: false, isApproaching: false };
  }

  const [year, month, day] = dueDate.split('-').map(Number);
  if (!year || !month || !day) {
    return { text: dueDate, isUrgent: false, isApproaching: false };
  }

  const due = new Date(year, month - 1, day);
  due.setHours(0, 0, 0, 0);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const diffTime = due.getTime() - today.getTime();
  const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return { text: `Overdue by ${Math.abs(diffDays)} day${Math.abs(diffDays) > 1 ? 's' : ''}`, isUrgent: true, isApproaching: true };
  } else if (diffDays === 0) {
    return { text: 'Due Today', isUrgent: true, isApproaching: true };
  } else if (diffDays === 1) {
    return { text: 'Due Tomorrow (11:59 PM)', isUrgent: true, isApproaching: true };
  } else if (diffDays <= 3) {
    return { text: `Due in ${diffDays} days`, isUrgent: false, isApproaching: true };
  } else {
    return {
      text: `Due ${due.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`,
      isUrgent: false,
      isApproaching: false,
    };
  }
}
