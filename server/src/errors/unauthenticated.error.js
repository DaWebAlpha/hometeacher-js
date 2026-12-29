/**
 * @file HTTP 401 Unauthenticated operational error.
 */
import { AppError } from "./app.error.js";
import { HTTP_STATUS } from "../constants/index.js";

/**
 * Error raised when a request lacks valid authentication credentials.
 */
class UnauthenticatedError extends AppError {
    /**
     * @param {object} [options] - Error construction options.
     * @param {string} [options.message="Unauthenticated Error"] - Human-readable error message.
     * @param {string} [options.code="UNAUTHENTICATED_ERROR"] - Machine-readable error identifier.
     * @param {object | null} [options.details=null] - Optional authentication context.
     */
    constructor({
        message = "Unauthenticated Error",
        code = "UNAUTHENTICATED_ERROR",
        details = null,
    } = {}) {
        super({
            message,
            code,
            statusCode: HTTP_STATUS.UNAUTHENTICATED,
            details,
        });
    }
}

export {
    UnauthenticatedError
};