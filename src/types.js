// Derived action types. A request action `X` is answered by `X_SUCCESS`, `X_ERROR` or `X_INVALID`,
// and an in-flight request is abandoned when `X_CANCEL` is dispatched.

/**
 * @param {string} type
 * @returns {string}
 */
const successType = (type) => `${type}_SUCCESS`;

/**
 * @param {string} type
 * @returns {string}
 */
const errorType = (type) => `${type}_ERROR`;

/**
 * @param {string} type
 * @returns {string}
 */
const invalidType = (type) => `${type}_INVALID`;

/**
 * @param {string} type
 * @returns {string}
 */
const cancelType = (type) => `${type}_CANCEL`;

export { successType, errorType, invalidType, cancelType };
