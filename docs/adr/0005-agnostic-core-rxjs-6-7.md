# 0005. An agnostic core on RxJS 6 and 7

- Status: Accepted
- Date: 2026-12-12

## Context

Version 7 built the HTTP request itself (`createBuilder` plus an internal `doFetch`) and relied on RxJS 5 prototype
operators and `action$.ofType`, so it could not be used with RxJS 6+ or redux-observable 1+. Real applications moved on,
and what they need from the library is not the HTTP part: it is the epic around any asynchronous call, with success,
error, validation and cancellation actions.

## Decision

- `buildEpic(type, fetch, { valid, override })` is the core. `fetch(action, state)` may return a Promise, an Observable or a
  plain value. The epic emits `<TYPE>_SUCCESS` (`payload`), `<TYPE>_ERROR` (`error`) or `<TYPE>_INVALID` (when `valid`
  returns false); every emitted action carries `parent`, the action that started it. `<TYPE>_CANCEL` abandons requests in
  flight. `override: true` keeps only the latest request (`switchMap`), otherwise they run concurrently (`mergeMap`).
- The HTTP behaviour of version 7 is kept as an optional helper: `createHttpFetch({ defaultHost, jwtGetter })` returns a
  `fetch` for `buildEpic`.
- Peer ranges: `rxjs ^6.5.0 || ^7.0.0` and `redux-observable >=1.2.0 <3`. CI runs the tests on both ends (RxJS 6 with
  redux-observable 1.2, RxJS 7 with redux-observable 2). redux-observable 3 is not stable yet.
- The code uses `rxjs/operators`, which exists in both lines. The epic does not use `ActionsObservable`, so it works with
  plain Observables on both.

## Consequences

- Breaking for version 7 users: the action shape changed (`payload` and `parent` instead of `result` and `source`), the
  `successTransformer`/`errorTransformer` and `useMocks` options are gone (a mock is just another `fetch`), and RxJS 5 is no
  longer supported. This line starts at version 8.0.0; `docs/migration.md` lists the steps.
- With RxJS 6 the package needs a bundler (webpack, Vite, esbuild), because `rxjs/operators` has no ESM `exports` map there;
  with RxJS 7 it also loads directly in Node.
