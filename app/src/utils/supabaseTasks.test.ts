import { describe, it, expect, vi } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import {
  addSubStepInDb,
  buildSubStepInsertPayload,
  buildTaskInsertPayload,
  completeTaskInDb,
  createTaskInDb,
  deleteTaskInDb,
  deriveTaskStatusFromSubSteps,
  fetchTasksForUser,
  mapDbTaskToTask,
  seedSampleTasksInDb,
  toggleSubStepInDb,
} from './supabaseTasks';

describe('supabaseTasks utilities (S1 & S3)', () => {
  it('S1-AC1 & S1-AC2: builds a task insert payload with title, description, course, and due date', () => {
    const payload = buildTaskInsertPayload('user-1', {
      title: '  Lab 7 Automated Testing  ',
      description: '  Write unit tests for utilities  ',
      course: '  CPSC 311  ',
      dueDate: '2026-12-15',
      priority: 'High',
    });

    expect(payload).toEqual({
      user_id: 'user-1',
      title: 'Lab 7 Automated Testing',
      description: 'Write unit tests for utilities',
      course: 'CPSC 311',
      due_date: '2026-12-15',
      priority: 'High',
      status: 'Todo',
    });
  });

  it('S1-AC1 & S1-AC2: creates a task via createTaskInDb and returns mapped Task fields', async () => {
    const insertedRow = {
      id: 'task-100',
      user_id: 'user-1',
      title: 'Study for Systems Final',
      description: 'Review Chapters 1-5',
      course: 'CPSC 311',
      due_date: '2026-12-18',
      priority: 'High' as const,
      status: 'Todo' as const,
      created_at: '2026-12-10T10:00:00Z',
    };

    const single = vi.fn().mockResolvedValue({ data: insertedRow, error: null });
    const select = vi.fn().mockReturnValue({ single });
    const insert = vi.fn().mockReturnValue({ select });
    const from = vi.fn().mockReturnValue({ insert });
    const mockSupabase = { from } as unknown as SupabaseClient;

    const created = await createTaskInDb(mockSupabase, 'user-1', {
      title: '  Study for Systems Final  ',
      description: 'Review Chapters 1-5',
      course: 'CPSC 311',
      dueDate: '2026-12-18',
      priority: 'High',
    });

    expect(from).toHaveBeenCalledWith('tasks');
    expect(insert).toHaveBeenCalledWith({
      user_id: 'user-1',
      title: 'Study for Systems Final',
      description: 'Review Chapters 1-5',
      course: 'CPSC 311',
      due_date: '2026-12-18',
      priority: 'High',
      status: 'Todo',
    });
    expect(created).toEqual({
      id: 'task-100',
      title: 'Study for Systems Final',
      description: 'Review Chapters 1-5',
      course: 'CPSC 311',
      dueDate: '2026-12-18',
      priority: 'High',
      status: 'Todo',
      createdAt: '2026-12-10T10:00:00Z',
      subSteps: [],
    });
  });

  it('S1-AC3: rejects a blank task title without calling Supabase', async () => {
    const from = vi.fn();
    const mockSupabase = { from } as unknown as SupabaseClient;

    expect(() =>
      buildTaskInsertPayload('user-1', {
        title: '   ',
        description: 'Missing title',
        priority: 'Medium',
      })
    ).toThrow('Please enter a task title.');

    await expect(
      createTaskInDb(mockSupabase, 'user-1', {
        title: '',
        priority: 'Medium',
      })
    ).rejects.toThrow('Please enter a task title.');

    expect(from).not.toHaveBeenCalled();
  });

  it('S1 & S4: logs Supabase error details and throws when createTaskInDb fails (e.g., RLS denial)', async () => {
    const dbError = {
      message: 'new row violates row-level security policy for table "tasks"',
      code: '42501',
      details: null,
      hint: null,
    };
    const single = vi.fn().mockResolvedValue({ data: null, error: dbError });
    const select = vi.fn().mockReturnValue({ single });
    const insert = vi.fn().mockReturnValue({ select });
    const from = vi.fn().mockReturnValue({ insert });
    const mockSupabase = { from } as unknown as SupabaseClient;
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    await expect(
      createTaskInDb(mockSupabase, 'user-1', {
        title: 'MIS Final Demo',
        priority: 'High',
      })
    ).rejects.toThrow('new row violates row-level security policy for table "tasks"');

    expect(consoleSpy).toHaveBeenCalledWith('Supabase createTaskInDb failed:', {
      message: dbError.message,
      code: '42501',
      details: null,
      hint: null,
    });
    consoleSpy.mockRestore();
  });

  it('S1-AC4: fetches saved tasks and orders nested sub-steps by step_order', async () => {
    const dbRows = [
      {
        id: 'task-1',
        user_id: 'user-1',
        title: 'Saved Assignment',
        description: null,
        course: null,
        due_date: null,
        priority: 'Medium' as const,
        status: 'In Progress' as const,
        created_at: '2026-12-10T09:00:00Z',
        sub_steps: [
          {
            id: 'step-2',
            task_id: 'task-1',
            user_id: 'user-1',
            text: 'Second step',
            is_completed: false,
            step_order: 2,
            created_at: '2026-12-10T09:02:00Z',
          },
          {
            id: 'step-1',
            task_id: 'task-1',
            user_id: 'user-1',
            text: 'First step',
            is_completed: true,
            step_order: 1,
            created_at: '2026-12-10T09:01:00Z',
          },
        ],
      },
    ];

    const order = vi.fn().mockResolvedValue({ data: dbRows, error: null });
    const select = vi.fn().mockReturnValue({ order });
    const from = vi.fn().mockReturnValue({ select });
    const mockSupabase = { from } as unknown as SupabaseClient;

    const tasks = await fetchTasksForUser(mockSupabase);

    expect(from).toHaveBeenCalledWith('tasks');
    expect(tasks).toHaveLength(1);
    expect(tasks[0]).toEqual(mapDbTaskToTask(dbRows[0]));
    expect(tasks[0].dueDate).toBeUndefined();
    expect(tasks[0].subSteps.map(s => s.text)).toEqual(['First step', 'Second step']);
  });

  it('S1-AC4: throws an error when fetchTasksForUser fails at the database layer', async () => {
    const order = vi.fn().mockResolvedValue({
      data: null,
      error: { message: 'Database connection failed' },
    });
    const select = vi.fn().mockReturnValue({ order });
    const from = vi.fn().mockReturnValue({ select });
    const mockSupabase = { from } as unknown as SupabaseClient;

    await expect(fetchTasksForUser(mockSupabase)).rejects.toThrow('Database connection failed');
  });

  it('S3-AC1: builds a sub-step payload and inserts a new step via addSubStepInDb', async () => {
    const payload = buildSubStepInsertPayload('user-1', 'task-1', '  Outline sections  ', 0);
    expect(payload).toEqual({
      task_id: 'task-1',
      user_id: 'user-1',
      text: 'Outline sections',
      is_completed: false,
      step_order: 1,
    });

    const insertedStep = {
      id: 'step-10',
      task_id: 'task-1',
      user_id: 'user-1',
      text: 'Outline sections',
      is_completed: false,
      step_order: 1,
      created_at: '2026-12-10T10:15:00Z',
    };

    const single = vi.fn().mockResolvedValue({ data: insertedStep, error: null });
    const select = vi.fn().mockReturnValue({ single });
    const insert = vi.fn().mockReturnValue({ select });
    const from = vi.fn().mockReturnValue({ insert });
    const mockSupabase = { from } as unknown as SupabaseClient;

    const createdStep = await addSubStepInDb(mockSupabase, 'user-1', 'task-1', '  Outline sections  ', 1);

    expect(from).toHaveBeenCalledWith('sub_steps');
    expect(createdStep).toEqual({
      id: 'step-10',
      text: 'Outline sections',
      isCompleted: false,
      order: 1,
    });
  });

  it('S3-AC3: rejects a blank sub-step without calling Supabase', async () => {
    const from = vi.fn();
    const mockSupabase = { from } as unknown as SupabaseClient;

    expect(() => buildSubStepInsertPayload('user-1', 'task-1', '   ', 1)).toThrow(
      'Please enter a step description.'
    );

    await expect(addSubStepInDb(mockSupabase, 'user-1', 'task-1', '', 1)).rejects.toThrow(
      'Please enter a step description.'
    );

    expect(from).not.toHaveBeenCalled();
  });

  it('S3-AC2: updates a sub-step completion state and derives In Progress status', async () => {
    const nextStatus = deriveTaskStatusFromSubSteps(
      [{ isCompleted: true }, { isCompleted: false }],
      'Todo'
    );
    expect(nextStatus).toBe('In Progress');

    const subStepsEqTask = vi.fn().mockResolvedValue({ error: null });
    const subStepsEqId = vi.fn().mockReturnValue({ eq: subStepsEqTask });
    const subStepsUpdate = vi.fn().mockReturnValue({ eq: subStepsEqId });

    const tasksEqId = vi.fn().mockResolvedValue({ error: null });
    const tasksUpdate = vi.fn().mockReturnValue({ eq: tasksEqId });

    const from = vi.fn((table: string) => {
      if (table === 'sub_steps') return { update: subStepsUpdate };
      return { update: tasksUpdate };
    });
    const mockSupabase = { from } as unknown as SupabaseClient;

    await toggleSubStepInDb(mockSupabase, 'task-1', 'step-1', true, nextStatus);

    expect(subStepsUpdate).toHaveBeenCalledWith({ is_completed: true });
    expect(subStepsEqId).toHaveBeenCalledWith('id', 'step-1');
    expect(subStepsEqTask).toHaveBeenCalledWith('task_id', 'task-1');
    expect(tasksUpdate).toHaveBeenCalledWith({ status: 'In Progress' });
    expect(tasksEqId).toHaveBeenCalledWith('id', 'task-1');
  });

  it('S3-AC4: derives Completed status when all sub-steps are done and completes task in DB', async () => {
    expect(
      deriveTaskStatusFromSubSteps([{ isCompleted: true }, { isCompleted: true }], 'In Progress')
    ).toBe('Completed');

    const tasksEqId = vi.fn().mockResolvedValue({ error: null });
    const tasksUpdate = vi.fn().mockReturnValue({ eq: tasksEqId });

    const stepsEqTaskId = vi.fn().mockResolvedValue({ error: null });
    const stepsUpdate = vi.fn().mockReturnValue({ eq: stepsEqTaskId });

    const from = vi.fn((table: string) => {
      if (table === 'tasks') return { update: tasksUpdate };
      return { update: stepsUpdate };
    });
    const mockSupabase = { from } as unknown as SupabaseClient;

    await completeTaskInDb(mockSupabase, 'task-1');

    expect(tasksUpdate).toHaveBeenCalledWith({ status: 'Completed' });
    expect(tasksEqId).toHaveBeenCalledWith('id', 'task-1');
    expect(stepsUpdate).toHaveBeenCalledWith({ is_completed: true });
    expect(stepsEqTaskId).toHaveBeenCalledWith('task_id', 'task-1');
  });

  it('S4: deletes a task by id via deleteTaskInDb and logs/throws on failure', async () => {
    const eqSuccess = vi.fn().mockResolvedValue({ error: null });
    const deleteSuccess = vi.fn().mockReturnValue({ eq: eqSuccess });
    const fromSuccess = vi.fn().mockReturnValue({ delete: deleteSuccess });

    await deleteTaskInDb({ from: fromSuccess } as unknown as SupabaseClient, 'task-99');
    expect(fromSuccess).toHaveBeenCalledWith('tasks');
    expect(eqSuccess).toHaveBeenCalledWith('id', 'task-99');

    const dbError = { message: 'Delete denied by RLS', code: '42501', details: null, hint: null };
    const eqFail = vi.fn().mockResolvedValue({ error: dbError });
    const deleteFail = vi.fn().mockReturnValue({ eq: eqFail });
    const fromFail = vi.fn().mockReturnValue({ delete: deleteFail });
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    await expect(
      deleteTaskInDb({ from: fromFail } as unknown as SupabaseClient, 'task-99')
    ).rejects.toThrow('Delete denied by RLS');
    expect(consoleSpy).toHaveBeenCalledWith('Supabase deleteTaskInDb failed:', dbError);
    consoleSpy.mockRestore();
  });

  it('S4: seeds sample tasks and sub-steps via seedSampleTasksInDb (with and without replaceExisting)', async () => {
    const deleteEq = vi.fn().mockResolvedValue({ error: null });
    const deleteTasks = vi.fn().mockReturnValue({ eq: deleteEq });

    let insertedCount = 0;
    const insertTaskSingle = vi.fn(async () => ({
      data: { id: `seeded-task-${++insertedCount}` },
      error: null,
    }));
    const insertTaskSelect = vi.fn().mockReturnValue({ single: insertTaskSingle });
    const insertTask = vi.fn().mockReturnValue({ select: insertTaskSelect });

    const insertSubSteps = vi.fn().mockResolvedValue({ error: null });
    const fetchOrder = vi.fn().mockResolvedValue({ data: [], error: null });
    const fetchSelect = vi.fn().mockReturnValue({ order: fetchOrder });

    const from = vi.fn((table: string) => {
      if (table === 'tasks') {
        return { delete: deleteTasks, insert: insertTask, select: fetchSelect };
      }
      return { insert: insertSubSteps };
    });
    const mockSupabase = { from } as unknown as SupabaseClient;

    await seedSampleTasksInDb(mockSupabase, 'user-1', false);
    expect(deleteTasks).not.toHaveBeenCalled();
    expect(insertTask).toHaveBeenCalledTimes(3);
    expect(insertSubSteps).toHaveBeenCalledTimes(3);

    await seedSampleTasksInDb(mockSupabase, 'user-1', true);
    expect(deleteTasks).toHaveBeenCalledTimes(1);
    expect(deleteEq).toHaveBeenCalledWith('user_id', 'user-1');
  });
});
