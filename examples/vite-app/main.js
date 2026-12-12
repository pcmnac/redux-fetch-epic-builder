// A complete example: a Redux store with redux-observable, one epic built with buildEpic and the HTTP helper.
// Click "Next" several times quickly: override keeps only the latest request. "Previous" on page 1 shows an INVALID action,
// "Cancel" abandons the request in flight.
import { applyMiddleware, createStore } from 'redux';
import { combineEpics, createEpicMiddleware } from 'redux-observable';
import {
  buildEpic,
  cancelType,
  createHttpFetch,
  errorType,
  invalidType,
  successType,
} from '@pcmnac/redux-fetch-epic-builder';

const LOAD = 'posts/LOAD';

const loadPosts = (page) => ({
  type: LOAD,
  page,
  path: '/posts',
  query: { _page: page, _limit: 5 },
});

const http = createHttpFetch({
  defaultHost: 'https://jsonplaceholder.typicode.com',
});

const loadPostsEpic = buildEpic(LOAD, http, {
  valid: (action) => action.page >= 1, // page 0 is never sent: the epic emits posts/LOAD_INVALID
  override: true, // the latest request wins
});

const initial = { page: 1, items: [], loading: false, message: '' };

function reducer(state = initial, action) {
  switch (action.type) {
    case LOAD:
      return {
        ...state,
        loading: true,
        message: `Loading page ${action.page}...`,
      };
    case successType(LOAD):
      return {
        ...state,
        page: action.parent.page,
        items: action.payload,
        loading: false,
        message: '',
      };
    case errorType(LOAD):
      return {
        ...state,
        loading: false,
        message: `Error: ${action.error.message}`,
      };
    case invalidType(LOAD):
      return {
        ...state,
        loading: false,
        message: 'Invalid page, nothing was sent.',
      };
    case cancelType(LOAD):
      return { ...state, loading: false, message: 'Cancelled.' };
    default:
      return state;
  }
}

const log = [];
const logger = () => (next) => (action) => {
  log.unshift(action.type);
  return next(action);
};

const epicMiddleware = createEpicMiddleware();
const store = createStore(reducer, applyMiddleware(logger, epicMiddleware));
epicMiddleware.run(combineEpics(loadPostsEpic));

const $ = (id) => document.getElementById(id);
function render() {
  const { page, items, message } = store.getState();
  $('page').textContent = page;
  $('status').textContent = message;
  $('posts').replaceChildren(
    ...items.map((post) =>
      Object.assign(document.createElement('li'), { textContent: post.title }),
    ),
  );
  $('log').textContent = log.slice(0, 20).join('\n');
}
store.subscribe(render);

$('next').onclick = () => store.dispatch(loadPosts(store.getState().page + 1));
$('prev').onclick = () => store.dispatch(loadPosts(store.getState().page - 1));
$('cancel').onclick = () => store.dispatch({ type: cancelType(LOAD) });

store.dispatch(loadPosts(1));
