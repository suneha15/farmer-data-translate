import { Router } from "express";
import multer from "multer";
import type { AppServices } from "../../composition/create-services.js";
import {
  CsvParseError,
  UploadFarmersCsvUseCase,
} from "../../application/use-cases/upload-farmers-csv.use-case.js";

const csvUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter(_req, file, cb) {
    const ok = file.originalname.toLowerCase().endsWith(".csv");
    cb(null, ok);
  },
});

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

  router.post(
    "/farmers/upload",
    csvUpload.single("file"),
    async (req, res, next) => {
      try {
        if (!req.file?.buffer) {
          res.status(400).json({
            error:
              'Upload a .csv file using field name "file" (max 5 MB).',
          });
          return;
        }
        const useCase = new UploadFarmersCsvUseCase(
          services.translation,
          services.farmers,
        );
        const result = await useCase.execute(
          req.file.buffer.toString("utf8"),
        );
        res.status(200).json(result);
      } catch (e) {
        if (e instanceof CsvParseError) {
          res.status(400).json({ error: e.message });
          return;
        }
        next(e);
      }
    },
  );

  return router;
}
