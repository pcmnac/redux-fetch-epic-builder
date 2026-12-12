---
description: 'API reference of @pcmnac/redux-fetch-epic-builder: buildEpic and its options, createHttpFetch, FetchError, the derived action types and the emitted action shapes.'
---

# API reference

All exports come from the package root: `import { ... } from '@pcmnac/redux-fetch-epic-builder'`. The TypeScript declarations are generated
from the JSDoc in the sources.

## `buildEpic(type, fetch, options?)`

Returns an epic: a function `(action$, state$) => Observable` to hand to `combineEpics`.

| Parameter | Type                                                | Meaning                                                                      |
| --------- | --------------------------------------------------- | ---------------------------------------------------------------------------- |
| `type`    | `string`                                            | The action type that triggers the epic.                                      |
| `fetch`   | `(action, state) => Promise \| Observable \| value` | Does the work for one action. A string or an array is a value, not iterated. |
| `options` | `{ valid?, override? }`                             | See below.                                                                   |

### Options

| Option     | Default       | Meaning                                                                                                     |
| ---------- | ------------- | ----------------------------------------------------------------------------------------------------------- |
| `valid`    | always `true` | `(action, state) => boolean`. When it returns `false` the fetch is skipped and `<TYPE>_INVALID` is emitted. |
| `override` | `false`       | `true`: only the latest request counts (`switchMap`). `false`: requests run concurrently (`mergeMap`).      |

### What the epic emits

| Type             | Shape                       | When                                                           |
| ---------------- | --------------------------- | -------------------------------------------------------------- |
| `<TYPE>_SUCCESS` | `{ type, payload, parent }` | the fetch produced a value (once per value, for an Observable) |
| `<TYPE>_ERROR`   | `{ type, error, parent }`   | rejection, error notification or synchronous throw             |
| `<TYPE>_INVALID` | `{ type, parent }`          | `valid` returned `false`                                       |

`parent` is the action that started the request. After an error the epic keeps running.

### Cancelling

An action with type `<TYPE>_CANCEL` abandons every request of `<TYPE>` still in flight. It emits nothing for them.

## `successType(type)`, `errorType(type)`, `invalidType(type)`, `cancelType(type)`

Build the derived types: `successType('X') === 'X_SUCCESS'`, and likewise `_ERROR`, `_INVALID` and `_CANCEL`.

## `createHttpFetch(options?)`

Returns a `fetch` for `buildEpic` that performs the HTTP request an action describes. See [HTTP helper](http.md).

| Option        | Meaning                                                |
| ------------- | ------------------------------------------------------ |
| `defaultHost` | Host used when the action has no `host`. Default `''`. |
| `jwtGetter`   | `() => string`; its result is sent as a bearer token.  |

## `FetchError`

Thrown (as a rejection) by `createHttpFetch` for a non-2xx answer: `status`, `message`, `json` (a Promise of the error body, or
`{ invalidJson: true }`) and `type === 'server-error'`. It extends `Error`.

## TypeScript

`buildEpic` is generic: `buildEpic<TAction, TState, TPayload>`. Exported types: `RequestAction`, `SuccessAction`, `ErrorAction`,
`InvalidAction`, `BuildEpicOptions`, `Fetcher`, `Epic`, `HttpAction`, `HttpFetchOptions`.

```ts
import { buildEpic } from '@pcmnac/redux-fetch-epic-builder';

const epic = buildEpic<LoadUser, State, User>('user/LOAD', (action, state) =>
  api.user(action.id),
);
```
