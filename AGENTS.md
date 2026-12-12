# AGENTS.md

`redux-fetch-epic-builder` is a small npm library (native ES modules, no build). `buildEpic(type, fetch, { valid, override })`
builds a `redux-observable` epic around any `fetch` function (Promise, Observable or plain value) and emits
`<TYPE>_SUCCESS`, `<TYPE>_ERROR` or `<TYPE>_INVALID`; `<TYPE>_CANCEL` stops requests in flight. `createHttpFetch` is an optional
HTTP `fetch` for it.

## Layout

- `src/`: the library, published as is: `build-epic.js` (core), `http.js` (optional HTTP fetch), `types.js` (derived action types), `index.js`.
- Types are JSDoc in `src/`. `npm run types` generates `types/*.d.ts` (gitignored, shipped in the package); `test/types/usage.js` is compiled against the JSDoc (`npm run test:types`); `scripts/check-pack.mjs` checks the tarball contents.
- `test/`: Vitest tests. `examples/`: runnable examples, also run by the tests.
- `.github/workflows/`: `ci.yml` (check, audit, dependency review) and `codeql.yml`.
- `docs/`: the documentation site (Zensical, `mkdocs.yml`), with Mermaid diagrams; `docs/adr/` has the decision records. Build it with `pip install --require-hashes -r requirements-docs.txt`, `scripts/fetch-mermaid.sh`, `zensical build --clean`, `python3 scripts/build-ai-files.py`. Recipes shown in the docs are tests in `test/recipes.test.js`.

## Commands

- `npm ci`: install (npm only, lockfile is `package-lock.json`).
- `npm run check`: lint, format check, tests, type generation, type test and package check. This is what CI runs; run it before a PR.
- `npm run lint`, `npm run format` (writes), `npm run format:check`, `npm test`, `npm run types`, `npm run test:types`, `npm run test:pack`.

## Conventions

- Every `dependencies`/`devDependencies` entry is an exact version. `peerDependencies` stay ranges.
- `.npmrc` sets `save-exact`, `ignore-scripts`, `engine-strict`, `audit-level=high` and `min-release-age=3`.
  No dependency lifecycle scripts run; do not add `postinstall`-style scripts.
- Node >= 22 (`engines`), npm pinned in `packageManager`.
- GitHub Actions are pinned by commit SHA with a `# vX.Y.Z` comment.
- Dependabot commits use the `⬆️` prefix. Majors of `redux-observable`, `rxjs` and `redux` are ignored on purpose (ADR 0005; redux-observable still needs redux 4).
- Prettier and ESLint (flat config) are the formatter and linter; follow `.editorconfig`.
- **Commit messages and PR titles** (squash merges use the PR title) follow the dsplay repositories' style:
  `<gitmoji> <type>(<scope>): <short imperative message>`, lowercase after the colon, no trailing period. The scope is optional
  (`📝 docs: ...`). A ticket id goes last in brackets: `[DSP-1697]`. Keep the `Co-Authored-By` line when an agent wrote the commit.
  Dependabot keeps `⬆️`.

  | Gitmoji | Type            | Use for                                                            |
  | ------- | --------------- | ------------------------------------------------------------------ |
  | ✨      | `feat`          | new capability (`feat!` and a `BREAKING CHANGE:` line for a major) |
  | 🐛      | `fix`           | bug fix                                                            |
  | 📝      | `docs`          | documentation, ADRs, examples text                                 |
  | ✅      | `test`          | tests only                                                         |
  | ♻️      | `refactor`      | no behavior change                                                 |
  | 👷      | `ci`            | workflows                                                          |
  | ⬆️      | `chore(deps)`   | dependency updates                                                 |
  | 🔧      | `chore`         | config, tooling, housekeeping                                      |
  | 🔖      | `chore`         | release preparation                                                |
  | 🔥      | `chore`         | removing code or files                                             |
  | 🔒      | `fix(security)` | security fixes                                                     |
  | 💄      | `style`         | formatting, docs site look                                         |

  Examples: `✨ feat: add a retry option`, `🐛 fix(http): send the token only when asked`.

## Do not

- Do not write `.ts` or `.d.ts` by hand: document the API with JSDoc in `src/`.
- Do not add `^`, `~` or `*` ranges, or loosen `.npmrc`.
- Do not switch package manager or commit a different lockfile.
- Do not add a build step or Babel: the package ships `src/` as native ES modules (ADR 0006).
- Keep the code working on both ends of the peer range: RxJS 6 + redux-observable 1.2 and RxJS 7 + redux-observable 2 (CI tests both). Import operators from `rxjs/operators`; do not use `ActionsObservable`.
- Do not bump `redux-observable` to 3 until it is stable; do not bump `rxjs` to 8 without a new ADR.
- Do not commit secrets or `.env` files.
- Do not push to `main`; open a PR.
