/** Supported locale codes (including English as CSV source). Used for translation, API validation, and persistence. */
export const SUPPORTED_LANGUAGES = ["en", "hi", "mr", "te", "pa"] as const;

export type LanguageCode = (typeof SUPPORTED_LANGUAGES)[number];

/** Fast membership checks at runtime */
export const SUPPORTED_LANGUAGE_SET = new Set<string>(SUPPORTED_LANGUAGES);

/** Target locales for translation; English is supplied from the CSV. */
export const TRANSLATION_TARGET_LANGUAGES = SUPPORTED_LANGUAGES.filter(
  (code): code is LanguageCode => code !== "en",
);

export function isSupportedLanguage(code: string): code is LanguageCode {
  return SUPPORTED_LANGUAGE_SET.has(code);
}
