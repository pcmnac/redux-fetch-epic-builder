# Governance

redux-fetch-epic-builder is maintained by one person, [@pcmnac](https://github.com/pcmnac), who has the final say on direction and
merges. This page says how decisions are made so that contributors know what to expect.

## How changes happen

- Everything goes through a pull request to `main`; nobody, including the maintainer, pushes to `main`.
- A pull request needs the required checks green: `check` (lint, format, tests, type check) and `compat` (the older end of the
  RxJS and redux-observable peer range). Dependency review and CodeQL run on every pull request.
- A change in behavior comes with a test, a line in the [CHANGELOG](CHANGELOG.md) and, when the API changes, the types.
- Choices that are hard to reverse (peer ranges, module format, tooling) are recorded as [decision records](docs/adr/README.md).

## Compatibility

- Versions follow [Semantic Versioning](https://semver.org/).
- **Stable (a change is a major version):** the exports and their signatures, the action types (`<TYPE>_SUCCESS`, `_ERROR`,
  `_INVALID`, `_CANCEL`) and the shape of the actions the epic emits.
- **Not stable:** error message wording and anything not exported.
- Dropping a version of RxJS or redux-observable from the peer range is a major version.

## Security

Report vulnerabilities privately, as described in [SECURITY.md](SECURITY.md). Releases are built by a workflow from a tag, with a
checksum, an SBOM and a build-provenance attestation, and published by the maintainer.

## Conduct

Everyone follows the [Code of Conduct](CODE_OF_CONDUCT.md).
