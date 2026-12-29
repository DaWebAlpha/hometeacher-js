import { AppError } from "./app.error.js";
import { HTTP_STATUS } from "../constants/index.js";

class ForbiddenError extends AppError{
    constructor({
        message = "Forbidden Error",
        code = "FORBIDDEN_ERROR",
        details = null
    } = {}){
        super({
            message,
            code,
            statusCode: HTTP_STATUS.FORBIDDEN,
            details
        })
    }
}

export {
    ForbiddenError
}