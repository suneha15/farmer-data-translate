import mongoose from "mongoose";
import { SUPPORTED_LANGUAGE_SET } from "../../domain/languages.js";

/** Reject locale keys not in SUPPORTED_LANGUAGES; partial maps are allowed. */
function validateI18nMap(value: unknown): boolean {
  if (value == null || typeof value !== "object") return false;
  const keys =
    value instanceof Map
      ? [...value.keys()]
      : Object.keys(value as Record<string, unknown>);
  return keys.every((k) => typeof k === "string" && SUPPORTED_LANGUAGE_SET.has(k));
}

const i18nMapDef = {
  type: Map,
  of: String,
  required: true,
  validate: {
    validator: validateI18nMap,
    message: "i18n map contains a language code outside SUPPORTED_LANGUAGES",
  },
} as const;

const farmerSchema = new mongoose.Schema(
  {
    phoneNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    farmerName: i18nMapDef,
    stateName: i18nMapDef,
    districtName: i18nMapDef,
    villageName: i18nMapDef,
    schemaVersion: { type: Number, default: 1 },
  },
  { timestamps: true },
);

export type FarmerDocument = mongoose.InferSchemaType<typeof farmerSchema> & {
  _id: mongoose.Types.ObjectId;
};

/** Reuse compiled model under hot reload to avoid OverwriteModelError. */
export const FarmerModel =
  mongoose.models.Farmer ?? mongoose.model("Farmer", farmerSchema);
