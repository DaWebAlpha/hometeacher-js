import { AppError } from "./app.error.js";
import { HTTP_STATUS } from "../constants/index.js";

class BadRequestError extends AppError{
    constructor({
        message = "Bad request error",
        code = "BAD_REQUEST_ERROR",
    } = {}){
        super({
            message,
            code,
            statusCode: HTTP_STATUS.BAD_REQUEST
        })
    }
}

export {
    BadRequestError
}