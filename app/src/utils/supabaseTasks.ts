import { SupabaseClient } from '@supabase/supabase-js';
import { Priority, SubStep, Task, TaskStatus } from '../types/task';
import { INITIAL_SAMPLE_TASKS } from './storage';

export interface DbSubStepRow {
  id: string;
  task_id: string;
  user_id: string;
  text: string;
  is_completed: boolean;
  step_order: number;
  created_at: string;
}

export interface DbTaskRow {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  course: string | null;
  due_date: string | null;
  priority: Priority;
  status: TaskStatus;
  created_at: string;
}

export interface DbTaskWithSubStepsRow extends DbTaskRow {
  sub_steps?: DbSubStepRow[] | null;
}

export interface NewTaskInput {
  title: string;
  description?: string;
  course?: string;
  dueDate?: string;
  priority: Priority;
}

const TASK_SELECT_COLUMNS =
  'id, user_id, title, description, course, due_date, priority, status, created_at';
const SUB_STEP_SELECT_COLUMNS =
  'id, task_id, user_id, text, is_completed, step_order, created_at';

interface SupabaseErrorLike {
  message: string;
  code?: string;
  details?: string | null;
  hint?: string | null;
}

/** Logs full Supabase error metadata to the console and throws an Error for UI handling. */
function throwSupabaseError(operation: string, error: SupabaseErrorLike): never {
  console.error(`Supabase ${operation} failed:`, {
    message: error.message,
    code: error.code,
    details: error.details,
    hint: error.hint,
  });
  throw new Error(error.message);
}

/** Trims optional text fields and converts empty strings to null for PostgreSQL. */
export function sanitizeOptionalText(value?: string | null): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

/** Converts empty due-date strings to null so PostgreSQL DATE stores NULL. */
export function sanitizeDueDate(dueDate?: string | null): string | null {
  if (!dueDate) return null;
  const trimmed = dueDate.trim();
  return trimmed.length > 0 ? trimmed : null;
}

/** Validates that a required text field is not empty or whitespace-only. */
export function validateNonBlank(value: string, errorMessage: string): string | null {
  if (!value || !value.trim()) {
    return errorMessage;
  }
  return null;
}

/** Maps a database sub_steps row into the frontend SubStep shape. */
export function mapDbSubStepToSubStep(row: DbSubStepRow): SubStep {
  return {
    id: row.id,
    text: row.text,
    isCompleted: row.is_completed,
    order: row.step_order,
  };
}

/** Maps a database tasks row (with nested sub_steps) into the frontend Task shape. */
export function mapDbTaskToTask(row: DbTaskWithSubStepsRow): Task {
  const sortedSubSteps = [...(row.sub_steps ?? [])]
    .sort((a, b) => {
      if (a.step_order !== b.step_order) return a.step_order - b.step_order;
      return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
    })
    .map(mapDbSubStepToSubStep);

  return {
    id: row.id,
    title: row.title,
    description: row.description ?? undefined,
    course: row.course ?? undefined,
    dueDate: row.due_date ?? undefined,
    priority: row.priority,
    status: row.status,
    createdAt: row.created_at,
    subSteps: sortedSubSteps,
  };
}

/** Builds and validates a PostgreSQL insert payload for public.tasks. */
export function buildTaskInsertPayload(userId: string, data: NewTaskInput) {
  const titleError = validateNonBlank(data.title, 'Please enter a task title.');
  if (titleError) {
    throw new Error(titleError);
  }

  return {
    user_id: userId,
    title: data.title.trim(),
    description: sanitizeOptionalText(data.description),
    course: sanitizeOptionalText(data.course),
    due_date: sanitizeDueDate(data.dueDate),
    priority: data.priority,
    status: 'Todo' as TaskStatus,
  };
}

/** Builds and validates a PostgreSQL insert payload for public.sub_steps (Option B). */
export function buildSubStepInsertPayload(
  userId: string,
  taskId: string,
  text: string,
  stepOrder: number
) {
  const textError = validateNonBlank(text, 'Please enter a step description.');
  if (textError) {
    throw new Error(textError);
  }

  return {
    task_id: taskId,
    user_id: userId,
    text: text.trim(),
    is_completed: false,
    step_order: Math.max(1, stepOrder),
  };
}

/** Derives task status from its sub-steps when sub-steps exist. */
export function deriveTaskStatusFromSubSteps(
  subSteps: Pick<SubStep, 'isCompleted'>[],
  currentStatus: TaskStatus
): TaskStatus {
  if (subSteps.length === 0) return currentStatus;
  const completedCount = subSteps.filter(s => s.isCompleted).length;
  if (completedCount === subSteps.length) return 'Completed';
  if (completedCount > 0) return 'In Progress';
  return 'Todo';
}

