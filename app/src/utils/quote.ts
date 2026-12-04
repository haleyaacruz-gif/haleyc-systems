export const DUMMYJSON_QUOTE_URL = 'https://dummyjson.com/quotes/random';
export const QUOTE_TIMEOUT_MS = 5000;

export interface QuotePayload {
  quote: string;
  author: string;
}

export type QuoteSimulationMode = 'unavailable' | 'timeout' | 'invalid';

export type QuoteFetchResult =
  | { ok: true; status: 200; data: QuotePayload }
  | { ok: false; status: 502 | 504; error: string };

/**
 * Validates that an unknown JSON response matches DummyJSON's quote shape
 * with non-empty quote and author strings.
 */
export function parseDummyJsonQuote(raw: unknown): QuotePayload | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return null;
  }

  const candidate = raw as Record<string, unknown>;
  if (
    typeof candidate.quote !== 'string' ||
    typeof candidate.author !== 'string'
  ) {
    return null;
  }

  const quote = candidate.quote.trim();
  const author = candidate.author.trim();
  if (!quote || !author) {
    return null;
  }

  return { quote, author };
}

/**
 * Enables failure simulation query params ONLY in local development
 * (`NODE_ENV === 'development'`), keeping production completely protected.
 */
export function resolveSimulationMode(
  rawMode: string | null | undefined,
  nodeEnv: string | undefined = process.env.NODE_ENV
): QuoteSimulationMode | null {
  if (nodeEnv !== 'development' || !rawMode) {
    return null;
  }

  if (rawMode === 'unavailable' || rawMode === 'timeout' || rawMode === 'invalid') {
    return rawMode;
  }

  return null;
}

/**
 * Fetches and validates a study motivation quote from DummyJSON on the server
 * with a strict 5-second timeout and clear error mapping.
 */
export async function fetchMotivationQuote(options?: {
  simulate?: string | null;
  nodeEnv?: string;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
}): Promise<QuoteFetchResult> {
  const simMode = resolveSimulationMode(options?.simulate, options?.nodeEnv);

  if (simMode === 'unavailable') {
    return {
      ok: false,
      status: 502,
      error: 'Study motivation quote service is currently unavailable. Please try again.',
    };
  }

  if (simMode === 'timeout') {
    return {
      ok: false,
      status: 504,
      error: 'Study motivation quote request timed out after 5 seconds.',
    };
  }

  if (simMode === 'invalid') {
    const parsedInvalid = parseDummyJsonQuote({ unexpected: 'payload' });
    if (!parsedInvalid) {
      return {
        ok: false,
        status: 502,
        error: 'Received an unexpected response from the study motivation quote service.',
      };
    }
  }

  const fetchImpl = options?.fetchImpl ?? fetch;
  const timeoutMs = options?.timeoutMs ?? QUOTE_TIMEOUT_MS;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetchImpl(DUMMYJSON_QUOTE_URL, {
      signal: controller.signal,
      cache: 'no-store',
    });

    if (!response.ok) {
      return {
        ok: false,
        status: 502,
        error: 'Study motivation quote service is currently unavailable. Please try again.',
      };
    }

    let rawJson: unknown;
    try {
      rawJson = await response.json();
    } catch {
      return {
        ok: false,
        status: 502,
        error: 'Received an unexpected response from the study motivation quote service.',
      };
    }

    const parsed = parseDummyJsonQuote(rawJson);
    if (!parsed) {
      return {
        ok: false,
        status: 502,
        error: 'Received an unexpected response from the study motivation quote service.',
      };
    }

    return { ok: true, status: 200, data: parsed };
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      return {
        ok: false,
        status: 504,
        error: 'Study motivation quote request timed out after 5 seconds.',
      };
    }
    return {
      ok: false,
      status: 502,
      error: 'Study motivation quote service is currently unavailable. Please try again.',
    };
  } finally {
    clearTimeout(timer);
  }
}
