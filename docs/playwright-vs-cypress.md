# Playwright vs Cypress

Three flows were written in both tools: create a case, change a status, and a failed save with rollback (`e2e/` for Playwright, `cypress/e2e/critical-flows.cy.ts` for Cypress).

## Architecture

- **Playwright** runs in a separate Node process and controls the browser through a protocol. One config runs the same tests in several browsers, and test files run in parallel workers. It starts the app itself with `webServer`.
- **Cypress** runs its test code inside the browser, next to the app. Commands are queued and run in order, so a test is one chain: `cy.get(...).click()`. It does not start the app, so this project uses `start-server-and-test`.

## Differences found while porting

- **Selectors:** Playwright uses `getByRole` and `getByLabel`. Cypress has no built-in equivalent, so the ported flows use `input[name="title"]`, `select[name="customerId"]` and `cy.get('select').first()`, which depend on field names and page position.
- **Passing a value between steps:** the failed save flow needs the case link from one page to open it again with `?mock_fail=500`. Cypress needs `.invoke('attr', 'href').then(...)`. Playwright uses a single `await`.
- **Waiting:** both retry on their own. Playwright retries assertions and waits before actions. Cypress retries queries and assertions, but not actions such as `.click()`.
- **Network control:** `page.route` and `cy.intercept` cannot see requests that MSW's service worker answers. `page.route` worked only after blocking the service worker for that spec (`serviceWorkers: 'block'`). `cy.intercept` was not tried, and the Cypress failure flow uses the app's `?mock_fail=500` switch.
- **Debugging:** Playwright saves a trace of a failed test, with a DOM snapshot at each step and the network and console. Cypress was only run headless here, so its output was the terminal summary.
