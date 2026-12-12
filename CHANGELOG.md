# Changelog

All notable changes are listed here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/);
versions follow [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [8.1.1] - 2026-12-12

### Added

- Property-based tests (fast-check) for `buildEpic` and the query serialization.
- Releases carry the Sigstore bundle of the provenance attestation (`<tarball>.sigstore.json`).
- OpenSSF Best Practices (passing), OpenSSF Scorecard and bundler smoke tests in CI.

## [8.1.0] - 2026-12-12

### Added

- AI assistant support in the package: an agent skill (`skills/redux-fetch-epic-builder/SKILL.md`), `llms.txt`, and `@example` blocks in the generated types. A docs page explains how to use them.
- A Vite example app (`examples/vite-app`) and a comparison page (RTK Query, thunks, listener middleware, sagas).
- Support for redux-observable 3 (release candidate): the peer range is now `>=1.2.0 <4`.

### Changed

- No runtime dependencies: the query string is built with `URLSearchParams` (arrays repeat the key, `undefined` and `null` are skipped) and `query-string` is gone.
- Webpack 5 needs `resolve.fullySpecified: false` with RxJS 6 (documented in Compatibility; CI builds with esbuild and webpack).

## [8.0.0] - 2026-12-12

### Added

- `buildEpic(type, fetch, { valid, override })`: an epic around any `fetch` function (Promise, Observable or plain value).
- `<TYPE>_INVALID` (when `valid` returns false) and `<TYPE>_CANCEL` (abandons the requests in flight); `override` keeps only the latest request.
- `createHttpFetch({ defaultHost, jwtGetter })`: the HTTP behaviour of version 7 as an optional `fetch`.
- Type declarations generated from JSDoc by `tsc` (no hand-written TypeScript), a runnable example and a test with a real Redux store.
- Support for RxJS 6 and 7 and redux-observable 1.2 to 2; CI tests both ends.

- A documentation site (concepts with diagrams, API reference, recipes, compatibility, architecture, security, FAQ) published on GitHub Pages, with `llms.txt`, `llms-full.txt`, Markdown copies of the pages and JSON-LD. The recipes are tests (`test/recipes.test.js`).

### Changed

- **The package is now `@pcmnac/redux-fetch-epic-builder`** (scoped). Install and import it by the new name; `redux-fetch-epic-builder` on npm stays at 7.0.0.

- **Breaking:** success actions are `{ type, payload, parent }` and error actions `{ type, error, parent }` (were `result` and `source`). See [docs/migration.md](docs/migration.md).
- **Breaking:** `createBuilder`, `useMocks`, `successTransformer` and `errorTransformer` are gone.
- **Breaking:** RxJS 5 and redux-observable 0.x are no longer supported (version 7 stays on npm for them).
- **Breaking:** ESM only, published as the source (no Babel, no `dist`).

## [7.0.0] - 2026-12-09

Previous release: RxJS 5, redux-observable 0.x, `createBuilder`.

[Unreleased]: https://github.com/pcmnac/redux-fetch-epic-builder/compare/v8.0.0...HEAD
[8.0.0]: https://github.com/pcmnac/redux-fetch-epic-builder/compare/v7.0.0...v8.0.0
[7.0.0]: https://github.com/pcmnac/redux-fetch-epic-builder/releases/tag/v7.0.0
