// The code of docs/recipes.md, run for real. If a recipe changes, change it in both places.
import { Observable, Subject, interval, of, throwError, timer } from 'rxjs';
import { map, retry, take, timeout } from 'rxjs/operators';
import { describe, expect, it, vi } from 'vitest';
import { buildEpic, cancelType, errorType, successType } from '../src/index.js';

const harness = (epic, state = {}) => {
  const actions = new Subject();
  const out = [];
  epic(actions, { value: state }).subscribe((a) => out.push(a));
  return { actions, out };
};
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

describe('search as you type', () => {
  const SEARCH = 'search/QUERY';
  // each term answers after a different delay: the slow first request must not overwrite the second
  const fakeSearch = (action) =>
    new Promise((resolve) =>
      setTimeout(() => resolve([action.term]), action.term === 're' ? 30 : 5),
    );

  it('keeps only the answer of the latest term', async () => {
    const { actions, out } = harness(
      buildEpic(SEARCH, fakeSearch, {
        valid: (action) => action.term.length >= 2,
        override: true,
      }),
    );

    actions.next({ type: SEARCH, term: 're' });
    actions.next({ type: SEARCH, term: 'redux' });
    await wait(60);

    expect(out.map((a) => [a.type, a.payload])).toEqual([
      [`${SEARCH}_SUCCESS`, ['redux']],
    ]);
  });

  it('abandons the request in flight when the latest action is invalid', async () => {
    const { actions, out } = harness(
      buildEpic(SEARCH, fakeSearch, {
        valid: (action) => action.term.length >= 2,
        override: true,
      }),
    );

    actions.next({ type: SEARCH, term: 'redux' });
    actions.next({ type: SEARCH, term: 'r' });
    await wait(60);

    expect(out.map((a) => a.type)).toEqual([`${SEARCH}_INVALID`]);
  });
});

describe('polling with an Observable', () => {
  it('emits one success per tick until cancelled', async () => {
    const POLL = 'status/POLL';
    const { actions, out } = harness(
      buildEpic(POLL, () => interval(10).pipe(map((n) => ({ tick: n })))),
    );

    actions.next({ type: POLL });
    await wait(55);
    actions.next({ type: cancelType(POLL) });
    const countAtCancel = out.length;
    await wait(40);

    expect(countAtCancel).toBeGreaterThanOrEqual(3);
    expect(out.length).toBe(countAtCancel);
    expect(out[0]).toMatchObject({
      type: successType(POLL),
      payload: { tick: 0 },
    });
  });
});

describe('retry and timeout with an Observable', () => {
  it('retries a failing call and then succeeds', async () => {
    const LOAD = 'data/LOAD';
    let calls = 0;
    const flaky = () =>
      new Observable((subscriber) => {
        calls += 1;
        if (calls < 3) {
          subscriber.error(new Error('flaky'));
        } else {
          subscriber.next('ok');
          subscriber.complete();
        }
      });
    const { actions, out } = harness(
      buildEpic(LOAD, () => flaky().pipe(retry(2))),
    );

    actions.next({ type: LOAD });
    await wait(10);

    expect(calls).toBe(3);
    expect(out.map((a) => a.type)).toEqual([successType(LOAD)]);
  });

  it('turns a timeout into an error action', async () => {
    const LOAD = 'data/LOAD';
    const { actions, out } = harness(
      buildEpic(LOAD, () => timer(50).pipe(timeout(10))),
    );

    actions.next({ type: LOAD });
    await wait(80);

    expect(out.map((a) => a.type)).toEqual([errorType(LOAD)]);
    expect(out[0].error.name).toBe('TimeoutError');
  });
});

describe('abort the network request on cancel', () => {
  it('aborts the fetch when the request is cancelled', async () => {
    const LOAD = 'user/LOAD';
    let signal;
    // an Observable that owns the request: unsubscribing aborts it
    const abortableFetch = (action) =>
      new Observable((subscriber) => {
        const controller = new AbortController();
        signal = controller.signal;
        // stand-in for fetch(url, { signal: controller.signal })
        const timerId = setTimeout(() => {
          subscriber.next({ id: action.id });
          subscriber.complete();
        }, 50);
        controller.signal.addEventListener('abort', () =>
          clearTimeout(timerId),
        );
        return () => controller.abort();
      });
    const { actions, out } = harness(buildEpic(LOAD, abortableFetch));

    actions.next({ type: LOAD, id: 1 });
    actions.next({ type: cancelType(LOAD) });
    await wait(80);

    expect(signal.aborted).toBe(true);
    expect(out).toEqual([]);
  });
});

describe('mocking the fetch in a test', () => {
  it('uses any function as the fetch, so a mock is just another fetch', async () => {
    const LOAD = 'user/LOAD';
    const mock = vi.fn(() => ({ name: 'Ada' }));
    const { actions, out } = harness(buildEpic(LOAD, mock));

    actions.next({ type: LOAD, id: 7 });
    await wait(0);

    expect(mock).toHaveBeenCalledWith({ type: LOAD, id: 7 }, {});
    expect(out[0].payload).toEqual({ name: 'Ada' });
  });

  it('fails a call from the mock to test the error path', async () => {
    const LOAD = 'user/LOAD';
    const { actions, out } = harness(
      buildEpic(LOAD, () => throwError(() => new Error('nope'))),
    );

    actions.next({ type: LOAD });
    await wait(0);

    expect(out[0].type).toBe(errorType(LOAD));
  });
});

describe('transforming the result', () => {
  it('maps the payload inside the fetch', async () => {
    const LOAD = 'user/LOAD';
    const fetchUser = () =>
      of({ first: 'Ada', last: 'Lovelace' }).pipe(
        map((u) => ({ fullName: `${u.first} ${u.last}` })),
        take(1),
      );
    const { actions, out } = harness(buildEpic(LOAD, fetchUser));

    actions.next({ type: LOAD });
    await wait(0);

    expect(out[0].payload).toEqual({ fullName: 'Ada Lovelace' });
  });
});
