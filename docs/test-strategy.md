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

## Debugging a failing E2E test

### Example

The expected text in `e2e/new-case.spec.ts` was changed on purpose from `Enter at least 5 characters` to `Enter at least 6 characters`.

### Steps

1. Run only that test and record a trace. A trace is only saved on a retry by default (`trace: 'on-first-retry'`), and retries are off locally, so ask for one:
   ```
     npx playwright test new-case --trace on -g "validation"
   ```
2. Read the error and the call log in the terminal:
   ```
     Error: expect(locator).toHaveAccessibleDescription(expected) failed

     Locator:  getByLabel('Title')
     Expected: "Enter at least 6 characters"
     Received: "Enter at least 5 characters"
     Timeout:  5000ms
   ```

     The log shows the locator resolved to the Title input 14 times, and each time the value was `Enter at least 5 characters`. The element was found and the page was ready, so the locator is not the problem. The expected text is wrong.
3. Open the HTML report at `http://localhost:9323`. Playwright serves it automatically when a test fails, and `npx playwright show-report` opens it again later. Click the failed test, then open the **trace** attachment to see the run step by step.
4. In the trace, find the failed step. The actions list shows the click on **Create case** passing, then the `toHaveAccessibleDescription` assertion on the Title field failing. The DOM snapshot at that step shows the form with `aria-invalid="true"` on the input and the message `Enter at least 5 characters` below it. The page was in the right state, and only the assertion text differed.
5. Fix the expected text back to `Enter at least 5 characters`, and run the whole suite again.

## Flaky tests

Run the suite with 4 workers and repeat every test 3 times:

```
npm run test:e2e -- --workers=4 --repeat-each=3
```

Result: 435 passed (145 tests, 3 repeats each).

### Earlier failure

While scanning the admin pages with 8 workers, the test `case detail has no automatically detectable violations for an admin on a resolved case` failed once, in Firefox only: the **Close case** button was not found within 5 seconds.

It could not be reproduced. It passed 3 times alone, and 5 times in Firefox at 8 workers (`npx playwright test accessibility --project=firefox --workers=8 --repeat-each=5 -g "resolved"`). The root cause is not proven. The likely cause is load: 8 browsers shared one dev server, and the page was slower than the 5 second assertion timeout.
