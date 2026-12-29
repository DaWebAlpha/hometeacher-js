import { AppError } from "./app.error.js";
import { HTTP_STATUS } from "../constants/index.js";

class NotFoundError extends AppError{
    constructor({
        message = "Not Found Error",
        code = "NOT_FOUND_ERROR",
        details = null
    } = {}){
        super({
            message,
            code,
            statusCode: HTTP_STATUS.NOT_FOUND,
            details,
        })
    }
}

export {
    NotFoundError
}