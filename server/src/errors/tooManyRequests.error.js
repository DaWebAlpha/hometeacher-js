import { AppError } from "./app.error.js";
import { HTTP_STATUS } from "../constants/index.js";

class TooManyRequestsError extends AppError{
    constructor({
        message = "Too Many Request Error",
        code = "TOO_MANY_REQUESTS_ERROR",
        details = null,
    } = {}){
        super({
            message,
            code,
            statusCode: HTTP_STATUS.TOO_MANY_REQUESTS,
            details,
        })
    }
}

export {
    TooManyRequestsError
}