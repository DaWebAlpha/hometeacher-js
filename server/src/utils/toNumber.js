
/**
 * @file TCP port parsing helper with fallback support.
 */

/**
 * Parses a string into a valid TCP port number (`1`–`65535`).
 * Returns `fallback` when the input is not a non-empty string, is not an integer,
 * or falls outside the valid port range.
 *
 * @param {unknown} value - Raw string value (typically from `process.env`).
 * @param {number} fallback - Default port returned when validation fails.
 * @returns {number} Valid port number or `fallback`.
 */
const toNumber = (value, fallback) => {
    if (typeof value !== "string" || !value.trim()) {
        return fallback;
    }

    const parsed = Number(value);

    return Number.isInteger(parsed) &&
        parsed > 0 &&
        parsed <= 65535
        ? parsed
        : fallback;
};

export { toNumber };