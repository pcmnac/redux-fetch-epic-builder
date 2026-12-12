import { afterEach, describe, expect, it, vi } from 'vitest';
import { createHttpFetch, FetchError } from '../src/index.js';

const okResponse = (body) => ({ ok: true, json: () => Promise.resolve(body) });

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('createHttpFetch', () => {
  it('serializes arrays as repeated keys and skips undefined and null', async () => {
    const fetchMock = vi.fn(() => Promise.resolve(okResponse({})));
    vi.stubGlobal('fetch', fetchMock);
    const http = createHttpFetch({ defaultHost: 'https://api.test' });

    await http({
      type: 'X',
      path: '/p',
      includeJwtToken: false,
      query: { tag: ['a', 'b c'], q: 'x&y', none: undefined, nul: null },
    });
    await http({ type: 'X', path: '/p', includeJwtToken: false, query: {} });

    expect(fetchMock.mock.calls[0][0]).toBe(
      'https://api.test/p?tag=a&tag=b+c&q=x%26y',
    );
    expect(fetchMock.mock.calls[1][0]).toBe('https://api.test/p');
  });

  it('builds the URL from host, path and query and sends the bearer token', async () => {
    const fetchMock = vi.fn(() => Promise.resolve(okResponse({ ok: 1 })));
    vi.stubGlobal('fetch', fetchMock);
    const http = createHttpFetch({
      defaultHost: 'https://api.test',
      jwtGetter: () => 'tok',
    });

    const result = await http({
      type: 'X',
      path: '/posts',
      query: { page: 2 },
    });

    expect(result).toEqual({ ok: 1 });
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe('https://api.test/posts?page=2');
    expect(options.method).toBe('get');
    expect(options.headers.get('Authorization')).toBe('Bearer tok');
  });

  it('prefers the host of the action over the default host', async () => {
    const fetchMock = vi.fn(() => Promise.resolve(okResponse({})));
    vi.stubGlobal('fetch', fetchMock);
    const http = createHttpFetch({ defaultHost: 'https://a.test' });

    await http({ type: 'X', host: 'https://b.test', includeJwtToken: false });

    expect(fetchMock.mock.calls[0][0]).toBe('https://b.test');
    expect(fetchMock.mock.calls[0][1].headers).toBeUndefined();
  });

  it('sends the method, body and content type', async () => {
    const fetchMock = vi.fn(() => Promise.resolve(okResponse({})));
    vi.stubGlobal('fetch', fetchMock);
    const http = createHttpFetch({ defaultHost: 'https://a.test' });

    await http({
      type: 'X',
      method: 'post',
      body: '{"a":1}',
      contentType: 'application/json',
      includeJwtToken: false,
    });

    const [, options] = fetchMock.mock.calls[0];
    expect(options.method).toBe('post');
    expect(options.body).toBe('{"a":1}');
    expect(options.headers.get('Content-type')).toBe('application/json');
  });

  it('rejects with a FetchError carrying the status and the error body', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() =>
        Promise.resolve({
          ok: false,
          status: 404,
          statusText: 'Not Found',
          json: () => Promise.resolve({ why: 'missing' }),
        }),
      ),
    );
    const http = createHttpFetch({ defaultHost: 'https://a.test' });

    const error = await http({ type: 'X', includeJwtToken: false }).catch(
      (e) => e,
    );

    expect(error).toBeInstanceOf(FetchError);
    expect(error.status).toBe(404);
    expect(error.message).toBe('Server returned an error. 404 - Not Found');
    expect(await error.json).toEqual({ why: 'missing' });
  });

  it('marks an unparseable error body', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() =>
        Promise.resolve({
          ok: false,
          status: 500,
          statusText: 'Oops',
          json: () => Promise.reject(new Error('not json')),
        }),
      ),
    );
    const http = createHttpFetch({ defaultHost: 'https://a.test' });

    const error = await http({ type: 'X', includeJwtToken: false }).catch(
      (e) => e,
    );

    expect(await error.json).toEqual({ invalidJson: true });
  });

  it('throws when a token is needed and no jwtGetter was given', () => {
    const http = createHttpFetch({ defaultHost: 'https://a.test' });

    expect(() => http({ type: 'X' })).toThrow('no jwtGetter provided!');
  });
});
