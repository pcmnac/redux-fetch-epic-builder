// Compiled by `npm run test:types` (tsc, checkJs): the JSDoc types of src/ must accept this code and refuse the cases
// marked with @ts-expect-error.
import { Subject } from 'rxjs';
import {
  buildEpic,
  cancelType,
  createHttpFetch,
  errorType,
  FetchError,
  invalidType,
  successType,
} from '../../src/index.js';

/** @typedef {{ user: { id: number } | null }} State */
/** @typedef {import('../../src/index.js').HttpAction & { type: 'user/LOAD', path: string }} LoadUser */

// a fetch that returns a Promise, with validation and latest-only
const epic = buildEpic(
  'user/LOAD',
  /** @type {(action: LoadUser, state: State) => Promise<{ name: string }>} */
  (action, state) =>
    Promise.resolve({ name: `${action.path}${state.user?.id}` }),
  {
    valid: (_action, state) => state.user !== null,
    override: true,
  },
);

epic(new Subject(), { value: { user: null } }).subscribe((out) => {
  /** @type {string} */
  const type = out.type;
  void type;
});

// an HTTP fetch plugged into the same builder
const http = buildEpic(
  'posts/LIST',
  createHttpFetch({ defaultHost: 'https://api.test' }),
);
void http;

/** @type {string[]} */
const types = [
  successType('X'),
  errorType('X'),
  invalidType('X'),
  cancelType('X'),
];
void types;
void FetchError;

// @ts-expect-error: the fetch is required
buildEpic('X');

// @ts-expect-error: a type must be a string
successType(1);
