import { Router } from "express";
import type { AppServices } from "../../composition/create-services.js";

export function createApiRouter(services: AppServices): Router {
  const router = Router();

  router.get("/farmers", async (_req, res, next) => {
    try {
      const data = await services.farmers.findAll();
      res.json({ data });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
