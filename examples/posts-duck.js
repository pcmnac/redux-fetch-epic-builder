// A "duck" (actions, reducer and epics in one file) for a list of posts, using buildEpic with the HTTP helper.
import {
  buildEpic,
  createHttpFetch,
  errorType,
  invalidType,
  successType,
} from '../src/index.js';

const httpFetch = createHttpFetch({
  defaultHost: 'https://api.example.com',
  jwtGetter: () => 'a-token', // in an app: () => store.getState().session.token
});

// action types
export const LOAD_POSTS = 'posts/LOAD';
export const LOAD_POSTS_SUCCESS = successType(LOAD_POSTS);
export const LOAD_POSTS_ERROR = errorType(LOAD_POSTS);
export const LOAD_POSTS_INVALID = invalidType(LOAD_POSTS);

// action creator: a plain action that describes the request
export const loadPosts = (page = 1) => ({
  type: LOAD_POSTS,
  path: '/posts',
  query: { page },
});

const initial = { items: [], loading: false, error: null };

export function reducer(state = initial, action) {
  switch (action.type) {
    case LOAD_POSTS:
      return { ...state, loading: true, error: null };
    case LOAD_POSTS_SUCCESS:
      return { items: action.payload, loading: false, error: null };
    case LOAD_POSTS_ERROR:
      return { ...state, loading: false, error: action.error.message };
    case LOAD_POSTS_INVALID:
      return { ...state, loading: false };
  }
  return state;
}

export const epics = [
  buildEpic(LOAD_POSTS, httpFetch, {
    // a page below 1 is not sent; the epic answers with posts/LOAD_INVALID instead
    // (note: an epic sees the state AFTER the reducer handled the action)
    valid: (action) => action.query.page >= 1,
    override: true,
  }),
];
