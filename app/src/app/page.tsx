'use client';

import React, { useState, useEffect } from 'react';
import { Task, Priority } from '../types/task';
import { loadTasks, saveTasks, sortTasks, INITIAL_SAMPLE_TASKS } from '../utils/storage';
import TaskHero from '../components/TaskHero';
import TaskQueue from '../components/TaskQueue';
import NewTaskModal from '../components/NewTaskModal';

export default function HomePage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Initialize and load saved tasks from localStorage
  useEffect(() => {
    const loaded = loadTasks();
    const sorted = sortTasks(loaded);
    setTasks(sorted);
    if (sorted.length > 0) {
      setActiveTaskId(sorted[0].id);
    }
    setMounted(true);
  }, []);

  // Save to localStorage whenever tasks change
  useEffect(() => {
    if (mounted) {
      saveTasks(tasks);
    }
  }, [tasks, mounted]);

  // Derived state: Active task & Queued tasks
  const sortedTasks = sortTasks(tasks);
  const activeTask =
    tasks.find(t => t.id === activeTaskId) ||
    sortedTasks.find(t => t.status !== 'Completed') ||
    sortedTasks[0] ||
    null;

  const queuedTasks = sortedTasks.filter(t => t.id !== activeTask?.id);

  // Handlers
  const handleAddTask = (data: {
    title: string;
    description: string;
    course: string;
    dueDate: string;
    priority: Priority;
  }) => {
    const newTask: Task = {
      id: `task-${Date.now()}`,
      title: data.title,
      description: data.description,
      course: data.course,
      dueDate: data.dueDate,
      priority: data.priority,
      status: 'Todo',
      createdAt: new Date().toISOString(),
      subSteps: [],
    };

    const updated = [newTask, ...tasks];
    const sorted = sortTasks(updated);
    setTasks(sorted);
    // If this is the only task or highest priority, focus it
    if (sorted.length === 1 || sorted[0].id === newTask.id) {
      setActiveTaskId(newTask.id);
    }
  };

  const handleToggleSubStep = (taskId: string, stepId: string) => {
    setTasks(prev =>
      prev.map(task => {
        if (task.id !== taskId) return task;
        const updatedSteps = task.subSteps.map(step =>
          step.id === stepId ? { ...step, isCompleted: !step.isCompleted } : step
        );
        return { ...task, subSteps: updatedSteps };
      })
    );
  };

  const handleAddSubStep = (taskId: string, text: string): boolean => {
    let success = false;
    setTasks(prev =>
      prev.map(task => {
        if (task.id !== taskId) return task;
        const newStep = {
          id: `step-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
          text,
          isCompleted: false,
          order: task.subSteps.length + 1,
        };
        success = true;
        return {
          ...task,
          subSteps: [...task.subSteps, newStep],
        };
      })
    );
    return success;
  };

  const handleCompleteTask = (taskId: string) => {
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
    // Select the next incomplete task as focus
    const remaining = tasks.filter(t => t.id !== taskId && t.status !== 'Completed');
    if (remaining.length > 0) {
      const sortedRemaining = sortTasks(remaining);
      setActiveTaskId(sortedRemaining[0].id);
    }
  };

  const handleDeleteTask = (taskId: string) => {
    const remaining = tasks.filter(t => t.id !== taskId);
    setTasks(remaining);
    if (activeTaskId === taskId) {
      const sortedRemaining = sortTasks(remaining);
      setActiveTaskId(sortedRemaining.length > 0 ? sortedRemaining[0].id : null);
    }
  };

  const handleResetSampleTasks = () => {
    setTasks(INITIAL_SAMPLE_TASKS);
    setActiveTaskId(INITIAL_SAMPLE_TASKS[0].id);
    saveTasks(INITIAL_SAMPLE_TASKS);
  };

  if (!mounted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">
        <div className="text-slate-500 font-semibold text-sm animate-pulse">
          Loading Problem Tracker...
        </div>
      </div>
    );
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
              <h1 className="text-lg font-extrabold text-indigo-950">
                Problem Tracker
              </h1>
              <p className="text-xs text-slate-500">
                🗓️ {formattedToday}
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold px-4 py-2 rounded-xl transition-all shadow-sm flex items-center gap-1.5"
          >
            <span>+</span>
            <span>New Assignment</span>
          </button>
        </header>

        {/* Motivational Subheading */}
        <div className="text-center py-1">
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Your Focus For Today
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Focus on one critical assignment. Check off small steps to make real progress.
          </p>
        </div>

        {/* Main Hero Card (Today's Focus) or Empty State */}
        {activeTask ? (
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
