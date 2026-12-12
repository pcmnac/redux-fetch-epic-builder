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

`<gitmoji> <type>(<scope>): <short imperative message>`, for example `✨ feat: add a retry option`. The table is in [AGENTS.md](AGENTS.md).

## Dependencies

- Exact versions only: no `^`, `~` or `*` (`peerDependencies` are the exception). `.npmrc` enforces `save-exact`.
- Install scripts are disabled (`ignore-scripts=true`); do not add dependencies that need them without discussion.
- Keep `package-lock.json` in sync and keep npm as the package manager.
- Pins for `rxjs`, `redux-observable` and `query-string` are deliberate; see `docs/adr/`.
- GitHub Actions stay pinned by SHA.

## Security

Report vulnerabilities privately as described in [SECURITY.md](./SECURITY.md), not in public issues.

## Both ends of the peer range

The dev dependencies are the newer line (RxJS 7, redux-observable 2). CI also runs the tests on RxJS 6 with redux-observable 1.2.
Locally: `npm install --no-save rxjs@6.6.7 redux-observable@1.2.0 && npm test`, then `npm ci` to restore.

## Releasing

Update `CHANGELOG.md` and the `version` in `package.json`, merge, then push a tag that matches it (`v8.0.0`). The `Release` workflow
checks the tag, runs the whole check, packs the tarball and creates a draft release with a checksum, an SBOM and a provenance
attestation. Publishing to npm is a job that runs only when the repository variable `NPM_PUBLISH` is `true` (npm trusted publishing).

To publish a release that already exists to npm (for example after setting up trusted publishing), run the `Release` workflow by hand
with the tag as input (`gh workflow run release.yml -f tag=v8.0.0`). It verifies the checksum and the provenance attestation of the
tarball attached to that release and publishes that exact file.
