/**
 * @file Route definitions for service health checks.
 */
import express from "express";
import { healthService } from "../../services/index.js";

/** Express router exposing the `/health` liveness endpoint. */
const healthRouter = express.Router();

healthRouter.get("/health", healthService);

export { healthRouter };
