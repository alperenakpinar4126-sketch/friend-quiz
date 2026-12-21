"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { LOCALES, MESSAGES, type Locale, type Messages } from "@/i18n/messages";

interface LocaleContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: Messages;
  dir: "ltr" | "rtl";
}

const STORAGE_KEY = "quizpop_locale_v1";

const LocaleContext = createContext<LocaleContextValue | null>(null);

function detectInitialLocale(): Locale {
  if (typeof window === "undefined") return "en";
  try {
    const paramLang = new URLSearchParams(window.location.search)
      .get("lang")
      ?.slice(0, 2)
      .toLowerCase() as Locale | undefined;
    if (paramLang && LOCALES.some((l) => l.code === paramLang)) {
      window.localStorage.setItem(STORAGE_KEY, paramLang);
      return paramLang;
    }
  } catch {
    // ignore URL parse errors
  }
  const saved = window.localStorage.getItem(STORAGE_KEY) as Locale | null;
  if (saved && LOCALES.some((l) => l.code === saved)) return saved;
  const nav = (window.navigator.language || "en").slice(0, 2).toLowerCase();
  const match = LOCALES.find((l) => l.code === nav);
  return match ? match.code : "en";
}

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("tr");

  useEffect(() => {
    setLocaleState(detectInitialLocale());
  }, []);

  const dir = useMemo(
    () => LOCALES.find((l) => l.code === locale)?.dir ?? "ltr",
    [locale]
  );

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = dir;
  }, [locale, dir]);

  const setLocale = (next: Locale) => {
    setLocaleState(next);
    window.localStorage.setItem(STORAGE_KEY, next);
  };

  const value = useMemo<LocaleContextValue>(
    () => ({
      locale,
      setLocale,
      t: MESSAGES[locale],
      dir,
    }),
    [locale, dir]
  );

  return (
    <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
  );
}

export function useLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error("useLocale must be used inside LocaleProvider");
  return ctx;
}
