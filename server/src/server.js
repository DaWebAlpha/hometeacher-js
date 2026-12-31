/**
 * @file HTTP server entrypoint.
 * Loads validated runtime configuration and starts listening for requests.
 */
import { app } from "./app.js";
import { config } from "./config/index.js";
import { systemLogger } from "./logger/index.js";

const PORT = config.port;

const startServer = () => {
    app.listen(PORT, () => {
        systemLogger.info(`Listening on PORT: ${PORT}`);
    })
}
startServer();