import express from "express";
import { healthService } from "../../services/index.js";

const healthRouter = express.Router();

healthRouter.get("/health", healthService);

export {healthRouter};
