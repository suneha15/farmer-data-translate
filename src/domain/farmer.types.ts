import type { LanguageCode } from "./languages.js";

/** Per-field strings per locale; fields may be populated incrementally. */
export type I18nStrings = Partial<Record<LanguageCode, string>>;

export interface FarmerFields {
  phoneNumber: string;
  farmerName: I18nStrings;
  stateName: I18nStrings;
  districtName: I18nStrings;
  villageName: I18nStrings;
  schemaVersion: number;
}

/** Farmer as returned from persistence (includes identity and audit fields). */
export interface FarmerRecord extends FarmerFields {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}
