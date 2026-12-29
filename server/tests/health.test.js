/**
 * @file Unit tests for the health service, router, and Express app wiring.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import express from "express";
import { HTTP_STATUS } from "../src/constants/index.js";
import { healthService } from "../src/services/index.js";
import { healthRouter } from "../src/routes/health/health.route.js";
import { app } from "../src/app.js";

describe("health endpoint", () => {
    it("healthService returns HTTP 200 with healthy message, numeric uptime, and success flag", () => {
        const req = Object.create(express.request);
        req.headers = { accept: "application/json" };

        const result = { status: null, body: null };
        const res = {
            app: { get: () => undefined },
            status(code) {
                result.status = code;
                return this;
            },
            json(payload) {
                result.body = payload;
                return this;
            },
        };

        healthService(req, res);

        assert.equal(result.status, HTTP_STATUS.OK);
        assert.equal(result.body.message, "Server is healthy");
        assert.equal(result.body.success, true);
        assert.equal(typeof result.body.uptime, "number");
        assert.ok(result.body.uptime >= 0);
    });

    it("healthRouter registers GET /health", () => {
        const layer = healthRouter.stack.find((entry) => entry.route?.path === "/health");
        assert.ok(layer, "Expected /health route to be registered on healthRouter");
        assert.equal(layer.route.methods.get, true);
    });

    it("app mounts the router stack", () => {
        assert.ok(app.router.stack.length > 0, "Expected app router stack to be non-empty");
    });
});
