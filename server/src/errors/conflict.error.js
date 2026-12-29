import { AppError } from "./app.error.js";
import { HTTP_STATUS } from "../constants/index.js";

class ConflictError extends AppError{
    constructor({
        message = "Conflict Error",
        code = "CONFLICT_ERROR",
    } = {}){
        super({
            message,
            code,
            statusCode: HTTP_STATUS.CONFLICT
        })
    }
}

export {
    ConflictError
}