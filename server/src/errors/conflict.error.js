import { AppError } from "./app.error.js";
import { HTTP_STATUS } from "../constants/index.js";

class ConflictError extends AppError{
    constructor({
        message = "Conflict Error",
        code = "CONFLICT_ERROR",
        details = null
    } = {}){
        super({
            message,
            code,
            statusCode: HTTP_STATUS.CONFLICT,
            details
        })
    }
}

export {
    ConflictError
}