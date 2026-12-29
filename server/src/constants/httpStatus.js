/**
 * @file Standard HTTP status codes used across API responses and error classes.
 */

/**
 * Immutable mapping of symbolic HTTP status names to numeric codes.
 *
 * @type {Readonly<Record<string, number>>}
 */
const HTTP_STATUS = Object.freeze({
    OK: 200,
    CREATED: 201,
    BAD_REQUEST: 400,
    UNAUTHENTICATED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    CONFLICT: 409,
    TOO_MANY_REQUESTS: 429,
    INTERNAL_SERVER_ERROR: 500,
});

export { HTTP_STATUS };