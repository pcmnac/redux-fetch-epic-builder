import { applyMiddleware, combineReducers, createStore } from 'redux';
import { combineEpics, createEpicMiddleware } from 'redux-observable';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { epics, loadPosts, reducer as posts } from '../examples/posts-duck.js';

const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

afterEach(() => {
  vi.unstubAllGlobals();
});

// Works the same with redux-observable 1.x and 2.x: the middleware is created, then the root epic is run.
const createApp = () => {
  const epicMiddleware = createEpicMiddleware();
  const store = createStore(
    combineReducers({ posts }),
    applyMiddleware(epicMiddleware),
  );
  epicMiddleware.run(combineEpics(...epics));
  return store;
};

describe('posts duck in a real Redux store', () => {
  it('loads the posts through the epic', async () => {
    const fetchMock = vi.fn(() =>
      Promise.resolve({ ok: true, json: () => Promise.resolve([{ id: 1 }]) }),
    );
    vi.stubGlobal('fetch', fetchMock);
    const store = createApp();

    store.dispatch(loadPosts(2));
    expect(store.getState().posts.loading).toBe(true);
    await settle();

    expect(store.getState().posts).toEqual({
      items: [{ id: 1 }],
      loading: false,
      error: null,
    });
    expect(fetchMock.mock.calls[0][0]).toBe(
      'https://api.example.com/posts?page=2',
    );
  });

  it('does not call the server for an invalid request', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const store = createApp();

    store.dispatch(loadPosts(0));
    await settle();

    expect(fetchMock).not.toHaveBeenCalled();
    expect(store.getState().posts.loading).toBe(false);
  });

  it('keeps the error in the state when the server answers with one', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() =>
        Promise.resolve({
          ok: false,
          status: 500,
          statusText: 'Server Error',
          json: () => Promise.resolve({}),
        }),
      ),
    );
    const store = createApp();

    store.dispatch(loadPosts());
    await settle();

    expect(store.getState().posts.error).toBe(
      'Server returned an error. 500 - Server Error',
    );
    expect(store.getState().posts.loading).toBe(false);
  });
});
