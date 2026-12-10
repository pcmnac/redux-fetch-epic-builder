# 0004. CI and security scanning

- Status: Accepted
- Date: 2026-12-09

## Context

The repo had only Travis config. A public package needs automated checks and visibility into vulnerable or tampered
dependencies and workflows.

## Decision

- `ci.yml`: on push to `main` and on pull requests, Node 24, `npm ci`, `npm run check`, `npm audit`; a
  `dependency-review` job on pull requests. Permissions are `contents: read`.
- `codeql.yml`: CodeQL on push to `main`, pull requests and weekly.
- Every GitHub Action is pinned by commit SHA with a `# vX.Y.Z` comment; Dependabot bumps SHA and comment together.
- `SECURITY.md` describes private vulnerability reporting.

## Consequences

- Action upgrades arrive as Dependabot PRs and are reviewed like any other change.
- `npm audit` can fail CI when a new high or critical advisory appears, even without a code change.