export async function fetchTasksForUser(supabase: SupabaseClient): Promise<Task[]> {
  const { data, error } = await supabase
    .from('tasks')
    .select(`${TASK_SELECT_COLUMNS}, sub_steps (${SUB_STEP_SELECT_COLUMNS})`)
    .order('created_at', { ascending: false });

  if (error) throwSupabaseError('fetchTasksForUser', error);
  return ((data ?? []) as DbTaskWithSubStepsRow[]).map(mapDbTaskToTask);
}

export async function createTaskInDb(
  supabase: SupabaseClient,
  userId: string,
  input: NewTaskInput
): Promise<Task> {
  const payload = buildTaskInsertPayload(userId, input);
  const { data, error } = await supabase
    .from('tasks')
    .insert(payload)
    .select(TASK_SELECT_COLUMNS)
    .single();

  if (error) throwSupabaseError('createTaskInDb', error);
  return mapDbTaskToTask({ ...(data as DbTaskRow), sub_steps: [] });
}

export async function addSubStepInDb(
  supabase: SupabaseClient,
  userId: string,
  taskId: string,
  text: string,
  stepOrder: number
): Promise<SubStep> {
  const payload = buildSubStepInsertPayload(userId, taskId, text, stepOrder);
  const { data, error } = await supabase
    .from('sub_steps')
    .insert(payload)
    .select(SUB_STEP_SELECT_COLUMNS)
    .single();

  if (error) throwSupabaseError('addSubStepInDb', error);
  return mapDbSubStepToSubStep(data as DbSubStepRow);
}

export async function toggleSubStepInDb(
  supabase: SupabaseClient,
  taskId: string,
  stepId: string,
  isCompleted: boolean,
  nextTaskStatus: TaskStatus
): Promise<void> {
  const { error: stepError } = await supabase
    .from('sub_steps')
    .update({ is_completed: isCompleted })
    .eq('id', stepId)
    .eq('task_id', taskId);

  if (stepError) throwSupabaseError('toggleSubStepInDb (sub_steps)', stepError);

  const { error: taskError } = await supabase
    .from('tasks')
    .update({ status: nextTaskStatus })
    .eq('id', taskId);

  if (taskError) throwSupabaseError('toggleSubStepInDb (tasks)', taskError);
}

export async function completeTaskInDb(
  supabase: SupabaseClient,
  taskId: string
): Promise<void> {
  const { error: taskError } = await supabase
    .from('tasks')
    .update({ status: 'Completed' })
    .eq('id', taskId);

  if (taskError) throwSupabaseError('completeTaskInDb (tasks)', taskError);

  const { error: stepsError } = await supabase
    .from('sub_steps')
    .update({ is_completed: true })
    .eq('task_id', taskId);

  if (stepsError) throwSupabaseError('completeTaskInDb (sub_steps)', stepsError);
}

export async function deleteTaskInDb(
  supabase: SupabaseClient,
  taskId: string
): Promise<void> {
  const { error } = await supabase.from('tasks').delete().eq('id', taskId);
  if (error) throwSupabaseError('deleteTaskInDb', error);
}

export async function seedSampleTasksInDb(
  supabase: SupabaseClient,
  userId: string,
  replaceExisting: boolean
): Promise<Task[]> {
  if (replaceExisting) {
    const { error: deleteError } = await supabase
      .from('tasks')
      .delete()
      .eq('user_id', userId);
    if (deleteError) throwSupabaseError('seedSampleTasksInDb (delete)', deleteError);
  }

  for (const sample of INITIAL_SAMPLE_TASKS) {
    const { data: insertedTask, error: taskError } = await supabase
      .from('tasks')
      .insert({
        user_id: userId,
        title: sample.title,
        description: sanitizeOptionalText(sample.description),
        course: sanitizeOptionalText(sample.course),
        due_date: sanitizeDueDate(sample.dueDate),
        priority: sample.priority,
        status: sample.status,
      })
      .select('id')
      .single();

    if (taskError) throwSupabaseError('seedSampleTasksInDb (tasks)', taskError);

    if (sample.subSteps.length > 0) {
      const stepRows = sample.subSteps.map(step => ({
        task_id: (insertedTask as { id: string }).id,
        user_id: userId,
        text: step.text,
        is_completed: step.isCompleted,
        step_order: step.order,
      }));
      const { error: stepsError } = await supabase.from('sub_steps').insert(stepRows);
      if (stepsError) throwSupabaseError('seedSampleTasksInDb (sub_steps)', stepsError);
    }
  }

  return fetchTasksForUser(supabase);
}
