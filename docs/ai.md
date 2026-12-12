---
title: Use with AI assistants
description: 'How to give coding assistants and LLM tools accurate knowledge of redux-fetch-epic-builder: llms.txt, llms-full.txt, the agent skill shipped in the package, bundled types and ready-to-paste rules.'
---

# Use with AI assistants

The library is small and its API is fully typed, so an assistant can use it correctly when it has the right context. These are the
ways to provide it.

## What is available

| Resource              | Where                                                                                       | Use it for                                                                    |
| --------------------- | ------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `llms.txt`            | [site root](https://pcmnac.github.io/redux-fetch-epic-builder/llms.txt) and the npm package | An index of the docs for tools that follow the llms.txt convention.           |
| `llms-full.txt`       | [site root](https://pcmnac.github.io/redux-fetch-epic-builder/llms-full.txt)                | Every page in one file, to paste into a prompt or a context window.           |
| Markdown pages        | add `.md` to any page URL                                                                   | Clean text without the site chrome.                                           |
| Agent skill           | `node_modules/@pcmnac/redux-fetch-epic-builder/skills/redux-fetch-epic-builder/SKILL.md`    | Copy to `.claude/skills/` (Claude Code) or point your assistant at it.        |
| Types with `@example` | `types/*.d.ts` in the package                                                               | Editors and agents read signatures and examples straight from `node_modules`. |
| Example duck          | `examples/posts-duck.js` in the repository                                                  | A complete, tested pattern to imitate.                                        |

## Rules to paste into your project

Add this to `AGENTS.md`, `CLAUDE.md`, `.cursorrules` or `.github/copilot-instructions.md` of an app that uses the library:

```markdown
## Async requests (redux-fetch-epic-builder)

- Use `buildEpic(type, fetch, { valid, override })` from `@pcmnac/redux-fetch-epic-builder` for every request epic.
- The epic emits `<TYPE>_SUCCESS { payload, parent }`, `<TYPE>_ERROR { error, parent }` and `<TYPE>_INVALID { parent }`;
  build the names with `successType`, `errorType` and `invalidType`.
- `override: true` for "latest wins" (search, pagination); leave it off for independent requests.
- `valid` receives the state after the reducer ran: validate the action's fields, not a loading flag.
- Cancel with `<TYPE>_CANCEL` (`cancelType`).
- Read the skill at node_modules/@pcmnac/redux-fetch-epic-builder/skills/redux-fetch-epic-builder/SKILL.md.
```

## For maintainers and contributors

The repository has an `AGENTS.md` (read by most coding agents; `CLAUDE.md` imports it) with the commands, the conventions and the
rules that CI enforces. The documentation site is built so that its AI files cannot go stale: `scripts/build-ai-files.py` fails the
build when a page in the navigation is missing.
