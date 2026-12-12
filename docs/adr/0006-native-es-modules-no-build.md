# 0006. Native ES modules, no build step

- Status: Accepted
- Date: 2026-12-12

## Context

Versions up to 7 compiled `src/` with Babel into `dist-es6` and `dist-modules` (CommonJS). That kept `query-string` on its
last CommonJS release (7.1.3), needed a security override for one of its dependencies, and put a compiler between the
source and what people run.

## Decision

- The package is `"type": "module"` and publishes `src/` as it is (`files: ["src", "types"]`). There is no Babel, no `dist`
  and no `build` script. Types are hand written in `types/index.d.ts` and checked by `tsc` against `test/types/usage.ts`.
- ESM only. Node 22+ can also `require()` the package; bundlers read it natively.
- `query-string` moves to 10.x (ESM only) and the `decode-uri-component` override is removed.

## Consequences

- What is published is exactly what is in the repository, which also makes the supply chain easier to review.
- CommonJS code that cannot use `import()` or `require(esm)` (older Node versions) cannot use version 8; version 7 stays
  on npm for them.
