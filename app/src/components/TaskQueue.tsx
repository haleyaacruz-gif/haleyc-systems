'use client';

import React from 'react';
import { Task } from '../types/task';
import { getDueDateStatus } from '../utils/storage';

interface TaskQueueProps {
  tasks: Task[];
  onSelectFocus: (taskId: string) => void;
  onDeleteTask: (taskId: string) => void;
}

export default function TaskQueue({
  tasks,
  onSelectFocus,
  onDeleteTask,
}: TaskQueueProps) {
  if (tasks.length === 0) {
    return null;
  }

  return (
    <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-bold text-slate-800">
            Queued for Later This Week
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Hidden from today&apos;s focus to keep you calm and focused on one task at a time.
          </p>
        </div>
        <span className="bg-slate-100 text-slate-600 text-xs font-semibold px-2.5 py-1 rounded-full">
          {tasks.length} queued
        </span>
      </div>

      <div className="space-y-3">
        {tasks.map(task => {
          const dueStatus = getDueDateStatus(task.dueDate);
          const completedSteps = task.subSteps.filter(s => s.isCompleted).length;
          const totalSteps = task.subSteps.length;

          return (
            <div
              key={task.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 hover:border-slate-300 transition-all"
            >
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  {task.course && (
                    <span className="text-xs font-semibold text-indigo-600">
                      {task.course}
                    </span>
                  )}
                  <span
                    className={`inline-block w-2 h-2 rounded-full ${
                      task.priority === 'High'
                        ? 'bg-rose-500'
                        : task.priority === 'Medium'
                        ? 'bg-amber-400'
                        : 'bg-slate-400'
                    }`}
                  />
                  <span className="text-xs font-medium text-slate-500">
                    {task.priority} Priority
                  </span>
                </div>
                <h4 className="text-sm sm:text-base font-bold text-slate-900 truncate">
                  {task.title}
                </h4>
                <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-slate-500">
                  <span className={dueStatus.isUrgent ? 'text-rose-600 font-semibold' : ''}>
                    📅 {dueStatus.text}
                  </span>
                  <span>•</span>
                  <span>
                    {totalSteps > 0
                      ? `${completedSteps}/${totalSteps} steps completed`
                      : 'No sub-steps yet'}
                  </span>
                </div>
                {totalSteps > 0 && (
                  <div className="mt-2 flex items-center gap-2 max-w-xs">
                    <div className="flex-1 bg-slate-200 rounded-full h-1.5 overflow-hidden">
                      <div
                        className="bg-indigo-600 h-1.5 rounded-full transition-all duration-300"
                        style={{ width: `${Math.round((completedSteps / totalSteps) * 100)}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-medium text-slate-500">
                      {Math.round((completedSteps / totalSteps) * 100)}%
                    </span>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 self-end sm:self-center">
                <button
                  onClick={() => onSelectFocus(task.id)}
                  className="bg-white hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-300 border border-slate-300 text-slate-700 text-xs font-semibold px-3 py-1.5 rounded-lg transition-all shadow-sm"
                >
                  Switch Focus
                </button>
                <button
                  onClick={() => onDeleteTask(task.id)}
                  className="text-slate-400 hover:text-rose-600 text-xs p-1.5 transition-colors"
                  aria-label="Delete assignment"
                  title="Delete assignment"
                >
                  ✕
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
