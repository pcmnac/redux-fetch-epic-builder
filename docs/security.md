---
description: 'Supply-chain protections of @pcmnac/redux-fetch-epic-builder: exact pins, no install scripts, a 3-day quarantine, pinned Actions, and releases with checksum, SBOM and provenance.'
---

# Security

To report a vulnerability, use the private advisory form described in
[SECURITY.md](https://github.com/pcmnac/redux-fetch-epic-builder/blob/main/SECURITY.md).

## What the library does at runtime

It runs no code at install time, opens no network connection of its own, and has no runtime dependencies. `createHttpFetch` sends a token only when the action asks for it (`includeJwtToken`, default on) and only to
the host you configured or put in the action.

## Protections in the repository

| Protection                            | Where                                                                                                   |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| No dependency install scripts         | `.npmrc`: `ignore-scripts=true`                                                                         |
| Exact versions, committed lockfile    | `save-exact=true`, CI installs with `npm ci`                                                            |
| 3-day quarantine for new releases     | `.npmrc`: `min-release-age=3`; Dependabot cooldown                                                      |
| Node and npm versions enforced        | `engine-strict=true`, `engines`, `packageManager`                                                       |
| GitHub Actions pinned by commit SHA   | every `uses:` carries `@<sha> # vX.Y.Z`                                                                 |
| Static analysis and dependency review | CodeQL, `dependency-review-action` on pull requests                                                     |
| Advisories fail the build             | `npm audit` with `audit-level=high` in CI and in the release                                            |
| Documentation tooling hash-pinned     | `requirements-docs.txt` installed with `--require-hashes`; Mermaid bundle fetched and integrity-checked |

## How a release is made

```mermaid
flowchart LR
    TAG[Tag vX.Y.Z] --> CHK[Tag matches<br/>package.json]
    CHK --> CI[npm ci, check,<br/>audit]
    CI --> PK[npm run types,<br/>package check, npm pack]
    PK --> SUM[SHA256SUMS]
    PK --> SBOM[CycloneDX SBOM]
    PK --> ATT[Build-provenance<br/>attestation]
    SUM --> DR[Draft GitHub release]
    SBOM --> DR
    ATT --> DR
    PK -.->|NPM_PUBLISH = true| NPM[npm publish<br/>--provenance]
```

The release is a **draft** that the maintainer reviews and publishes. The npm job publishes the very tarball that was checked and
attested, using npm trusted publishing (no token stored), and stays off until a repository variable turns it on.

To verify a downloaded tarball:

```sh
sha256sum -c SHA256SUMS
gh attestation verify pcmnac-redux-fetch-epic-builder-8.1.0.tgz --repo pcmnac/redux-fetch-epic-builder
```

From 8.1.1 on, the release also carries the Sigstore bundle of the attestation (`<tarball>.sigstore.json`), which lets you verify
the tarball without asking GitHub:

```sh
gh attestation verify pcmnac-redux-fetch-epic-builder-8.1.1.tgz --repo pcmnac/redux-fetch-epic-builder \
  --bundle pcmnac-redux-fetch-epic-builder-8.1.1.tgz.sigstore.json
```
