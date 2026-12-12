---
description: 'Migrating from redux-fetch-epic-builder 7 to @pcmnac/redux-fetch-epic-builder 8: the new package name, API and action shape.'
---

# Migrating from 7 to 8

Version 8 is a rewrite around a `fetch` you provide. Most of the work is renaming.

| 7                                           | 8                                                              |
| ------------------------------------------- | -------------------------------------------------------------- |
| `createBuilder({ defaultHost, jwtGetter })` | `createHttpFetch({ defaultHost, jwtGetter })`                  |
| `buildEpic(TYPE)`                           | `buildEpic(TYPE, http)`, with `http` from `createHttpFetch`    |
| `buildEpic(TYPE, mockFetch)` and `useMocks` | pass the mock as the `fetch` argument: `buildEpic(TYPE, mock)` |
| success action `{ type, result, source }`   | `{ type, payload, parent }`                                    |
| error action `{ type, error, source }`      | `{ type, error, parent }`                                      |
| `successTransformer` / `errorTransformer`   | do it in the `fetch` (map the result) or in the reducer        |
| RxJS 5, redux-observable 0.16 to 0.x        | RxJS 6 or 7, redux-observable 1.2 to 2                         |
| CommonJS and ESM builds                     | ESM only, no build step                                        |

New in 8: `valid`, `override`, the `<TYPE>_INVALID` and `<TYPE>_CANCEL` actions, a `fetch` that may return a Promise, an
Observable or a plain value, and TypeScript types.

## Steps

0. Rename the dependency: version 8 is published as `@pcmnac/redux-fetch-epic-builder`. Run `npm uninstall redux-fetch-epic-builder && npm install @pcmnac/redux-fetch-epic-builder`, and change the imports.
1. Upgrade `rxjs` (6.5+ or 7) and `redux-observable` (1.2+) in your app. Epics written for redux-observable 0.x must be moved to the
   new API (`createEpicMiddleware` plus `epicMiddleware.run(rootEpic)`) and to RxJS pipeable operators. That is a change in
   your application, not in this library.
2. Replace `createBuilder(options)` with `createHttpFetch(options)` and give its result to every `buildEpic`:

   ```js
   // 7
   const buildEpic = createBuilder({ defaultHost, jwtGetter });
   const epics = [buildEpic(GET_COMMENTS)];

   // 8
   const http = createHttpFetch({ defaultHost, jwtGetter });
   const epics = [buildEpic(GET_COMMENTS, http)];
   ```

3. In reducers and anywhere else that reads the answers, rename `action.result` to `action.payload` and `action.source` to
   `action.parent`.
4. Remove `useMocks` and the transformers (see the table).
5. If you `require()` the package: Node 22.12+ supports `require()` of ES modules; otherwise use `import`, or stay on version 7.

Version 7 remains on npm and keeps working with RxJS 5.
