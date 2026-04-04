import { describe, expect, it } from "@jest/globals";
import { localizeFarmerRecord } from "../src/domain/localize-farmer.js";
import type { FarmerRecord } from "../src/domain/farmer.types.js";
import { sampleFarmer } from "./mocks/sample-farmer.js";

describe("localizeFarmerRecord", () => {
  it("uses requested language when present", () => {
    const row = localizeFarmerRecord(sampleFarmer, "hi");
    expect(row.farmerName).toBe("एलिस");
    expect(row.stateName).toBe("महा");
  });

  it("falls back to English when locale missing", () => {
    const partial: FarmerRecord = {
      ...sampleFarmer,
      farmerName: { en: "OnlyEn" },
    };
    const row = localizeFarmerRecord(partial, "te");
    expect(row.farmerName).toBe("OnlyEn");
  });

  it("returns empty string when no map entry", () => {
    const partial: FarmerRecord = {
      ...sampleFarmer,
      villageName: {},
    };
    const row = localizeFarmerRecord(partial, "hi");
    expect(row.villageName).toBe("");
  });
});
