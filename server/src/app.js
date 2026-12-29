/**
 * @file Express application instance configuration.
 * Separated from server startup so routes and middleware can be tested
 * without binding to a network port.
 */
import express from "express";
import { router } from "./routes/index.js";

/** Configured Express application instance. */
const app = express();

app.use(router);

export { app };