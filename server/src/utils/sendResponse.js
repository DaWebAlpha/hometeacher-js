/**
 * @file Content-negotiated response helper supporting JSON and HTML template rendering.
 */
import { HTTP_STATUS } from "../constants/index.js";

/**
 * Sends a JSON response or renders an HTML view based on the `Accept` header,
 * whether a view name was provided, and whether a view engine is registered.
 *
 * JSON is listed first in `request.accepts` so ambiguous wildcard headers
 * or missing `Accept` headers default to JSON while browsers requesting
 * `text/html` still receive rendered views.
 *
 * @param {import("express").Request} request - Incoming Express request.
 * @param {import("express").Response} response - Express response object.
 * @param {object} [options] - Response payload options.
 * @param {number} [options.statusCode=HTTP_STATUS.OK] - HTTP status code.
 * @param {string} [options.view] - View template name when rendering HTML.
 * @param {Record<string, unknown>} [options.data={}] - Shared data passed to templates and JSON responses.
 * @param {Record<string, unknown>} [options.jsonData={}] - Extra fields merged only into JSON responses.
 * @returns {import("express").Response | void} Express response.
 */
const sendResponse = (
    request,
    response,
    {
        statusCode = HTTP_STATUS.OK,
        view,
        data = {},
        jsonData = {},
    } = {}
) => {
    const hasViewEngine = Boolean(response.app?.get("view engine"));
    const wantsJson = request.accepts(["json", "html"]) !== "html";

    if (wantsJson || !view || !hasViewEngine) {
        return response.status(statusCode).json({
            ...data,
            ...jsonData,
        });
    }

    return response.render(view, { ...data });
};

export { sendResponse };