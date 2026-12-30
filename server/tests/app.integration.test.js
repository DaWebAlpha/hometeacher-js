/**
 * @file Integration tests for Express routes, 404 fallback, and global error handling.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import express from "express";
import request from "supertest";
import { app } from "../src/app.js";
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
import { notFoundMiddleware } from "../src/middlewares/notFound.middleware.js";
import { errorHandlerMiddleware } from "../src/middlewares/errorHandler.middleware.js";

const cwd = fileURLToPath(new URL("../../", import.meta.url));
const expressUrl = new URL("../../node_modules/express/index.js", import.meta.url).href;
const supertestUrl = new URL("../../node_modules/supertest/index.js", import.meta.url).href;
const errorHandlerUrl = new URL("../src/middlewares/errorHandler.middleware.js", import.meta.url).href;

describe("App integration (supertest)", () => {
    it("GET /health returns 200 with healthy JSON payload", async () => {
        const res = await request(app).get("/health").set("Accept", "application/json");
        assert.equal(res.status, HTTP_STATUS.OK);
        assert.equal(res.body.message, "Server is healthy");
        assert.equal(res.body.success, true);
        assert.equal(typeof res.body.uptime, "number");
        assert.ok(res.body.uptime >= 0);
    });

    it("unknown routes return structured 404 JSON via notFoundMiddleware", async () => {
        const res = await request(app).get("/api/does-not-exist").set("Accept", "application/json");
        assert.equal(res.status, HTTP_STATUS.NOT_FOUND);
        assert.equal(res.body.success, false);
        assert.equal(res.body.code, "404_NOT_FOUND_ERROR");
        assert.equal(res.body.path, "/api/does-not-exist");
        assert.equal(res.body.method, "GET");
        assert.equal(res.body.homeUrl, "/");
        assert.match(res.body.message, /\/api\/does-not-exist/);
    });

    it("returns exact status, code, message, and optional details for operational AppError subclasses", async () => {
        const testApp = express();
        const errors = [
            ["/400", new BadRequestError({ message: "Invalid payload", details: { field: "email" } }), 400, "BAD_REQUEST_ERROR", { field: "email" }],
            ["/401", new UnauthenticatedError({ message: "Missing token" }), 401, "UNAUTHENTICATED_ERROR", undefined],
            ["/403", new ForbiddenError({ message: "Denied" }), 403, "FORBIDDEN_ERROR", undefined],
            ["/404", new NotFoundError({ message: "Tutor missing", details: { id: 42 } }), 404, "NOT_FOUND_ERROR", { id: 42 }],
            ["/409", new ConflictError({ message: "Duplicate email" }), 409, "CONFLICT_ERROR", undefined],
            ["/429", new TooManyRequestsError({ message: "Slow down" }), 429, "TOO_MANY_REQUESTS_ERROR", undefined],
            ["/500", new InternalServerError({ message: "Service unavailable" }), 500, "INTERNAL_SERVER_ERROR", undefined],
            ["/base", new AppError({ message: "Base error", code: "BASE_ERR", statusCode: 400 }), 400, "BASE_ERR", undefined],
        ];

        for (const [path, err] of errors) {
            testApp.get(path, (_req, _res, next) => next(err));
        }
        testApp.use(notFoundMiddleware);
        testApp.use(errorHandlerMiddleware);

        for (const [path, err, status, code, details] of errors) {
            const res = await request(testApp).get(path).set("Accept", "application/json");
            assert.equal(res.status, status);
            assert.equal(res.body.success, false);
            assert.equal(res.body.code, code);
            assert.equal(res.body.message, err.message);
            if (details !== undefined) {
                assert.deepEqual(res.body.details, details);
            } else {
                assert.equal("details" in res.body, false);
            }
        }
    });

    it("returns 500 with stack trace in development and hides stack in production", () => {
        const runUnhandled = (nodeEnv) => {
            const script = `
                import express from ${JSON.stringify(expressUrl)};
                import request from ${JSON.stringify(supertestUrl)};
                import { errorHandlerMiddleware } from ${JSON.stringify(errorHandlerUrl)};
                const testApp = express();
                testApp.get("/boom", () => {
                    throw new Error("Sensitive internal failure");
                });
                testApp.use(errorHandlerMiddleware);
                const res = await request(testApp).get("/boom").set("Accept", "application/json");
                process.stdout.write("TEST_RESULT:" + JSON.stringify({ status: res.status, body: res.body }) + "\\n");
                setTimeout(() => process.exit(0), 50);
            `;
            const output = execFileSync(process.execPath, ["--input-type=module", "-e", script], {
                cwd,
                env: { ...process.env, NODE_ENV: nodeEnv },
                encoding: "utf8",
                stdio: ["ignore", "pipe", "pipe"],
            });
            const resultLine = output
                .split(/\r?\n/)
                .find((line) => line.startsWith("TEST_RESULT:"));
            return JSON.parse(resultLine.replace("TEST_RESULT:", ""));
        };

        const dev = runUnhandled("development");
        assert.equal(dev.status, HTTP_STATUS.INTERNAL_SERVER_ERROR);
        assert.equal(dev.body.success, false);
        assert.equal(dev.body.code, "INTERNAL_SERVER_ERROR");
        assert.equal(dev.body.message, "Something went wrong");
        assert.equal(typeof dev.body.stack, "string");
        assert.match(dev.body.stack, /Sensitive internal failure/);

        const prod = runUnhandled("production");
        assert.equal(prod.status, HTTP_STATUS.INTERNAL_SERVER_ERROR);
        assert.equal(prod.body.success, false);
        assert.equal(prod.body.code, "INTERNAL_SERVER_ERROR");
        assert.equal(prod.body.message, "Something went wrong");
        assert.equal("stack" in prod.body, false);
    });
});
