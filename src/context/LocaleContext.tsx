import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { enUS } from "../content/en-US";
import { es } from "../content/es";
import { ptBR } from "../content/pt-BR";
import type { LandingPageContent, Locale } from "../types/content";

const STORAGE_KEY = "bwp-locale";
const content: Record<Locale, LandingPageContent> = { "en-US": enUS, "pt-BR": ptBR, es };
type LocaleContextValue = { locale: Locale; setLocale: (locale: Locale) => void; t: LandingPageContent };
const LocaleContext = createContext<LocaleContextValue | null>(null);

function initialLocale(): Locale {
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (stored === "en-US" || stored === "pt-BR" || stored === "es") return stored;
  const browserLanguage = window.navigator.language.toLowerCase();
  if (browserLanguage.startsWith("pt")) return "pt-BR";
  if (browserLanguage.startsWith("es")) return "es";
  return "en-US";
}

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);
  const setLocale = (next: Locale) => { window.localStorage.setItem(STORAGE_KEY, next); setLocaleState(next); };
  useEffect(() => { document.documentElement.lang = locale; }, [locale]);
  const value = useMemo(() => ({ locale, setLocale, t: content[locale] }), [locale]);
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  const value = useContext(LocaleContext);
  if (!value) throw new Error("useLocale must be used within a LocaleProvider");
  return value;
}
