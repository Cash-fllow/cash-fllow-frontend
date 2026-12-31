# cash-fllow Development Cycle

This document defines a one-week, daily-commit development cycle for the cash-fllow repositories: backend, contract, frontend and mobile. It is the shared operating plan for the week.

## Principles

- One commit per repository per day, landing on `main`.
- Conventional commit messages using the prefix assigned to each day.
- Every commit leaves CI green and documentation accurate.
- Small, reviewable changes are preferred over large unreviewable ones.

## Week at a glance

| Day | Theme | Commit prefix | Outcome |
| --- | --- | --- | --- |
| 1 | Baseline and planning | `docs:` | Cycle documented and known defects recorded |
| 2 | CI and configuration | `ci:` / `chore:` | Workflows and scripts runnable in every repository |
| 3 | Test coverage | `test:` | Gaps closed in the highest-risk modules |
| 4 | Focused fixes | `fix:` / `feat:` | Baseline defects resolved |
| 5 | Security and dependencies | `security:` | Audits clean and secret hygiene verified |
| 6 | Developer experience | `docs:` / `refactor:` | Documentation and local setup consistent |
| 7 | Release readiness | `release:` | Changelog, version and final verification |

## Definition of done

- CI passes for the commit in every affected repository.
- No secrets, generated artifacts or stale brand names are committed.
- Documentation links resolve and match the code.
- The commit message follows the prefix assigned to the day.

## Resuming the cycle

Say `cash-fllow Day N` to execute the next day's backlog. Each day produces one commit per repository; days are not skipped.

## Baseline scan

The baseline scan found four concrete defects that feed the daily backlog:

- Backend: five `mutation:*` scripts point at modules that do not exist in the tree.
- Contract: the README linked to a fee document whose filename differs. Fixed in the Day 1 commit.
- Frontend: the Storybook config and workflow referenced six packages absent from `package.json`. Resolved: the Storybook config, workflow and `STORYBOOK.md` have been removed from the repository.
- Mobile: the repository has no CI workflow yet.

No TODO, FIXME or unimplemented markers were found in the current source tree.

## This repository's backlog

| Day | Task |
| --- | --- |
| 2 | ~~Add the six Storybook packages to `package.json` ... or retire the Storybook workflow.~~ Done: Storybook was retired rather than re-added; no Storybook packages, config or workflow remain. |
| 3 | Add unit tests for the admin dispute workspace and order filters. |
| 4 | Replace placeholder listing and profile data with typed fixtures. |
| 5 | Confirm every `NEXT_PUBLIC_*` value is public by design and no secret is bundled. |
| 6 | ~~Reconcile `STORYBOOK.md` with the shipped configuration.~~ Done: Storybook tooling and docs are removed, so there is no `STORYBOOK.md` to reconcile. |
| 7 | Produce a production build and record build metadata in the changelog. |
