'use client';

import React, { useState, useEffect } from 'react';
import { Session } from '@supabase/supabase-js';
import { Task, Priority } from '../types/task';
import { sortTasks } from '../utils/storage';
import { getSupabaseClient } from '../lib/supabase';
import {
  addSubStepInDb,
  completeTaskInDb,
  createTaskInDb,
  deleteTaskInDb,
  deriveTaskStatusFromSubSteps,
  fetchTasksForUser,
  seedSampleTasksInDb,
  toggleSubStepInDb,
} from '../utils/supabaseTasks';
import AuthGate from '../components/AuthGate';
import MotivationQuote from '../components/MotivationQuote';
import TaskPriorityAssistant from '../components/TaskPriorityAssistant';
import TaskHero from '../components/TaskHero';
import TaskQueue from '../components/TaskQueue';
import NewTaskModal from '../components/NewTaskModal';

export default function HomePage() {
  const supabase = getSupabaseClient();

  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [tasksLoading, setTasksLoading] = useState(false);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);

  const userId = session?.user?.id ?? null;

  // Listen for Supabase Auth session changes without triggering duplicate task fetches
  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    let isMounted = true;
    let resolvedByAuthEvent = false;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!isMounted) return;
      if (event === 'INITIAL_SESSION') {
        resolvedByAuthEvent = true;
        setSession(nextSession);
        setAuthLoading(false);
        return;
      }

      setSession(nextSession);
      setAuthLoading(false);
      if (event === 'SIGNED_IN' || event === 'SIGNED_OUT') {
        setDbError(null);
      }
    });

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!isMounted) return;
        if (error) {
          setDbError(error.message);
        }
        if (!resolvedByAuthEvent) {
          setSession(data.session ?? null);
          setAuthLoading(false);
        }
      })
      .catch(err => {
        if (!isMounted) return;
        setDbError(err instanceof Error ? err.message : 'Failed to check sign-in session.');
        setAuthLoading(false);
      });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [supabase]);

  // Load tasks from Supabase once per signed-in user ID
  useEffect(() => {
    if (!supabase || !userId) {
      setTasks([]);
      setActiveTaskId(null);
      setTasksLoading(false);
      return;
    }

    let cancelled = false;
    setTasksLoading(true);
    setDbError(null);

    fetchTasksForUser(supabase)
      .then(loaded => {
        if (cancelled) return;
        const sorted = sortTasks(loaded);
        setTasks(sorted);
        setActiveTaskId(prev =>
          prev && sorted.some(t => t.id === prev) ? prev : sorted[0]?.id ?? null
        );
      })
      .catch(err => {
        if (cancelled) return;
        setDbError(
          err instanceof Error ? err.message : 'Could not load assignments from Supabase.'
        );
      })
      .finally(() => {
        if (!cancelled) {
          setTasksLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [supabase, userId]);

  // Derived state: Active task & Queued tasks
  const sortedTasks = sortTasks(tasks);
  const activeTask =
    tasks.find(t => t.id === activeTaskId) ||
    sortedTasks.find(t => t.status !== 'Completed') ||
    sortedTasks[0] ||
    null;

  const queuedTasks = sortedTasks.filter(t => t.id !== activeTask?.id);

  // Handlers
  const handleAddTask = async (data: {
    title: string;
    description: string;
    course: string;
    dueDate: string;
    priority: Priority;
  }): Promise<{ ok: boolean; error?: string }> => {
    if (!supabase || !session?.user) {
      const msg = 'You must be signed in to add an assignment.';
      console.error('handleAddTask blocked: missing Supabase client or authenticated user.');
      setDbError(msg);
      return { ok: false, error: msg };
    }
    setDbError(null);
    try {
      const newTask = await createTaskInDb(supabase, session.user.id, data);
      const nextSorted = sortTasks([newTask, ...tasks]);
      setTasks(prev => sortTasks([newTask, ...prev]));
      if (nextSorted.length === 1 || nextSorted[0].id === newTask.id) {
        setActiveTaskId(newTask.id);
      }
      return { ok: true };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to save assignment.';
      console.error('handleAddTask failed:', err);
      setDbError(msg);
      return { ok: false, error: msg };
    }
  };

  const handleToggleSubStep = async (taskId: string, stepId: string) => {
    if (!supabase) return;
    const targetTask = tasks.find(t => t.id === taskId);
    const targetStep = targetTask?.subSteps.find(s => s.id === stepId);
    if (!targetTask || !targetStep) return;

    const nextCompleted = !targetStep.isCompleted;
    const updatedSteps = targetTask.subSteps.map(step =>
      step.id === stepId ? { ...step, isCompleted: nextCompleted } : step
    );
    const nextStatus = deriveTaskStatusFromSubSteps(updatedSteps, targetTask.status);

    // Optimistic UI update with rollback on error
    const previousTasks = tasks;
    setDbError(null);
    setTasks(prev =>
      prev.map(task =>
        task.id === taskId
          ? { ...task, status: nextStatus, subSteps: updatedSteps }
          : task
      )
    );

    try {
      await toggleSubStepInDb(supabase, taskId, stepId, nextCompleted, nextStatus);
    } catch (err) {
      setTasks(previousTasks);
      setDbError(err instanceof Error ? err.message : 'Failed to update sub-step.');
    }
  };

  const handleAddSubStep = async (taskId: string, text: string): Promise<boolean> => {
    if (!supabase || !session?.user) return false;
    const targetTask = tasks.find(t => t.id === taskId);
    if (!targetTask) return false;

    const nextOrder =
      targetTask.subSteps.reduce((max, s) => Math.max(max, s.order), 0) + 1;

    setDbError(null);
    try {
      const newStep = await addSubStepInDb(
        supabase,
        session.user.id,
        taskId,
        text,
        nextOrder
      );
      setTasks(prev =>
        prev.map(task => {
          if (task.id !== taskId) return task;
          const updatedSteps = [...task.subSteps, newStep];
          return {
            ...task,
            status: deriveTaskStatusFromSubSteps(updatedSteps, task.status),
            subSteps: updatedSteps,
          };
        })
      );
      return true;
    } catch (err) {
      setDbError(err instanceof Error ? err.message : 'Failed to add sub-step.');
      return false;
    }
  };

  const handleCompleteTask = async (taskId: string) => {
    if (!supabase) return;
    const previousTasks = tasks;
    const previousActiveId = activeTaskId;

    setDbError(null);
    setTasks(prev =>
      prev.map(task =>
        task.id === taskId
          ? {
              ...task,
              status: 'Completed',
              subSteps: task.subSteps.map(s => ({ ...s, isCompleted: true })),
            }
          : task
      )
    );
    const remaining = tasks.filter(t => t.id !== taskId && t.status !== 'Completed');
    if (remaining.length > 0) {
      const sortedRemaining = sortTasks(remaining);
      setActiveTaskId(sortedRemaining[0].id);
    }

    try {
      await completeTaskInDb(supabase, taskId);
    } catch (err) {
      setTasks(previousTasks);
      setActiveTaskId(previousActiveId);
      setDbError(err instanceof Error ? err.message : 'Failed to complete assignment.');
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    if (!supabase) return;
    const previousTasks = tasks;
    const previousActiveId = activeTaskId;

    const remaining = tasks.filter(t => t.id !== taskId);
    setDbError(null);
    setTasks(remaining);
    if (activeTaskId === taskId) {
      const sortedRemaining = sortTasks(remaining);
      setActiveTaskId(sortedRemaining.length > 0 ? sortedRemaining[0].id : null);
    }

    try {
      await deleteTaskInDb(supabase, taskId);
    } catch (err) {
      setTasks(previousTasks);
      setActiveTaskId(previousActiveId);
      setDbError(err instanceof Error ? err.message : 'Failed to delete assignment.');
    }
  };

  const handleResetSampleTasks = async () => {
    if (!supabase || !session?.user) return;
    if (
      tasks.length > 0 &&
      !window.confirm(
        'Replace your current assignments with the 3 sample college assignments?'
      )
    ) {
      return;
    }

    setTasksLoading(true);
    setDbError(null);
    try {
      const seeded = await seedSampleTasksInDb(
        supabase,
        session.user.id,
        tasks.length > 0
      );
      const sorted = sortTasks(seeded);
      setTasks(sorted);
      setActiveTaskId(sorted[0]?.id ?? null);
    } catch (err) {
      setDbError(
        err instanceof Error ? err.message : 'Failed to load sample assignments.'
      );
    } finally {
      setTasksLoading(false);
    }
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    setDbError(null);
    await supabase.auth.signOut();
  };

  if (!supabase) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
        <div className="max-w-md bg-white rounded-2xl border border-slate-200 p-6 shadow-sm text-center">
          <h1 className="text-lg font-extrabold text-indigo-950 mb-2">
            Supabase Configuration Missing
          </h1>
          <p className="text-sm text-slate-600">
            Add <code>NEXT_PUBLIC_SUPABASE_URL</code> and{' '}
            <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to <code>app/.env.local</code>{' '}
            and restart the dev server.
          </p>
        </div>
      </div>
    );
  }

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">
        <div className="text-slate-500 font-semibold text-sm animate-pulse">
          Loading Problem Tracker...
        </div>
      </div>
    );
  }

  if (!session) {
    return <AuthGate supabase={supabase} />;
  }

  // Today's Date formatted
  const formattedToday = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex justify-center py-8 px-4 sm:px-6">
      <div className="w-full max-w-2xl flex flex-col gap-6">
        {/* Top Header Bar */}
        <header className="flex flex-wrap items-center justify-between gap-3 bg-white px-6 py-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🎯</span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg font-extrabold text-indigo-950">
                  Problem Tracker
                </h1>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                  CPSC 311 • Today Focus
                </span>
              </div>
              <p className="text-xs text-slate-500">
                🗓️ {formattedToday}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsModalOpen(true)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold px-4 py-2 rounded-xl transition-all shadow-sm flex items-center gap-1.5"
            >
              <span>+</span>
              <span>New Assignment</span>
            </button>
            <button
              onClick={handleSignOut}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs sm:text-sm font-semibold px-3 py-2 rounded-xl transition-all"
            >
              Sign Out
            </button>
          </div>
        </header>

        {dbError && (
          <div className="bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm rounded-xl px-4 py-3 flex items-center justify-between gap-3">
            <span>{dbError}</span>
            <button
              onClick={() => setDbError(null)}
              className="font-bold text-rose-700 hover:text-rose-900"
              aria-label="Dismiss error"
            >
              ✕
            </button>
          </div>
        )}

        {/* Motivational Subheading */}
        <div className="text-center py-1">
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Your Focus For Today
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Focus on one critical assignment. Check off small steps to make real progress.
          </p>
        </div>

        {/* Study Motivation Quote (fetched via server-side /api/quote) */}
        <MotivationQuote />

        {/* AI Task Priority Assistant (Lab 8) */}
        <TaskPriorityAssistant />

        {/* Main Hero Card (Today's Focus), Loading State, or Empty State */}
        {tasksLoading && tasks.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center shadow-sm">
            <div className="text-slate-500 font-semibold text-sm animate-pulse">
              Loading your assignments...
            </div>
          </div>
        ) : activeTask ? (
          <TaskHero
            task={activeTask}
            onToggleSubStep={handleToggleSubStep}
            onAddSubStep={handleAddSubStep}
            onCompleteTask={handleCompleteTask}
            onDeleteTask={handleDeleteTask}
          />
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 sm:p-12 text-center shadow-sm">
            <div className="text-4xl mb-3">🎉</div>
            <h3 className="text-lg font-bold text-slate-900">
              No Active Assignments!
            </h3>
            <p className="text-sm text-slate-500 max-w-sm mx-auto mt-2 mb-6">
              You are completely caught up, or have not added assignments yet. Add an assignment to start tracking.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <button
                onClick={() => setIsModalOpen(true)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-all shadow-sm"
              >
                + Add Assignment
              </button>
              <button
                onClick={handleResetSampleTasks}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold px-4 py-2.5 rounded-xl transition-all"
              >
                Load Sample College Tasks
              </button>
            </div>
          </div>
        )}

        {/* Queued For Later Section */}
        {queuedTasks.length > 0 && (
          <TaskQueue
            tasks={queuedTasks}
            onSelectFocus={id => setActiveTaskId(id)}
            onDeleteTask={handleDeleteTask}
          />
        )}

        {/* Footer info */}
        <footer className="text-center text-xs text-slate-400 py-4 flex flex-col gap-1">
          <p>Problem Tracker • CPSC 311 Systems Analysis & Design</p>
          <div className="flex justify-center gap-4 text-slate-500 font-medium">
            <button
              onClick={handleResetSampleTasks}
              className="hover:text-indigo-600 underline"
            >
              Reset Sample Assignments
            </button>
          </div>
        </footer>
      </div>

      {/* Modal for Creating New Tasks */}
      <NewTaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onAddTask={handleAddTask}
      />
    </div>
  );
}
