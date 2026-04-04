export const SUPPORTED_LANGUAGES = ["en", "hi", "mr", "te", "pa"] as const;

export type LanguageCode = (typeof SUPPORTED_LANGUAGES)[number];

export const SUPPORTED_LANGUAGE_SET = new Set<string>(SUPPORTED_LANGUAGES);

export const TRANSLATION_TARGET_LANGUAGES = SUPPORTED_LANGUAGES.filter(
  (code): code is LanguageCode => code !== "en",
);

export function isSupportedLanguage(code: string): code is LanguageCode {
  return SUPPORTED_LANGUAGE_SET.has(code);
}
