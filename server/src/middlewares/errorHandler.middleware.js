/**
 * @file Centralized Express error-handling middleware.
 */
import { sendResponse } from "../utils/index.js";
import { HTTP_STATUS } from "../constants/index.js";
import { config } from "../config/index.js";
import { systemLogger } from "../logger/index.js";

/**
 * Handles errors forwarded through Express middleware chains.
 * Exposes message and code only for operational errors; unexpected errors
 * are masked behind a generic HTTP 500 response. Stack traces are included
 * in JSON responses only in development.
 *
 * The four-parameter signature is required for Express to recognize this
 * function as an error-handling middleware.
 *
 * @param {Error & { isOperational?: boolean, code?: string, statusCode?: number, details?: object | null }} error - Thrown or forwarded error.
 * @param {import("express").Request} request - Incoming Express request.
 * @param {import("express").Response} response - Express response object.
 * @param {import("express").NextFunction} next - Express continuation callback.
 * @returns {import("express").Response | void} Formatted error response or delegation to `next`.
 */
const errorHandlerMiddleware = (error, request, response, next) => {
    // Delegate to Express's default handler if response headers are already flushed.
    if (response.headersSent) {
        return next(error);
    }

    const isOperational = error?.isOperational || false;
    const code = isOperational ? (error.code || "INTERNAL_SERVER_ERROR") : "INTERNAL_SERVER_ERROR";
    const statusCode = isOperational && error.statusCode ? error.statusCode : HTTP_STATUS.INTERNAL_SERVER_ERROR;
    const message = isOperational ? error.message : "Something went wrong";
    const details = isOperational && error.details !== null && error.details !== undefined
        ? error.details
        : undefined;

    const logPayload = {
        err: error,
        code,
        statusCode,
        path: request.originalUrl,
        method: request.method,
        ...(details !== undefined && { details }),
    };

    if (isOperational && statusCode < 500) {
        systemLogger.warn(logPayload, error.message || message);
    } else {
        systemLogger.error(logPayload, error?.message || message);
    }

    return sendResponse(
        request,
        response,
        {
            statusCode,
            view: "pages/error",
            data: {
                message,
                code,
                ...(details !== undefined && { details }),
            },
            jsonData: {
                success: false,
                ...(config.isDevelopment && { stack: error?.stack }),
            },
        }
    );
};

export { errorHandlerMiddleware };
