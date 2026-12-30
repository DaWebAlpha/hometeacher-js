/**
 * @file Unit tests for runtime configuration loading and validation.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const configUrl = new URL("../src/config/index.js", import.meta.url).href;
const cwd = fileURLToPath(new URL("../../", import.meta.url));

/**
 * Loads `config` in a clean child process so environment overrides stay isolated
 * and `dotenv` does not leak values across test cases.
 *
 * @param {Record<string, string>} envOverrides - Environment variables to inject.
 * @returns {object} Serialized `config` object.
 */
const loadConfigWithEnv = (envOverrides) => {
    const script = `import(${JSON.stringify(configUrl)}).then((m) => console.log(JSON.stringify(m.config)));`;
    const output = execFileSync(process.execPath, ["--input-type=module", "-e", script], {
        cwd,
        env: { ...process.env, ...envOverrides },
        encoding: "utf8",
        stdio: ["ignore", "pipe", "pipe"],
    });
    const lastLine = output.trim().split(/\r?\n/).pop();
    return JSON.parse(lastLine);
};

describe("config", () => {
    it("is frozen at runtime", async () => {
        const { config } = await import("../src/config/index.js");
        assert.equal(Object.isFrozen(config), true);
    });

    it("parses valid PORT and production NODE_ENV values", () => {
        const cfg = loadConfigWithEnv({
            PORT: "8080",
            NODE_ENV: "PRODUCTION",
            LOG_DIRECTORY: "LOGS",
            SERVICE: "HOMETEACHER",
        });
        assert.deepEqual(cfg, {
            port: 8080,
            nodeEnv: "production",
            isDevelopment: false,
            isProduction: true,
            logDirectory: "logs",
            service: "hometeacher",
        });
    });

    it("falls back to default port and development mode for blank values", () => {
        const cfg = loadConfigWithEnv({
            PORT: "   ",
            NODE_ENV: "",
            LOG_DIRECTORY: "   ",
            SERVICE: "  ",
        });
        assert.deepEqual(cfg, {
            port: 5300,
            nodeEnv: "development",
            isDevelopment: true,
            isProduction: false,
            logDirectory: "logs",
            service: "hometeacher",
        });
    });

    it("sets both environment flags to false when NODE_ENV is test", () => {
        const cfg = loadConfigWithEnv({
            PORT: "5300",
            NODE_ENV: "test",
            LOG_DIRECTORY: "",
            SERVICE: "",
        });
        assert.equal(cfg.nodeEnv, "test");
        assert.equal(cfg.isDevelopment, false);
        assert.equal(cfg.isProduction, false);
        assert.equal(cfg.logDirectory, "logs");
        assert.equal(cfg.service, "hometeacher");
    });

    it("fails fast when NODE_ENV is invalid", () => {
        assert.throws(() => {
            loadConfigWithEnv({ NODE_ENV: "staging" });
        });
    });
});
