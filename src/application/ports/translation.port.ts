import type { LanguageCode } from "../../domain/languages.js";

/** Outbound port: translate human-readable text between supported locales. */
export interface TranslationPort {
  translateText(
    text: string,
    options: { source: LanguageCode; targets: readonly LanguageCode[] },
  ): Promise<Partial<Record<LanguageCode, string>>>;
}
