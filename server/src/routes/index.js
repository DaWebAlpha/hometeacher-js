/**
 * @file Root Express router aggregating all feature route modules.
 */
import express from "express";
import { healthRouter } from "./health/health.route.js";

/** Top-level router mounted onto the Express application. */
const router = express.Router();
router.use(healthRouter);

export { router };
