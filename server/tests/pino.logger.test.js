/**
 * @file Unit tests for Pino structured loggers, redaction, and file transport.
 */
import { describe, it, after } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const loggerUrl = new URL("../src/logger/pino.logger.js", import.meta.url).href;
const cwd = fileURLToPath(new URL("../../", import.meta.url));
const tempDirs = [];

const createTempLogDir = () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "hometeacher-logs-"));
    tempDirs.push(dir);
    return dir;
};

after(() => {
    for (const dir of tempDirs) {
        fs.rmSync(dir, { recursive: true, force: true });
    }
});

/**
 * Runs a snippet against `pino.logger.js` in an isolated child process
 * so `config` and worker-thread transports are cleanly initialized and flushed.
 */
const runLoggerScript = (envOverrides, scriptBody) => {
    const script = `
        import { systemLogger, auditLogger, accessLogger, loggers } from ${JSON.stringify(loggerUrl)};
        ${scriptBody}
    `;
    return execFileSync(process.execPath, ["--input-type=module", "-e", script], {
        cwd,
        env: { ...process.env, ...envOverrides },
        encoding: "utf8",
        stdio: ["ignore", "pipe", "pipe"],
    });
};

describe("pino.logger", () => {
    it("exports systemLogger, auditLogger, accessLogger, and loggers bundle", async () => {
        const { systemLogger, auditLogger, accessLogger, loggers } = await import(
            "../src/logger/pino.logger.js"
        );
        assert.equal(typeof systemLogger.info, "function");
        assert.equal(typeof auditLogger.info, "function");
        assert.equal(typeof accessLogger.info, "function");
        assert.deepEqual(Object.keys(loggers), ["systemLogger", "auditLogger", "accessLogger"]);
    });

    it("uses silent level in test mode and debug/info levels in development/production", () => {
        const testLogDir = createTempLogDir();
        const levelsRaw = runLoggerScript(
            { NODE_ENV: "test", LOG_DIRECTORY: testLogDir },
            `console.log(JSON.stringify({
                system: systemLogger.level,
                audit: auditLogger.level,
                access: accessLogger.level
            }));`
        );
        const testLevels = JSON.parse(levelsRaw.trim().split(/\r?\n/).pop());
        assert.deepEqual(testLevels, {
            system: "silent",
            audit: "silent",
            access: "silent",
        });

        const prodLogDir = createTempLogDir();
        const prodLevelsRaw = runLoggerScript(
            { NODE_ENV: "production", LOG_DIRECTORY: prodLogDir },
            `console.log(JSON.stringify({
                system: systemLogger.level,
                audit: auditLogger.level,
                access: accessLogger.level
            }));
            setTimeout(() => process.exit(0), 150);`
        );
        const prodLevels = JSON.parse(prodLevelsRaw.trim().split(/\r?\n/).pop());
        assert.deepEqual(prodLevels, {
            system: "info",
            audit: "info",
            access: "info",
        });
    });

    it("includes service, environment, ISO timestamp, and level_label in log entries", () => {
        const logDir = createTempLogDir();
        runLoggerScript(
            { NODE_ENV: "production", LOG_DIRECTORY: logDir, SERVICE: "HomeTeacher" },
            `
            systemLogger.info({ event: "startup" }, "Server started");
            setTimeout(() => process.exit(0), 400);
            `
        );

        const systemDir = path.join(logDir, "system");
        const infoFile = fs.readdirSync(systemDir).find((f) => f.startsWith("app-info"));
        assert.ok(infoFile, "Expected system/app-info log file to be created");

        const content = fs.readFileSync(path.join(systemDir, infoFile), "utf8").trim();
        const entry = JSON.parse(content.split(/\r?\n/).pop());

        assert.equal(entry.service, "hometeacher");
        assert.equal(entry.environment, "production");
        assert.equal(entry.level_label, "info");
        assert.equal(entry.msg, "Server started");
        assert.equal(entry.event, "startup");
        assert.ok(!Number.isNaN(Date.parse(entry.time)), "Expected valid ISO timestamp");
    });

    it("redacts and removes top-level, nested, and header sensitive fields", () => {
        const logDir = createTempLogDir();
        runLoggerScript(
            { NODE_ENV: "production", LOG_DIRECTORY: logDir },
            `
            auditLogger.info({
                email: "tutor@hometeacher.com",
                password: "PlainTextPassword123",
                token: "jwt-secret-token",
                user: {
                    name: "Kwame",
                    password: "NestedPassword!",
                    apiKey: "sk-live-999"
                },
                body: {
                    role: "tutor",
                    password: "BodyPassword!"
                },
                headers: {
                    authorization: "Bearer secret-jwt",
                    cookie: "session=abc123xyz"
                }
            }, "User login attempt");
            setTimeout(() => process.exit(0), 400);
            `
        );

        const auditDir = path.join(logDir, "audit");
        const auditFile = fs.readdirSync(auditDir).find((f) => f.startsWith("app-audit"));
        assert.ok(auditFile, "Expected audit/app-audit log file to be created");

        const content = fs.readFileSync(path.join(auditDir, auditFile), "utf8").trim();
        const entry = JSON.parse(content.split(/\r?\n/).pop());

        // Safe fields remain intact
        assert.equal(entry.email, "tutor@hometeacher.com");
        assert.equal(entry.user.name, "Kwame");
        assert.equal(entry.body.role, "tutor");

        // Sensitive fields are completely removed (`remove: true`)
        assert.equal("password" in entry, false);
        assert.equal("token" in entry, false);
        assert.equal("password" in entry.user, false);
        assert.equal("apiKey" in entry.user, false);
        assert.equal("password" in entry.body, false);
        assert.equal("authorization" in entry.headers, false);
        assert.equal("cookie" in entry.headers, false);
    });

    it("routes error logs to both system/app-info and system/app-error files", () => {
        const logDir = createTempLogDir();
        runLoggerScript(
            { NODE_ENV: "production", LOG_DIRECTORY: logDir },
            `
            systemLogger.error({ code: "DB_TIMEOUT" }, "Database connection failed");
            setTimeout(() => process.exit(0), 400);
            `
        );

        const systemDir = path.join(logDir, "system");
        const files = fs.readdirSync(systemDir);
        const infoFile = files.find((f) => f.startsWith("app-info"));
        const errorFile = files.find((f) => f.startsWith("app-error"));

        assert.ok(infoFile, "Expected app-info file to exist");
        assert.ok(errorFile, "Expected app-error file to exist");

        const errorContent = fs.readFileSync(path.join(systemDir, errorFile), "utf8").trim();
        const errorEntry = JSON.parse(errorContent.split(/\r?\n/).pop());

        assert.equal(errorEntry.level_label, "error");
        assert.equal(errorEntry.code, "DB_TIMEOUT");
        assert.equal(errorEntry.msg, "Database connection failed");
    });
});
