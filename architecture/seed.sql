-- ============================================================================
-- Problem Tracker — Sample Seed Data (Lab 6, Part B)
-- Source of truth: architecture/erd.md & architecture/schema.sql
--
-- IMPORTANT PREREQUISITE:
-- Both public.tasks.user_id and public.sub_steps.user_id reference
-- auth.users(id) (NOT NULL). You MUST create or sign up at least one
-- authenticated user in Supabase Auth BEFORE running this script.
--
-- This script does NOT invent fake user UUIDs. It looks up the earliest
-- existing user in auth.users and skips any task title that already exists
-- for that user so it is safe to run more than once.
-- ============================================================================

do $$
declare
  v_user_id uuid;
  v_task_1 uuid;
  v_task_2 uuid;
  v_task_3 uuid;
  v_task_4 uuid;
  v_task_5 uuid;
begin
  -- Look up a real authenticated user (or filter by email if targeting a specific test user)
  select id
  into v_user_id
  from auth.users
  order by created_at asc
  limit 1;

  if v_user_id is null then
    raise exception 'No user found in auth.users. Sign up or create an Auth user in Supabase before running architecture/seed.sql.';
  end if;

  -- Task 1: High priority, due tomorrow, In Progress, with sub-steps
  select id into v_task_1 from public.tasks
  where user_id = v_user_id and title = 'CPSC 311 Lab 6: Database Schema & RLS';

  if v_task_1 is null then
    insert into public.tasks (user_id, title, description, course, due_date, priority, status)
    values (
      v_user_id,
      'CPSC 311 Lab 6: Database Schema & RLS',
      'Finalize ERD, run schema.sql and policies.sql in Supabase, and verify two-account RLS isolation.',
      'CPSC 311: Systems Analysis',
      current_date + 1,
      'High',
      'In Progress'
    )
    returning id into v_task_1;

    insert into public.sub_steps (task_id, user_id, text, is_completed, step_order)
    values
      (v_task_1, v_user_id, 'Run schema.sql and policies.sql in Supabase SQL Editor', true, 1),
      (v_task_1, v_user_id, 'Test RLS isolation with two separate student accounts', false, 2);
  end if;

  -- Task 2: High priority, due in 3 days, Todo, with sub-steps
  select id into v_task_2 from public.tasks
  where user_id = v_user_id and title = 'Problem Set 7: Mathematical Induction';

  if v_task_2 is null then
    insert into public.tasks (user_id, title, description, course, due_date, priority, status)
    values (
      v_user_id,
      'Problem Set 7: Mathematical Induction',
      'Complete proofs Q1 through Q6 from Chapter 5 and scan written solutions.',
      'MATH 231: Discrete Mathematics',
      current_date + 3,
      'High',
      'Todo'
    )
    returning id into v_task_2;

    insert into public.sub_steps (task_id, user_id, text, is_completed, step_order)
    values
      (v_task_2, v_user_id, 'Review strong induction examples from lecture notes', true, 1),
      (v_task_2, v_user_id, 'Write base cases and inductive steps for Q1-Q3', false, 2);
  end if;

  -- Task 3: Medium priority, due in 5 days, Todo, with sub-step
  select id into v_task_3 from public.tasks
  where user_id = v_user_id and title = 'Annotated Bibliography: Tech Ethics Paper';

  if v_task_3 is null then
    insert into public.tasks (user_id, title, description, course, due_date, priority, status)
    values (
      v_user_id,
      'Annotated Bibliography: Tech Ethics Paper',
      'Find 5 peer-reviewed articles on algorithmic bias and write 150-word summaries.',
      'ENGL 101: College Composition',
      current_date + 5,
      'Medium',
      'Todo'
    )
    returning id into v_task_3;

    insert into public.sub_steps (task_id, user_id, text, is_completed, step_order)
    values
      (v_task_3, v_user_id, 'Collect 5 peer-reviewed sources using Gonzaga library search', false, 1);
  end if;

  -- Task 4: Low priority, missing due_date (NULL) and optional course (NULL)
  select id into v_task_4 from public.tasks
  where user_id = v_user_id and title = 'Organize Semester Study Notes';

  if v_task_4 is null then
    insert into public.tasks (user_id, title, description, course, due_date, priority, status)
    values (
      v_user_id,
      'Organize Semester Study Notes',
      'Group lecture handouts into course folders before finals week.',
      null,
      null,
      'Low',
      'Todo'
    )
    returning id into v_task_4;

    insert into public.sub_steps (task_id, user_id, text, is_completed, step_order)
    values
      (v_task_4, v_user_id, 'Sort downloaded PDFs by course number', false, 1);
  end if;

  -- Task 5: Completed task with completed sub-step
  select id into v_task_5 from public.tasks
  where user_id = v_user_id and title = 'Lab 5: Digital Message Wall & Network Trace';

  if v_task_5 is null then
    insert into public.tasks (user_id, title, description, course, due_date, priority, status)
    values (
      v_user_id,
      'Lab 5: Digital Message Wall & Network Trace',
      'Inspect HTTP requests, build Express/SQLite message wall, and write teardown.',
      'CPSC 311: Systems Analysis',
      current_date - 2,
      'Medium',
      'Completed'
    )
    returning id into v_task_5;

    insert into public.sub_steps (task_id, user_id, text, is_completed, step_order)
    values
      (v_task_5, v_user_id, 'Record GET and POST requests in DevTools Network tab', true, 1);
  end if;
end $$;
