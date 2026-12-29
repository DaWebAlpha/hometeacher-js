/**
 * @file Service handler for reporting API liveness and process uptime.
 */
import { sendResponse } from "../../utils/index.js";
import { HTTP_STATUS } from "../../constants/index.js";

/**
 * Returns HTTP 200 with a health status message and Node.js process uptime.
 *
 * @param {import("express").Request} request - Incoming Express request.
 * @param {import("express").Response} response - Express response object.
 * @returns {import("express").Response | void} Health check response.
 */
const healthService = (request, response) => {
    const message = "Server is healthy";
    const uptime = process.uptime();
    const data = { message, uptime };
    const statusCode = HTTP_STATUS.OK;
    const jsonData = { success: true };

    return sendResponse(
        request,
        response,
        {
            statusCode,
            data,
            jsonData,
        }
    );
};

export { healthService };