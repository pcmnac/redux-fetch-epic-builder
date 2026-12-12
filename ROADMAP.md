# Roadmap

What is planned, in rough order. It is a statement of intent, not a promise; the [CHANGELOG](CHANGELOG.md) says what has shipped.

## Next

- **8.0.0 and 8.1.0:** the agnostic core on RxJS 6 and 7 (this is the first release of that line).
- **redux-observable 3:** widen the peer range when it is stable, with a CI job for it.

## Later

- **RxJS 8:** when it is released, a decision record and a CI job before widening the range.
- **Retry and timeout options:** only if they stay a few lines on top of `fetch`; today an Observable-returning `fetch` can do both with `retry` and `timeout`.

## Not planned

- A built-in HTTP client beyond `createHttpFetch`, caching, or normalisation of responses. The library wraps your `fetch`; it does
  not replace it.
