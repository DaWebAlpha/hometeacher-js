/**
 * @file HTTP 429 Too Many Requests operational error.
 */
import { AppError } from "./app.error.js";
import { HTTP_STATUS } from "../constants/index.js";

/**
 * Error raised when a client exceeds configured rate limits.
 */
class TooManyRequestsError extends AppError {
    /**
     * @param {object} [options] - Error construction options.
     * @param {string} [options.message="Too Many Requests Error"] - Human-readable error message.
     * @param {string} [options.code="TOO_MANY_REQUESTS_ERROR"] - Machine-readable error identifier.
     * @param {object | null} [options.details=null] - Optional rate-limit details.
     */
    constructor({
        message = "Too Many Requests Error",
        code = "TOO_MANY_REQUESTS_ERROR",
        details = null,
    } = {}) {
        super({
            message,
            code,
            statusCode: HTTP_STATUS.TOO_MANY_REQUESTS,
            details,
        });
    }
}

export {
    TooManyRequestsError
};