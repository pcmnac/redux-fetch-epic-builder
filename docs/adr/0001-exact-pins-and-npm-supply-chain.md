# 0001. Exact pins and npm supply-chain settings

- Status: Accepted
- Date: 2026-12-09

## Context

The library was unmaintained and had stale, unpinned dependencies. Malicious npm releases are usually yanked within hours,
and dependency lifecycle scripts run arbitrary code on install. The old `package.json` even had a `postinstall` that ran `npm i`.

## Decision

- Every `dependencies` and `devDependencies` entry is an exact version; `peerDependencies` stay compatibility ranges.
- `.npmrc` sets `save-exact=true`, `ignore-scripts=true`, `engine-strict=true`, `audit-level=high`, `min-release-age=3`.
- npm stays the package manager (owner decision); `package-lock.json` is committed and CI installs with `npm ci`.
- `engines.node` is `>=22.0.0` and `packageManager` pins npm.
- Dependabot moves the pins weekly, with a 3-day cooldown matching `min-release-age`.

## Consequences

- Every version change is a reviewable diff; upgrades only happen through Dependabot or a deliberate PR.
- A package that truly needs an install script must be rebuilt explicitly and documented.
- Contributors need Node >= 22 and a recent npm.
