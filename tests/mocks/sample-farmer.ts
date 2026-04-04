import type { FarmerRecord } from "../../src/domain/farmer.types.js";

const t = new Date("2026-01-01T00:00:00.000Z");

export const sampleFarmer: FarmerRecord = {
  id: "507f1f77bcf86cd799439011",
  phoneNumber: "+91999111222",
  farmerName: { en: "Alice", hi: "एलिस" },
  stateName: { en: "MH", hi: "महा" },
  districtName: { en: "Pune", hi: "पुणे" },
  villageName: { en: "V1", hi: "गाँव1" },
  schemaVersion: 1,
  createdAt: t,
  updatedAt: t,
};
