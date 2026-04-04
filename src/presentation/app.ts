import express, { type Express } from "express";
import { isMongoConnected } from "../infrastructure/database/connection.js";

/** Express application factory (routes and middleware). */
export function createApp(): Express {
  const app = express();

  app.use(express.json());

  app.get("/", (_req, res) => {
    res.status(200).json({
      service: "farmer-data-translate",
      health: "/health",
    });
  });

  app.get("/health", (_req, res) => {
    const mongoOk = isMongoConnected();
    const status = mongoOk ? "ok" : "degraded";
    res.status(mongoOk ? 200 : 503).json({
      status,
      mongodb: mongoOk ? "connected" : "disconnected",
    });
  });

  return app;
}
