"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import en from "../../messages/en.json";
import hi from "../../messages/hi.json";

export type Locale = "en" | "hi";
type Messages = typeof en;

interface LocaleContextValue {
  locale: Locale;
  setLocale: (loc: Locale) => void;
  toggleLocale: () => void;
  t: (path: string) => string;
  messages: Messages;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

const dictionaries: Record<Locale, Messages> = { en, hi };

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      const saved = localStorage.getItem("instantka_locale");
      if (saved === "hi" || saved === "en") {
        setLocaleState(saved);
      }
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  const setLocale = useCallback((loc: Locale) => {
    setLocaleState(loc);
    localStorage.setItem("instantka_locale", loc);
    document.cookie = `NEXT_LOCALE=${loc}; path=/; max-age=31536000; SameSite=Lax`;
  }, []);

  const toggleLocale = useCallback(() => {
    setLocale(locale === "en" ? "hi" : "en");
  }, [locale, setLocale]);

  const t = useCallback(
    (path: string): string => {
      const parts = path.split(".");
      let current: unknown = dictionaries[locale];
      for (const part of parts) {
        if (current && typeof current === "object" && part in current) {
          current = (current as Record<string, unknown>)[part];
        } else {
          // Fallback to English
          let fallback: unknown = dictionaries.en;
          for (const fbPart of parts) {
            if (fallback && typeof fallback === "object" && fbPart in fallback) {
              fallback = (fallback as Record<string, unknown>)[fbPart];
            } else {
              return path;
            }
          }
          return typeof fallback === "string" ? fallback : path;
        }
      }
      return typeof current === "string" ? current : path;
    },
    [locale]
  );

  return (
    <LocaleContext.Provider
      value={{
        locale,
        setLocale,
        toggleLocale,
        t,
        messages: dictionaries[locale],
      }}
    >
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale() {
  const ctx = useContext(LocaleContext);
  if (!ctx) {
    throw new Error("useLocale must be used inside LocaleProvider");
  }
  return ctx;
}
