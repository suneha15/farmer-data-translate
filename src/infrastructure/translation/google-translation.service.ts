import type { TranslationPort } from "../../application/ports/translation.port.js";
import type { LanguageCode } from "../../domain/languages.js";

type GoogleTranslateV2Response = {
  data?: { translations?: { translatedText?: string }[] };
  error?: { message?: string };
};

/** Google Cloud Translation API v2 (REST) using an API key. */
export class GoogleTranslationService implements TranslationPort {
  constructor(private readonly apiKey: string) {}

  async translateText(
    text: string,
    options: { source: LanguageCode; targets: readonly LanguageCode[] },
  ): Promise<Partial<Record<LanguageCode, string>>> {
    const key = this.apiKey.trim();
    if (!key) {
      throw new Error("GOOGLE_TRANSLATE_API_KEY is not set");
    }

    const { source, targets } = options;
    const out: Partial<Record<LanguageCode, string>> = {};
    const toFetch = targets.filter((t) => t !== source);

    if (!text.trim()) {
      for (const t of toFetch) out[t] = "";
      return out;
    }

    await Promise.all(
      toFetch.map(async (target) => {
        const url = new URL("https://translation.googleapis.com/language/translate/v2");
        url.searchParams.set("key", key);

        const res = await fetch(url.toString(), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            q: text,
            source,
            target,
            format: "text",
          }),
        });

        const json = (await res.json()) as GoogleTranslateV2Response;

        if (!res.ok) {
          const msg = json.error?.message ?? res.statusText;
          throw new Error(`Google Translate API ${res.status}: ${msg}`);
        }

        const translated = json.data?.translations?.[0]?.translatedText ?? "";
        out[target] = translated;
      }),
    );

    return out;
  }
}
