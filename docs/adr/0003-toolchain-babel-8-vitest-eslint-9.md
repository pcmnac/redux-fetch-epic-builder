# 0003. Toolchain: Babel 8, Vitest, ESLint 9, Prettier

- Status: Superseded by 0006 (the Babel part; Vitest, ESLint and Prettier stay)
- Date: 2026-12-09

## Context

The toolchain dated from 2018: Babel 6, Jest 23, ESLint 4 with the airbnb config, a Catalog/webpack docs site, `gh-pages`
publish hooks, Travis and bithound. Most of it no longer installed or ran, and the tests were filler.

## Decision

- Build with Babel 8 (`@babel/preset-env`) into `dist-es6` (ESM) and `dist-modules` (CJS); `package.json` `exports`
  maps `import` and `require` to them. The output shape is unchanged.
- Test with Vitest 5 and Chai 6; 11 tests replaced the filler ones.
- Lint with ESLint 9 flat config and format with Prettier.
- `npm run check` runs lint, format check, tests and build; `prepublishOnly` runs it.
- The docs site, `postinstall`, Travis, bithound, the boilerplate demo and unused devDependencies were removed.

## Consequences

- One command proves a change locally and in CI.
- The old Catalog docs site is gone from `main` (the `gh-pages` branch was left untouched).
- Major toolchain upgrades come through Dependabot, with `eslint` and `@eslint/js` grouped.
