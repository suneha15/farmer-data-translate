import type { FarmerRecord, I18nStrings } from "../../domain/farmer.types.js";

/** Data required to create or replace a farmer row (maps may be partial). */
export interface FarmerUpsertInput {
  phoneNumber: string;
  farmerName: I18nStrings;
  stateName: I18nStrings;
  districtName: I18nStrings;
  villageName: I18nStrings;
  schemaVersion?: number;
}

/** Outbound port: persistence for farmer documents. */
export interface FarmerRepository {
  upsertByPhoneNumber(input: FarmerUpsertInput): Promise<void>;
  findAll(): Promise<FarmerRecord[]>;
}
