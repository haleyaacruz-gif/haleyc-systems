import { describe, it, expect } from 'vitest';
import { sortTasks, getDueDateStatus } from '../src/utils/storage';
import {
  buildSubStepInsertPayload,
  buildTaskInsertPayload,
  deriveTaskStatusFromSubSteps,
  mapDbTaskToTask,
  sanitizeDueDate,
  sanitizeOptionalText,
} from '../src/utils/supabaseTasks';
import {
  fetchMotivationQuote,
  parseDummyJsonQuote,
  resolveSimulationMode,
} from '../src/utils/quote';
import { Task } from '../src/types/task';

describe('Story S1: Organize assignments in one place', () => {
  it('AC-1.1 & AC-1.2: creates a task with title, description, course, and due date', () => {
    const task: Task = {
      id: 'test-1',
      title: 'Lab 4 Mockup Implementation',
      description: 'Build Next.js Today-Focused view',
      course: 'CPSC 311',
      dueDate: '2026-11-23',
      priority: 'High',
      status: 'Todo',
      createdAt: new Date().toISOString(),
      subSteps: [],
    };

    expect(task.title).toBe('Lab 4 Mockup Implementation');
    expect(task.description).toBe('Build Next.js Today-Focused view');
    expect(task.course).toBe('CPSC 311');
    expect(task.dueDate).toBe('2026-11-23');
    expect(task.priority).toBe('High');
  });

  it('AC-1.3: validates that an empty title is invalid', () => {
    const validateTitle = (title: string) => {
      if (!title.trim()) {
        return 'Please enter a task title.';
      }
      return null;
    };

    expect(validateTitle('')).toBe('Please enter a task title.');
    expect(validateTitle('   ')).toBe('Please enter a task title.');
    expect(validateTitle('Valid Task')).toBeNull();
  });
});

describe('Story S2: Identify the most important upcoming assignments', () => {
  it('AC-2.1 & AC-2.4: displays higher-priority and most urgent tasks before lower-priority tasks', () => {
    const lowPriorityTask: Task = {
      id: 'low',
      title: 'Low Priority Reading',
      priority: 'Low',
      dueDate: '2026-11-30',
      status: 'Todo',
      createdAt: '2026-11-20T10:00:00Z',
      subSteps: [],
    };

    const highPriorityTask: Task = {
      id: 'high',
      title: 'High Priority Lab',
      priority: 'High',
      dueDate: '2026-11-23',
      status: 'Todo',
      createdAt: '2026-11-21T10:00:00Z',
      subSteps: [],
    };

    const mediumPriorityTask: Task = {
      id: 'med',
      title: 'Medium Priority Quiz',
      priority: 'Medium',
      dueDate: '2026-11-25',
      status: 'Todo',
      createdAt: '2026-11-21T11:00:00Z',
      subSteps: [],
    };

    const sorted = sortTasks([lowPriorityTask, mediumPriorityTask, highPriorityTask]);
    expect(sorted[0].id).toBe('high');
    expect(sorted[1].id).toBe('med');
    expect(sorted[2].id).toBe('low');
  });

  it('AC-2.3: displays "No due date" when a task does not have a due date', () => {
    const emptyDateStatus = getDueDateStatus('');
    const undefinedDateStatus = getDueDateStatus(undefined);

    expect(emptyDateStatus.text).toBe('No due date');
    expect(undefinedDateStatus.text).toBe('No due date');
    expect(emptyDateStatus.isUrgent).toBe(false);
  });

  it('AC-2.2: visually flags urgent and approaching deadlines', () => {
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const todayStatus = getDueDateStatus(today);
    expect(todayStatus.text).toBe('Due Today');
    expect(todayStatus.isUrgent).toBe(true);
    expect(todayStatus.isApproaching).toBe(true);

    const tmrw = new Date();
    tmrw.setDate(tmrw.getDate() + 1);
    const tomorrow = `${tmrw.getFullYear()}-${String(tmrw.getMonth() + 1).padStart(2, '0')}-${String(tmrw.getDate()).padStart(2, '0')}`;
    const tomorrowStatus = getDueDateStatus(tomorrow);
    expect(tomorrowStatus.text).toContain('Due Tomorrow');
    expect(tomorrowStatus.isUrgent).toBe(true);
  });
});

