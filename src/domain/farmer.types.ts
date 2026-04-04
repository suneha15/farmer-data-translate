import type { LanguageCode } from "./languages.js";

export type I18nStrings = Partial<Record<LanguageCode, string>>;

export interface FarmerFields {
  phoneNumber: string;
  farmerName: I18nStrings;
  stateName: I18nStrings;
  districtName: I18nStrings;
  villageName: I18nStrings;
  schemaVersion: number;
}

export interface FarmerRecord extends FarmerFields {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface FarmerLocalizedRecord {
  id: string;
  phoneNumber: string;
  farmerName: string;
  stateName: string;
  districtName: string;
  villageName: string;
  schemaVersion: number;
  createdAt: Date;
  updatedAt: Date;
}
