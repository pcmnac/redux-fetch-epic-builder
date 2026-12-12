# Architecture decision records

Short records of decisions that shape this repo. Format (MADR-lite): Title, Status, Context, Decision, Consequences.

To add one: copy the last file, use the next number (`NNNN-short-title.md`), set Status (`Proposed`, `Accepted`,
`Superseded by NNNN`), date it, and add it to the index below. Do not rewrite an accepted ADR; supersede it.

| ADR                                                  | Title                                          | Status                        |
| ---------------------------------------------------- | ---------------------------------------------- | ----------------------------- |
| [0001](./0001-exact-pins-and-npm-supply-chain.md)    | Exact pins and npm supply-chain settings       | Accepted                      |
| [0002](./0002-keep-rxjs-5-and-redux-observable-0.md) | Keep RxJS 5 and redux-observable 0.x           | Superseded by 0005            |
| [0003](./0003-toolchain-babel-8-vitest-eslint-9.md)  | Toolchain: Babel 8, Vitest, ESLint 9, Prettier | Babel part superseded by 0006 |
| [0004](./0004-ci-and-security-scanning.md)           | CI and security scanning                       | Accepted                      |
| [0005](./0005-agnostic-core-rxjs-6-7.md)             | An agnostic core on RxJS 6 and 7               | Accepted                      |
| [0006](./0006-native-es-modules-no-build.md)         | Native ES modules, no build step               | Accepted                      |
| [0007](./0007-docs-site-on-zensical.md)              | Documentation site on Zensical                 | Accepted                      |
