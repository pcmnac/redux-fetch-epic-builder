---
name: redux-fetch-epic-builder
description: Write redux-observable epics with @pcmnac/redux-fetch-epic-builder (buildEpic, createHttpFetch). Use when a project depends on this package, or when asked to add an async request, loading/error state or cancellation to a Redux app that uses redux-observable.
---

# @pcmnac/redux-fetch-epic-builder

`buildEpic(type, fetch, { valid, override })` returns a redux-observable epic. It answers every action of `type` by calling
`fetch(action, state)`; `fetch` may return a Promise, an Observable or a plain value.

## Actions it emits

| Situation                             | Action                                                      |
| ------------------------------------- | ----------------------------------------------------------- |
| fetch resolved                        | `{ type: '<TYPE>_SUCCESS', payload, parent }`              |
| fetch rejected, errored or threw      | `{ type: '<TYPE>_ERROR', error, parent }`                  |
| `valid(action, state)` returned false | `{ type: '<TYPE>_INVALID', parent }` (fetch is not called) |
| `<TYPE>_CANCEL` dispatched           | requests in flight are abandoned                            |

`parent` is the action that started the request. Build the type names with `successType`, `errorType`, `invalidType`
and `cancelType` instead of string concatenation.

## Recipe

```js
import {
  buildEpic,
  createHttpFetch,
  successType,
  errorType,
} from '@pcmnac/redux-fetch-epic-builder';

const http = createHttpFetch({
  defaultHost: 'https://api.example.com',
  jwtGetter: () => store.getState().session.token,
});

export const LOAD = 'posts/LOAD';
export const loadPosts = (page = 1) => ({
  type: LOAD,
  path: '/posts',
  query: { page },
});

export const epics = [
  buildEpic(LOAD, http, { valid: (a) => a.query.page >= 1, override: true }),
];
// reducer: handle LOAD (loading), successType(LOAD) (action.payload), errorType(LOAD) (action.error)
```

Use any fetch function instead of `http` for non-HTTP work: `buildEpic('x/RUN', (action, state) => somePromise)`.

## Rules that are easy to get wrong

- `override: true` keeps only the latest request (`switchMap`); without it requests run concurrently (`mergeMap`). With
  `override`, an invalid action also abandons the request in flight.
- An epic sees the state AFTER the reducer handled the action, so `valid` must not depend on a flag the reducer just set
  (for example `!state.loading`); validate the action's own fields.
- The result fields are `payload` and `error` (versions up to 7 used `result` and `source`).
- The package is ESM only and ships no build. RxJS 6 needs a bundler; RxJS 7 works in Node ESM.
- Peer dependencies: `rxjs ^6.5 || ^7`, `redux-observable >=1.2 <4`. Types are bundled; do not install `@types`.
- `createHttpFetch` sends the bearer token only when `includeJwtToken` is not false, and rejects with `FetchError`
  (`status`, `json` promise of the body) on a non-2xx answer.

## More

Full documentation: https://pcmnac.github.io/redux-fetch-epic-builder/ (`llms-full.txt` has every page in one file).
