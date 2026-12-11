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

## Rollback

Two ways to roll back a bad release. Use the first to restore the site, then the second so `main` no longer contains the bad change.

1. **Redeploy a known-good build (fast).** In the Actions tab, open the last good **Deploy** run and click **Re-run all jobs**. It downloads the `dist` artifact from that older CI run, so nothing is rebuilt. Approve the `production` deployment. Artifacts are kept for 90 days.
2. **Revert the commit (permanent).** Create a branch from `main`, run `git revert <bad commit>`, keep the default message, and open a pull request. After the merge, CI and Deploy run again and the site is built from the fixed `main`.

If only the first is done, the next merge to `main` builds from the bad code and ships the problem again.

## Rollback drill

A deliberately bad release was shipped, found, and rolled back.

**The bad release.** The `build` step in `ci.yml` was changed to `VITE_ENABLE_MOCKS: 'false'` (PR #15, commit `34c469e`). Production has no backend except the mock API, so the deployed build had no data. CI stayed green because the unit tests and Playwright (which uses the dev server) do not use that build. The pull request preview also worked, because `preview.yml` builds with its own `VITE_ENABLE_MOCKS: 'true'`.

**What was seen.** The live site showed "Could not load cases: Unexpected token '<', "<!doctype "... is not valid JSON". The request for `/api/cases` found no file in S3, and the CloudFront error page rule turned that into `index.html` with status 200, which the app could not parse as JSON. The Deploy run itself was green, since uploading a wrong build is not an error.