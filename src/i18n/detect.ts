export const LOCALES = ["ko", "en", "ja", "zh"] as const;
export type Locale = (typeof LOCALES)[number];

export const LANG_KEY = "one-day-protocol-lang";

export function isLocale(value: string | null | undefined): value is Locale {
  return value === "ko" || value === "en" || value === "ja" || value === "zh";
}

/** First matching browser language wins. Korean, Japanese, any Chinese, otherwise English. */
export function detectLocale(languages: readonly string[] | undefined | null): Locale {
  for (const raw of languages ?? []) {
    const tag = raw.trim().toLowerCase().replace(/_/g, "-");
    if (!tag) continue;
    const primary = tag.split("-")[0];
    if (primary === "ko") return "ko";
    if (primary === "ja") return "ja";
    if (primary === "zh") return "zh";
  }
  return "en";
}

export function readLocale(
  storage: Pick<Storage, "getItem"> | null,
  languages: readonly string[] | undefined | null,
): Locale {
  const stored = storage?.getItem(LANG_KEY) ?? null;
  if (isLocale(stored)) return stored;
  return detectLocale(languages);
}

export function htmlLang(locale: Locale): string {
  if (locale === "zh") return "zh-Hans";
  return locale;
}
