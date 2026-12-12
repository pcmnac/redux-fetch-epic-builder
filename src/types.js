// Derived action types. Every request action `X` can be answered by `X_SUCCESS`, `X_ERROR` or `X_INVALID`,
// and an in-flight request can be cancelled by dispatching `X_CANCEL`.
const successType = (type) => `${type}_SUCCESS`;
const errorType = (type) => `${type}_ERROR`;
const invalidType = (type) => `${type}_INVALID`;
const cancelType = (type) => `${type}_CANCEL`;

export { successType, errorType, invalidType, cancelType };
