/**
 * @file Unit tests for notFoundMiddleware and errorHandlerMiddleware.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import express from "express";
import { HTTP_STATUS } from "../src/constants/index.js";
import { BadRequestError } from "../src/errors/index.js";
import { errorHandlerMiddleware } from "../src/middlewares/errorHandler.middleware.js";
import { notFoundMiddleware } from "../src/middlewares/notFound.middleware.js";

const cwd = fileURLToPath(new URL("../../", import.meta.url));
const errorHandlerUrl = new URL("../src/middlewares/errorHandler.middleware.js", import.meta.url).href;
const expressUrl = new URL("../../node_modules/express/index.js", import.meta.url).href;

const createMockHttp = ({
    accept = "application/json",
    viewEngine,
    originalUrl = "/missing",
    method = "GET",
    headersSent = false,
} = {}) => {
    const req = Object.create(express.request);
    req.headers = { accept };
    req.originalUrl = originalUrl;
    req.method = method;

    const result = { type: null, status: null, body: null, view: null, locals: null };
    const res = {
        headersSent,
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

describe("notFoundMiddleware", () => {
    it("returns a structured JSON 404 response for API clients", () => {
        const { req, res, result } = createMockHttp({
            accept: "application/json",
            originalUrl: "/api/unknown",
            method: "POST",
        });

        notFoundMiddleware(req, res, () => {});

        assert.equal(result.type, "json");
        assert.equal(result.status, HTTP_STATUS.NOT_FOUND);
        assert.deepEqual(result.body, {
            title: "404 404_NOT_FOUND_ERROR",
            message: "The requested resource '/api/unknown' could not be found on the server",
            code: "404_NOT_FOUND_ERROR",
            path: "/api/unknown",
            method: "POST",
            homeUrl: "/",
            success: false,
        });
    });

    it("renders pages/404 for HTML clients when a view engine is configured", () => {
        const { req, res, result } = createMockHttp({
            accept: "text/html",
            viewEngine: "ejs",
            originalUrl: "/nope",
        });

        notFoundMiddleware(req, res, () => {});

        assert.equal(result.type, "html");
        assert.equal(result.view, "pages/404");
        assert.equal(result.locals.homeUrl, "/");
        assert.equal(result.locals.code, "404_NOT_FOUND_ERROR");
    });
});

describe("errorHandlerMiddleware", () => {
    it("delegates to next(error) when headers are already sent", () => {
        const { req, res, result } = createMockHttp({ headersSent: true });
        const err = new Error("Already streaming");
        let forwarded = null;

        errorHandlerMiddleware(err, req, res, (e) => {
            forwarded = e;
        });

        assert.equal(forwarded, err);
        assert.equal(result.type, null);
    });

    it("returns status, code, message, and optional details for operational errors", () => {
        const { req, res, result } = createMockHttp();
        const err = new BadRequestError({ message: "Invalid email", details: { field: "email" } });

        errorHandlerMiddleware(err, req, res, () => {});

        assert.equal(result.status, HTTP_STATUS.BAD_REQUEST);
        assert.equal(result.body.code, "BAD_REQUEST_ERROR");
        assert.equal(result.body.message, "Invalid email");
        assert.deepEqual(result.body.details, { field: "email" });
        assert.equal(result.body.success, false);
        assert.equal(typeof result.body.stack, "string");
    });

    it("falls back to 500 and INTERNAL_SERVER_ERROR if operational error lacks them", () => {
        const { req, res, result } = createMockHttp();
        const err = { isOperational: true, message: "Partial error" };

        errorHandlerMiddleware(err, req, res, () => {});

        assert.equal(result.status, HTTP_STATUS.INTERNAL_SERVER_ERROR);
        assert.equal(result.body.code, "INTERNAL_SERVER_ERROR");
        assert.equal(result.body.message, "Partial error");
        assert.equal(result.body.success, false);
    });

    it("masks non-operational errors behind a generic 500 payload", () => {
        const { req, res, result } = createMockHttp();
        const err = Object.assign(new Error("DB password leak"), { code: "ECONNREFUSED" });

        errorHandlerMiddleware(err, req, res, () => {});

        assert.equal(result.status, HTTP_STATUS.INTERNAL_SERVER_ERROR);
        assert.equal(result.body.code, "INTERNAL_SERVER_ERROR");
        assert.equal(result.body.message, "Something went wrong");
        assert.equal(result.body.success, false);
    });

    it("omits stack traces from JSON responses in production", () => {
        const script = `
            import express from ${JSON.stringify(expressUrl)};
            import { errorHandlerMiddleware } from ${JSON.stringify(errorHandlerUrl)};
            const req = Object.create(express.request);
            req.headers = { accept: "application/json" };
            let payload;
            const res = {
                headersSent: false,
                app: { get: () => undefined },
                status() { return this; },
                json(body) { payload = body; return this; },
            };
            errorHandlerMiddleware(new Error("boom"), req, res, () => {});
            console.log(JSON.stringify(payload));
        `;
        const output = execFileSync(process.execPath, ["--input-type=module", "-e", script], {
            cwd,
            env: { ...process.env, NODE_ENV: "production" },
            encoding: "utf8",
            stdio: ["ignore", "pipe", "pipe"],
        });
        const payload = JSON.parse(output.trim().split(/\r?\n/).pop());
        assert.equal("stack" in payload, false);
        assert.equal(payload.message, "Something went wrong");
        assert.equal(payload.success, false);
    });
});
