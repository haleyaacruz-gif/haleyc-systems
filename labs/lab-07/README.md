# Lab 7: Automated Testing, GitHub Actions CI & Pull Request Workflow

**Student:** Haley Cruz  
**Course:** CPSC 311 Systems Analysis & Design  
**Status:** Complete (Technical Deliverables Verified; Reflection `NEEDS REVIEW` if required by prompt)

---

## 1. Automated Test Suite (`app/`)

All unit tests run via **Vitest** (`cd app && npm test`, configured in [`app/vitest.config.ts`](../../app/vitest.config.ts)):

| Test File | Focus & Acceptance Criteria Covered |
|---|---|
| [`app/tests/task.test.ts`](../../app/tests/task.test.ts) | Stories `S1`–`S3` domain logic, Supabase payload/mapping helpers, and `/api/quote` logic (16 tests) |
| [`app/src/utils/storage.test.ts`](../../app/src/utils/storage.test.ts) | Priority/due-date sorting (`S2`), urgency indicators, and `localStorage` fallback helpers (7 tests) |
| [`app/src/utils/supabaseTasks.test.ts`](../../app/src/utils/supabaseTasks.test.ts) | Mocked Supabase `tasks` and `sub_steps` CRUD operations, status derivation, and error logging (12 tests) |
| [`app/src/utils/prioritize.test.ts`](../../app/src/utils/prioritize.test.ts) | AI Task Priority Assistant (`S6`) Zod validation, fence stripping, `400`/`500`/`200`/`502`/`504` error handling (10 tests) |

---

## 2. Continuous Integration (`.github/workflows/test.yml`)

- **Workflow file:** [`.github/workflows/test.yml`](../../.github/workflows/test.yml)
- **Triggers:** `push` and `pull_request` across branches.
- **Checks executed in `app/`:**
  1. `npm ci` (clean dependency install from `app/package-lock.json` on Node.js 20)
  2. `npx tsc --noEmit` (TypeScript type check)
  3. `npm test` (`vitest run`)
- **Verified CI Evidence (`sprints/sprint-2-review.md` & GitHub Actions):**
  - PR `#1` (`ci/tests` → `main`, merged in commit `1a624d3`) introduced `.github/workflows/test.yml`, `storage.test.ts`, and `supabaseTasks.test.ts`, and demonstrated an intentional CI fail-and-fix cycle (`e67d12d` broken expectation → `6b42c59` restored expectation).
  - PR `#2` (`feature/lab07-ui-change` → `main`, merged in commit `2df9337`) added the `"CPSC 311 • Today Focus"` header badge in [`app/src/app/page.tsx`](../../app/src/app/page.tsx) and [`app/src/components/AuthGate.tsx`](../../app/src/components/AuthGate.tsx) with CI passing.

---

## 3. Personal Reflection (`NEEDS REVIEW`)

> *If your Lab 7 instructions require a written reflection, fill in the prompts below in your own words.*

1. **What did you learn from setting up automated tests and watching GitHub Actions catch an intentional test failure?**  
   `[Write your own reflection here]`

2. **How did creating feature branches and Pull Requests (`#1` and `#2`) change how you verified code before merging to `main`?**  
   `[Write your own reflection here]`
