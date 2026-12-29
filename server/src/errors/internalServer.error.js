import { AppError } from "./app.error.js";
import { HTTP_STATUS } from "../constants/index.js";

class InternalServerError extends AppError{
    constructor({
        message = "Internal Server Error",
        code = "INTERNAL_SERVER_ERROR",
        details = null
    } = {}){
        super({
            message,
            code,
            statusCode: HTTP_STATUS.INTERNAL_SERVER_ERROR,
            details,
        })
    }
}

export {
    InternalServerError
}