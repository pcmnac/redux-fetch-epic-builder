---
title: Comparison with other approaches
description: 'When to use redux-fetch-epic-builder and when RTK Query, the Redux Toolkit listener middleware, redux-saga or plain thunks are a better fit. An honest comparison for Redux applications that fetch data.'
---

# Comparison with other approaches

This library is for one situation: you already use **redux-observable** (or want RxJS in your Redux app) and you are tired of
writing the same epic for every request. It is not the right choice for every Redux app, and this page says when.

## The short answer

| Your situation                                                                        | Use                                                                                |
| ------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| New app, server data (lists, details, mutations), want caching and refetching         | **RTK Query**. It is the Redux team's recommendation and does the caching for you. |
| New app, Redux Toolkit, some side effects that are not fetches                        | **RTK `createListenerMiddleware`** or `createAsyncThunk`.                          |
| Existing app on redux-observable, many request epics with the same shape              | **This library.**                                                                  |
| Existing app on redux-saga                                                            | Stay on sagas; this library does not apply.                                        |
| Requests that need RxJS operators (debounce, retry with backoff, polling, websockets) | redux-observable epics, and this library for the plain request ones.               |

## What the library gives you that hand-written epics do not

- **One shape for every request.** `X_SUCCESS { payload, parent }`, `X_ERROR { error, parent }`, `X_INVALID { parent }`, so
  reducers and components handle all requests the same way.
- **Validation before the call**, with a visible `X_INVALID` action instead of a silent no-op.
- **Concurrency as one flag.** `override: true` is "latest wins" (`switchMap`); the default runs requests concurrently
  (`mergeMap`).
- **Cancellation by action.** Dispatch `X_CANCEL`; no subscription handling in your code.
- **Fetch-agnostic.** The function can return a Promise, an Observable or a plain value, so it also fits IndexedDB, a WebSocket
  request or a mock. An optional HTTP helper covers the common REST case.
- **Small and dependency free.** Native ES modules, bundled types, no runtime dependencies, RxJS 6 and 7 as peers.

## What it does not do

- **No cache.** Nothing is stored, deduplicated or refetched when a component mounts. RTK Query and TanStack Query do that.
- **No normalized state or optimistic updates.** You keep the data in your reducers.
- **No built-in retry or polling.** Compose them in your own epic with RxJS operators, or put them in the fetch function.
- **It needs redux-observable and RxJS.** If your app has neither, adding both only for this is not worth it.

## Against each alternative

**RTK Query.** Choose it for server state: it caches, deduplicates, refetches and generates hooks. This library only runs the
request and reports the outcome, and it leaves the data in your store. If you adopt RTK Query across the board, you do not need
this library.

**`createAsyncThunk`.** A thunk dispatches `pending`, `fulfilled` and `rejected` and supports cancellation through an abort
signal. It is a good default without RxJS. The differences here are the explicit `INVALID` outcome, the `override` flag instead of
`condition`/abort code, and cancellation by dispatching an action.

**Listener middleware.** Great for reacting to actions with async code and with `cancelActiveListeners`. It has no standard
result actions; you write them each time.

**redux-saga.** Sagas express complex flows (races, forks, long-running processes) as generators. This library is deliberately
narrower: request in, outcome out.

**Plain epics.** Nothing stops you from writing `mergeMap` + `catchError` by hand. After the third copy you will write this
library. Use it for the request epics and keep hand-written epics for flows that are not "one request".

## Migrating

- From version 7 of this package: see [Migrating from 7](migration.md).
- To RTK Query later: the actions are plain Redux actions and the epics are independent, so you can move one endpoint at a time and
  delete the matching epic.

## A working example

[`examples/vite-app`](https://github.com/pcmnac/redux-fetch-epic-builder/tree/main/examples/vite-app) is a complete Vite app with
a store, one epic, validation, "latest wins" and cancellation. Once the package is on npm it opens in
[StackBlitz](https://stackblitz.com/github/pcmnac/redux-fetch-epic-builder/tree/main/examples/vite-app).
