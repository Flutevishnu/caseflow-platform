# Change request CR-017 — Priority escalation

Requested by: Head of Client Support · Product owner: Innovations Lab Product · Target: Day 10

## Why

High-priority cases are sitting untouched over the weekend. Support leads want those cases to
stand out, and agents need a way to escalate a case when a client is at risk.

## What Product is asking for

1. **Manual escalation.** An agent or admin can escalate a case from the detail page. A reason is
   required (10–500 characters). The case records who escalated it and when.
2. **De-escalation.** Only an admin can remove an escalation. A reason is required.
3. **Automatic flag.** Any `high` or `urgent` case that has stayed in `new` for more than 24 hours
   is shown as **Overdue** (computed, not stored). Overdue and Escalated are different badges.
4. **List.** Escalated cases show an "Escalated" badge. Add an "Escalated only" filter (in the
   URL like every other filter). The default sort puts escalated cases first, then the existing
   sort.
5. **Viewer.** Viewers see badges but never see escalate or de-escalate actions.
6. **Closed cases** cannot be escalated.

## API changes (the mock must implement these)

The case DTO gains:

```json
"escalation": null
```

or

```json
"escalation": { "reason": "Client threatening to churn", "escalated_by": "u-2", "escalated_at": "2026-10-01T14:03:00Z" }
```

| Method | Path | Body | Result |
| --- | --- | --- | --- |
| POST | `/api/cases/:id/escalation` | `{ "reason": "..." }` | `200` with updated case; `409 already_escalated`; `409 invalid_state` if closed; `400 validation_failed` for reason length |
| DELETE | `/api/cases/:id/escalation` | `{ "reason": "..." }` | `200` with updated case; `409 not_escalated` |

`GET /api/cases` accepts `escalated=true`.

## Your task (Hour 5)

1. **Impact analysis** — at the top of the PR description, list every file, query key, route,
   component, test and doc this touches. Call out risks (e.g. cache invalidation, sort stability).
2. **Stories** — add the escalation stories with Given/When/Then acceptance criteria to
   `docs/user-stories.md`, including the role rules and the error cases above.
3. **Questions for Product** — write at least three questions you would ask before building
   (e.g. "Should Overdue use business hours?"), with the assumption you made for each.
4. **Implement** — mock API, DTO/schema/mapper changes, UI, permission rules using your
   `can(user, action, case)` helper, and tests for each acceptance criterion.