import type {
  FarmerRepository,
  FarmerUpsertInput,
} from "../../application/ports/farmer.repository.js";
import type { FarmerRecord, I18nStrings } from "../../domain/farmer.types.js";
import type { LanguageCode } from "../../domain/languages.js";
import { FarmerModel } from "./farmer.model.js";

function toMap(i18n: I18nStrings): Map<string, string> {
  const m = new Map<string, string>();
  for (const [k, v] of Object.entries(i18n)) {
    if (v !== undefined && v !== null) m.set(k, String(v));
  }
  return m;
}

function mapOrObjToI18n(value: unknown): I18nStrings {
  if (value == null || typeof value !== "object") return {};
  if (value instanceof Map) {
    const o: I18nStrings = {};
    value.forEach((v, k) => {
      o[k as LanguageCode] = v;
    });
    return o;
  }
  return { ...(value as Record<string, string>) } as I18nStrings;
}

export class MongooseFarmerRepository implements FarmerRepository {
  async upsertByPhoneNumber(input: FarmerUpsertInput): Promise<void> {
    const phoneNumber = input.phoneNumber.trim();
    const setDoc = {
      phoneNumber,
      farmerName: toMap(input.farmerName),
      stateName: toMap(input.stateName),
      districtName: toMap(input.districtName),
      villageName: toMap(input.villageName),
      schemaVersion: input.schemaVersion ?? 1,
    };

    await FarmerModel.findOneAndUpdate(
      { phoneNumber },
      { $set: setDoc },
      { upsert: true, new: true, runValidators: true },
    ).exec();
  }

  async findAll(): Promise<FarmerRecord[]> {
    const docs = await FarmerModel.find().sort({ updatedAt: -1 }).lean().exec();

    return docs.map((d) => {
      const doc = d as unknown as {
        _id: { toString(): string };
        phoneNumber: string;
        farmerName?: unknown;
        stateName?: unknown;
        districtName?: unknown;
        villageName?: unknown;
        schemaVersion?: number;
        createdAt?: Date;
        updatedAt?: Date;
      };

      return {
        id: doc._id.toString(),
        phoneNumber: doc.phoneNumber,
        farmerName: mapOrObjToI18n(doc.farmerName),
        stateName: mapOrObjToI18n(doc.stateName),
        districtName: mapOrObjToI18n(doc.districtName),
        villageName: mapOrObjToI18n(doc.villageName),
        schemaVersion: doc.schemaVersion ?? 1,
        createdAt: doc.createdAt ?? new Date(0),
        updatedAt: doc.updatedAt ?? new Date(0),
      };
    });
  }
}
