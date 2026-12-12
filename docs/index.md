---
description: 'What @pcmnac/redux-fetch-epic-builder is: a small library that builds redux-observable epics from any fetch function, with success, error, invalid and cancel actions.'
---

# redux-fetch-epic-builder

![A dispatched action goes through buildEpic and comes out as a success, error or invalid action](images/hero.svg)

**@pcmnac/redux-fetch-epic-builder** builds [redux-observable](https://redux-observable.js.org/) epics around any function that
does asynchronous work. You write the call; the library writes the epic: it runs your function for every action of a type and
answers with a **success**, **error** or **invalid** action. A **cancel** action stops what is in flight, and one option keeps only
the latest request.

```js
import {
  buildEpic,
  successType,
  errorType,
} from '@pcmnac/redux-fetch-epic-builder';

const LOAD_USER = 'user/LOAD';

const fetchUser = (action) =>
  fetch(`/api/users/${action.id}`).then((r) => r.json());

export const epics = [buildEpic(LOAD_USER, fetchUser)];

// in the reducer: successType(LOAD_USER) carries action.payload, errorType(LOAD_USER) carries action.error
```

## Why

Every endpoint in a redux-observable app ends up with the same epic: filter by type, call something, map the result to a success
action, catch the error, maybe cancel. This library is that epic, once, with the details right: a synchronous throw becomes an
error action instead of killing the epic, an abandoned request emits nothing, and every answer carries the action that caused it.

## The shape of it

![Inside the epic: ofType, valid, fetch, and the three possible answers](images/pipeline.svg)

| Action           | Emitted when                                    | Shape                       |
| ---------------- | ----------------------------------------------- | --------------------------- |
| `<TYPE>_SUCCESS` | your `fetch` resolved                           | `{ type, payload, parent }` |
| `<TYPE>_ERROR`   | it rejected, errored or threw                   | `{ type, error, parent }`   |
| `<TYPE>_INVALID` | `valid(action, state)` returned `false`         | `{ type, parent }`          |
| `<TYPE>_CANCEL`  | _you_ dispatch it to abandon requests in flight | any action with that type   |

## Where to go next

- [Getting started](getting-started.md): install it and wire a first epic into a store.
- [Concepts](concepts.md): the lifecycle of a request, concurrency, cancelling, and a trap about state.
- [API reference](api.md) and [Recipes](recipes.md): every option, and search boxes, polling, tests and more.
- [HTTP helper](http.md): the optional `createHttpFetch` for plain JSON over HTTP.
- [Compatibility](compatibility.md): RxJS 6 and 7, redux-observable 1.2 to 2, ESM, TypeScript.
- Coming from version 7? Read [Migrating from 7](migration.md).
