import { Subject, of } from 'rxjs';
import { describe, expect, it } from 'vitest';
import {
  buildEpic,
  cancelType,
  errorType,
  invalidType,
  successType,
} from '../src/index.js';

const TYPE = 'TEST';
const state = { n: 1 };

// Runs an epic against a Subject of actions and collects what it emits.
const harness = (epic) => {
  const actions = new Subject();
  const out = [];
  epic(actions, { value: state }).subscribe((a) => out.push(a));
  return { actions, out };
};

// Lets pending promises settle.
const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('action types', () => {
  it('derives the four types from the request type', () => {
    expect(successType(TYPE)).toBe('TEST_SUCCESS');
    expect(errorType(TYPE)).toBe('TEST_ERROR');
    expect(invalidType(TYPE)).toBe('TEST_INVALID');
    expect(cancelType(TYPE)).toBe('TEST_CANCEL');
  });
});

describe('buildEpic', () => {
  it('emits a success action with the payload and the parent action', async () => {
    const { actions, out } = harness(
      buildEpic(TYPE, () => Promise.resolve(42)),
    );
    const action = { type: TYPE, id: 1 };

    actions.next(action);
    await settle();

    expect(out).toEqual([
      { type: 'TEST_SUCCESS', payload: 42, parent: action },
    ]);
  });

  it('passes the action and the current state to the fetch', async () => {
    const calls = [];
    const { actions } = harness(
      buildEpic(TYPE, (action, s) => {
        calls.push([action, s]);
        return Promise.resolve();
      }),
    );
    const action = { type: TYPE };

    actions.next(action);
    await settle();

    expect(calls).toEqual([[action, state]]);
  });

  it('ignores actions of other types', async () => {
    const { actions, out } = harness(buildEpic(TYPE, () => Promise.resolve(1)));

    actions.next({ type: 'OTHER' });
    await settle();

    expect(out).toEqual([]);
  });

  it('accepts an Observable, a plain value, a string and an array from the fetch', async () => {
    const results = [];
    for (const value of [of(1, 2), { a: 1 }, 'text', [1, 2, 3]]) {
      const { actions, out } = harness(buildEpic(TYPE, () => value));
      actions.next({ type: TYPE });
      await settle();
      results.push(out.map((a) => a.payload));
    }

    expect(results).toEqual([[1, 2], [{ a: 1 }], ['text'], [[1, 2, 3]]]);
  });

  it('turns a rejection into an error action', async () => {
    const failure = new Error('boom');
    const { actions, out } = harness(
      buildEpic(TYPE, () => Promise.reject(failure)),
    );
    const action = { type: TYPE };

    actions.next(action);
    await settle();

    expect(out).toEqual([
      { type: 'TEST_ERROR', error: failure, parent: action },
    ]);
  });

  it('turns a synchronous throw into an error action and keeps the epic alive', async () => {
    let calls = 0;
    const { actions, out } = harness(
      buildEpic(TYPE, () => {
        calls += 1;
        if (calls === 1) {
          throw new Error('sync');
        }
        return Promise.resolve('ok');
      }),
    );

    actions.next({ type: TYPE });
    actions.next({ type: TYPE });
    await settle();

    expect(out.map((a) => a.type)).toEqual(['TEST_ERROR', 'TEST_SUCCESS']);
  });

  describe('valid', () => {
    it('skips the fetch and emits an invalid action', async () => {
      let called = false;
      const { actions, out } = harness(
        buildEpic(
          TYPE,
          () => {
            called = true;
            return Promise.resolve();
          },
          { valid: () => false },
        ),
      );
      const action = { type: TYPE };

      actions.next(action);
      await settle();

      expect(called).toBe(false);
      expect(out).toEqual([{ type: 'TEST_INVALID', parent: action }]);
    });

    it('receives the action and the state', async () => {
      const seen = [];
      const { actions } = harness(
        buildEpic(TYPE, () => Promise.resolve(), {
          valid: (action, s) => {
            seen.push([action, s]);
            return true;
          },
        }),
      );
      const action = { type: TYPE };

      actions.next(action);
      await settle();

      expect(seen).toEqual([[action, state]]);
    });
  });

  describe('cancel', () => {
    it('drops the requests still in flight', async () => {
      const { actions, out } = harness(
        buildEpic(
          TYPE,
          () => new Promise((resolve) => setTimeout(resolve, 20)),
        ),
      );

      actions.next({ type: TYPE });
      actions.next({ type: cancelType(TYPE) });
      await new Promise((resolve) => setTimeout(resolve, 40));

      expect(out).toEqual([]);
    });

    it('does not affect a request made afterwards', async () => {
      const { actions, out } = harness(
        buildEpic(TYPE, () => Promise.resolve(1)),
      );

      actions.next({ type: cancelType(TYPE) });
      actions.next({ type: TYPE });
      await settle();

      expect(out.map((a) => a.type)).toEqual(['TEST_SUCCESS']);
    });
  });

  describe('override', () => {
    // each call resolves after the delay given by its action
    const slowFetch = (action) =>
      new Promise((resolve) => setTimeout(() => resolve(action.id), action.ms));

    it('runs requests concurrently by default', async () => {
      const { actions, out } = harness(buildEpic(TYPE, slowFetch));

      actions.next({ type: TYPE, id: 'a', ms: 30 });
      actions.next({ type: TYPE, id: 'b', ms: 5 });
      await new Promise((resolve) => setTimeout(resolve, 60));

      expect(out.map((a) => a.payload)).toEqual(['b', 'a']);
    });

    it('keeps only the latest request when override is true', async () => {
      const { actions, out } = harness(
        buildEpic(TYPE, slowFetch, { override: true }),
      );

      actions.next({ type: TYPE, id: 'a', ms: 30 });
      actions.next({ type: TYPE, id: 'b', ms: 5 });
      await new Promise((resolve) => setTimeout(resolve, 60));

      expect(out.map((a) => a.payload)).toEqual(['b']);
    });
  });
});
