# redux-fetch-epic-builder

[![npm](https://img.shields.io/npm/v/@pcmnac/redux-fetch-epic-builder)](https://www.npmjs.com/package/@pcmnac/redux-fetch-epic-builder)
[![CI](https://github.com/pcmnac/redux-fetch-epic-builder/actions/workflows/ci.yml/badge.svg)](https://github.com/pcmnac/redux-fetch-epic-builder/actions/workflows/ci.yml)
[![OpenSSF Scorecard](https://api.securityscorecards.dev/projects/github.com/pcmnac/redux-fetch-epic-builder/badge)](https://scorecard.dev/viewer/?uri=github.com/pcmnac/redux-fetch-epic-builder)
[![OpenSSF Best Practices](https://www.bestpractices.dev/projects/18065/badge)](https://www.bestpractices.dev/projects/18065)
[![license](https://img.shields.io/npm/l/@pcmnac/redux-fetch-epic-builder)](LICENSE)

Build [redux-observable](https://redux-observable.js.org/) epics from any `fetch` function. You write the call, the library
writes the epic: success, error, validation and cancellation actions, concurrent or latest-only.

**In short:** `buildEpic(type, fetch, { valid, override })` returns an epic that answers each action of `type` by calling
`fetch(action, state)` (a Promise, an Observable or a plain value) and emitting `<TYPE>_SUCCESS`, `<TYPE>_ERROR` or
`<TYPE>_INVALID`. Native ES modules, TypeScript types included (generated from JSDoc), RxJS 6 or 7, redux-observable 1.2 to 3, MIT licensed.

**Documentation:** <https://pcmnac.github.io/redux-fetch-epic-builder/>: concepts with diagrams, recipes, a [comparison with RTK Query and others](docs/comparison.md), the API reference and the migration guide. A runnable Vite app is in [examples/vite-app](examples/vite-app).

## Install

```sh
npm install @pcmnac/redux-fetch-epic-builder
```

Requirements: `rxjs` `^6.5.0 || ^7.0.0` and `redux-observable` `>=1.2.0 <4` as peer dependencies. The package is ESM only
(Node 22.12+ can also `require()` it). With RxJS 6 use a bundler (webpack, Vite, esbuild); with RxJS 7 it also loads directly in Node.

## Usage

```js
import {
  buildEpic,
  successType,
  errorType,
} from '@pcmnac/redux-fetch-epic-builder';

const LOAD_USER = 'user/LOAD';

const loadUser = (id) => ({ type: LOAD_USER, id });

// any function that returns a Promise, an Observable or a value
const fetchUser = (action) =>
  fetch(`/api/users/${action.id}`).then((r) => r.json());

export const epics = [buildEpic(LOAD_USER, fetchUser)];

export function reducer(state = {}, action) {
  switch (action.type) {
    case successType(LOAD_USER):
      return { ...state, user: action.payload };
    case errorType(LOAD_USER):
      return { ...state, error: action.error };
  }
  return state;
}
```

Dispatch `loadUser(7)` and the epic runs `fetchUser`. Register `epics` with `combineEpics` as usual.

### The actions

| Action           | When                                             | Shape                       |
| ---------------- | ------------------------------------------------ | --------------------------- |
| `<TYPE>`         | You dispatch it (the request)                    | anything with a `type`      |
| `<TYPE>_SUCCESS` | `fetch` resolved                                 | `{ type, payload, parent }` |
| `<TYPE>_ERROR`   | `fetch` rejected, errored or threw synchronously | `{ type, error, parent }`   |
| `<TYPE>_INVALID` | `valid(action, state)` returned `false`          | `{ type, parent }`          |
| `<TYPE>_CANCEL`  | You dispatch it to stop the requests in flight   | anything with a `type`      |

`parent` is the action that started the request, so a reducer can tell which request an answer belongs to.
`successType`, `errorType`, `invalidType` and `cancelType` build the derived types.

### Options

```js
buildEpic(type, fetch, { valid, override });
```

- `valid(action, state)` (default: always valid). Return `false` and the fetch is skipped and `<TYPE>_INVALID` is emitted.
  `state` is the store state when the epic receives the action, which is **after** the reducer handled it.
- `override` (default `false`). With `true` only the latest request counts: starting a new one abandons the one in flight
  (`switchMap`), which is what a search box wants. Otherwise requests run concurrently (`mergeMap`).

### Cancelling

```js
store.dispatch({ type: cancelType(LOAD_USER) }); // abandons every LOAD_USER still in flight
```

An abandoned request emits nothing.

### An HTTP fetch, if you want one

`createHttpFetch` returns a `fetch` function that performs the request an action describes:

```js
import { buildEpic, createHttpFetch } from '@pcmnac/redux-fetch-epic-builder';

const http = createHttpFetch({
  defaultHost: 'https://api.example.com',
  jwtGetter: () => store.getState().session.token, // sent as Authorization: Bearer <token>
});

const epic = buildEpic('posts/LOAD', http);
// dispatch({ type: 'posts/LOAD', path: '/posts', query: { page: 2 } })
```

The action may carry `host`, `path`, `query`, `method` (default `get`), `body`, `contentType`, `mode`, `credentials` and
`includeJwtToken` (default `true`; set `false` to skip the token and the need for `jwtGetter`). It resolves with the parsed
JSON; a non-2xx answer rejects with a `FetchError` (`status`, and `json`, a Promise of the error body).

A full example, with a reducer and a real Redux store in a test, is in [examples/posts-duck.js](./examples/posts-duck.js).

### TypeScript

The type declarations ship with the package. They are generated by `tsc` from the JSDoc in the sources, so there is no separate
types file to keep in sync. `buildEpic` is generic in the action, the state and the payload.

## Upgrading from 7

Version 8 changes the action shape and the API. See [docs/migration.md](./docs/migration.md).

## Scripts

| Script               | What it does                                               |
| -------------------- | ---------------------------------------------------------- |
| `npm test`           | Runs the Vitest suite.                                     |
| `npm run lint`       | ESLint (flat config).                                      |
| `npm run format`     | Prettier, writing changes (`format:check` only checks).    |
| `npm run types`      | Generates `types/` from the JSDoc with `tsc`.              |
| `npm run test:types` | Type-checks `test/types/usage.js` against the JSDoc types. |
| `npm run test:pack`  | Checks what `npm pack` would publish (run `types` first).  |
| `npm run check`      | Lint, format check, tests and type check (what CI runs).   |

## Project layout

- `src/`: the library, published as is (native ES modules, no build): `build-epic.js`, `http.js`, `types.js`.
- JSDoc in `src/` is the source of the types; `npm run types` generates `types/` (not committed, shipped in the package).
- `examples/`: a runnable duck; `test/`: unit tests, a test with a real Redux store, and the type test.

## Supply-chain protections

- **No dependency install scripts.** `ignore-scripts=true` in `.npmrc`; nothing here needs one.
- **Exact versions, no ranges.** `save-exact=true`; every `dependencies`/`devDependencies` entry is exact (`peerDependencies` are compatibility ranges). The lockfile is committed and CI installs with `npm ci`.
- **3-day quarantine.** `min-release-age=3` (days) in `.npmrc`: npm refuses versions published less than 3 days ago.
- **Engines enforced.** `engine-strict=true` with `"engines": {"node": ">=22.0.0"}`; `packageManager` pins the npm version.
- **GitHub Actions pinned by SHA** (`uses: owner/repo@<sha> # vX.Y.Z`), `contents: read` permissions, CodeQL and dependency review on pull requests.
- **Dependabot** (`.github/dependabot.yml`) bumps everything weekly with a 3-day cooldown.
- `npm audit` runs in CI and fails on high or critical advisories (`audit-level=high`).

## Documentation

[AGENTS.md](./AGENTS.md) (notes for coding agents), [llms.txt](./llms.txt), [docs/migration.md](./docs/migration.md), [docs/adr](./docs/adr/README.md) (decision records), [ROADMAP.md](./ROADMAP.md), [GOVERNANCE.md](./GOVERNANCE.md), [CHANGELOG.md](./CHANGELOG.md) and [CONTRIBUTING.md](./CONTRIBUTING.md).

## Security

See [SECURITY.md](./SECURITY.md).

## License

MIT, see [LICENSE](./LICENSE).
