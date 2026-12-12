# Contributing

## Setup

Requires Node.js >= 22 and npm (version pinned in `package.json`). Install with `npm ci`.

## Check before a PR

```sh
npm run check
```

This runs ESLint, Prettier (check only), the Vitest suite, the generation of the type declarations from JSDoc, the type test and a check of the package contents. CI runs the same command plus `npm audit`.
Use `npm run format` to fix formatting.

## Flow

1. Branch from an up-to-date `main`.
2. Make the change, with a test in `test/` when behavior changes.
3. Open a pull request to `main`. Do not push to `main` directly.

## Commits

Short, imperative messages; the history uses prefixes such as `fix:`, `chore:`, `docs:`, `ci:`. Dependabot uses `⬆️`.

## Dependencies

- Exact versions only: no `^`, `~` or `*` (`peerDependencies` are the exception). `.npmrc` enforces `save-exact`.
- Install scripts are disabled (`ignore-scripts=true`); do not add dependencies that need them without discussion.
- Keep `package-lock.json` in sync and keep npm as the package manager.
- Pins for `rxjs`, `redux-observable` and `query-string` are deliberate; see `docs/adr/`.
- GitHub Actions stay pinned by SHA.

## Security

Report vulnerabilities privately as described in [SECURITY.md](./SECURITY.md), not in public issues.
