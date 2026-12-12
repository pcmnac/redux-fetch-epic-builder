---
description: 'How @pcmnac/redux-fetch-epic-builder works inside: the operators behind buildEpic, how a fetch result is normalised, and the module layout.'
---

# Architecture

The whole library is a few hundred lines, most of them comments and JSDoc, in three modules, on top of RxJS and redux-observable.

## Modules

```mermaid
flowchart LR
    I[index.js] --> B[build-epic.js<br/>buildEpic]
    I --> H[http.js<br/>createHttpFetch, FetchError]
    I --> T[types.js<br/>successType, errorType,<br/>invalidType, cancelType]
    B --> T
    B -. rxjs, redux-observable .-> P[(peer dependencies)]
    H -. query-string .-> Q[(dependency)]
```

- `build-epic.js` is the core and knows nothing about HTTP.
- `http.js` is optional: `buildEpic` never imports it.
- `types.js` holds the four one-line functions that derive action types.
- The types are JSDoc in these files; `tsc` generates the declarations.

## What `buildEpic` does with an action

```mermaid
flowchart TD
    A[action$] --> O[ofType&#40;type&#41;]
    O --> F{override?}
    F -- yes --> SW[switchMap]
    F -- no --> MM[mergeMap]
    SW --> V{valid&#40;action, state&#41;}
    MM --> V
    V -- false --> INV[of&#40;X_INVALID&#41;]
    V -- true --> D[defer: fetch&#40;action, state&#41;]
    D --> N[Promise, Observable or value<br/>normalised to an Observable]
    N --> M[map to X_SUCCESS]
    M --> TU[takeUntil&#40;X_CANCEL&#41;]
    TU --> CE[catchError to X_ERROR]
```

Details that matter:

- **`defer`** wraps the call so a synchronous throw becomes an error notification, caught by `catchError`, instead of escaping and
  killing the epic.
- **Normalisation.** A Promise or an Observable goes through `from`. Anything else goes through `of`, so a string or an array is
  emitted as one value instead of being iterated.
- **`catchError` is inside the flattening operator.** An error ends only that request; the epic keeps listening for the next action.
- **`takeUntil` is per request**, listening to `X_CANCEL` on the same `action$`. An abandoned request emits nothing.
- **`state$.value`** is read when the action arrives, which is after the reducers handled it.

## Tests

| File                       | What it proves                                                                |
| -------------------------- | ----------------------------------------------------------------------------- |
| `test/build-epic.test.js`  | success, error, sync throw, invalid, cancel, concurrent versus latest-only    |
| `test/http.test.js`        | URL building, bearer token, body, `FetchError`                                |
| `test/integration.test.js` | the example duck in a real Redux store with the redux-observable middleware   |
| `test/recipes.test.js`     | every recipe of these docs, run for real                                      |
| `test/types/usage.js`      | the generated types accept the intended code and refuse the wrong one (`tsc`) |

CI runs the whole suite on RxJS 7 with redux-observable 2 and again on RxJS 6 with redux-observable 1.2.
