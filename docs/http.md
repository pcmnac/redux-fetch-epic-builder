---
description: 'createHttpFetch: an optional fetch for @pcmnac/redux-fetch-epic-builder that performs the JSON HTTP request an action describes, with a bearer token and FetchError.'
---

# HTTP helper

`buildEpic` does not care how you get your data. `createHttpFetch` is a ready-made `fetch` for the common case: JSON over HTTP, where
the **action describes the request**.

```js
import { buildEpic, createHttpFetch } from '@pcmnac/redux-fetch-epic-builder';

const http = createHttpFetch({
  defaultHost: 'https://api.example.com',
  jwtGetter: () => store.getState().session.token, // sent as Authorization: Bearer <token>
});

const epics = [buildEpic('posts/LOAD', http), buildEpic('posts/CREATE', http)];

const loadPosts = (page) => ({
  type: 'posts/LOAD',
  path: '/posts',
  query: { page },
});
const createPost = (post) => ({
  type: 'posts/CREATE',
  method: 'post',
  path: '/posts',
  body: JSON.stringify(post),
  contentType: 'application/json',
});
```

## What an action can carry

| Field                 | Default       | Meaning                                                                                                                                |
| --------------------- | ------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `host`                | `defaultHost` | Overrides the default host for this request.                                                                                           |
| `path`                | `''`          | Appended to the host.                                                                                                                  |
| `query`               | none          | Object serialized with `URLSearchParams` (`{ page: 2 }` becomes `?page=2`; arrays repeat the key, `undefined` and `null` are skipped). |
| `method`              | `get`         | HTTP method.                                                                                                                           |
| `body`                | none          | Request body, passed to `fetch` as is (a JSON string, `FormData`, ...).                                                                |
| `contentType`         | none          | Sent as `Content-type`.                                                                                                                |
| `mode`, `credentials` | none          | Passed to `fetch`.                                                                                                                     |
| `includeJwtToken`     | `true`        | `false` skips the token, and the need for a `jwtGetter`.                                                                               |

The URL is `host + path + ('?' + query)`. The helper resolves with the parsed JSON body (`response.json()`).

## Errors

```mermaid
flowchart LR
    R[response] --> O{ok?}
    O -- yes --> J[response.json&#40;&#41;<br/>becomes the payload]
    O -- no --> E[FetchError<br/>status, message, json]
    E --> A[X_ERROR action]
    J --> S[X_SUCCESS action]
```

A non-2xx answer rejects with a `FetchError`: `error.status` is the HTTP status, and `error.json` is a **Promise** of the error body
(or `{ invalidJson: true }` when the body is not JSON).

```js
case errorType(LOAD_POSTS):
  return { ...state, status: action.error.status };
```

A missing `jwtGetter` while `includeJwtToken` is on throws synchronously (`no jwtGetter provided!`); the epic turns that into a normal
`_ERROR` action instead of dying.

## When not to use it

For anything it does not model (non-JSON bodies, streaming, GraphQL clients, an SDK, retries), write your own function and give it to
`buildEpic`. It can be as small as `(action) => client.query(action.query)`.
