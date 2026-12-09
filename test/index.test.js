import { Subject } from 'rxjs';
import { ActionsObservable } from 'redux-observable';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createBuilder, errorType, successType } from '../src';

const TYPE = 'TEST_ACTION';

// Runs the epic against one dispatched action and resolves with the first emitted action.
const run = (epic, action) =>
  new Promise((resolve, reject) => {
    const store = new Subject();
    epic(new ActionsObservable(store)).subscribe(resolve, reject);
    store.next(action);
  });

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('action types', () => {
  it('appends the success and error suffixes', () => {
    expect(successType(TYPE)).toBe('TEST_ACTION_SUCCESS');
    expect(errorType(TYPE)).toBe('TEST_ACTION_ERROR');
  });
});

describe('epic with a mocked fetch', () => {
  const action = { type: TYPE, param: 123 };

  it('emits a success action', async () => {
    const buildEpic = createBuilder({ useMocks: true });
    const epic = buildEpic(TYPE, () => Promise.resolve({ data: 456 }));

    expect(await run(epic, action)).toEqual({
      type: successType(TYPE),
      result: { data: 456 },
      source: action,
    });
  });

  it('emits an error action when the fetch rejects', async () => {
    const failure = new Error('boom');
    const buildEpic = createBuilder({ useMocks: true });
    const epic = buildEpic(TYPE, () => Promise.reject(failure));

    expect(await run(epic, action)).toEqual({
      type: errorType(TYPE),
      error: failure,
      source: action,
    });
  });

  it('applies an object transformer', async () => {
    const buildEpic = createBuilder({
      useMocks: true,
      successTransformer: (a) => ({ ...a, transformed: true }),
    });
    const epic = buildEpic(TYPE, () => Promise.resolve(1));

    expect(await run(epic, action)).toMatchObject({
      type: successType(TYPE),
      transformed: true,
    });
  });

  it('applies a promise transformer', async () => {
    const buildEpic = createBuilder({
      useMocks: true,
      errorTransformer: (a) => Promise.resolve({ ...a, transformed: true }),
    });
    const epic = buildEpic(TYPE, () => Promise.reject(new Error('x')));

    expect(await run(epic, action)).toMatchObject({
      type: errorType(TYPE),
      transformed: true,
    });
  });

  it('applies an observable transformer', async () => {
    const { Observable } = await import('rxjs');
    const buildEpic = createBuilder({
      useMocks: true,
      successTransformer: (a) => Observable.of({ ...a, transformed: true }),
    });
    const epic = buildEpic(TYPE, () => Promise.resolve(1));

    expect(await run(epic, action)).toMatchObject({ transformed: true });
  });

  it('ignores the mock when useMocks is off', async () => {
    const fetchMock = vi.fn(() =>
      Promise.resolve({ ok: true, json: () => Promise.resolve('real') }),
    );
    vi.stubGlobal('fetch', fetchMock);
    const buildEpic = createBuilder({ defaultHost: 'https://example.test' });
    const mock = vi.fn();
    const epic = buildEpic(TYPE, mock);

    const result = await run(epic, {
      type: TYPE,
      includeJwtToken: false,
      path: '/x',
    });

    expect(mock).not.toHaveBeenCalled();
    expect(result.result).toBe('real');
  });
});

describe('epic with the real fetch', () => {
  const okResponse = (body) => ({
    ok: true,
    json: () => Promise.resolve(body),
  });

  it('builds the URL from host, path and query, and sends the bearer token', async () => {
    const fetchMock = vi.fn(() => Promise.resolve(okResponse({ ok: 1 })));
    vi.stubGlobal('fetch', fetchMock);
    const epic = createBuilder({
      defaultHost: 'https://api.test',
      jwtGetter: () => 'tok',
    })(TYPE);

    const result = await run(epic, {
      type: TYPE,
      path: '/posts',
      query: { page: 2 },
    });

    expect(result.result).toEqual({ ok: 1 });
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe('https://api.test/posts?page=2');
    expect(options.method).toBe('get');
    expect(options.headers.get('Authorization')).toBe('Bearer tok');
  });

  it('prefers the host of the action over the default host', async () => {
    const fetchMock = vi.fn(() => Promise.resolve(okResponse({})));
    vi.stubGlobal('fetch', fetchMock);
    const epic = createBuilder({ defaultHost: 'https://default.test' })(TYPE);

    await run(epic, {
      type: TYPE,
      host: 'https://other.test',
      includeJwtToken: false,
    });

    expect(fetchMock.mock.calls[0][0]).toBe('https://other.test');
  });

  it('emits an error action when a JWT is required but no jwtGetter is configured', async () => {
    vi.stubGlobal('fetch', vi.fn());
    const epic = createBuilder({ defaultHost: 'https://api.test' })(TYPE);

    const result = await run(epic, { type: TYPE });

    expect(result.type).toBe(errorType(TYPE));
    expect(result.error.message).toBe('no jwtGetter provided!');
  });

  it('wraps a non-2xx response in a FetchError', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() =>
        Promise.resolve({
          ok: false,
          status: 404,
          statusText: 'Not Found',
          json: () => Promise.resolve({ reason: 'missing' }),
        }),
      ),
    );
    const epic = createBuilder({ defaultHost: 'https://api.test' })(TYPE);

    const { error } = await run(epic, { type: TYPE, includeJwtToken: false });

    expect(error.name).toBe('FetchError');
    expect(error.status).toBe(404);
    expect(error.message).toBe('Server returned an error. 404 - Not Found');
    await expect(error.json).resolves.toEqual({ reason: 'missing' });
  });
});
