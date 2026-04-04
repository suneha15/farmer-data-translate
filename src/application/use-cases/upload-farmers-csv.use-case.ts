import { parse } from "csv-parse/sync";
import type { FarmerRepository } from "../ports/farmer.repository.js";
import type { TranslationPort } from "../ports/translation.port.js";
import type { I18nStrings } from "../../domain/farmer.types.js";
import { TRANSLATION_TARGET_LANGUAGES } from "../../domain/languages.js";

const REQUIRED_COLUMNS = [
  "phone_number",
  "farmer_name",
  "state_name",
  "district_name",
  "village_name",
] as const;

export class CsvParseError extends Error {
  override readonly name = "CsvParseError";
}

export interface UploadFarmersCsvResult {
  summary: {
    totalRows: number;
    processed: number;
    failed: number;
  };
  errors: Array<{
    row: number;
    phoneNumber?: string;
    message: string;
  }>;
}

function cell(row: Record<string, unknown>, key: string): string {
  const v = row[key];
  if (v == null) return "";
  return String(v).trim();
}

async function toI18n(
  translation: TranslationPort,
  english: string,
): Promise<I18nStrings> {
  const en = english.trim();
  if (!en) {
    return { en: "" };
  }
  const rest = await translation.translateText(en, {
    source: "en",
    targets: TRANSLATION_TARGET_LANGUAGES,
  });
  return { en, ...rest };
}

export class UploadFarmersCsvUseCase {
  constructor(
    private readonly translation: TranslationPort,
    private readonly farmers: FarmerRepository,
  ) {}

  async execute(csvText: string): Promise<UploadFarmersCsvResult> {
    let records: Record<string, unknown>[];
    try {
      records = parse(csvText, {
        columns: (header: string[]) =>
          header.map((h) => h.trim().toLowerCase().replace(/\s+/g, "_")),
        skip_empty_lines: true,
        trim: true,
        relax_column_count: true,
        bom: true,
      }) as Record<string, unknown>[];
    } catch (cause) {
      const msg =
        cause instanceof Error ? cause.message : "Could not parse CSV";
      throw new CsvParseError(msg, { cause });
    }

    if (records.length > 0) {
      const sample = records[0];
      for (const col of REQUIRED_COLUMNS) {
        if (!(col in sample)) {
          throw new CsvParseError(
            `Missing required column "${col}" in CSV header`,
          );
        }
      }
    }

    const errors: UploadFarmersCsvResult["errors"] = [];
    let processed = 0;
    let failed = 0;

    for (let i = 0; i < records.length; i++) {
      const row = records[i];
      const rowNumber = i + 2;
      const phoneNumber = cell(row, "phone_number");

      if (!phoneNumber) {
        failed++;
        errors.push({
          row: rowNumber,
          message: "Missing or empty phone_number",
        });
        continue;
      }

      try {
        const [farmerName, stateName, districtName, villageName] =
          await Promise.all([
            toI18n(this.translation, cell(row, "farmer_name")),
            toI18n(this.translation, cell(row, "state_name")),
            toI18n(this.translation, cell(row, "district_name")),
            toI18n(this.translation, cell(row, "village_name")),
          ]);

        await this.farmers.upsertByPhoneNumber({
          phoneNumber,
          farmerName,
          stateName,
          districtName,
          villageName,
        });
        processed++;
      } catch (e) {
        failed++;
        errors.push({
          row: rowNumber,
          phoneNumber,
          message: e instanceof Error ? e.message : String(e),
        });
      }
    }

    return {
      summary: {
        totalRows: records.length,
        processed,
        failed,
      },
      errors,
    };
  }
}
