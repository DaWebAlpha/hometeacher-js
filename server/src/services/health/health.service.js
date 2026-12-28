import { sendResponse } from "../../utils/index.js";
import { HTTP_STATUS } from "../../constants/index.js";

const healthService = (request, response) =>{

    const message = "Server is healthy";
    const uptime = process.uptime();
    const data = {message, uptime};
    const statusCode = HTTP_STATUS.OK;
    const jsonData = {success: true}
    
    return sendResponse(
        request,
        response,
        {
            statusCode,
            data,
            jsonData
        }
    )
}
export { healthService }