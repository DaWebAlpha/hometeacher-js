import { HTTP_STATUS } from "../constants/index.js";

const sendResponse = (
    request,
    response,
    {
        statusCode = HTTP_STATUS.OK,
        view,
        data = {},
        jsonData = {}

    } = {}
) => {
    const hasViewEngine = Boolean(response.app?.get("view engine"));
    const wantsJson = request.accepts(["html", "json"]) === "json";

    if(wantsJson || !view || !hasViewEngine){
        return response.status(statusCode).json({
            ...data,
            ...jsonData,
        })
    }
    return response.render(view, {...data});
}

export { sendResponse };