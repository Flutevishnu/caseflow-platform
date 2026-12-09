# Release Runbook

CaseFlow uses continuous delivery: every change that passes the checks can be released, and a person approves the release to production.

## Pull request pipeline

```mermaid
flowchart LR
    PR[Pull request] --> CI
    subgraph CI[CI job]
        direction LR
        A[npm ci] --> B[Lint] --> C[Typecheck] --> D[Unit tests] --> E[Build]
    end
    E --> ART[(dist artifact)]
    CI --> E2E[Playwright tests]
    E2E --> REP[(Playwright report)]
    ART --> PREV[Preview deploy]
    PREV --> URL[Preview URL on the PR]
```

## Release pipeline

```mermaid
flowchart LR
    MAIN[Merge to main] --> GATES[CI and Playwright]
    GATES --> APPROVE{Approval}
    APPROVE --> DEPLOY[Upload dist to S3]
    DEPLOY --> INV[CloudFront invalidation]
    INV --> SMOKE[Smoke tests on the live URL]
```

## Stages

| Stage | Runs on | What it does | Output | Gate |
| --- | --- | --- | --- | --- |
| CI job | Pull request, push to `main` | Install, lint, typecheck, unit tests, build | `dist` artifact | All steps pass |
| Playwright | Pull request, push to `main` | End-to-end tests against the app | HTML report | All tests pass |
| Preview deploy | Pull request | Publish `dist` to a per-PR location | Preview URL on the PR | CI job passes |
| Production deploy | Push to `main` | Publish the same `dist` to S3, invalidate CloudFront | Live site | CI, Playwright and a manual approval |
| Smoke tests | After production deploy | Run the `@smoke` tests against `BASE_URL` | Pass or fail | Release is accepted only if they pass |

## Environments

| Environment | Purpose | Approval |
| --- | --- | --- |
| Preview | One per pull request, removed when the PR closes | None |
| Production | The live site | Required reviewer on the GitHub environment |

## Rules

- Build once. The `dist` artifact that passed the checks is the one that is deployed, and the one that is redeployed for a rollback.
- A failing gate stops every stage after it.
- `main` only changes through a pull request with the required check passing.
