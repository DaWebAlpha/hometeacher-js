/**
 * @file HTTP 404 Not Found operational error.
 */
import { AppError } from "./app.error.js";
import { HTTP_STATUS } from "../constants/index.js";

/**
 * Error raised when a requested resource or endpoint cannot be found.
 */
class NotFoundError extends AppError {
    /**
     * @param {object} [options] - Error construction options.
     * @param {string} [options.message="Not Found Error"] - Human-readable error message.
     * @param {string} [options.code="NOT_FOUND_ERROR"] - Machine-readable error identifier.
     * @param {object | null} [options.details=null] - Optional lookup context.
     */
    constructor({
        message = "Not Found Error",
        code = "NOT_FOUND_ERROR",
        details = null,
    } = {}) {
        super({
            message,
            code,
            statusCode: HTTP_STATUS.NOT_FOUND,
            details,
        });
    }
}

export {
    NotFoundError
};