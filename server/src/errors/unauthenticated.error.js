import { AppError } from "./app.error.js";
import { HTTP_STATUS } from "../constants/index.js";

class UnauthenticatedError extends AppError{
    constructor({
        message = "Unauthenticated Error",
        code = "UNAUTHENTICATED_ERROR",
    } = {}){
        super({
            message,
            code,
            statusCode: HTTP_STATUS.UNAUTHENTICATED,
            details,
        })
    }
}

export {
    UnauthenticatedError
}