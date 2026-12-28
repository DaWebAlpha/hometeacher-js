import express from "express";
import { healthRouter } from "./health/health.route.js";

const router = express.Router();
router.use(healthRouter);

export { router };