describe('Story S3: Break large assignments into smaller steps', () => {
  it('AC-3.1 & AC-3.2: allows adding and completing smaller steps', () => {
    const task: Task = {
      id: 'task-steps',
      title: 'Term Project',
      priority: 'High',
      status: 'Todo',
      createdAt: new Date().toISOString(),
      subSteps: [
        { id: 's1', text: 'Step 1: Research', isCompleted: false, order: 1 },
        { id: 's2', text: 'Step 2: Prototype', isCompleted: false, order: 2 },
      ],
    };

    expect(task.subSteps.length).toBe(2);

    // Toggle step 1 complete
    task.subSteps[0].isCompleted = true;
    expect(task.subSteps[0].isCompleted).toBe(true);
    expect(task.subSteps[1].isCompleted).toBe(false);
  });

  it('AC-3.3: displays an error when attempting to add an empty sub-step', () => {
    const validateSubStep = (stepText: string) => {
      if (!stepText.trim()) {
        return 'Please enter a step description.';
      }
      return null;
    };

    expect(validateSubStep('')).toBe('Please enter a step description.');
    expect(validateSubStep('   ')).toBe('Please enter a step description.');
    expect(validateSubStep('Draft intro')).toBeNull();
  });

  it('AC-3.4: detects when all sub-steps on a task are completed', () => {
    const taskWithIncompleteSteps: Task = {
      id: 'task-inc',
      title: 'Incomplete Task',
      priority: 'Medium',
      status: 'Todo',
      createdAt: new Date().toISOString(),
      subSteps: [
        { id: 's1', text: 'Step 1', isCompleted: true, order: 1 },
        { id: 's2', text: 'Step 2', isCompleted: false, order: 2 },
      ],
    };

    const isAllDone1 =
      taskWithIncompleteSteps.subSteps.length > 0 &&
      taskWithIncompleteSteps.subSteps.every(s => s.isCompleted);
    expect(isAllDone1).toBe(false);

    // Complete remaining step
    taskWithIncompleteSteps.subSteps[1].isCompleted = true;
    const isAllDone2 =
      taskWithIncompleteSteps.subSteps.length > 0 &&
      taskWithIncompleteSteps.subSteps.every(s => s.isCompleted);
    expect(isAllDone2).toBe(true);
  });
});

describe('Supabase data mapping and sanitization', () => {
  it('converts blank dueDate and optional text strings to null for PostgreSQL', () => {
    expect(sanitizeDueDate('')).toBeNull();
    expect(sanitizeDueDate('   ')).toBeNull();
    expect(sanitizeDueDate(undefined)).toBeNull();
    expect(sanitizeDueDate('2026-12-10')).toBe('2026-12-10');

    expect(sanitizeOptionalText('')).toBeNull();
    expect(sanitizeOptionalText('   ')).toBeNull();
    expect(sanitizeOptionalText('  CPSC 311  ')).toBe('CPSC 311');
  });

  it('builds a valid tasks insert payload and rejects blank titles', () => {
    const payload = buildTaskInsertPayload('user-123', {
      title: '  Lab 6 Database  ',
      description: '',
      course: '  CPSC 311  ',
      dueDate: '',
      priority: 'High',
    });

    expect(payload).toEqual({
      user_id: 'user-123',
      title: 'Lab 6 Database',
      description: null,
      course: 'CPSC 311',
      due_date: null,
      priority: 'High',
      status: 'Todo',
    });

    expect(() =>
      buildTaskInsertPayload('user-123', {
        title: '   ',
        priority: 'Medium',
      })
    ).toThrow('Please enter a task title.');
  });

  it('builds a sub_steps insert payload with Option B user_id and rejects blank text', () => {
    const stepPayload = buildSubStepInsertPayload('user-123', 'task-456', '  Write schema.sql  ', 2);

    expect(stepPayload).toEqual({
      task_id: 'task-456',
      user_id: 'user-123',
      text: 'Write schema.sql',
      is_completed: false,
      step_order: 2,
    });

    expect(() =>
      buildSubStepInsertPayload('user-123', 'task-456', '   ', 1)
    ).toThrow('Please enter a step description.');
  });

  it('maps database task and ordered sub_step rows into frontend Task shape', () => {
    const mapped = mapDbTaskToTask({
      id: 'task-1',
      user_id: 'user-1',
      title: 'Finish ERD',
      description: null,
      course: null,
      due_date: null,
      priority: 'High',
      status: 'In Progress',
      created_at: '2026-12-03T10:00:00Z',
      sub_steps: [
        {
          id: 'step-2',
          task_id: 'task-1',
          user_id: 'user-1',
          text: 'Second step',
          is_completed: false,
          step_order: 2,
          created_at: '2026-12-03T10:02:00Z',
        },
        {
          id: 'step-1',
          task_id: 'task-1',
          user_id: 'user-1',
          text: 'First step',
          is_completed: true,
          step_order: 1,
          created_at: '2026-12-03T10:01:00Z',
        },
      ],
    });

    expect(mapped.dueDate).toBeUndefined();
    expect(getDueDateStatus(mapped.dueDate).text).toBe('No due date');
    expect(mapped.course).toBeUndefined();
    expect(mapped.subSteps.map(s => s.text)).toEqual(['First step', 'Second step']);
    expect(mapped.subSteps[0].isCompleted).toBe(true);
    expect(mapped.subSteps[1].order).toBe(2);
  });

  it('derives task status from sub-step completion state', () => {
    expect(deriveTaskStatusFromSubSteps([], 'Todo')).toBe('Todo');
    expect(
      deriveTaskStatusFromSubSteps([{ isCompleted: false }, { isCompleted: false }], 'In Progress')
    ).toBe('Todo');
    expect(
      deriveTaskStatusFromSubSteps([{ isCompleted: true }, { isCompleted: false }], 'Todo')
    ).toBe('In Progress');
    expect(
      deriveTaskStatusFromSubSteps([{ isCompleted: true }, { isCompleted: true }], 'In Progress')
    ).toBe('Completed');
  });
});

