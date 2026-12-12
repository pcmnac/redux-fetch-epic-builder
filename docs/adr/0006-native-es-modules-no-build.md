# 0006. Native ES modules, no build step

- Status: Accepted
- Date: 2026-12-12

## Context

Versions up to 7 compiled `src/` with Babel into `dist-es6` and `dist-modules` (CommonJS). That kept `query-string` on its
last CommonJS release (7.1.3), needed a security override for one of its dependencies, and put a compiler between the
source and what people run.

## Decision

- The package is `"type": "module"` and publishes `src/` as it is (`files: ["src", "types"]`). There is no Babel, no `dist`
  and no `build` script. Types are written as JSDoc in the sources; `tsc` (`checkJs`) checks them and generates `types/*.d.ts`,
  which are not committed. `ignore-scripts=true` turns `prepack` off, so the release workflow runs `npm run types` explicitly and
  `scripts/check-pack.mjs` fails if the tarball lacks the declarations. `test/types/usage.js` is compiled against the JSDoc types.
- ESM only. Node 22.12+ can also `require()` the package; bundlers read it natively.
- `query-string` moves to 10.x (ESM only) and the `decode-uri-component` override is removed.

## Consequences

- What is published is the source plus declarations generated from it; there is no hand-written TypeScript and no compiled JavaScript to review.
- CommonJS code that cannot use `import()` or `require(esm)` (older Node versions) cannot use version 8; version 7 stays
  on npm for them.
