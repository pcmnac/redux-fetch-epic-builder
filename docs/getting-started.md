---
description: 'Install @pcmnac/redux-fetch-epic-builder, write a first epic, a reducer, and run it in a Redux store with redux-observable.'
---

# Getting started

## Install

```sh
npm install @pcmnac/redux-fetch-epic-builder
```

The package needs two peer dependencies, which your app already has if it uses redux-observable: `rxjs` (`^6.5.0 || ^7.0.0`) and
`redux-observable` (`>=1.2.0 <3`). It is ESM only; see [Compatibility](compatibility.md) for bundlers and Node.

## A first epic

An epic needs three things: an action type, a function that does the work, and a reducer that reads the answers.

```js
// ducks/user.js
import {
  buildEpic,
  successType,
  errorType,
} from '@pcmnac/redux-fetch-epic-builder';

export const LOAD_USER = 'user/LOAD';

// action creator: a plain action
export const loadUser = (id) => ({ type: LOAD_USER, id });

// the work: any function that returns a Promise, an Observable or a value
const fetchUser = (action) =>
  fetch(`/api/users/${action.id}`).then((r) => r.json());

export const epics = [buildEpic(LOAD_USER, fetchUser)];

const initial = { user: null, loading: false, error: null };

export function reducer(state = initial, action) {
  switch (action.type) {
    case LOAD_USER:
      return { ...state, loading: true, error: null };
    case successType(LOAD_USER):
      return { user: action.payload, loading: false, error: null };
    case errorType(LOAD_USER):
      return { ...state, loading: false, error: action.error.message };
  }
  return state;
}
```

## Put it in a store

```js
// store.js
import { createStore, combineReducers, applyMiddleware } from 'redux';
import { combineEpics, createEpicMiddleware } from 'redux-observable';
import * as user from './ducks/user.js';

const epicMiddleware = createEpicMiddleware();

export const store = createStore(
  combineReducers({ user: user.reducer }),
  applyMiddleware(epicMiddleware),
);

epicMiddleware.run(combineEpics(...user.epics));
```

This is the redux-observable 1.x and 2.x way: create the middleware, apply it, then `run` the root epic.

## Use it

```js
store.dispatch(loadUser(7));
// store.getState().user.loading === true right away
// then user.user is filled, or user.error is set
```

The complete, tested version of this is [`examples/posts-duck.js`](https://github.com/pcmnac/redux-fetch-epic-builder/blob/main/examples/posts-duck.js).

## What next

- Put validation in front of the call, or keep only the latest request: [Concepts](concepts.md).
- Typical cases (search box, polling, mocks in tests): [Recipes](recipes.md).
