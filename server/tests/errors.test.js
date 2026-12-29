/**
 * @file Unit tests for AppError and all operational error subclasses.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { HTTP_STATUS } from "../src/constants/index.js";
import {
    AppError,
    BadRequestError,
    ConflictError,
    ForbiddenError,
    InternalServerError,
    NotFoundError,
    TooManyRequestsError,
    UnauthenticatedError,
} from "../src/errors/index.js";

const errorCases = [
    {
        name: "AppError",
        ErrorClass: AppError,
        statusCode: HTTP_STATUS.INTERNAL_SERVER_ERROR,
        code: "INTERNAL_SERVER_ERROR",
        message: "Internal Server Error",
    },
    {
        name: "BadRequestError",
        ErrorClass: BadRequestError,
        statusCode: HTTP_STATUS.BAD_REQUEST,
        code: "BAD_REQUEST_ERROR",
        message: "Bad request error",
    },
    {
        name: "UnauthenticatedError",
        ErrorClass: UnauthenticatedError,
        statusCode: HTTP_STATUS.UNAUTHENTICATED,
        code: "UNAUTHENTICATED_ERROR",
        message: "Unauthenticated Error",
    },
    {
        name: "ForbiddenError",
        ErrorClass: ForbiddenError,
        statusCode: HTTP_STATUS.FORBIDDEN,
        code: "FORBIDDEN_ERROR",
        message: "Forbidden Error",
    },
    {
        name: "NotFoundError",
        ErrorClass: NotFoundError,
        statusCode: HTTP_STATUS.NOT_FOUND,
        code: "NOT_FOUND_ERROR",
        message: "Not Found Error",
    },
    {
        name: "ConflictError",
        ErrorClass: ConflictError,
        statusCode: HTTP_STATUS.CONFLICT,
        code: "CONFLICT_ERROR",
        message: "Conflict Error",
    },
    {
        name: "TooManyRequestsError",
        ErrorClass: TooManyRequestsError,
        statusCode: HTTP_STATUS.TOO_MANY_REQUESTS,
        code: "TOO_MANY_REQUESTS_ERROR",
        message: "Too Many Requests Error",
    },
    {
        name: "InternalServerError",
        ErrorClass: InternalServerError,
        statusCode: HTTP_STATUS.INTERNAL_SERVER_ERROR,
        code: "INTERNAL_SERVER_ERROR",
        message: "Internal Server Error",
    },
];

describe("Operational error classes", () => {
    for (const { name, ErrorClass, statusCode, code, message } of errorCases) {
        it(`${name} sets expected defaults and inheritance`, () => {
            const err = new ErrorClass();
            assert.ok(err instanceof Error);
            assert.ok(err instanceof AppError);
            assert.ok(err instanceof ErrorClass);
            assert.equal(err.name, name);
            assert.equal(err.message, message);
            assert.equal(err.code, code);
            assert.equal(err.statusCode, statusCode);
            assert.equal(err.details, null);
            assert.equal(err.isOperational, true);
            assert.equal(typeof err.stack, "string");
        });

        it(`${name} accepts custom message, code, and details`, () => {
            const details = { field: "email" };
            const err = new ErrorClass({
                message: "Custom failure",
                code: "CUSTOM_CODE",
                details,
            });
            assert.equal(err.message, "Custom failure");
            assert.equal(err.code, "CUSTOM_CODE");
            assert.deepEqual(err.details, details);
            assert.equal(err.statusCode, statusCode);
        });
    }

    it("AppError accepts a custom statusCode", () => {
        const err = new AppError({
            message: "Created conflict",
            code: "CUSTOM_409",
            statusCode: HTTP_STATUS.CONFLICT,
        });
        assert.equal(err.statusCode, HTTP_STATUS.CONFLICT);
    });
});
