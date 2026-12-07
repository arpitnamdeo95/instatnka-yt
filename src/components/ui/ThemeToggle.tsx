"use client";

import React, { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

const THEME_STORAGE_KEY = "instantka_theme_v2";

export function ThemeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === "dark") {
        document.documentElement.setAttribute("data-theme", "dark");
        setDark(true);
      } else {
        document.documentElement.setAttribute("data-theme", "light");
        localStorage.setItem(THEME_STORAGE_KEY, "light");
        setDark(false);
      }
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  const toggle = () => {
    const next = !dark;
    setDark(next);
    if (next) {
      document.documentElement.setAttribute("data-theme", "dark");
      localStorage.setItem(THEME_STORAGE_KEY, "dark");
    } else {
      document.documentElement.setAttribute("data-theme", "light");
      localStorage.setItem(THEME_STORAGE_KEY, "light");
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      title={dark ? "Switch to Light Mode" : "Switch to Dark Mode"}
      className="inline-flex items-center gap-1.5 h-9 px-3 rounded-full border border-black/10 dark:border-white/15 bg-white dark:bg-[#151E32] text-[#181A1F] dark:text-white hover:border-blue-500/40 transition-all cursor-pointer shadow-xs text-xs font-semibold"
    >
      {dark ? (
        <>
          <Sun className="h-3.5 w-3.5 text-amber-400" />
          <span className="hidden sm:inline">Light</span>
        </>
      ) : (
        <>
          <Moon className="h-3.5 w-3.5 text-slate-600" />
          <span className="hidden sm:inline">Dark</span>
        </>
      )}
    </button>
  );
}
