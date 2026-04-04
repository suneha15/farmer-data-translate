import type { FarmerRecord, I18nStrings } from "../../domain/farmer.types.js";

export interface FarmerUpsertInput {
  phoneNumber: string;
  farmerName: I18nStrings;
  stateName: I18nStrings;
  districtName: I18nStrings;
  villageName: I18nStrings;
  schemaVersion?: number;
}

export interface FarmerRepository {
  upsertByPhoneNumber(input: FarmerUpsertInput): Promise<void>;
  findAll(): Promise<FarmerRecord[]>;
}
