/**
 * @file Unit tests for HTTP status code constants.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { HTTP_STATUS } from "../src/constants/index.js";

describe("HTTP_STATUS", () => {
    it("exposes the expected standard HTTP status codes", () => {
        assert.deepEqual(HTTP_STATUS, {
            OK: 200,
            CREATED: 201,
            BAD_REQUEST: 400,
            UNAUTHENTICATED: 401,
            FORBIDDEN: 403,
            NOT_FOUND: 404,
            CONFLICT: 409,
            TOO_MANY_REQUESTS: 429,
            INTERNAL_SERVER_ERROR: 500,
        });
    });

    it("is frozen to prevent accidental mutation", () => {
        assert.equal(Object.isFrozen(HTTP_STATUS), true);
        assert.throws(() => {
            HTTP_STATUS.OK = 999;
        }, TypeError);
    });
});
