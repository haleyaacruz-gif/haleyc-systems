-- ============================================================================
-- Problem Tracker — Database Schema (Lab 6, Part B)
-- Source of truth: architecture/erd.md
-- Target platform: Supabase (PostgreSQL)
-- ============================================================================

-- 1. Tasks table: stores each assignment or problem tracked by a student.
--    No calculated progress or step-count columns are stored here; those are
--    derived in the frontend from sub_steps.
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text,
  course text,
  due_date date,
  priority text not null default 'Medium',
  status text not null default 'Todo',
  created_at timestamptz not null default now(),

  -- Reject empty or whitespace-only titles (spaces, tabs, newlines) per AC-1.3.
  constraint tasks_title_not_blank check (title ~ '\S'),
  constraint tasks_priority_check check (priority in ('High', 'Medium', 'Low')),
  constraint tasks_status_check check (status in ('Todo', 'In Progress', 'Completed'))
);

-- 2. Sub-steps table: stores checkable micro-steps belonging to a parent task.
--    Includes user_id (Option B) for direct Row Level Security (RLS) checks.
--    Matching ownership between sub_steps.user_id and tasks.user_id is enforced
--    by the trigger below and by RLS WITH CHECK policies in architecture/policies.sql.
create table if not exists public.sub_steps (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  text text not null,
  is_completed boolean not null default false,
  step_order integer not null default 1,
  created_at timestamptz not null default now(),

  -- Reject empty or whitespace-only sub-step text per AC-3.3.
  constraint sub_steps_text_not_blank check (text ~ '\S'),
  constraint sub_steps_step_order_positive check (step_order >= 1)
);

-- 3. Trigger to enforce that every sub_step's user_id matches its parent task's user_id
--    at the database level (in addition to RLS WITH CHECK policies).
create or replace function public.enforce_sub_step_task_owner()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if not exists (
    select 1
    from public.tasks t
    where t.id = new.task_id
      and t.user_id = new.user_id
  ) then
    raise exception 'sub_steps.user_id must match parent tasks.user_id';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_sub_steps_match_task_owner on public.sub_steps;
create trigger trg_sub_steps_match_task_owner
before insert or update on public.sub_steps
for each row
execute function public.enforce_sub_step_task_owner();

-- 4. Indexes on foreign keys to speed up RLS filtering and task/sub-step queries.
create index if not exists tasks_user_id_idx on public.tasks (user_id);
create index if not exists sub_steps_task_id_idx on public.sub_steps (task_id);
create index if not exists sub_steps_user_id_idx on public.sub_steps (user_id);
