import { HTTP_STATUS } from "../constants/index.js";

class AppError extends Error{
    constructor({
        message = "Internal Server Error",
        code = "INTERNAL_SERVER_ERROR",
        statusCode = HTTP_STATUS.INTERNAL_SERVER_ERROR,
        details = null
    } = {}){
        super(message);
        this.code = code;
        this.statusCode = statusCode;
        this.isOperational = true;
        this.name = this.constructor.name;
        this.details = details
        if(Error.captureStackTrace){
            Error.captureStackTrace(this, this.constructor);
        }
    }
}

export { AppError };