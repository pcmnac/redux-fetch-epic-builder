/** @import { Observable } from 'rxjs' */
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

/**
 * @typedef {{ type: string, [key: string]: any }} RequestAction An action that starts a request.
 */

/**
 * @template [TAction=RequestAction]
 * @template [TPayload=any]
 * @typedef {{ type: string, payload: TPayload, parent: TAction }} SuccessAction
 */

/**
 * @template [TAction=RequestAction]
 * @typedef {{ type: string, error: any, parent: TAction }} ErrorAction
 */

/**
 * @template [TAction=RequestAction]
 * @typedef {{ type: string, parent: TAction }} InvalidAction
 */

/**
 * @template [TAction=RequestAction]
 * @template [TState=any]
 * @typedef {object} BuildEpicOptions
 * @property {(action: TAction, state: TState) => boolean} [valid] Return false to skip the fetch and emit
 *   `<TYPE>_INVALID`. Default: always valid.
 * @property {boolean} [override] Keep only the latest request (`switchMap`) instead of running them
 *   concurrently. Default: false.
 */

/**
 * @template [TAction=RequestAction]
 * @template [TState=any]
 * @template [TPayload=any]
 * @typedef {(action: TAction, state: TState) => Promise<TPayload> | Observable<TPayload> | TPayload} Fetcher
 */

/**
 * @template [TAction=RequestAction]
 * @template [TState=any]
 * @template [TPayload=any]
 * @typedef {(
 *   action$: Observable<{ type: string }>,
 *   state$?: { value: TState },
 * ) => Observable<SuccessAction<TAction, TPayload> | ErrorAction<TAction> | InvalidAction<TAction>>} Epic
 */

/** @param {any} value */
const isThenable = (value) => typeof value?.then === 'function';

// The fetch may return a Promise, an Observable or a plain value; all of them become an Observable.
// A string or an array is a value, not something to iterate, so `from` is not used for those.
/**
 * @template T
 * @param {Promise<T> | Observable<T> | T} value
 * @returns {Observable<T>}
 */
const toObservable = (value) =>
  isObservable(value) || isThenable(value)
    ? /** @type {Observable<T>} */ (from(/** @type {any} */ (value)))
    : of(/** @type {T} */ (value));

const alwaysValid = () => true;

/**
 * Builds an epic that answers every action of `type` by running `fetch(action, state)`.
 *
 * - success: `{ type: X_SUCCESS, payload, parent }`, `parent` being the action that started it;
 * - failure (a rejection, an error notification or a synchronous throw): `{ type: X_ERROR, error, parent }`;
 * - `valid(action, state)` returning false skips the fetch and emits `{ type: X_INVALID, parent }`;
 * - dispatching `X_CANCEL` abandons the requests still in flight;
 * - `override: true` keeps only the latest request (`switchMap`), otherwise they run concurrently (`mergeMap`).
 *
 * @example
 * const loadPosts = buildEpic('posts/LOAD', (action) => fetch(`/api/posts?page=${action.page}`).then((r) => r.json()), {
 *   valid: (action) => action.page >= 1,
 *   override: true,
 * });
 * // dispatch({ type: 'posts/LOAD', page: 1 }) emits posts/LOAD_SUCCESS { payload, parent },
 * // posts/LOAD_ERROR { error, parent } or posts/LOAD_INVALID { parent }.
 *
 * @template [TAction=RequestAction]
 * @template [TState=any]
 * @template [TPayload=any]
 * @param {string} type The action type that triggers the epic.
 * @param {Fetcher<TAction, TState, TPayload>} fetch Does the work for one action.
 * @param {BuildEpicOptions<TAction, TState>} [options]
 * @returns {Epic<TAction, TState, TPayload>}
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
      flatten((dispatched) => {
        // the action$ of an epic is typed for any action; this one has the type the epic was built for
        const action = /** @type {TAction} */ (
          /** @type {unknown} */ (dispatched)
        );
        const state = /** @type {TState} */ (state$?.value);

        if (!valid(action, state)) {
          return of(
            /** @type {InvalidAction<TAction>} */ ({
              type: invalidType(type),
              parent: action,
            }),
          );
        }

        return defer(() => toObservable(fetch(action, state))).pipe(
          map(
            (payload) =>
              /** @type {SuccessAction<TAction, TPayload>} */ ({
                type: successType(type),
                payload,
                parent: action,
              }),
          ),
          takeUntil(action$.pipe(ofType(cancelType(type)))),
          catchError((error) =>
            of(
              /** @type {ErrorAction<TAction>} */ ({
                type: errorType(type),
                error,
                parent: action,
              }),
            ),
          ),
        );
      }),
    );
}

export { buildEpic };
