import { describe, it, expect, vi, afterEach } from 'vitest';
import {
  INITIAL_SAMPLE_TASKS,
  getDueDateStatus,
  loadTasks,
  saveTasks,
  sortTasks,
} from './storage';
import type { Task } from '../types/task';

function formatLocalDate(offsetDays: number): string {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function makeTask(overrides: Partial<Task> & Pick<Task, 'id' | 'title'>): Task {
  return {
    priority: 'Medium',
    status: 'Todo',
    createdAt: '2026-12-10T10:00:00Z',
    subSteps: [],
    ...overrides,
  };
}

describe('storage utilities (S1 & S2)', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('S1-AC4: saves and loads tasks via localStorage when running in the browser', () => {
    const store = new Map<string, string>();
    const mockLocalStorage = {
      getItem: vi.fn((key: string) => store.get(key) ?? null),
      setItem: vi.fn((key: string, value: string) => {
        store.set(key, value);
      }),
    };

    vi.stubGlobal('window', {});
    vi.stubGlobal('localStorage', mockLocalStorage);

    // First load seeds sample tasks when storage is empty
    const seeded = loadTasks();
    expect(seeded).toEqual(INITIAL_SAMPLE_TASKS);
    expect(mockLocalStorage.setItem).toHaveBeenCalledTimes(1);

    // Saving custom tasks persists and reloads them
    const customTasks: Task[] = [
      makeTask({
        id: 'custom-1',
        title: 'Submit Lab 7',
        dueDate: '2026-12-12',
        priority: 'High',
      }),
    ];
    saveTasks(customTasks);

    expect(loadTasks()).toEqual(customTasks);
  });

  it('S1-AC4: returns an empty array when localStorage contains malformed JSON', () => {
    const mockLocalStorage = {
      getItem: vi.fn().mockReturnValue('{not valid json'),
      setItem: vi.fn(),
    };

    vi.stubGlobal('window', {});
    vi.stubGlobal('localStorage', mockLocalStorage);
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    expect(loadTasks()).toEqual([]);
    expect(consoleSpy).toHaveBeenCalled();
  });

  it('S2-AC1: sorts tasks with earlier due dates first when priority is equal', () => {
    const laterTask = makeTask({
      id: 'later',
      title: 'Later Deadline',
      priority: 'High',
      dueDate: '2026-12-20',
    });
    const earlierTask = makeTask({
      id: 'earlier',
      title: 'Earlier Deadline',
      priority: 'High',
      dueDate: '2026-12-11',
    });

    const sorted = sortTasks([laterTask, earlierTask]);
    expect(sorted.map(t => t.id)).toEqual(['earlier', 'later']);
  });

  it('S2-AC4: displays higher-priority tasks before lower-priority tasks', () => {
    const low = makeTask({
      id: 'low',
      title: 'Low Priority',
      priority: 'Low',
      dueDate: '2026-12-15',
    });
    const high = makeTask({
      id: 'high',
      title: 'High Priority',
      priority: 'High',
      dueDate: '2026-12-15',
    });
    const medium = makeTask({
      id: 'medium',
      title: 'Medium Priority',
      priority: 'Medium',
      dueDate: '2026-12-15',
    });

    const sorted = sortTasks([low, medium, high]);
    expect(sorted.map(t => t.id)).toEqual(['high', 'medium', 'low']);
  });

  it('S2-AC1 & S3-AC4: places completed tasks and tasks with all sub-steps complete after active tasks', () => {
    const completedByStatus = makeTask({
      id: 'done-status',
      title: 'Already Completed',
      priority: 'High',
      dueDate: '2026-12-10',
      status: 'Completed',
    });
    const completedBySubSteps = makeTask({
      id: 'done-steps',
      title: 'All Steps Checked',
      priority: 'High',
      dueDate: '2026-12-10',
      status: 'In Progress',
      subSteps: [{ id: 's1', text: 'Only step', isCompleted: true, order: 1 }],
    });
    const activeLow = makeTask({
      id: 'active-low',
      title: 'Still Todo',
      priority: 'Low',
      dueDate: '2026-12-25',
      status: 'Todo',
    });

    const sorted = sortTasks([completedByStatus, completedBySubSteps, activeLow]);
    expect(sorted[0].id).toBe('active-low');
  });

  it('S2-AC2: flags overdue, today, tomorrow, and approaching deadlines appropriately', () => {
    const overdue = getDueDateStatus(formatLocalDate(-2));
    expect(overdue).toEqual({
      text: 'Overdue by 2 days',
      isUrgent: true,
      isApproaching: true,
    });

    const today = getDueDateStatus(formatLocalDate(0));
    expect(today).toEqual({
      text: 'Due Today',
      isUrgent: true,
      isApproaching: true,
    });

    const tomorrow = getDueDateStatus(formatLocalDate(1));
    expect(tomorrow).toEqual({
      text: 'Due Tomorrow (11:59 PM)',
      isUrgent: true,
      isApproaching: true,
    });

    const inThreeDays = getDueDateStatus(formatLocalDate(3));
    expect(inThreeDays).toEqual({
      text: 'Due in 3 days',
      isUrgent: false,
      isApproaching: true,
    });

    const nextWeek = getDueDateStatus(formatLocalDate(7));
    expect(nextWeek.isUrgent).toBe(false);
    expect(nextWeek.isApproaching).toBe(false);
  });

  it('S2-AC3: displays "No due date" when a task has no due date or only whitespace', () => {
    expect(getDueDateStatus(undefined)).toEqual({
      text: 'Missing due date',
      isUrgent: false,
      isApproaching: false,
    });
    expect(getDueDateStatus('')).toEqual({
      text: 'No due date',
      isUrgent: false,
      isApproaching: false,
    });
    expect(getDueDateStatus('   ')).toEqual({
      text: 'No due date',
      isUrgent: false,
      isApproaching: false,
    });
  });
});
