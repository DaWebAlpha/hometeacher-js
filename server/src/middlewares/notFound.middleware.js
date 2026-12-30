/**
 * @file Fallback middleware for unmatched HTTP routes (404 Not Found).
 */
import { HTTP_STATUS } from "../constants/index.js";
import { sendResponse } from "../utils/index.js";
import { systemLogger } from "../logger/index.js";

/**
 * Responds to requests that did not match any registered route.
 * Renders `pages/404` for HTML clients when a view engine is configured,
 * or returns a structured JSON 404 payload otherwise.
 *
 * @param {import("express").Request} request - Incoming Express request.
 * @param {import("express").Response} response - Express response object.
 * @param {import("express").NextFunction} next - Express continuation callback (unused).
 * @returns {import("express").Response | void} 404 response.
 */
const notFoundMiddleware = (request, response, next) => {
    const path = request.originalUrl;
    const method = request.method;
    const statusCode = HTTP_STATUS.NOT_FOUND;
    const message = `The requested resource '${path}' could not be found on the server`;
    const code = "404_NOT_FOUND_ERROR";
    const homeUrl = "/";

    systemLogger.warn(
        {
            statusCode,
            code,
            path,
            method,
        },
        message
    );

    return sendResponse(request, response, {
        statusCode,
        view: "pages/404",
        data: {
            title: `${code}`,
            message,
            code,
            path,
            method,
            homeUrl,
        },
        jsonData: {
            success: false,
        },
    });
};

export { notFoundMiddleware };
