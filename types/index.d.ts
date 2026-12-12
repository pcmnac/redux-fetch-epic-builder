import type { Observable } from 'rxjs';

export interface RequestAction {
  type: string;
  [key: string]: unknown;
}

export interface SuccessAction<TPayload = unknown, TAction = RequestAction> {
  type: string;
  payload: TPayload;
  parent: TAction;
}

export interface ErrorAction<TAction = RequestAction> {
  type: string;
  error: unknown;
  parent: TAction;
}

export interface InvalidAction<TAction = RequestAction> {
  type: string;
  parent: TAction;
}

export interface BuildEpicOptions<TAction, TState> {
  /** Return false to skip the fetch and emit `<TYPE>_INVALID`. Default: always valid. */
  valid?: (action: TAction, state: TState) => boolean;
  /** Keep only the latest request (`switchMap`) instead of running them concurrently. Default: false. */
  override?: boolean;
}

export type Fetcher<TAction, TState, TPayload> = (
  action: TAction,
  state: TState,
) => Promise<TPayload> | Observable<TPayload> | TPayload;

export type Epic<TAction, TState, TPayload> = (
  action$: Observable<{ type: string }>,
  state$?: { value: TState },
) => Observable<
  | SuccessAction<TPayload, TAction>
  | ErrorAction<TAction>
  | InvalidAction<TAction>
>;

export function buildEpic<
  TAction extends { type: string } = RequestAction,
  TState = any,
  TPayload = any,
>(
  type: string,
  fetch: Fetcher<TAction, TState, TPayload>,
  options?: BuildEpicOptions<TAction, TState>,
): Epic<TAction, TState, TPayload>;

export interface HttpAction extends RequestAction {
  host?: string;
  path?: string;
  query?: Record<string, unknown>;
  method?: string;
  body?: BodyInit | null;
  contentType?: string;
  mode?: RequestMode;
  credentials?: RequestCredentials;
  /** Send `Authorization: Bearer <jwtGetter()>`. Default: true. */
  includeJwtToken?: boolean;
}

export interface HttpFetchOptions {
  defaultHost?: string;
  jwtGetter?: () => string;
}

export function createHttpFetch(
  options?: HttpFetchOptions,
): (action: HttpAction) => Promise<any>;

export class FetchError extends Error {
  constructor(status: number, message: string, json: Promise<any>);
  status: number;
  json: Promise<any>;
  type: 'server-error';
}

export function successType(type: string): string;
export function errorType(type: string): string;
export function invalidType(type: string): string;
export function cancelType(type: string): string;