describe('Server-side quote API helpers (Part E)', () => {
  it('validates valid DummyJSON quotes and rejects unexpected shapes', () => {
    expect(
      parseDummyJsonQuote({ id: 1, quote: '  Start small.  ', author: '  Student  ' })
    ).toEqual({
      quote: 'Start small.',
      author: 'Student',
    });

    expect(parseDummyJsonQuote(null)).toBeNull();
    expect(parseDummyJsonQuote([])).toBeNull();
    expect(parseDummyJsonQuote({ quote: '   ', author: 'Someone' })).toBeNull();
    expect(parseDummyJsonQuote({ quote: 'Valid quote' })).toBeNull();
  });

  it('allows failure simulation modes only in development, never in production', () => {
    expect(resolveSimulationMode('unavailable', 'development')).toBe('unavailable');
    expect(resolveSimulationMode('timeout', 'development')).toBe('timeout');
    expect(resolveSimulationMode('invalid', 'development')).toBe('invalid');
    expect(resolveSimulationMode('unknown', 'development')).toBeNull();

    expect(resolveSimulationMode('unavailable', 'production')).toBeNull();
    expect(resolveSimulationMode('timeout', 'production')).toBeNull();
    expect(resolveSimulationMode('invalid', 'production')).toBeNull();
  });

  it('returns 200 on valid upstream quote and maps unavailable, timeout, and invalid responses', async () => {
    const okResult = await fetchMotivationQuote({
      nodeEnv: 'production',
      simulate: 'unavailable',
      fetchImpl: async () =>
        new Response(JSON.stringify({ id: 7, quote: 'Keep going.', author: 'Anon' }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
    });
    expect(okResult).toEqual({
      ok: true,
      status: 200,
      data: { quote: 'Keep going.', author: 'Anon' },
    });

    const unavailableResult = await fetchMotivationQuote({
      nodeEnv: 'development',
      simulate: 'unavailable',
    });
    expect(unavailableResult.ok).toBe(false);
    expect(unavailableResult.status).toBe(502);

    const timeoutResult = await fetchMotivationQuote({
      nodeEnv: 'development',
      simulate: 'timeout',
    });
    expect(timeoutResult.ok).toBe(false);
    expect(timeoutResult.status).toBe(504);

    const invalidResult = await fetchMotivationQuote({
      nodeEnv: 'development',
      simulate: 'invalid',
    });
    expect(invalidResult.ok).toBe(false);
    expect(invalidResult.status).toBe(502);

    const abortResult = await fetchMotivationQuote({
      nodeEnv: 'production',
      fetchImpl: async () => {
        const err = new Error('The operation was aborted');
        err.name = 'AbortError';
        throw err;
      },
    });
    expect(abortResult.ok).toBe(false);
    expect(abortResult.status).toBe(504);
  });
});
