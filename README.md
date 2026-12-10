# redux-fetch-epic-builder

A small utility to build "fetch actions" and generic epics for [redux-observable](https://redux-observable.js.org/).
You dispatch a plain action that describes an HTTP request; the epic performs the `fetch` and emits a
`<TYPE>_SUCCESS` or `<TYPE>_ERROR` action, so each endpoint needs no hand-written epic.

## Requirements

- Node.js >= 22 for development; the library itself runs wherever `fetch` and `Headers` exist (browsers, Node 18+).
- Peer dependencies: `rxjs` `^5.4.3` and `redux-observable` `>=0.16.0 <1.0.0` (the epic relies on the RxJS 5
  prototype operators and on `action$.ofType`, so it does not work with RxJS 6+/redux-observable 1+).

## Install

```sh
npm install redux-fetch-epic-builder
```

## Usage

`createBuilder(options)` returns a `buildEpic(type, mockFetch?)` function. Options:

| Option                                    | Purpose                                                                                               |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `defaultHost`                             | Host used when an action has no `host`.                                                               |
| `jwtGetter`                               | Returns the token sent as `Authorization: Bearer <token>` (required unless `includeJwtToken: false`). |
| `useMocks`                                | When `true`, `buildEpic(type, mockFetch)` uses `mockFetch(action)` instead of the network.            |
| `successTransformer` / `errorTransformer` | Receive the success/error action and may return an action, a Promise or an Observable.                |

The dispatched action supports `type` (required), `host`, `path`, `query`, `method` (default `get`), `body`,
`contentType`, `mode`, `credentials` and `includeJwtToken` (default `true`). The success action is
`{ type, result, source }` and the error action is `{ type, error, source }`, where `source` is the original
action. A non-2xx response produces a `FetchError` with `status` and `json` (a Promise of the response body).
`successType(type)` and `errorType(type)` build the derived action types.

Example, following the "ducks" structure:

```javascript
import {
  createBuilder,
  successType,
  errorType,
} from 'redux-fetch-epic-builder';
import store from './store/configureStore';

const buildEpic = createBuilder({
  jwtGetter: () => store.getState().app.jwt,
});

// action types
const GET_COMMENTS = 'posts/GET_COMMENTS';
const GET_COMMENTS_SUCCESS = successType(GET_COMMENTS);
const GET_COMMENTS_ERROR = errorType(GET_COMMENTS);

const actionTypes = {
  GET_COMMENTS,
  GET_COMMENTS_SUCCESS,
  GET_COMMENTS_ERROR,
};

// reducer example
function reducer(state = {}, action) {
  switch (action.type) {
    case GET_COMMENTS_SUCCESS:
      return {
        ...state,
        comments: action.result.data,
      };
    case GET_COMMENTS_ERROR:
      return {
        ...state,
        comments: [],
      };
  }

  return state;
}

//action creators

// get comments from a post
const getComments = (id, page = 1) => ({
  type: GET_COMMENTS, // (required) action type
  host: 'http://myblog.com', // (optional, if a default was configured)
  path: `/posts/${id}/comments`, // (optional) destination path
  query: {
    // (optional) query parameter object
    page,
  },
});

const actionCreators = {
  getComments,
};

// epics
const epics = [buildEpic(GET_COMMENTS)];

export default reducer;

export { actionTypes, actionCreators, epics };
```

_posts.js_

```javascript
import { combineEpics } from 'redux-observable';
import { epics as posts } from 'ducks/posts';

const rootEpic = combineEpics(...[...posts]);

export default rootEpic;
```

_epics/index.js_

## Scripts

| Script           | What it does                                              |
| ---------------- | --------------------------------------------------------- |
| `npm test`       | Runs the Vitest suite.                                    |
| `npm run lint`   | ESLint (flat config).                                     |
| `npm run format` | Prettier, writing changes (`format:check` only checks).   |
| `npm run build`  | Babel build to `dist-es6` (ESM) and `dist-modules` (CJS). |
| `npm run check`  | Lint, format check, tests and build (what CI runs).       |

## Project layout

- `src/index.js`: the whole library (`createBuilder`, `successType`, `errorType`).
- `test/`: Vitest tests (mocked and stubbed `fetch`).
- `dist-es6/`, `dist-modules/`: build output, not committed; `exports` maps `import` to the former and `require` to the latter.

## Supply-chain protections

- **No dependency install scripts.** `ignore-scripts=true` in `.npmrc`; nothing here needs one.
- **Exact versions, no ranges.** `save-exact=true`; every `dependencies`/`devDependencies` entry is exact (`peerDependencies` are compatibility ranges). The lockfile is committed and CI installs with `npm ci`.
- **3-day quarantine.** `min-release-age=3` (days) in `.npmrc`: npm refuses versions published less than 3 days ago.
- **Engines enforced.** `engine-strict=true` with `"engines": {"node": ">=22.0.0"}`; `packageManager` pins the npm version.
- **GitHub Actions pinned by SHA** (`uses: owner/repo@<sha> # vX.Y.Z`), `contents: read` permissions, CodeQL and dependency review on pull requests.
- **Dependabot** (`.github/dependabot.yml`) bumps everything weekly with a 3-day cooldown.
- `npm audit` runs in CI and fails on high or critical advisories (`audit-level=high`).

## Documentation

[AGENTS.md](./AGENTS.md) (notes for coding agents), [docs/adr](./docs/adr/README.md) (decision records) and [CONTRIBUTING.md](./CONTRIBUTING.md).

## Security

See [SECURITY.md](./SECURITY.md).

## License

MIT, see [LICENSE](./LICENSE).
