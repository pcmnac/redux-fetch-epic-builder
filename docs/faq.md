---
description: 'Questions and limits of @pcmnac/redux-fetch-epic-builder: what it does not do, why an action is invalid, cancelling, error handling, and RxJS 5 or CommonJS projects.'
---

# FAQ and limitations

## Why does every request come out as `_INVALID`?

Your `valid` reads state that your reducer already changed for this action (epics run after reducers). A check such as
`!state.x.loading` fails when the reducer set `loading` on the request. Validate on the action, see
[Concepts](concepts.md#the-state-an-epic-sees-is-after-the-reducer).

## Does `_CANCEL` abort the HTTP request?

It abandons the request in the epic: nothing is emitted for it. A Promise-based `fetch` keeps running in the background. To abort the
call, return an Observable that owns it, see [Recipes](recipes.md#abort-the-network-request-on-cancel).

## Can I cancel one request instead of all of a type?

No. `<TYPE>_CANCEL` abandons every request of that type in flight. Use `override: true` if you want a new request to replace the old
one, or give different request types to things that must be cancelled independently.

## What if my fetch returns an Observable that emits several times?

Each value becomes a `_SUCCESS`, and the epic ends that request when the Observable completes. That is how polling works.

## What happens on an error: does the epic stop?

No. The error becomes `<TYPE>_ERROR` and the epic keeps listening for the next action. The error is whatever was thrown or
rejected; with `createHttpFetch` it is a `FetchError`.

## Is there a retry or timeout option?

No, on purpose: an Observable-returning fetch can use RxJS `retry` and `timeout` directly. See [Recipes](recipes.md#retry-and-timeout).

## Does it work with redux-toolkit, Redux 5, TypeScript?

It only needs redux-observable, so any store setup that works with it works here. The declarations are included.

## I use RxJS 5 or redux-observable 0.x

Stay on version 7 of the unscoped `redux-fetch-epic-builder` package, which stays on npm and works with them.

## I use CommonJS

The package is ESM only. Node 22.12+ can `require()` it; bundlers read it natively. Older runtimes without `require(esm)` and without a
bundler cannot use version 8.

## Limits

- One request type per epic. Several types need several `buildEpic` calls.
- No caching, deduplication or normalisation of responses: that belongs in your reducers or in a dedicated data layer.
- `createHttpFetch` handles JSON responses only; anything else, write your own fetch.
