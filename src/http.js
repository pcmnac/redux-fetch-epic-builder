import queryString from 'query-string';

class FetchError extends Error {
  constructor(status, message, json) {
    super(message);
    this.name = 'FetchError';
    this.status = status;
    this.json = json;
    this.type = 'server-error';
  }
}

/**
 * Returns a `fetch(action)` function for `buildEpic` that performs an HTTP request described by the action:
 * `host`, `path`, `query`, `method` (default `get`), `body`, `contentType`, `mode`, `credentials` and
 * `includeJwtToken` (default `true`). It resolves with the parsed JSON body; a non-2xx answer rejects
 * with a `FetchError` whose `json` is a Promise of the error body.
 */
function createHttpFetch({ defaultHost = '', jwtGetter } = {}) {
  return ({
    host,
    mode,
    method = 'get',
    path = '',
    query,
    body,
    contentType,
    includeJwtToken = true,
    credentials,
  }) => {
    const headers = new Headers();
    let withHeader = false;

    if (includeJwtToken) {
      if (!jwtGetter) {
        throw new Error('no jwtGetter provided!');
      }
      headers.append('Authorization', `Bearer ${jwtGetter()}`);
      withHeader = true;
    }

    if (contentType) {
      headers.append('Content-type', contentType);
      withHeader = true;
    }

    const url = `${host || defaultHost}${path}${
      query ? `?${queryString.stringify(query)}` : ''
    }`;

    return fetch(url, {
      mode,
      credentials,
      method,
      body,
      headers: withHeader ? headers : undefined,
    }).then((response) => {
      if (response.ok) {
        return response.json();
      }
      throw new FetchError(
        response.status,
        `Server returned an error. ${response.status} - ${response.statusText}`,
        response.json().catch(() => ({ invalidJson: true })),
      );
    });
  };
}

export { createHttpFetch, FetchError };
