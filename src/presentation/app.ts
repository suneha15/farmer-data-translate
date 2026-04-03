import express, { type Express } from "express";

/**
 * HTTP app — presentation layer only for Step 1.
 * Later: mount /api routes, error middleware, CORS, etc.
 */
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
    res.status(200).json({ status: "ok" });
  });

  return app;
}
