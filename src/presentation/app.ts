import cors from "cors";
import express, { type Express } from "express";
import multer from "multer";
import type { AppServices } from "../composition/create-services.js";
import { isMongoConnected } from "../infrastructure/database/connection.js";
import {
  API_KEY_HEADER,
  createApiKeyAuth,
} from "./middleware/api-key.middleware.js";
import { createApiRouter } from "./routes/api.routes.js";

function isBrowserLocalhostOrigin(origin: string): boolean {
  try {
    const u = new URL(origin);
    return (
      (u.hostname === "localhost" || u.hostname === "127.0.0.1") &&
      (u.protocol === "http:" || u.protocol === "https:")
    );
  } catch {
    return false;
  }
}

export function createApp(services: AppServices): Express {
  const app = express();
  app.locals.services = services;

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin) {
          callback(null, true);
          return;
        }
        callback(null, isBrowserLocalhostOrigin(origin));
      },
      allowedHeaders: ["Content-Type", API_KEY_HEADER],
    }),
  );
  app.use(express.json());

  app.get("/", (_req, res) => {
    res.status(200).json({
      service: "farmer-data-translate",
      health: "/health",
      api: {
        farmers: "GET /api/farmers[?lang=en|hi|mr|te|pa]",
        uploadCsv: "POST /api/farmers/upload (multipart; field name file)",
        auth: "x-api-key header on /api/* when API_KEY env is set",
      },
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

  app.use("/api", createApiKeyAuth(), createApiRouter(services));

  app.use(
    (
      err: unknown,
      _req: express.Request,
      res: express.Response,
      _next: express.NextFunction,
    ) => {
      if (err instanceof multer.MulterError) {
        const message =
          err.code === "LIMIT_FILE_SIZE"
            ? "File too large (max 5 MB)"
            : err.message;
        res.status(400).json({ error: message });
        return;
      }
      console.error(err);
      res.status(500).json({ error: "Internal server error" });
    },
  );

  return app;
}
