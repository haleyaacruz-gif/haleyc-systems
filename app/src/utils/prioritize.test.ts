import { describe, it, expect, vi } from 'vitest';
import {
  extractJsonText,
  MAX_TASK_DESCRIPTION_LENGTH,
  parseGeminiCandidateText,
  parsePrioritizeModelOutput,
  PrioritizeRequestSchema,
  PrioritizeResponseSchema,
  prioritizeTaskWithGemini,
} from './prioritize';

describe('AI Task Priority Assistant utilities', () => {
  it('validates and trims a valid task description request', () => {
    const parsed = PrioritizeRequestSchema.safeParse({
      description: '  Finish Lab 8 reflection tonight  ',
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.description).toBe('Finish Lab 8 reflection tonight');
    }
  });

  it('rejects empty, whitespace-only, and oversized task descriptions', () => {
    expect(PrioritizeRequestSchema.safeParse({ description: '   ' }).success).toBe(false);
    expect(PrioritizeRequestSchema.safeParse({}).success).toBe(false);
    expect(
      PrioritizeRequestSchema.safeParse({
        description: 'a'.repeat(MAX_TASK_DESCRIPTION_LENGTH + 1),
      }).success
    ).toBe(false);
  });

  it('validates structured AI output and rejects unexpected priority or category values', () => {
    const valid = PrioritizeResponseSchema.safeParse({
      priority: 'High',
      category: 'School',
      explanation: 'Due tonight and worth a lab grade.',
    });
    expect(valid.success).toBe(true);

    const badPriority = PrioritizeResponseSchema.safeParse({
      priority: 'Urgent',
      category: 'School',
      explanation: 'Invalid priority value.',
    });
    expect(badPriority.success).toBe(false);

    const badCategory = PrioritizeResponseSchema.safeParse({
      priority: 'Low',
      category: 'Fitness',
      explanation: 'Invalid category value.',
    });
    expect(badCategory.success).toBe(false);
  });

  it('strips optional markdown code fences before parsing JSON output', () => {
    const raw = '```json\n{"priority":"Low","category":"Personal","explanation":"Routine errand."}\n```';
    expect(extractJsonText(raw)).toBe(
      '{"priority":"Low","category":"Personal","explanation":"Routine errand."}'
    );
    expect(parsePrioritizeModelOutput(raw)).toEqual({
      priority: 'Low',
      category: 'Personal',
      explanation: 'Routine errand.',
    });
  });

  it('returns null when Gemini candidate payload is missing text', () => {
    expect(parseGeminiCandidateText(null)).toBeNull();
    expect(parseGeminiCandidateText({ candidates: [] })).toBeNull();
    expect(
      parseGeminiCandidateText({ candidates: [{ content: { parts: [{}] } }] })
    ).toBeNull();
  });

  it('returns 400 before calling Gemini when input is invalid', async () => {
    const mockFetch = vi.fn();
    const result = await prioritizeTaskWithGemini(
      { description: '   ' },
      { apiKey: 'test-key', fetchImpl: mockFetch as unknown as typeof fetch }
    );

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.status).toBe(400);
    }
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it('returns 500 when GEMINI_API_KEY is missing without calling fetch', async () => {
    const mockFetch = vi.fn();
    const prevKey = process.env.GEMINI_API_KEY;
    delete process.env.GEMINI_API_KEY;

    try {
      const result = await prioritizeTaskWithGemini(
        { description: 'Submit lab report tonight' },
        { apiKey: '', fetchImpl: mockFetch as unknown as typeof fetch }
      );

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.status).toBe(500);
        expect(result.error).toContain('GEMINI_API_KEY');
      }
      expect(mockFetch).not.toHaveBeenCalled();
    } finally {
      if (prevKey !== undefined) {
        process.env.GEMINI_API_KEY = prevKey;
      }
    }
  });

  it('returns 200 with validated structured output when Gemini succeeds', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        candidates: [
          {
            content: {
              parts: [
                {
                  text: JSON.stringify({
                    priority: 'High',
                    category: 'School',
                    explanation: 'The exam is tomorrow morning, so studying now is urgent.',
                  }),
                },
              ],
            },
          },
        ],
      }),
    });

    const result = await prioritizeTaskWithGemini(
      { description: 'Study for biology midterm tomorrow morning' },
      { apiKey: 'fake-test-key', fetchImpl: mockFetch as unknown as typeof fetch }
    );

    expect(mockFetch).toHaveBeenCalledTimes(1);
    const [, init] = mockFetch.mock.calls[0] as [string, RequestInit];
    expect((init.headers as Record<string, string>)['x-goog-api-key']).toBe('fake-test-key');

    expect(result).toEqual({
      ok: true,
      status: 200,
      data: {
        priority: 'High',
        category: 'School',
        explanation: 'The exam is tomorrow morning, so studying now is urgent.',
      },
    });
  });

  it('returns 502 when Gemini returns an HTTP error or malformed JSON', async () => {
    const httpErrorFetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 503,
      json: async () => ({}),
    });

    const errResult = await prioritizeTaskWithGemini(
      { description: 'Finish shift schedule' },
      { apiKey: 'fake-test-key', fetchImpl: httpErrorFetch as unknown as typeof fetch }
    );
    expect(errResult.ok).toBe(false);
    if (!errResult.ok) {
      expect(errResult.status).toBe(502);
    }

    const malformedFetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        candidates: [{ content: { parts: [{ text: 'not valid json {' }] } }],
      }),
    });

    const malformedResult = await prioritizeTaskWithGemini(
      { description: 'Finish shift schedule' },
      { apiKey: 'fake-test-key', fetchImpl: malformedFetch as unknown as typeof fetch }
    );
    expect(malformedResult.ok).toBe(false);
    if (!malformedResult.ok) {
      expect(malformedResult.status).toBe(502);
    }
  });

  it('returns 504 when the Gemini request times out (AbortError)', async () => {
    const abortErr = new Error('Aborted');
    abortErr.name = 'AbortError';
    const timeoutFetch = vi.fn().mockRejectedValue(abortErr);

    const result = await prioritizeTaskWithGemini(
      { description: 'Prepare presentation slides' },
      { apiKey: 'fake-test-key', fetchImpl: timeoutFetch as unknown as typeof fetch }
    );

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.status).toBe(504);
    }
  });
});
