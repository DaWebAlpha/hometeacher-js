/**
 * @file HTTP server entrypoint.
 * Loads validated runtime configuration and starts listening for requests.
 */
import { app } from "./app.js";
import { config } from "./config/index.js";
import { systemLogger } from "./logger/index.js";
import { connectDatabase } from "./database/index.js";
import { connect } from "mongoose";

const PORT = config.port;

const startServer = async() => {
    try{
        await connectDatabase();
        const server = app.listen(PORT, () => {
            systemLogger.info(`Listening on PORT: ${PORT}`);
        })
    }catch(error){
        systemLogger.error({err: error}, "database connection error");
        process.exit(1);
    }
}
startServer();