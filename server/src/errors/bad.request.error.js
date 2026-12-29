/**
 * @file HTTP 400 Bad Request operational error.
 */
import { AppError } from "./app.error.js";
import { HTTP_STATUS } from "../constants/index.js";

/**
 * Error raised when a client sends malformed or invalid request data.
 */
class BadRequestError extends AppError {
    /**
     * @param {object} [options] - Error construction options.
     * @param {string} [options.message="Bad request error"] - Human-readable error message.
     * @param {string} [options.code="BAD_REQUEST_ERROR"] - Machine-readable error identifier.
     * @param {object | null} [options.details=null] - Optional validation or request details.
     */
    constructor({
        message = "Bad request error",
        code = "BAD_REQUEST_ERROR",
        details = null,
    } = {}) {
        super({
            message,
            code,
            statusCode: HTTP_STATUS.BAD_REQUEST,
            details,
        });
    }
}

export {
    BadRequestError
};