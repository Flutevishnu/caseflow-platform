# User Stories

## CR-017: Priority escalation

### ES-1 Escalate a case
**As an** agent or admin, **I want** to escalate a case from its detail page, **so that** at-risk clients get attention.

- Given an agent or admin on the detail page of an open case, when they submit a reason of 10 to 500 characters, then the case shows an Escalated badge with the reason, who escalated it and when.
- Given a case that is already escalated, when an escalation is submitted, then the API returns `409 already_escalated` and the page shows an error.
- Given a closed case, when an escalation is submitted, then the API returns `409 invalid_state` and the Escalate action is not shown.

### ES-2 Reason validation
**As an** agent or admin, **I want** clear feedback on the reason, **so that** every escalation has a useful explanation.

- Given the escalate form, when the reason has fewer than 10 characters, then the form shows an error and nothing is sent.
- Given the escalate form, when the reason has more than 500 characters, then the form shows an error and nothing is sent.
- Given the API receives a reason outside 10 to 500 characters, then it returns `400 validation_failed`.

### ES-3 De-escalate a case
**As an** admin, **I want** to remove an escalation, **so that** resolved concerns stop standing out.

- Given an admin on the detail page of an escalated case, when they submit a reason, then the Escalated badge is removed.
- Given an admin and a case that is not escalated, when a de-escalation is submitted, then the API returns `409 not_escalated`.
- Given an agent, then the De-escalate action is not shown.
- Given a de-escalation without a reason, then the form shows an error and nothing is sent.

### ES-4 Overdue flag
**As** a support lead, **I want** untouched high-priority cases flagged automatically, **so that** they do not sit over the weekend.

- Given a `high` or `urgent` case that has been in `new` for more than 24 hours, then the list and detail show an Overdue badge.
- Given a `high` or `urgent` case that has been in `new` for 24 hours or less, then no Overdue badge is shown.
- Given a `low` or `medium` case, or a case that is not in `new`, then no Overdue badge is shown, however old it is.
- Given a case that is both escalated and overdue, then both badges are shown, and they look different.
- Overdue is computed from the current time and is never stored.

### ES-5 Escalation in the list
**As an** agent, **I want** escalated cases to stand out and be filterable, **so that** I can work them first.

- Given escalated cases in the list, then each shows an Escalated badge.
- Given the list, when "Escalated only" is selected, then only escalated cases are shown and the URL contains `escalated=true`.
- Given a URL with `escalated=true`, when the page loads, then the filter is already applied.
- Given the default sort, then escalated cases come first, followed by the existing sort order, and the order is stable across pages.

### ES-6 Viewer access
**As a** viewer, **I want** to see escalation status, **so that** I stay informed without being able to change it.

- Given a viewer, then Escalated and Overdue badges are visible in the list and on the detail page.
- Given a viewer, then the Escalate and De-escalate actions are never shown.

### ES-7 Closed cases
**As an** admin, **I want** closed cases to stay untouched, **so that** the record stays accurate.

- Given a closed case, then no role can escalate it.
- Given a case that is escalated and then closed, then the Escalated badge is still visible.
- Given a closed case that is reopened, then it can be escalated again.
