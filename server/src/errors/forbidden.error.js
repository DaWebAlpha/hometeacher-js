/**
 * @file HTTP 403 Forbidden operational error.
 */
import { AppError } from "./app.error.js";
import { HTTP_STATUS } from "../constants/index.js";

/**
 * Error raised when an authenticated caller lacks permission for an action.
 */
class ForbiddenError extends AppError {
    /**
     * @param {object} [options] - Error construction options.
     * @param {string} [options.message="Forbidden Error"] - Human-readable error message.
     * @param {string} [options.code="FORBIDDEN_ERROR"] - Machine-readable error identifier.
     * @param {object | null} [options.details=null] - Optional authorization details.
     */
    constructor({
        message = "Forbidden Error",
        code = "FORBIDDEN_ERROR",
        details = null,
    } = {}) {
        super({
            message,
            code,
            statusCode: HTTP_STATUS.FORBIDDEN,
            details,
        });
    }
}

export {
    ForbiddenError
};