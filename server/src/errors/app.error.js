/**
 * @file Base operational error class for predictable HTTP error handling.
 */
import { HTTP_STATUS } from "../constants/index.js";

/**
 * Base class for all operational application errors.
 * Errors marked with `isOperational = true` are safe to expose to API clients
 * via the centralized error-handling middleware.
 */
class AppError extends Error {
    /**
     * @param {object} [options] - Error construction options.
     * @param {string} [options.message="Internal Server Error"] - Human-readable error message.
     * @param {string} [options.code="INTERNAL_SERVER_ERROR"] - Machine-readable error identifier.
     * @param {object | null} [options.details=null] - Optional structured metadata about the error.
     * @param {number} [options.statusCode=HTTP_STATUS.INTERNAL_SERVER_ERROR] - HTTP status code to return.
     */
    constructor({
        message = "Internal Server Error",
        code = "INTERNAL_SERVER_ERROR",
        details = null,
        statusCode = HTTP_STATUS.INTERNAL_SERVER_ERROR,
    } = {}) {
        super(message);
        /** @type {string} */
        this.code = code;
        /** @type {object | null} */
        this.details = details;
        /** @type {number} */
        this.statusCode = statusCode;
        /** Distinguishes expected domain/HTTP errors from unexpected crashes. */
        this.isOperational = true;
        this.name = this.constructor.name;

        // Omit constructor frame so stack traces point directly to the throw site.
        if (Error.captureStackTrace) {
            Error.captureStackTrace(this, this.constructor);
        }
    }
}

export { AppError };