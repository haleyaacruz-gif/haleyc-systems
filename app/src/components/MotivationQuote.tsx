'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { QuotePayload } from '../utils/quote';

export default function MotivationQuote() {
  const [quote, setQuote] = useState<QuotePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadQuote = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/quote', { cache: 'no-store' });
      const body = await response.json().catch(() => null);

      if (!response.ok || !body || typeof body.quote !== 'string') {
        const message =
          body && typeof body.error === 'string'
            ? body.error
            : 'Could not load a study motivation quote right now.';
        setError(message);
        return;
      }

      setQuote({ quote: body.quote, author: body.author });
    } catch {
      setError('Could not reach the study motivation quote endpoint.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadQuote();
  }, [loadQuote]);

  return (
    <aside className="bg-white/90 rounded-2xl border border-slate-200 px-5 py-3.5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex-1 min-w-0">
        <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 mb-0.5">
          Study Motivation
        </div>
        {loading && !quote ? (
          <p className="text-xs sm:text-sm text-slate-400 italic">
            Loading motivation quote...
          </p>
        ) : error ? (
          <p className="text-xs sm:text-sm text-amber-700">
            {error}
          </p>
        ) : quote ? (
          <p className="text-xs sm:text-sm text-slate-700 leading-snug">
            &ldquo;{quote.quote}&rdquo;{' '}
            <span className="font-semibold text-slate-500">— {quote.author}</span>
          </p>
        ) : null}
      </div>

      <button
        type="button"
        onClick={loadQuote}
        disabled={loading}
        className="self-start sm:self-center shrink-0 bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 disabled:opacity-60 text-slate-600 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors"
      >
        {loading ? 'Loading...' : error ? 'Try Again' : 'New Quote'}
      </button>
    </aside>
  );
}
