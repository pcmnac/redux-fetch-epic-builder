---
description: 'Recipes for @pcmnac/redux-fetch-epic-builder: a search box, polling, retry and timeout, aborting the network request, mocks in tests, and transforming results.'
---

# Recipes

Each recipe here is also a test in
[`test/recipes.test.js`](https://github.com/pcmnac/redux-fetch-epic-builder/blob/main/test/recipes.test.js), run on RxJS 6 and 7.

## Search as you type

Only the newest term matters, and very short terms are not worth a request.

```js
const SEARCH = 'search/QUERY';

const epic = buildEpic(SEARCH, (action) => searchApi(action.term), {
  valid: (action) => action.term.length >= 2,
  override: true,
});
```

A slow answer for `re` can no longer arrive after the answer for `redux` and overwrite it. See
[Concepts](concepts.md#concurrent-or-latest-only) for what an invalid term does to the request in flight.

## Polling

Return an Observable that emits more than once: each value becomes a `_SUCCESS`, and `_CANCEL` stops the polling.

```js
import { interval } from 'rxjs';
import { switchMap } from 'rxjs/operators';

const POLL = 'status/POLL';

const epic = buildEpic(POLL, (action) =>
  interval(5000).pipe(switchMap(() => statusApi(action.jobId))),
);

store.dispatch({ type: POLL, jobId: 12 });
// ... later
store.dispatch({ type: cancelType(POLL) });
```

## Retry and timeout

An Observable-returning fetch can use any RxJS operator, so there is no retry or timeout option to learn.

```js
import { from } from 'rxjs';
import { retry, timeout } from 'rxjs/operators';

const epic = buildEpic('data/LOAD', (action) =>
  from(loadApi(action.id)).pipe(timeout(8000), retry(2)),
);
```

A timeout is an error like any other: the epic emits `data/LOAD_ERROR` with a `TimeoutError`.

## Abort the network request on cancel

`_CANCEL` abandons the request from the epic's point of view, but a Promise-based `fetch()` keeps running. To abort the call too,
return an Observable that owns it: unsubscribing runs its teardown.

```js
import { Observable } from 'rxjs';

const abortableFetch = (action) =>
  new Observable((subscriber) => {
    const controller = new AbortController();
    fetch(`/api/users/${action.id}`, { signal: controller.signal })
      .then((r) => r.json())
      .then((json) => {
        subscriber.next(json);
        subscriber.complete();
      })
      .catch((error) => {
        if (error.name !== 'AbortError') subscriber.error(error);
      });
    return () => controller.abort();
  });

const epic = buildEpic('user/LOAD', abortableFetch, { override: true });
```

With `override: true` a newer request aborts the previous one the same way.

## Mocks in tests

The `fetch` is an argument, so a mock is just another function. No `useMocks` flag, no module mocking.

```js
const mock = vi.fn(() => ({ name: 'Ada' }));
const epic = buildEpic('user/LOAD', mock);
```

To test an epic without a store, feed it a `Subject` and collect what it emits:

```js
import { Subject } from 'rxjs';

const actions = new Subject();
const out = [];
epic(actions, { value: { token: 'abc' } }).subscribe((a) => out.push(a));

actions.next({ type: 'user/LOAD', id: 7 });
// after the promise settles: out[0] is { type: 'user/LOAD_SUCCESS', payload: { name: 'Ada' }, parent: { ... } }
```

The second argument stands in for `state$`; the epic reads only its `value`.

## Transforming the result

There are no `successTransformer` or `errorTransformer` options (they existed in version 7). Shape the value inside the fetch, or in the
reducer:

```js
const fetchUser = (action) =>
  userApi(action.id).then((u) => ({ fullName: `${u.first} ${u.last}` }));
```

## Reading the state

`fetch(action, state)` receives the store state, handy for a token or a setting. Remember it is the state **after** the reducer handled
the action, see [Concepts](concepts.md#the-state-an-epic-sees-is-after-the-reducer).

```js
buildEpic('posts/LOAD', (action, state) =>
  fetch('/api/posts', {
    headers: { Authorization: `Bearer ${state.session.token}` },
  }).then((r) => r.json()),
);
```
