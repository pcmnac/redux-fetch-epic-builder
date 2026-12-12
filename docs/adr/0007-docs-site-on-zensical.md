---
description: 'Decision: build the documentation site with Zensical and publish it to GitHub Pages.'
---

# 0007. Documentation site on Zensical

- Status: Accepted
- Date: 2026-12-12

## Context

A README, a migration note and a handful of ADRs were all the documentation. A library whose value is a lifecycle (actions,
validation, cancelling, concurrency) needs diagrams and recipes, and the sister projects `perilaku` and `wsdl2plsql` already publish
such a site.

## Decision

- Markdown under `docs/`, built with Zensical (reads `mkdocs.yml`, Material theme) in `strict` mode, so broken links fail the build.
- Mermaid diagrams in the pages; the pinned Mermaid bundle is fetched and integrity-checked by `scripts/fetch-mermaid.sh` instead of
  loaded from a CDN at view time. SVG images live in `docs/images/`.
- `docs.yml` builds on pull requests that touch the docs and publishes to GitHub Pages from `main`. Python dependencies are hash-pinned in
  `requirements-docs.txt`; Actions are pinned by SHA.
- `scripts/build-ai-files.py` adds `llms.txt`, `llms-full.txt`, Markdown copies of the pages and JSON-LD to the built site, and fails when a
  page of the nav is missing.
- The recipes in the docs are run by `test/recipes.test.js`, so they cannot drift from the code.

## Consequences

- GitHub Pages must be set to deploy from GitHub Actions in the repository settings (one-time, by the owner).
- Documentation changes are reviewed like code.
