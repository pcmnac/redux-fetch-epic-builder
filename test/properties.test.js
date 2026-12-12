// Property-based tests (fast-check): random inputs instead of hand-picked ones.
import fc from 'fast-check';
import { Subject } from 'rxjs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  buildEpic,
  createHttpFetch,
  invalidType,
  successType,
} from '../src/index.js';

const settle = () => new Promise((resolve) => setTimeout(resolve, 0));
const run = (epic) => {
  const actions = new Subject();
  const out = [];
  epic(actions, { value: {} }).subscribe((a) => out.push(a));
  return { actions, out };
};

describe('buildEpic properties', () => {
  it('answers every action exactly once, with the action as parent', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.array(fc.integer({ min: -50, max: 50 }), { maxLength: 30 }),
        async (numbers) => {
          const epic = buildEpic(
            'P',
            (action) => Promise.resolve(action.n * 2),
            {
              valid: (action) => action.n >= 0,
            },
          );
          const { actions, out } = run(epic);
          for (const n of numbers) actions.next({ type: 'P', n });
          await settle();

          expect(out).toHaveLength(numbers.length);
          for (const a of out) {
            if (a.type === successType('P')) {
              expect(a.payload).toBe(a.parent.n * 2);
              expect(a.parent.n).toBeGreaterThanOrEqual(0);
            } else {
              expect(a.type).toBe(invalidType('P'));
              expect(a.parent.n).toBeLessThan(0);
            }
          }
        },
      ),
    );
  });

  it('ignores actions of other types', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.string().filter((t) => t !== 'P'),
        async (otherType) => {
          const fetch = vi.fn(() => 1);
          const { actions, out } = run(buildEpic('P', fetch));
          actions.next({ type: otherType });
          await settle();
          expect(out).toHaveLength(0);
          expect(fetch).not.toHaveBeenCalled();
        },
      ),
    );
  });

  it('with override only the latest of several concurrent requests answers', async () => {
    await fc.assert(
      fc.asyncProperty(fc.integer({ min: 1, max: 20 }), async (count) => {
        const epic = buildEpic(
          'P',
          (action) =>
            new Promise((resolve) => setTimeout(() => resolve(action.n), 1)),
          { override: true },
        );
        const { actions, out } = run(epic);
        for (let n = 0; n < count; n++) actions.next({ type: 'P', n });
        await new Promise((resolve) => setTimeout(resolve, 10));

        expect(out).toHaveLength(1);
        expect(out[0].payload).toBe(count - 1);
      }),
      { numRuns: 25 },
    );
  });
});

describe('createHttpFetch query properties', () => {
  afterEach(() => vi.unstubAllGlobals());

  const scalar = fc.oneof(
    fc.string(),
    fc.integer(),
    fc.boolean(),
    fc.constant(null),
    fc.constant(undefined),
  );
  const query = fc.dictionary(
    fc.string({ minLength: 1 }).filter((k) => k !== '__proto__'),
    fc.oneof(scalar, fc.array(scalar, { maxLength: 4 })),
  );

  it('round-trips through URLSearchParams: arrays repeat the key, null and undefined are skipped', async () => {
    await fc.assert(
      fc.asyncProperty(query, async (q) => {
        const fetchMock = vi.fn(() =>
          Promise.resolve({
            ok: true,
            status: 200,
            json: () => Promise.resolve({}),
          }),
        );
        vi.stubGlobal('fetch', fetchMock);
        const http = createHttpFetch({ defaultHost: 'https://h.test' });
        await http({ type: 'X', path: '/p', includeJwtToken: false, query: q });

        const url = new URL(fetchMock.mock.calls[0][0]);
        const expected = [];
        for (const [key, value] of Object.entries(q)) {
          for (const item of Array.isArray(value) ? value : [value]) {
            if (item !== undefined && item !== null)
              expected.push([key, String(item)]);
          }
        }
        expect([...url.searchParams.entries()]).toEqual(expected);
        expect(url.origin + url.pathname).toBe('https://h.test/p');
      }),
    );
  });
});
