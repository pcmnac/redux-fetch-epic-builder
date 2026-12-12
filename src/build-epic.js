import { defer, from, isObservable, of } from 'rxjs';
import {
  catchError,
  map,
  mergeMap,
  switchMap,
  takeUntil,
} from 'rxjs/operators';
import { ofType } from 'redux-observable';
import { cancelType, errorType, invalidType, successType } from './types.js';

const isThenable = (value) => typeof value?.then === 'function';

// The fetch may return a Promise, an Observable or a plain value; all of them become an Observable.
// A string or an array is a value, not something to iterate, so `from` is not used for those.
const toObservable = (value) =>
  isObservable(value) || isThenable(value) ? from(value) : of(value);

const alwaysValid = () => true;

/**
 * Builds an epic that answers every action of `type` by running `fetch(action, state)`.
 *
 * - success: `{ type: X_SUCCESS, payload, parent }`, `parent` being the action that started it;
 * - failure (a rejection, an error notification or a synchronous throw): `{ type: X_ERROR, error, parent }`;
 * - `valid(action, state)` returning false skips the fetch and emits `{ type: X_INVALID, parent }`;
 * - dispatching `X_CANCEL` abandons the requests still in flight;
 * - `override: true` keeps only the latest request (`switchMap`), otherwise they run concurrently (`mergeMap`).
 */
function buildEpic(
  type,
  fetch,
  { valid = alwaysValid, override = false } = {},
) {
  const flatten = override ? switchMap : mergeMap;

  return (action$, state$) =>
    action$.pipe(
      ofType(type),
      flatten((action) => {
        const state = state$?.value;

        if (!valid(action, state)) {
          return of({ type: invalidType(type), parent: action });
        }

        return defer(() => toObservable(fetch(action, state))).pipe(
          map((payload) => ({
            type: successType(type),
            payload,
            parent: action,
          })),
          takeUntil(action$.pipe(ofType(cancelType(type)))),
          catchError((error) =>
            of({ type: errorType(type), error, parent: action }),
          ),
        );
      }),
    );
}

export { buildEpic };
