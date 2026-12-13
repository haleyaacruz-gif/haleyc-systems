import { z } from 'zod';
import {
  buildTaskPriorityUserPrompt,
  TASK_PRIORITY_SYSTEM_PROMPT,
} from '../../prompts/task-priority';

export const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite';
export const PRIORITIZE_TIMEOUT_MS = 10000;
export const MAX_TASK_DESCRIPTION_LENGTH = 1000;

export const TaskPriorityLevelSchema = z.enum(['Low', 'Medium', 'High']);
export const TaskCategorySchema = z.enum(['School', 'Work', 'Personal', 'Other']);

export const PrioritizeRequestSchema = z.object({
  description: z
    .string({
      error: 'Please enter a task description.',
    })
    .transform(value => value.trim())
    .refine(value => value.length > 0, {
      message: 'Please enter a task description.',
    })
    .refine(value => value.length <= MAX_TASK_DESCRIPTION_LENGTH, {
      message: `Task description must be ${MAX_TASK_DESCRIPTION_LENGTH} characters or fewer.`,
    }),
});

export const PrioritizeResponseSchema = z.object({
  priority: TaskPriorityLevelSchema,
  category: TaskCategorySchema,
  explanation: z
    .string()
    .trim()
    .min(1, 'Explanation cannot be empty.')
    .max(300, 'Explanation must be 300 characters or fewer.'),
});

export type TaskPriorityLevel = z.infer<typeof TaskPriorityLevelSchema>;
export type TaskCategory = z.infer<typeof TaskCategorySchema>;
export type PrioritizeRequest = z.infer<typeof PrioritizeRequestSchema>;
export type PrioritizeResponse = z.infer<typeof PrioritizeResponseSchema>;

export type PrioritizeResult =
  | { ok: true; status: 200; data: PrioritizeResponse }
  | { ok: false; status: 400 | 500 | 502 | 504; error: string };

/**
 * Strips optional markdown JSON code fences if a model wraps its JSON reply.
 */
export function extractJsonText(rawText: string): string {
  const trimmed = rawText.trim();
  const fencedMatch = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return fencedMatch ? fencedMatch[1].trim() : trimmed;
}

/**
 * Extracts the generated text string from a Gemini `generateContent` JSON response.
 */
export function parseGeminiCandidateText(rawPayload: unknown): string | null {
  if (!rawPayload || typeof rawPayload !== 'object' || Array.isArray(rawPayload)) {
    return null;
  }

  const payload = rawPayload as {
    candidates?: Array<{
      content?: {
        parts?: Array<{ text?: unknown }>;
      };
    }>;
  };

  const parts = payload.candidates?.[0]?.content?.parts;
  if (!Array.isArray(parts) || parts.length === 0) {
    return null;
  }

  const text = parts
    .map(part => (typeof part?.text === 'string' ? part.text : ''))
    .join('')
    .trim();

  return text.length > 0 ? text : null;
}

/**
 * Validates raw Gemini output text against the structured Zod output schema.
 */
export function parsePrioritizeModelOutput(rawText: string): PrioritizeResponse | null {
  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(extractJsonText(rawText));
  } catch {
    return null;
  }

  const validated = PrioritizeResponseSchema.safeParse(parsedJson);
  return validated.success ? validated.data : null;
}

/**
 * Calls Google Gemini on the server to classify a task's priority, category,
 * and short explanation, validating both input and output with Zod.
 */
export async function prioritizeTaskWithGemini(
  rawInput: unknown,
  options?: {
    apiKey?: string;
    model?: string;
    fetchImpl?: typeof fetch;
    timeoutMs?: number;
  }
): Promise<PrioritizeResult> {
  const inputCheck = PrioritizeRequestSchema.safeParse(rawInput);
  if (!inputCheck.success) {
    const firstIssue = inputCheck.error.issues[0]?.message ?? 'Invalid task description.';
    return { ok: false, status: 400, error: firstIssue };
  }

  const apiKey = (options?.apiKey ?? process.env.GEMINI_API_KEY)?.trim();
  if (!apiKey) {
    return {
      ok: false,
      status: 500,
      error:
        'AI assistant is not configured on the server. Add GEMINI_API_KEY to app/.env.local and restart the dev server.',
    };
  }

  const model =
    (options?.model ?? process.env.GEMINI_MODEL)?.trim() || DEFAULT_GEMINI_MODEL;
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent`;

  const fetchImpl = options?.fetchImpl ?? fetch;
  const timeoutMs = options?.timeoutMs ?? PRIORITIZE_TIMEOUT_MS;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetchImpl(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: TASK_PRIORITY_SYSTEM_PROMPT }],
        },
        contents: [
          {
            role: 'user',
            parts: [{ text: buildTaskPriorityUserPrompt(inputCheck.data.description) }],
          },
        ],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: 'application/json',
          responseSchema: {
            type: 'OBJECT',
            properties: {
              priority: {
                type: 'STRING',
                enum: ['Low', 'Medium', 'High'],
              },
              category: {
                type: 'STRING',
                enum: ['School', 'Work', 'Personal', 'Other'],
              },
              explanation: {
                type: 'STRING',
              },
            },
            required: ['priority', 'category', 'explanation'],
          },
        },
      }),
      signal: controller.signal,
      cache: 'no-store',
    });

    if (!response.ok) {
      if (response.status === 429) {
        return {
          ok: false,
          status: 502,
          error: 'AI rate limit reached. Please wait a moment and try again.',
        };
      }
      return {
        ok: false,
        status: 502,
        error: 'The AI service could not analyze your task right now. Please try again.',
      };
    }

    let rawJson: unknown;
    try {
      rawJson = await response.json();
    } catch {
      return {
        ok: false,
        status: 502,
        error: 'Received an unexpected response from the AI service. Please try again.',
      };
    }

    const candidateText = parseGeminiCandidateText(rawJson);
    if (!candidateText) {
      return {
        ok: false,
        status: 502,
        error: 'Received an empty response from the AI service. Please try again.',
      };
    }

    const validatedOutput = parsePrioritizeModelOutput(candidateText);
    if (!validatedOutput) {
      return {
        ok: false,
        status: 502,
        error: 'The AI response did not match the expected format. Please try again.',
      };
    }

    return { ok: true, status: 200, data: validatedOutput };
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      return {
        ok: false,
        status: 504,
        error: 'The AI request timed out. Please try again.',
      };
    }
    return {
      ok: false,
      status: 502,
      error: 'Could not reach the AI service. Please try again.',
    };
  } finally {
    clearTimeout(timer);
  }
}
