/**
 * @file HTTP 500 Internal Server Error operational error.
 */
import { AppError } from "./app.error.js";
import { HTTP_STATUS } from "../constants/index.js";

/**
 * Error raised for explicit server-side failures handled by the error middleware.
 */
class InternalServerError extends AppError {
    /**
     * @param {object} [options] - Error construction options.
     * @param {string} [options.message="Internal Server Error"] - Human-readable error message.
     * @param {string} [options.code="INTERNAL_SERVER_ERROR"] - Machine-readable error identifier.
     * @param {object | null} [options.details=null] - Optional diagnostic context.
     */
    constructor({
        message = "Internal Server Error",
        code = "INTERNAL_SERVER_ERROR",
        details = null,
    } = {}) {
        super({
            message,
            code,
            statusCode: HTTP_STATUS.INTERNAL_SERVER_ERROR,
            details,
        });
    }
}

export {
    InternalServerError
};