import type {
  FarmerRepository,
  FarmerUpsertInput,
} from "../../src/application/ports/farmer.repository.js";
import type { TranslationPort } from "../../src/application/ports/translation.port.js";
import type { AppServices } from "../../src/composition/create-services.js";
import type { FarmerRecord } from "../../src/domain/farmer.types.js";
import type { LanguageCode } from "../../src/domain/languages.js";
import { sampleFarmer } from "./sample-farmer.js";

export function createTestServices(options?: {
  farmers?: FarmerRecord[];
  upsertSpy?: (input: FarmerUpsertInput) => void;
}): AppServices {
  const rows = options?.farmers ?? [sampleFarmer];
  const upsertSpy = options?.upsertSpy;

  const farmers: FarmerRepository = {
    async findAll(): Promise<FarmerRecord[]> {
      return rows.map((r) => ({ ...r }));
    },
    async upsertByPhoneNumber(input: FarmerUpsertInput): Promise<void> {
      upsertSpy?.(input);
    },
  };

  const translation: TranslationPort = {
    async translateText(
      text: string,
      _opts: { source: LanguageCode; targets: readonly LanguageCode[] },
    ) {
      if (!text.trim()) {
        return {};
      }
      return { hi: `[hi]${text}`, mr: `[mr]${text}` };
    },
  };

  return { farmers, translation };
}
