import queryString from 'query-string';

/** A non-2xx answer. */
class FetchError extends Error {
  /**
   * @param {number} status HTTP status code.
   * @param {string} message
   * @param {Promise<any>} json Promise of the parsed error body.
   */
  constructor(status, message, json) {
    super(message);
    this.name = 'FetchError';
    this.status = status;
    this.json = json;
    this.type = 'server-error';
  }
}

/**
 * @typedef {object} HttpActionFields
 * @property {string} [host] Overrides `defaultHost`.
 * @property {string} [path]
 * @property {Record<string, any>} [query] Serialized with `query-string`.
 * @property {string} [method] Default `get`.
 * @property {BodyInit | null} [body]
 * @property {string} [contentType]
 * @property {RequestMode} [mode]
 * @property {RequestCredentials} [credentials]
 * @property {boolean} [includeJwtToken] Send `Authorization: Bearer <jwtGetter()>`. Default `true`.
 */

/** @typedef {{ type: string } & HttpActionFields} HttpAction */

/**
 * @typedef {object} HttpFetchOptions
 * @property {string} [defaultHost] Host used when an action has no `host`.
 * @property {() => string} [jwtGetter] Returns the token sent as a bearer token.
 */

/**
 * Returns a `fetch(action)` function for `buildEpic` that performs the HTTP request an action describes.
 * It resolves with the parsed JSON body; a non-2xx answer rejects with a `FetchError`.
 *
 * @param {HttpFetchOptions} [options]
 * @returns {(action: HttpAction) => Promise<any>}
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
