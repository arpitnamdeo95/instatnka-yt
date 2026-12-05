"use client";

import React, { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

export function ThemeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      const saved = localStorage.getItem("instantka_theme");
      if (saved === "dark") {
        document.documentElement.setAttribute("data-theme", "dark");
        setDark(true);
      }
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  const toggle = () => {
    const next = !dark;
    setDark(next);
    if (next) {
      document.documentElement.setAttribute("data-theme", "dark");
      localStorage.setItem("instantka_theme", "dark");
    } else {
      document.documentElement.removeAttribute("data-theme");
      localStorage.setItem("instantka_theme", "light");
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle dark mode"
      className="inline-flex items-center justify-center h-9 w-9 rounded-full border border-forest/20 bg-cream-2 text-forest hover:border-terracotta transition-colors cursor-pointer"
    >
      {dark ? <Sun className="h-4 w-4 text-gold" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}
