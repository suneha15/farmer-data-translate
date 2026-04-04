import type { LanguageCode } from "../../domain/languages.js";

export interface TranslationPort {
  translateText(
    text: string,
    options: { source: LanguageCode; targets: readonly LanguageCode[] },
  ): Promise<Partial<Record<LanguageCode, string>>>;
}
