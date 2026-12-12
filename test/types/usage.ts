import { Subject } from 'rxjs';
import {
  buildEpic,
  cancelType,
  createHttpFetch,
  errorType,
  FetchError,
  invalidType,
  successType,
  type HttpAction,
} from '../../types/index.js';

interface State {
  user: { id: number } | null;
}
interface LoadUser extends HttpAction {
  type: 'user/LOAD';
  path: string;
}

// a fetch that returns a Promise, with validation and latest-only
const epic = buildEpic<LoadUser, State, { name: string }>(
  'user/LOAD',
  (action, state) =>
    Promise.resolve({ name: `${action.path}${state.user?.id}` }),
  { valid: (_action, state) => state.user !== null, override: true },
);

epic(new Subject<{ type: string }>(), { value: { user: null } }).subscribe(
  (out) => {
    const type: string = out.type;
    void type;
  },
);

// an HTTP fetch plugged into the same builder
const http = buildEpic(
  'posts/LIST',
  createHttpFetch({ defaultHost: 'https://api.test' }),
);
void http;

const types: string[] = [
  successType('X'),
  errorType('X'),
  invalidType('X'),
  cancelType('X'),
];
void types;
void FetchError;

// @ts-expect-error: the fetch is required
buildEpic('X');
