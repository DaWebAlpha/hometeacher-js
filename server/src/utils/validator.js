/**
 * @file Case-insensitive allowlist validator for configuration and input values.
 */

/**
 * Normalizes a string value and validates it against an allowlist of options.
 * When `entity` is missing or blank after trimming, `replaceMissingEntity` is returned.
 *
 * @param {unknown} entity - Raw value to normalize and validate.
 * @param {Array<unknown>} container - Non-empty array of allowed values.
 * @param {string} replaceMissingEntity - Default value returned when `entity` is empty.
 * @param {string} requiredEntity - Field name used in error messages.
 * @returns {string} Lowercased, trimmed valid value or `replaceMissingEntity`.
 * @throws {Error} When `container` is not a non-empty array or `entity` is not allowed.
 */
const validator = (entity, container, replaceMissingEntity, requiredEntity) => {
    if (!Array.isArray(container) || container.length === 0) {
        throw new Error(`${requiredEntity || "Container"} options must be a non-empty array`);
    }

    const normalizedEntity = String(entity ?? "").trim().toLowerCase();
    const newContainer = container.map((item) =>
        String(item ?? "").trim().toLowerCase()
    );

    if (!normalizedEntity) {
        return replaceMissingEntity;
    }

    if (!newContainer.includes(normalizedEntity)) {
        throw new Error(`${requiredEntity} must be one of ${container.join(", ")}`);
    }

    return normalizedEntity;
};

export { validator };
