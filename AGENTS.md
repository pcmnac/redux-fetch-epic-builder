# AGENTS.md

`redux-fetch-epic-builder` is a small npm library: `createBuilder`, `successType` and `errorType` build generic
`redux-observable` epics that perform `fetch` for an action and emit `<TYPE>_SUCCESS` or `<TYPE>_ERROR`.

## Layout

- `src/index.js`: the whole library.
- `test/index.test.js`: Vitest tests.
- `dist-es6/`, `dist-modules/`: Babel output (ESM and CJS), not committed.
- `.github/workflows/`: `ci.yml` (check, audit, dependency review) and `codeql.yml`.
- `docs/adr/`: decision records.

## Commands

- `npm ci`: install (npm only, lockfile is `package-lock.json`).
- `npm run check`: lint, format check, tests and build. This is what CI runs; run it before a PR.
- `npm run lint`, `npm run format` (writes), `npm run format:check`, `npm test`, `npm run build`.

## Conventions

- Every `dependencies`/`devDependencies` entry is an exact version. `peerDependencies` stay ranges.
- `.npmrc` sets `save-exact`, `ignore-scripts`, `engine-strict`, `audit-level=high` and `min-release-age=3`.
  No dependency lifecycle scripts run; do not add `postinstall`-style scripts.
- Node >= 22 (`engines`), npm pinned in `packageManager`.
- GitHub Actions are pinned by commit SHA with a `# vX.Y.Z` comment.
- Dependabot commits use the `⬆️` prefix. Majors of `query-string`, `redux-observable` and `rxjs` are ignored on purpose.
- Prettier and ESLint (flat config) are the formatter and linter; follow `.editorconfig`.

## Do not

- Do not add `^`, `~` or `*` ranges, or loosen `.npmrc`.
- Do not switch package manager or commit a different lockfile.
- Do not upgrade `rxjs` or `redux-observable` past the 5.x / 0.x line: the code needs RxJS 5 prototype operators and `ofType`.
- Do not bump `query-string` to 9+ (ESM-only; the CJS build needs 7.x).
- Do not commit secrets or `.env` files.
- Do not push to `main`; open a PR.
