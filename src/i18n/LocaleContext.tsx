"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import ml from "../../messages/ml.json";
import en from "../../messages/en.json";

export type Locale = "ml" | "en" | "hi";
type Messages = typeof ml;

interface LocaleContextValue {
  locale: Locale;
  setLocale: (loc: Locale) => void;
  toggleLocale: () => void;
  t: (path: string) => string;
  messages: Messages;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

const dictionaries: Record<Locale, Messages> = {
  ml,
  en: en as unknown as Messages,
  hi: en as unknown as Messages,
};

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  // English-only site configuration
  const [locale, setLocaleState] = useState<Locale>("en");

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      setLocaleState("en");
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  const setLocale = useCallback((loc: Locale) => {
    setLocaleState(loc);
  }, []);

  const toggleLocale = useCallback(() => {
    setLocale("en");
  }, [setLocale]);

  const t = useCallback(
    (path: string): string => {
      const parts = path.split(".");
      let current: unknown = dictionaries[locale];
      for (const part of parts) {
        if (current && typeof current === "object" && part in current) {
          current = (current as Record<string, unknown>)[part];
        } else {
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
