import { createContext, useContext, useMemo, type ReactNode } from "react";
import { materialize, type Protocol } from "../content";
import type { Catalog } from "./catalog";
import type { Locale } from "./detect";
import { en } from "./en";
import { ja } from "./ja";
import { ko } from "./ko";
import { zh } from "./zh";

export const CATALOGS: Record<Locale, Catalog> = { ko, en, ja, zh };

export interface I18nValue {
  locale: Locale;
  catalog: Catalog;
  protocol: Protocol;
  setLocale: (locale: Locale) => void;
}

const I18nContext = createContext<I18nValue | null>(null);

export function I18nProvider({
  locale,
  setLocale,
  children,
}: {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  children: ReactNode;
}) {
  const catalog = CATALOGS[locale];
  const protocol = useMemo(() => materialize(catalog), [catalog]);
  const value = useMemo(
    () => ({ locale, catalog, protocol, setLocale }),
    [locale, catalog, protocol, setLocale],
  );
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const value = useContext(I18nContext);
  if (!value) throw new Error("i18n");
  return value;
}
