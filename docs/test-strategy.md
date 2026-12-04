# Test Strategy

Test each risk at the cheapest level that can catch it. Logic goes to unit tests, behaviour goes to page tests, and only the main user journeys go to E2E.

## Levels

| Level | What it covers | Tool | Where |
| --- | --- | --- | --- |
| Static | Types and code rules | TypeScript, ESLint | `npm run typecheck`, `npm run lint` |
| Unit | Pure logic: permissions, DTO mapping | Vitest | `permissions.test.ts`, `mapCaseDto.test.ts` |
| Component and integration | A page with its real hooks, TanStack Query and router, and the MSW mock API | Vitest, React Testing Library | `CaseListPage.test.tsx`, `CaseDetailPage.test.tsx`, `CaseNewPage.test.tsx`, `routes.test.tsx` |
| Mock API | Status codes, validation and escalation rules of the handlers | Vitest | `handlers.test.ts` |
| E2E | The whole app in a real browser, with MSW as the backend | Playwright (Chromium) | `e2e/` |

Component and integration tests are one level here. Every page test renders real hooks, the query cache and the router, and fakes only the network.

## Risks and test levels

| # | Risk | Impact | Level | Coverage |
| --- | --- | --- | --- | --- |
| 1 | A role sees or does something it should not (a viewer escalates or edits) | High | Unit, component | `can()` by role and status; viewer sees no actions on the detail page |
| 2 | The UI shows wrong data because of API mapping (snake_case, dates) | Medium | Unit | `mapCaseDto.test.ts` |
| 3 | Form validation fails (required fields, reason of 10 to 500 characters) | Medium | Component | Create and escalate form tests |
| 4 | The case list fails to load and the user cannot recover | High | Integration, E2E | Error and Retry test; E2E 500 case |
| 5 | A failed status change leaves the wrong status on screen | High | Integration | Optimistic update and rollback test |
| 6 | The list breaks with 1000 cases | Medium | Integration, E2E | Row count in jsdom; scrolling only in a real browser |
| 7 | Search and filters do not match the URL | Medium | Integration, E2E | Search and `escalated=true` write to the URL; E2E filtering |
| 8 | Unknown URLs, a missing case or a crashing page show nothing useful | Medium | Integration, E2E | `routes.test.tsx`; E2E 404 on case detail |
| 9 | The mock API returns the wrong status code or rule result (400, 404, 409) | Medium | Mock API | `handlers.test.ts` |
| 10 | A whole journey breaks even though each part passes (create, open, change status) | High | E2E | The core workflows below |

The mock API does not enforce roles (see `docs/technical-debt.md`), so no level can test that a viewer is rejected by the server.

## What goes to E2E

The six core workflows, each with at least one test:
1. Create a case
2. Validation errors
3. Status change
4. Filtering
5. Editing
6. Navigation

And three network cases: HTTP 500 on save, a slow case list, and HTTP 404 on case detail.

## What stays out of E2E

- The permission matrix, DTO mapping and schema edge cases: unit tests cover them faster.
- Every status transition and every handler error code: handler and page tests cover them.
- Anything that a jsdom page test can show: it is cheaper and fails with a clearer message.

## Rules for E2E tests

- Use role and label locators and web-first assertions.
- No `waitForTimeout`. Wait for a visible state instead.
- Reset the MSW database before every test, so tests do not depend on each other.
