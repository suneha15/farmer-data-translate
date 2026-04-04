import type { FarmerRepository } from "../application/ports/farmer.repository.js";
import type { TranslationPort } from "../application/ports/translation.port.js";
import { MongooseFarmerRepository } from "../infrastructure/persistence/mongoose-farmer.repository.js";
import { GoogleTranslationService } from "../infrastructure/translation/google-translation.service.js";

export interface AppServices {
  translation: TranslationPort;
  farmers: FarmerRepository;
}

/**
 * Wires infrastructure adapters to application ports.
 * Google key may be empty at boot; translateText throws until GOOGLE_TRANSLATE_API_KEY is set.
 */
export function createAppServices(): AppServices {
  const apiKey = process.env.GOOGLE_TRANSLATE_API_KEY?.trim() ?? "";

  return {
    translation: new GoogleTranslationService(apiKey),
    farmers: new MongooseFarmerRepository(),
  };
}
