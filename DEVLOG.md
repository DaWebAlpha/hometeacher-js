# Development Log — hometeacher-js

## Milestone #1 — Core Server & Health Endpoint
**Date:** December 28, 2026

- Initialized Node.js / Express 5 API architecture on port `5300`.
- Added HTTP status constants (`HTTP_STATUS`), content-negotiated `sendResponse` helper, modular routing, and `GET /health` liveness endpoint reporting process uptime.

## Milestone #2 — Fail-Fast Config & Unified Error Handling
**Date:** December 29, 2026

- **Fail-Fast Configuration:** Added immutable `config` module (`Object.freeze`) loading `.env` via `dotenv`, validating `PORT` (`1`–`65535`) with `toNumber`, and enforcing allowed `NODE_ENV` values (`development`, `test`, `production`) via case-insensitive `validator`.
- **Unified `AppError` Hierarchy:** Completed `AppError` base class and 7 operational HTTP subclasses (`400`, `401`, `403`, `404`, `409`, `429`, `500`) carrying `code`, `details`, `statusCode`, and `isOperational`.
- **Global Error & 404 Middleware:** Wired `notFoundMiddleware` and `errorHandlerMiddleware` into `server/src/app.js` after all routes. Operational errors return `{ success: false, message, code, details? }` with their exact status code; unexpected errors return `500` with stack traces hidden when `NODE_ENV` is not `"development"`.
- **Documentation & Testing:** Added JSDoc comments across `server/src/`, unit and `supertest` integration tests under `server/tests/` (`node:test` + `node:assert/strict`), and GitHub Actions CI in `.github/workflows/test.yml`.

## Milestone #3 — Structured Logging & Sensitive Data Redaction
**Date:** December 30, 2026

- **Config & Normalization Enhancements:** Added `stringNormalizer` utility and extended frozen `config` with normalized `logDirectory` (default `"logs"`) and `service` (default `"hometeacher"`) identifiers.
- **Sensitive Data Redaction:** Defined frozen `SENSITIVE_FIELDS` allow/deny path patterns (`password`, `token`, `apiKey`, `authorization`, `cookie`, PCI/PII fields, and nested `*.body.*` paths) so credentials and secrets are stripped (`remove: true`) before log serialization.
- **Multi-Stream Rotating Loggers:** Built `systemLogger`, `auditLogger`, and `accessLogger` with `pino` + `pino-roll` daily rotating JSON files (`system/app-info`, `system/app-error`, `audit/app-audit`, `access/app-access`), `pino-pretty` terminal output in development, and silent mode in `test`.
- **Middleware & Startup Integration:** Replaced `console.log` in `server.js` with `systemLogger.info` and wired `systemLogger.warn` / `systemLogger.error` (with serialized `err` stacks) into `notFoundMiddleware` and `errorHandlerMiddleware`, verified across 53 passing unit and integration tests.
