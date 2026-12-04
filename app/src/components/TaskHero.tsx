'use client';

import React, { useState } from 'react';
import { Task } from '../types/task';
import { getDueDateStatus } from '../utils/storage';

interface TaskHeroProps {
  task: Task;
  onToggleSubStep: (taskId: string, stepId: string) => void;
  onAddSubStep: (taskId: string, text: string) => Promise<boolean> | boolean;
  onCompleteTask: (taskId: string) => void;
  onDeleteTask: (taskId: string) => void;
}

export default function TaskHero({
  task,
  onToggleSubStep,
  onAddSubStep,
  onCompleteTask,
  onDeleteTask,
}: TaskHeroProps) {
  const [newStepText, setNewStepText] = useState('');
  const [stepError, setStepError] = useState<string | null>(null);
  const [isAddingStep, setIsAddingStep] = useState(false);

  const dueStatus = getDueDateStatus(task.dueDate);
  const totalSteps = task.subSteps.length;
  const completedSteps = task.subSteps.filter(s => s.isCompleted).length;
  const progressPercent = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;
  const allStepsCompleted = totalSteps > 0 && completedSteps === totalSteps;

  // Find index of the first uncompleted step (The "Next Action")
  const nextActionStepId = task.subSteps.find(s => !s.isCompleted)?.id;

  const handleAddStepSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStepText.trim()) {
      setStepError('Please enter a step description.');
      return;
    }
    setStepError(null);
    setIsAddingStep(true);
    try {
      const success = await onAddSubStep(task.id, newStepText.trim());
      if (success) {
        setNewStepText('');
      }
    } finally {
      setIsAddingStep(false);
    }
  };

  return (
    <section className="bg-white rounded-2xl border-2 border-indigo-200 shadow-xl p-6 sm:p-8 transition-all relative">
      {/* Top Meta: Priority and Urgency Badges */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
              task.priority === 'High'
                ? 'bg-rose-600 text-white'
                : task.priority === 'Medium'
                ? 'bg-amber-500 text-white'
                : 'bg-slate-200 text-slate-700'
            }`}
          >
            {task.priority === 'High' ? '🔥 High Priority' : `${task.priority} Priority`}
          </span>
          <span className="text-xs font-bold uppercase tracking-wider bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full border border-indigo-200">
            🎯 Today&apos;s Focus
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center px-3 py-1 rounded-lg text-xs font-bold ${
              dueStatus.isUrgent
                ? 'bg-rose-50 text-rose-700 border border-rose-200'
                : dueStatus.isApproaching
                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                : 'bg-slate-100 text-slate-600'
            }`}
          >
            {dueStatus.isUrgent && <span className="mr-1">⚠️</span>}
            {dueStatus.text}
          </span>
        </div>
      </div>

      {/* Course & Assignment Title */}
      {task.course && (
        <div className="text-sm font-semibold text-indigo-600 mb-1">
          {task.course}
        </div>
      )}
      <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight mb-2">
        {task.title}
      </h2>
      {task.description && (
        <p className="text-slate-600 text-sm sm:text-base leading-relaxed mb-6">
          {task.description}
        </p>
      )}

      {/* Micro-Step Progress Meter */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 mb-6">
        <div className="flex items-center justify-between text-xs sm:text-sm font-semibold text-slate-700 mb-2">
          <span>Decomposition Progress</span>
          <span>
            {totalSteps > 0
              ? `${completedSteps} of ${totalSteps} steps completed (${progressPercent}%)`
              : 'No steps added yet'}
          </span>
        </div>
        <div className="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden">
          <div
            className="bg-gradient-to-r from-indigo-600 to-sky-500 h-2.5 rounded-full transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* All Steps Completed Banner (AC-3.4) */}
        {allStepsCompleted && (
          <div className="mt-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm font-semibold rounded-lg p-2.5 flex items-center justify-between">
            <span>🎉 All steps are completed! Excellent progress on this assignment.</span>
            <button
              onClick={() => onCompleteTask(task.id)}
              className="ml-2 bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1 rounded text-xs font-bold transition-colors"
            >
              Mark Done
            </button>
          </div>
        )}
      </div>

      {/* Sub-steps Decomposition Checklist (AC-3.1 & AC-3.2) */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <h3 className="text-sm sm:text-base font-bold text-slate-800">
              Breakdown Checklist
            </h3>
            {totalSteps > 0 && (
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                {completedSteps}/{totalSteps} done
              </span>
            )}
          </div>
          <span className="text-xs text-slate-500">Check off each step as you finish</span>
        </div>

        {totalSteps === 0 ? (
          <div className="text-sm text-slate-500 italic bg-white border border-dashed border-slate-300 rounded-xl p-4 text-center">
            Break this assignment into 2–3 smaller steps to avoid feeling overwhelmed.
          </div>
        ) : (
          <div className="space-y-2.5">
            {task.subSteps.map(step => {
              const isNextAction = step.id === nextActionStepId;
              return (
                <div
                  key={step.id}
                  onClick={() => onToggleSubStep(task.id, step.id)}
                  className={`flex items-start gap-3 p-3.5 rounded-xl border transition-all cursor-pointer ${
                    step.isCompleted
                      ? 'bg-slate-50/70 border-slate-200 text-slate-400'
                      : isNextAction
                      ? 'bg-indigo-50/60 border-indigo-400 ring-1 ring-indigo-300 text-slate-800 shadow-sm'
                      : 'bg-white border-slate-200 text-slate-800 hover:border-slate-300'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={step.isCompleted}
                    onChange={() => {}} // Handled by parent container click
                    className="mt-0.5 h-4 w-4 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer accent-indigo-600"
                    aria-label={`Toggle ${step.text}`}
                  />
                  <div className="flex-1 text-sm sm:text-base">
                    <span className={step.isCompleted ? 'line-through' : 'font-medium'}>
                      {step.text}
                    </span>
                    {isNextAction && (
                      <span className="ml-2 inline-flex items-center bg-indigo-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                        Next Action
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Add Sub-step Form (AC-3.3) */}
        <form onSubmit={handleAddStepSubmit} className="mt-4">
          <div className="flex gap-2">
            <input
              type="text"
              value={newStepText}
              onChange={e => {
                setNewStepText(e.target.value);
                if (stepError) setStepError(null);
              }}
              placeholder="+ Add a smaller step (e.g., 'Draft first 2 paragraphs')..."
              className="flex-1 bg-slate-50 border border-slate-300 focus:border-indigo-500 focus:bg-white focus:ring-1 focus:ring-indigo-500 rounded-xl px-3.5 py-2 text-sm text-slate-800 placeholder-slate-400 outline-none transition-all"
            />
            <button
              type="submit"
              disabled={isAddingStep}
              className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold px-4 py-2 rounded-xl transition-colors shadow-sm"
            >
              {isAddingStep ? 'Adding...' : 'Add Step'}
            </button>
          </div>
          {stepError && (
            <p className="text-rose-600 text-xs font-medium mt-1.5 pl-1">
              {stepError}
            </p>
          )}
        </form>
      </div>

      {/* Card Actions: Mark Complete / Delete */}
      <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
        <button
          onClick={() => onCompleteTask(task.id)}
          className="hover:text-emerald-600 font-medium flex items-center gap-1 transition-colors"
        >
          ✓ Complete entire assignment
        </button>
        <button
          onClick={() => onDeleteTask(task.id)}
          className="hover:text-rose-600 font-medium transition-colors"
        >
          Delete assignment
        </button>
      </div>
    </section>
  );
}
