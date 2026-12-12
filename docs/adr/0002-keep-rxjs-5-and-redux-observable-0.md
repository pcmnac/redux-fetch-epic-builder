# 0002. Keep RxJS 5 and redux-observable 0.x

- Status: Superseded by 0005
- Date: 2026-12-09

## Context

`src/index.js` imports `Observable` from `rxjs` and relies on RxJS 5 prototype operators and on `action$.ofType`. RxJS 6+
uses pipeable operators and redux-observable 1+ changed the epic API, so the code does not work with them. `query-string`
is imported by the library; versions 9+ are ESM-only, while the library ships a CommonJS build.

## Decision

- Keep `rxjs` 5.5.12 and `redux-observable` 0.19.0 as dev dependencies, with peer ranges `rxjs ^5.4.3` and
  `redux-observable >=0.16.0 <1.0.0`.
- Pin `query-string` 7.1.3, the last CommonJS release, and declare it as a dependency (it was imported but undeclared).
- Pin `decode-uri-component` 0.5.1 through `overrides` to fix a high advisory in `query-string`'s dependency.
- Dependabot ignores major updates of `query-string`, `redux-observable` and `rxjs`.

## Consequences

- The library stays usable by projects still on RxJS 5, but cannot be used with RxJS 6+ or redux-observable 1+.
- These dependencies stay on old lines; moving off them means rewriting the epic code (a new decision).
- The `overrides` entry must be revisited when `query-string` changes.
