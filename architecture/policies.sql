-- ============================================================================
-- Problem Tracker — Row Level Security (RLS) Policies (Lab 6, Part B)
-- Source of truth: architecture/erd.md & architecture/schema.sql
-- Ownership model: Option B (user_id on both tasks and sub_steps)
-- ============================================================================

-- 1. Enable Row Level Security on both application tables.
alter table public.tasks enable row level security;
alter table public.sub_steps enable row level security;

-- 2. Policies for public.tasks
--    Each signed-in user can only view, create, edit, or delete their own tasks.
drop policy if exists "Users can view their own tasks" on public.tasks;
create policy "Users can view their own tasks"
  on public.tasks
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own tasks" on public.tasks;
create policy "Users can insert their own tasks"
  on public.tasks
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own tasks" on public.tasks;
create policy "Users can update their own tasks"
  on public.tasks
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own tasks" on public.tasks;
create policy "Users can delete their own tasks"
  on public.tasks
  for delete
  to authenticated
  using (auth.uid() = user_id);

-- 3. Policies for public.sub_steps
--    Option B allows direct auth.uid() = user_id checks, and INSERT/UPDATE
--    policies also verify the parent task_id belongs to auth.uid() so no user
--    can attach or move a sub-step onto someone else's task.
drop policy if exists "Users can view their own sub_steps" on public.sub_steps;
create policy "Users can view their own sub_steps"
  on public.sub_steps
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can insert sub_steps for their own tasks" on public.sub_steps;
create policy "Users can insert sub_steps for their own tasks"
  on public.sub_steps
  for insert
  to authenticated
  with check (
    auth.uid() = user_id
    and exists (
      select 1
      from public.tasks t
      where t.id = sub_steps.task_id
        and t.user_id = auth.uid()
    )
  );

drop policy if exists "Users can update sub_steps on their own tasks" on public.sub_steps;
create policy "Users can update sub_steps on their own tasks"
  on public.sub_steps
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (
    auth.uid() = user_id
    and exists (
      select 1
      from public.tasks t
      where t.id = sub_steps.task_id
        and t.user_id = auth.uid()
    )
  );

drop policy if exists "Users can delete their own sub_steps" on public.sub_steps;
create policy "Users can delete their own sub_steps"
  on public.sub_steps
  for delete
  to authenticated
  using (auth.uid() = user_id);
