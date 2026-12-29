/**
 * @file HTTP 409 Conflict operational error.
 */
import { AppError } from "./app.error.js";
import { HTTP_STATUS } from "../constants/index.js";

/**
 * Error raised when a request conflicts with the current state of a resource.
 */
class ConflictError extends AppError {
    /**
     * @param {object} [options] - Error construction options.
     * @param {string} [options.message="Conflict Error"] - Human-readable error message.
     * @param {string} [options.code="CONFLICT_ERROR"] - Machine-readable error identifier.
     * @param {object | null} [options.details=null] - Optional conflict details.
     */
    constructor({
        message = "Conflict Error",
        code = "CONFLICT_ERROR",
        details = null,
    } = {}) {
        super({
            message,
            code,
            statusCode: HTTP_STATUS.CONFLICT,
            details,
        });
    }
}

export {
    ConflictError
};