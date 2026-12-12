---
description: 'The lifecycle of a request in @pcmnac/redux-fetch-epic-builder: actions, validation, cancelling, concurrent or latest-only requests, and the state an epic sees.'
---

# Concepts

## One request, step by step

```mermaid
sequenceDiagram
    participant UI as Component
    participant S as Store and reducers
    participant E as Epic (buildEpic)
    participant F as Your fetch

    UI->>S: dispatch({ type: 'user/LOAD', id: 7 })
    S->>S: reducer: loading = true
    S->>E: the action (after the reducers ran)
    E->>E: valid(action, state)?
    E->>F: fetch(action, state)
    F-->>E: resolves with a value
    E->>S: { type: 'user/LOAD_SUCCESS', payload, parent: action }
    S->>S: reducer: user = payload, loading = false
    S-->>UI: new state
```

Everything the epic emits is a plain action, so reducers, other epics and loggers treat it like any other.

## The lifecycle in your state

A typical slice goes through these states. The names are yours; the transitions are the actions.

```mermaid
stateDiagram-v2
    direction LR
    [*] --> idle
    idle --> loading: X
    loading --> loaded: X_SUCCESS
    loading --> failed: X_ERROR
    loading --> idle: X_INVALID or X_CANCEL
    loaded --> loading: X again
    failed --> loading: X again
```

`X_CANCEL` is dispatched by you, so your reducer decides what it means (usually "back to idle").

## Validation

`valid(action, state)` runs before the fetch. When it returns `false` the fetch is skipped and the epic emits
`<TYPE>_INVALID` with the action as `parent`. Use it for things that are not worth a request: an empty search term, a page below 1, a
missing id.

```js
buildEpic(LOAD_POSTS, http, { valid: (action) => action.query.page >= 1 });
```

## Concurrent or latest-only

By default every request runs on its own (`mergeMap`), and answers come back in the order they finish. With `override: true` only
the latest request counts (`switchMap`): a new action abandons the one in flight.

```mermaid
sequenceDiagram
    participant A as Actions
    participant E as Epic
    Note over A,E: default: concurrent
    A->>E: search "re"
    A->>E: search "redux"
    E-->>A: SUCCESS "redux" (finished first)
    E-->>A: SUCCESS "re"
```

```mermaid
sequenceDiagram
    participant A as Actions
    participant E as Epic
    Note over A,E: override: true
    A->>E: search "re"
    A->>E: search "redux" (abandons "re")
    E-->>A: SUCCESS "redux"
```

With `override`, an **invalid** action also takes the place of the one in flight: if the user types `redux` and then deletes down to `r`
(which `valid` refuses), the request for `redux` is abandoned and only `_INVALID` is emitted. The latest event wins, valid or not.

Pick `override` when only the newest answer matters (search boxes, tabs, filters). Leave it off when every request must complete
(saving different records, sending messages).

## Cancelling

Dispatch `cancelType(TYPE)` to abandon every request of that type still in flight. An abandoned request emits nothing: no success,
no error.

```js
store.dispatch({ type: cancelType(LOAD_USER) });
```

Cancelling does not abort the underlying `fetch()` call by itself. If you want the network request aborted too, return an
Observable from your fetch (see [Recipes](recipes.md#abort-the-network-request-on-cancel)).

## Errors

Any of these becomes `<TYPE>_ERROR` with the error in `error`, and the epic keeps running for the next action:

- the Promise rejects;
- the Observable errors;
- your function throws synchronously (for example a missing token).

## The state an epic sees is _after_ the reducer

redux-observable runs epics after the reducers have handled the action. So `valid(action, state)` and `fetch(action, state)` read a
state in which the request action has **already** been applied. A check like `!state.user.loading`, written to avoid a second
request, is always false when your reducer sets `loading` on the request action, and every request would come out `_INVALID`.

Validate on the action itself, or on parts of the state your reducer does not touch for this action.

## The `parent` field

Every action the epic emits carries `parent`, the request action that caused it. When several requests of one type are in flight, a
reducer can tell them apart:

```js
case successType(LOAD_USER):
  return { ...state, byId: { ...state.byId, [action.parent.id]: action.payload } };
```
