import type { RequestHandler } from "express";

export const API_KEY_HEADER = "x-api-key";

export function createApiKeyAuth(): RequestHandler {
  const expected = process.env.API_KEY?.trim() ?? "";
  if (!expected) {
    return (_req, _res, next) => {
      next();
    };
  }

  return (req, res, next) => {
    const raw = req.headers[API_KEY_HEADER];
    const received = Array.isArray(raw) ? raw[0] : raw;
    if (!received || received !== expected) {
      res.status(401).json({
        error: "Invalid or missing API key",
        code: "API_KEY_REQUIRED",
      });
      return;
    }
    next();
  };
}
