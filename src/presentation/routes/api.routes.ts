import { Router } from "express";
import multer from "multer";
import type { AppServices } from "../../composition/create-services.js";
import {
  CsvParseError,
  UploadFarmersCsvUseCase,
} from "../../application/use-cases/upload-farmers-csv.use-case.js";
import { localizeFarmerRecord } from "../../domain/localize-farmer.js";
import {
  isSupportedLanguage,
  SUPPORTED_LANGUAGES,
} from "../../domain/languages.js";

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

  router.get("/farmers", async (req, res, next) => {
    try {
      const raw = req.query.lang;
      const langParam = Array.isArray(raw) ? raw[0] : raw;
      const data = await services.farmers.findAll();

      if (
        langParam !== undefined &&
        langParam !== null &&
        String(langParam).trim() !== ""
      ) {
        const code = String(langParam).trim();
        if (!isSupportedLanguage(code)) {
          res.status(400).json({
            error: `Invalid lang. Use one of: ${SUPPORTED_LANGUAGES.join(", ")}`,
          });
          return;
        }
        const localized = data.map((row) => localizeFarmerRecord(row, code));
        res.json({ data: localized, lang: code });
        return;
      }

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
