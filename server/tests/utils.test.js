/**
 * @file Unit tests for utility helpers: toNumber, validator, and sendResponse.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import express from "express";
import { HTTP_STATUS } from "../src/constants/index.js";
import { sendResponse, toNumber, validator, stringNormalizer } from "../src/utils/index.js";

/**
 * Creates a lightweight Express-compatible request and response pair for
 * testing response helpers without opening a TCP socket.
 *
 * @param {object} [options]
 * @param {string | undefined} [options.accept]
 * @param {string | undefined} [options.viewEngine]
 */
const createMockHttp = ({ accept, viewEngine } = {}) => {
    const req = Object.create(express.request);
    req.headers = accept === undefined ? {} : { accept };

    const result = { type: null, status: null, body: null, view: null, locals: null };
    const res = {
        app: { get: (key) => (key === "view engine" ? viewEngine : undefined) },
        status(code) {
            result.status = code;
            return this;
        },
        json(payload) {
            result.type = "json";
            result.body = payload;
            return this;
        },
        render(view, locals) {
            result.type = "html";
            result.view = view;
            result.locals = locals;
            return this;
        },
    };

    return { req, res, result };
};

describe("toNumber", () => {
    it("parses valid port strings including boundary values", () => {
        assert.equal(toNumber("1", 5300), 1);
        assert.equal(toNumber("5300", 3000), 5300);
        assert.equal(toNumber(" 8080 ", 3000), 8080);
        assert.equal(toNumber("65535", 3000), 65535);
    });

    it("returns fallback for out-of-range, non-integer, blank, or non-string inputs", () => {
        const invalidValues = [
            "0",
            "-1",
            "65536",
            "3.14",
            "abc",
            "",
            "   ",
            null,
            undefined,
            5300,
            {},
        ];
        for (const value of invalidValues) {
            assert.equal(toNumber(value, 5300), 5300);
        }
    });
});

describe("stringNormalizer", () => {
    it("normalizes strings and if string is missing provides a fallback", () => {
        assert.equal(stringNormalizer("LOGS", "logs"), "logs");
        assert.equal(stringNormalizer(null, "LOGS"), "logs");
        assert.equal(stringNormalizer("   ", "fallback"), "fallback");
        assert.equal(stringNormalizer(123, "fallback"), "fallback");
    })
})
describe("validator", () => {
    it("normalizes and matches allowed values case-insensitively", () => {
        assert.equal(
            validator("  DeVeLoPmEnT ", ["development", "TEST", "production"], "development", "NODE_ENV"),
            "development"
        );
        assert.equal(
            validator("TEST", ["development", "Test", "production"], "development", "NODE_ENV"),
            "test"
        );
    });

    it("returns fallback when entity is null, undefined, or whitespace", () => {
        assert.equal(validator(null, ["a", "b"], "a", "FIELD"), "a");
        assert.equal(validator(undefined, ["a", "b"], "b", "FIELD"), "b");
        assert.equal(validator("   ", ["a", "b"], "a", "FIELD"), "a");
    });

    it("throws when entity is not in the allowlist", () => {
        assert.throws(
            () => validator("staging", ["development", "production"], "development", "NODE_ENV"),
            /NODE_ENV must be one of development, production/
        );
    });

    it("throws when container is not a non-empty array", () => {
        assert.throws(() => validator("a", [], "a", "MODE"), /MODE options must be a non-empty array/);
        assert.throws(() => validator("a", "not-an-array", "a", ""), /Container options must be a non-empty array/);
        assert.throws(() => validator("a", null, "a", "MODE"), /MODE options must be a non-empty array/);
    });
});

describe("sendResponse", () => {
    it("negotiates JSON vs HTML accurately across Accept headers", () => {
        const cases = [
            ["*/*", "json"],
            [undefined, "json"],
            ["application/json", "json"],
            ["text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8", "html"],
            ["text/html, application/json;q=0.9", "html"],
            ["text/html;q=0.8, application/json;q=0.9", "json"],
            ["text/html;q=0, */*;q=0.8", "json"],
            ["text/plain", "json"],
            ["application/json, text/html", "json"],
        ];

        for (const [accept, expected] of cases) {
            const { req, res, result } = createMockHttp({ accept, viewEngine: "ejs" });
            sendResponse(req, res, {
                statusCode: HTTP_STATUS.CREATED,
                view: "pages/example",
                data: { message: "hello" },
                jsonData: { success: true },
            });

            assert.equal(result.type, expected, `Accept: ${String(accept)}`);
            if (expected === "json") {
                assert.equal(result.status, HTTP_STATUS.CREATED);
                assert.deepEqual(result.body, { message: "hello", success: true });
            } else {
                assert.equal(result.view, "pages/example");
                assert.deepEqual(result.locals, { message: "hello" });
            }
        }
    });

    it("falls back to JSON when view or view engine is missing", () => {
        const noView = createMockHttp({ accept: "text/html", viewEngine: "ejs" });
        sendResponse(noView.req, noView.res, { data: { ok: 1 }, jsonData: { success: true } });
        assert.equal(noView.result.type, "json");
        assert.equal(noView.result.status, HTTP_STATUS.OK);
        assert.deepEqual(noView.result.body, { ok: 1, success: true });

        const noEngine = createMockHttp({ accept: "text/html" });
        sendResponse(noEngine.req, noEngine.res, { view: "pages/home", data: { ok: 1 } });
        assert.equal(noEngine.result.type, "json");
        assert.equal(noEngine.result.status, HTTP_STATUS.OK);
        assert.deepEqual(noEngine.result.body, { ok: 1 });
    });

    it("lets jsonData override colliding keys from data in JSON mode", () => {
        const { req, res, result } = createMockHttp({ accept: "application/json" });
        sendResponse(req, res, { data: { ok: false, extra: 1 }, jsonData: { ok: true } });
        assert.deepEqual(result.body, { ok: true, extra: 1 });
    });
});
