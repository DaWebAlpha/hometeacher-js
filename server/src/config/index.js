/**
 * @file Centralized, immutable runtime configuration loaded from environment variables.
 */

import dotenv from "dotenv";
import { toNumber } from "../utils/toNumber.js";
import { validator } from "../utils/validator.js";
import { stringNormalizer } from "../utils/normalizers.js";

dotenv.config();

const {
    PORT,
    NODE_ENV,
    LOG_DIRECTORY,
    SERVICE,
    MONGO_URI,
} = process.env;

const requiredEnvs = {
    MONGO_URI,
};

const nodeEnv = validator(
    NODE_ENV,
    ["development", "test", "production"],
    "development",
    "NODE_ENV"
);

for (const [key, value] of Object.entries(requiredEnvs)) {
    if (nodeEnv !== "test" && (typeof value !== "string" || !value.trim())) {
        throw new Error(`Missing value for ${key}`);
    }
}

/**
 * Validated application configuration.
 * Frozen at startup to prevent accidental runtime mutation.
 *
 * @type {Readonly<{ port: number, nodeEnv: string, isDevelopment: boolean, isProduction: boolean, logDirectory: string, service: string, mongoUri: string }>}
 */
const config = Object.freeze({
    port: toNumber(PORT, 5300),
    nodeEnv,
    isDevelopment: nodeEnv === "development",
    isProduction: nodeEnv === "production",
    logDirectory: stringNormalizer(LOG_DIRECTORY, "logs"),
    service: stringNormalizer(SERVICE, "hometeacher"),
    mongoUri: typeof MONGO_URI === "string" ? MONGO_URI.trim() : "",
});

export { config };
