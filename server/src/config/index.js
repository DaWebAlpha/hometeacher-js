/**
 * @file Centralized, immutable runtime configuration loaded from environment variables.
 */
import dotenv from "dotenv";
import { toNumber, validator } from "../utils/index.js";

dotenv.config();

const {
    PORT,
    NODE_ENV
} = process.env;

const nodeEnv = validator(
    NODE_ENV,
    ["development", "test", "production"],
    "development",
    "NODE_ENV"
);

/**
 * Validated application configuration.
 * Frozen at startup to prevent accidental runtime mutation.
 *
 * @type {Readonly<{ port: number, nodeEnv: string, isDevelopment: boolean, isProduction: boolean }>}
 */
const config = Object.freeze({
    port: toNumber(PORT, 5300),
    nodeEnv,
    isDevelopment: nodeEnv === "development",
    isProduction: nodeEnv === "production",
});

export { config };