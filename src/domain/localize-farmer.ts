import type { LanguageCode } from "./languages.js";
import type {
  FarmerLocalizedRecord,
  FarmerRecord,
  I18nStrings,
} from "./farmer.types.js";

function pickI18n(m: I18nStrings | undefined, lang: LanguageCode): string {
  if (!m) return "";
  const v = m[lang] ?? m.en;
  return v ?? "";
}

export function localizeFarmerRecord(
  f: FarmerRecord,
  lang: LanguageCode,
): FarmerLocalizedRecord {
  return {
    id: f.id,
    phoneNumber: f.phoneNumber,
    farmerName: pickI18n(f.farmerName, lang),
    stateName: pickI18n(f.stateName, lang),
    districtName: pickI18n(f.districtName, lang),
    villageName: pickI18n(f.villageName, lang),
    schemaVersion: f.schemaVersion,
    createdAt: f.createdAt,
    updatedAt: f.updatedAt,
  };
}
