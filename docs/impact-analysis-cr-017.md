# Impact analysis: CR-017 Priority escalation

## Files affected

| Area | File | Change |
| --- | --- | --- |
| Model | `src/features/cases/model/caseDto.ts` | Add `escalation` (`null` or `{ reason, escalated_by, escalated_at }`) to the DTO schema |
| Model | `src/features/cases/model/case.ts` | Add `escalation` to the domain `Case` with `escalatedAt` as a `Date` |
| Model | `src/features/cases/model/mapCaseDto.ts` | Map `escalation` from snake_case to camelCase |
| Model | `src/features/cases/model/permissions.ts` | Add `escalate` and `de_escalate` actions and their status rules |
| Model (new) | `src/features/cases/model/isOverdue.ts` | Pure function: `high`/`urgent`, status `new`, older than 24 hours |
| API client | `src/features/cases/api/casesApi.ts` | Add `escalated` list param, `escalateCase` and `deEscalateCase` |
| Hooks | `src/features/cases/hooks/useCaseFilters.ts` | Read and write `escalated` in the URL; change the default sort |
| Hooks | `src/features/cases/hooks/useCases.ts` | Already a `useQuery` keyed `["cases", params]`; carries the new `escalated` param through `params` |
| Hooks (new) | `src/features/cases/hooks/useCase.ts` | `useQuery` for one case, keyed `["case", id]`, for the detail page |
| Hooks (new) | `src/features/cases/hooks/useCaseEscalation.ts` | `useMutation` for escalate and de-escalate; on success invalidates the case keys |
| UI | `src/features/cases/components/CaseListPage.tsx` | Escalated and Overdue badges, "Escalated only" filter |
| UI | `src/features/cases/components/CaseDetailPage.tsx` | Escalate and de-escalate actions with a reason form (page is a placeholder today) |
| Mock | `src/mocks/seed.ts` | Add `escalation: null` to seed cases; add a few escalated ones |
| Mock | `src/mocks/db.ts` | No change expected (`replaceCase` already updates a case) |
| Mock | `src/mocks/schemas.ts` | `escalated` in `listQuerySchema`; new reason schema (10 to 500 characters) |
| Mock | `src/mocks/handlers.ts` | `POST` and `DELETE /api/cases/:id/escalation`; `escalated=true` filter; escalated-first sort |
| Barrel | `src/features/cases/index.ts` | Export any new types the mocks use |

## Routes and queries
- **Routes:** none added. `/cases/:id` gains the escalation actions.
- **URL state:** `/cases?escalated=true` is new and follows the existing filter pattern in `useCaseFilters`.
- **Query keys (TanStack Query):**
  - `["cases", params]` (list): `escalated` becomes part of `params`, so each filter value gets its own cache entry.
  - `["case", id]` (detail): new, added with the detail page query.
  - Escalate and de-escalate mutations invalidate `["cases"]` (every list) and `["case", id]`.

## Tests affected
- **New:** `isOverdue` (24-hour boundary, priority, status); `permissions.test.ts` (escalate and de-escalate by role and status); `handlers.test.ts` (both endpoints, every error code, `escalated=true`, sort order); `CaseListPage.test.tsx` (badges, filter in the URL); detail page tests (viewer sees no actions, reason validation).
- **May change:** `mapCaseDto.test.ts` (new field), `handlers.test.ts` (list order and counts), `CaseListPage.test.tsx` (row counts if the seed changes).
- **Test setup:** every test that renders a component using a query must wrap it in `QueryClientProvider` with `createQueryClient()` from `src/shared/api/queryClient.ts`, so each test gets a fresh cache (as `CaseListPage.test.tsx` and `routes.test.tsx` already do).

## Docs affected
- `docs/user-stories.md` (new): escalation stories with Given/When/Then.
- `docs/caseflow-brief.md`: API table gains the escalation endpoints and `escalated` param.
- `docs/architecture.md`: only if the data flow description changes.
- `docs/security.md`: note that role rules for escalation are enforced on the client only in the mock.
- `docs/ai-usage.md`: log the AI use for this change.

## Risks
1. **Sort stability.** Escalated-first, then the existing sort, must keep the `id` tie-break from `handlers.ts` so pages stay stable.
2. **Pagination shifts.** Escalating a case moves it to page 1, so the user's current page changes.
3. **Cache invalidation.** After escalating, both `["case", id]` and every `["cases", params]` entry are stale. Invalidating `["cases"]` refetches all list variants, and `keepPreviousData` keeps old rows on screen until the new ones arrive. Missing the `["case", id]` invalidation leaves the detail page showing the old state.
4. **Overdue is computed from the clock.** Tests need a fixed time. The seed data is anchored in November 2026, so many seeded `high` cases will already look overdue.
5. **Roles are not enforced by the mock API.** "Only an admin can de-escalate" is checked by `can()` in the UI only. The mock cannot know who is calling unless the client sends the user (see Questions for Product).
6. **Permissions on closed cases.** Escalation must be refused in both `can()` and the API (`409 invalid_state`), or the two will disagree.
7. **Shared badge column.** Escalated and Overdue are separate badges, so the status and priority cells must still fit the fixed 48 px virtualised row.

## Questions for Product

| # | Question | Assumption made |
| --- | --- | --- |
| 1 | Should Overdue use business hours or calendar hours, and is the 24 hours measured from creation? | Calendar hours from `created_at`, because cases have no status-change timestamp |
| 2 | Does "escalated first" apply to every sort or only the default sort? | It applies to every sort: escalated cases first, then the chosen sort |
| 3 | The escalate request only sends `reason`. How should the API know who escalated? | The client sends the current user's id in an `X-User-Id` header, and the mock stores it as `escalated_by` |
| 4 | What happens to an escalation when a case is closed or reopened? | The escalation stays and stays visible. A reopened case can be escalated again |
| 5 | Should the reason for a de-escalation be kept anywhere? | No. The DTO has no field for it, so the reason is validated and then discarded |
