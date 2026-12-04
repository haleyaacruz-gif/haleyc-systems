-- ============================================================================
-- Problem Tracker — Lab 6 SQL Queries (Part C)
-- Run these queries in the Supabase SQL Editor after running schema.sql,
-- policies.sql, and seed.sql (or adding tasks through the app).
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Query 1: All tasks, newest first
-- Question: What are all assignments currently stored in the database, ordered
--           from most recently created to oldest?
-- ----------------------------------------------------------------------------
select
  id,
  title,
  course,
  priority,
  status,
  due_date,
  created_at
from public.tasks
order by created_at desc;

-- Results (Query 1):
-- 3 rows returned.
-- Newest first:
-- 1. gggg | High | Todo | No course | No due date
-- 2. bus fin study | bus fin | High | Todo | Due 2026-12-14
-- 3. sprint lab | mis | Medium | Todo | Due 2026-12-14


-- ----------------------------------------------------------------------------
-- Query 2: Useful filter
-- Question: Which incomplete assignments are marked High priority so a student
--           can focus on urgent work first?
-- ----------------------------------------------------------------------------
select
  id,
  title,
  course,
  priority,
  status,
  due_date
from public.tasks
where status <> 'Completed'
  and priority = 'High'
order by due_date asc nulls last, created_at desc;

-- Results (Query 2):
-- 2 rows returned.
-- 1. bus fin study | bus fin | High | Todo | Due 2026-12-14
-- 2. gggg | No course | High | Todo | No due date


-- ----------------------------------------------------------------------------
-- Query 3: Join between tasks and sub_steps
-- Question: What are all assignments paired with their individual micro-steps
--           in display order?
-- ----------------------------------------------------------------------------
select
  t.id as task_id,
  t.title as task_title,
  t.priority,
  t.status,
  s.step_order,
  s.text as sub_step_text,
  s.is_completed
from public.tasks t
left join public.sub_steps s
  on s.task_id = t.id
order by t.created_at desc, s.step_order asc;

-- Results (Query 3):
-- 3 rows returned.
-- 1. gggg | High | Todo | No sub-steps (NULL)
-- 2. bus fin study | High | Todo | Step 1: look over slides | Not completed
-- 3. sprint lab | Medium | Todo | Step 1: read the tasks to do | Not completed


-- ----------------------------------------------------------------------------
-- Query 4: GROUP BY count
-- Question: How many total sub-steps and completed sub-steps does each
--           assignment currently have? (Computed dynamically instead of
--           storing redundant count columns in public.tasks.)
-- ----------------------------------------------------------------------------
select
  t.id as task_id,
  t.title,
  t.status,
  count(s.id) as total_sub_steps,
  count(s.id) filter (where s.is_completed) as completed_sub_steps
from public.tasks t
left join public.sub_steps s
  on s.task_id = t.id
group by t.id, t.title, t.status
order by total_sub_steps desc, t.title asc;

-- Results (Query 4):
-- 3 rows returned.
-- 1. bus fin study | Todo | 1 total sub-step | 0 completed
-- 2. sprint lab | Todo | 1 total sub-step | 0 completed
-- 3. gggg | Todo | 0 total sub-steps | 0 completed


-- ----------------------------------------------------------------------------
-- Query 5: Grounded in User Discovery (discovery/interview-3.md & FR-04)
-- Grounding: In discovery/interview-3.md (Q7 & Section 3), the student stated
--            that "knowing assignment due dates and having specific times
--            planned for completing tasks" would make managing tasks easier,
--            and FR-04 in discovery/requirements.md requires tracking upcoming
--            deadlines with urgent indicators.
-- Question: Which incomplete assignments are overdue or due within the next 7
--           days, or are missing a due date (NULL) so the student needs to set
--           a deadline and block time for them?
-- ----------------------------------------------------------------------------
select
  id,
  title,
  course,
  priority,
  status,
  due_date,
  case
    when due_date is null then 'Missing due date (needs planning)'
    when due_date < current_date then 'Overdue'
    when due_date <= current_date + interval '7 days' then 'Due within 7 days'
    else 'Later'
  end as deadline_status
from public.tasks
where status <> 'Completed'
  and (
    due_date is null
    or due_date <= current_date + interval '7 days'
  )
order by due_date asc nulls last, created_at desc;

-- Results (Query 5):
-- 3 rows returned.
-- 1. gggg | High | Todo | No due date | Missing due date (needs planning)
-- 2. bus fin study | High | Todo | Due 2026-12-14 | Due within 7 days
-- 3. sprint lab | Medium | Todo | Due 2026-12-14 | Due within 7 days
