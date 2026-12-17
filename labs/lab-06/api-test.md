# Lab 6 — Part E API Integration & Failure Testing (`api-test.md`)

**Endpoint Under Test:** `GET /api/quote` ([`app/src/app/api/quote/route.ts`](../../app/src/app/api/quote/route.ts))  
**Upstream Service:** `https://dummyjson.com/quotes/random` (called server-side only; never called directly by the browser)  
**UI Component:** [`app/src/components/MotivationQuote.tsx`](../../app/src/components/MotivationQuote.tsx)  
**Timeout Limit:** `5000` ms (`AbortController`)

---

## Architecture Note

The browser (`MotivationQuote.tsx`) calls **only** the app's own server-side Next.js API route (`/api/quote`). The Next.js server then requests `https://dummyjson.com/quotes/random` from DummyJSON server-side, enforces a 5-second `AbortController` timeout, validates `{ quote, author }`, and returns a clean JSON response (or `502`/`504` error) to the browser. The browser never calls DummyJSON directly.

---

## How to Run the Development-Only Failure Tests

1. Start the local development server (`NODE_ENV=development`):
   ```bash
   cd app
   npm run dev
   ```
2. Open the URLs below directly in your browser (or inspect them with `curl -i` / DevTools Network tab) while `npm run dev` is running.
3. Also verify in the running app UI (`http://localhost:3000`) that the **Study Motivation** banner displays a quote, and that in **DevTools → Network**, requests go only to `/api/quote` (never `dummyjson.com`).

> **Production Safety Note:** The `?simulate=` query parameter is only active when `process.env.NODE_ENV === 'development'`. In production builds (`npm run build && npm run start` or Vercel), `?simulate=...` is ignored and the route always calls DummyJSON normally.

---

## Test Cases & Observations

*(Tests 1–4 record actual observed results from live local endpoint verification against `http://localhost:3000`. Tests 5–6 remain blank until verified manually in browser DevTools and production mode.)*

| Test Case | Exact URL / Trigger | Expected Status | Expected Behavior | Observed Status & Response | Observed UI / Notes |
|---|---|---|---|---|---|
| **1. Normal Quote Fetch** | `http://localhost:3000/api/quote` | `200 OK` | Returns `{ "quote": "...", "author": "..." }` from DummyJSON; UI renders the quote and author | `HTTP 200` — Returned `{"quote":"If You Tell The Truth, You Don'T Have To Remember Anything.","author":"Mark Twain"}` from DummyJSON | Live endpoint verified against `http://localhost:3000/api/quote` |
| **2. API Unavailable (Dev Simulation)** | `http://localhost:3000/api/quote?simulate=unavailable` | `502 Bad Gateway` | Returns `{ "error": "Study motivation quote service is currently unavailable. Please try again." }` | `HTTP 502` — Returned `{"error":"Study motivation quote service is currently unavailable. Please try again."}` | Live dev simulation verified on `/api/quote?simulate=unavailable` |
| **3. Request Timeout (Dev Simulation)** | `http://localhost:3000/api/quote?simulate=timeout` | `504 Gateway Timeout` | Returns `{ "error": "Study motivation quote request timed out after 5 seconds." }` | `HTTP 504` — Returned `{"error":"Study motivation quote request timed out after 5 seconds."}` | Live dev simulation verified on `/api/quote?simulate=timeout` (live fetch enforces 5-second `AbortController` timeout) |
| **4. Unexpected Response (Dev Simulation)** | `http://localhost:3000/api/quote?simulate=invalid` | `502 Bad Gateway` | Validation rejects malformed JSON and returns `{ "error": "Received an unexpected response from the study motivation quote service." }` | `HTTP 502` — Returned `{"error":"Received an unexpected response from the study motivation quote service."}` | Live dev simulation verified on `/api/quote?simulate=invalid` |
| **5. Browser Network Check** | Load `http://localhost:3000` and click **New Quote** | `200 OK` | Browser calls `/api/quote` only; no direct browser request to `dummyjson.com`; task UI works normally even if quote fails | *(Needs browser DevTools check)* | *(Needs browser DevTools check)* |
| **6. Production Simulation Guard** | Run `npm run build && npm run start` (or visit `https://haleyc-systems.vercel.app/api/quote?simulate=unavailable`) | `200 OK` | `?simulate=unavailable` is ignored in production (`NODE_ENV=production`) and returns a real quote | `HTTP 200` — Returned a valid JSON `{ quote, author }` payload on `https://haleyc-systems.vercel.app/api/quote?simulate=unavailable` | Live production check verified `NODE_ENV=production` ignores `?simulate=unavailable` |
