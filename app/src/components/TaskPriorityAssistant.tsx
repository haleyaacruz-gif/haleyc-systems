'use client';

import React, { useState } from 'react';
import {
  MAX_TASK_DESCRIPTION_LENGTH,
  PrioritizeResponse,
  PrioritizeResponseSchema,
  TaskCategory,
  TaskPriorityLevel,
} from '../utils/prioritize';

const PRIORITY_BADGE_CLASSES: Record<TaskPriorityLevel, string> = {
  High: 'bg-rose-100 text-rose-800 border-rose-200',
  Medium: 'bg-amber-100 text-amber-800 border-amber-200',
  Low: 'bg-emerald-100 text-emerald-800 border-emerald-200',
};

const CATEGORY_BADGE_CLASSES: Record<TaskCategory, string> = {
  School: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  Work: 'bg-sky-100 text-sky-800 border-sky-200',
  Personal: 'bg-violet-100 text-violet-800 border-violet-200',
  Other: 'bg-slate-100 text-slate-700 border-slate-200',
};

export default function TaskPriorityAssistant() {
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PrioritizeResponse | null>(null);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = description.trim();

    if (!trimmed) {
      setError('Please enter a task description to analyze.');
      setResult(null);
      return;
    }

    if (trimmed.length > MAX_TASK_DESCRIPTION_LENGTH) {
      setError(
        `Task description must be ${MAX_TASK_DESCRIPTION_LENGTH} characters or fewer.`
      );
      setResult(null);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/prioritize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description: trimmed }),
        cache: 'no-store',
      });

      const body = await response.json().catch(() => null);

      if (!response.ok) {
        const message =
          body && typeof body.error === 'string'
            ? body.error
            : 'Could not analyze this task right now. Please try again.';
        setError(message);
        setResult(null);
        return;
      }

      const parsed = PrioritizeResponseSchema.safeParse(body);
      if (!parsed.success) {
        setError('Received an unexpected response format from the AI assistant.');
        setResult(null);
        return;
      }

      setResult(parsed.data);
    } catch {
      setError('Could not reach the AI assistant. Please try again.');
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setDescription('');
    setError(null);
    setResult(null);
  };

  return (
    <section
      aria-label="AI Task Priority Assistant"
      className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm"
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
            AI Task Priority Assistant
          </div>
          <h3 className="text-base sm:text-lg font-extrabold text-slate-900 mt-0.5">
            Not sure what to tackle first?
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Paste a task description to get a suggested priority, category, and short explanation.
          </p>
        </div>
      </div>

      <form onSubmit={handleAnalyze} className="space-y-3">
        <div>
          <label
            htmlFor="ai-task-description"
            className="block text-xs font-semibold text-slate-700 mb-1"
          >
            Task Description
          </label>
          <textarea
            id="ai-task-description"
            rows={3}
            value={description}
            onChange={e => {
              setDescription(e.target.value);
              if (error) setError(null);
            }}
            disabled={loading}
            maxLength={MAX_TASK_DESCRIPTION_LENGTH + 50}
            placeholder="e.g., Study for Calculus II midterm exam tomorrow at 8:00 AM"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 disabled:bg-slate-50 disabled:text-slate-400"
          />
          <div className="flex justify-between items-center mt-1 text-[11px] text-slate-400">
            <span>Runs securely via server-side Gemini API</span>
            <span>
              {description.trim().length}/{MAX_TASK_DESCRIPTION_LENGTH}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="submit"
            disabled={loading}
            className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold px-4 py-2 rounded-xl transition-all shadow-sm"
          >
            {loading ? 'Analyzing...' : 'Analyze Priority'}
          </button>

          {(description.length > 0 || result || error) && (
            <button
              type="button"
              onClick={handleClear}
              disabled={loading}
              className="bg-slate-100 hover:bg-slate-200 disabled:opacity-60 text-slate-700 text-xs sm:text-sm font-semibold px-3.5 py-2 rounded-xl transition-all"
            >
              Clear
            </button>
          )}
        </div>
      </form>

      {error && (
        <div
          role="alert"
          className="mt-4 bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm rounded-xl px-4 py-3"
        >
          {error}
        </div>
      )}

      {result && !error && (
        <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/80 p-4 space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                PRIORITY_BADGE_CLASSES[result.priority]
              }`}
            >
              Priority: {result.priority}
            </span>
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                CATEGORY_BADGE_CLASSES[result.category]
              }`}
            >
              Category: {result.category}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
            {result.explanation}
          </p>
        </div>
      )}
    </section>
  );
}
