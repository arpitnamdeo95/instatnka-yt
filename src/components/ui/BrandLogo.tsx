import React from "react";
import { microgkConfig } from "@/config/microgk";

interface BrandLogoProps {
  variant?: "auto" | "light" | "dark" | "icon";
  className?: string;
}

/**
 * Renders the editorial microGK wordmark & arch icon mark.
 * Brand name is sourced from microgkConfig (single config file).
 */
export function BrandLogo({ variant = "auto", className = "h-8 w-auto" }: BrandLogoProps) {
  if (variant === "icon") {
    return (
      <span
        aria-label={microgkConfig.brandName}
        className={`inline-flex items-center justify-center rounded-2xl bg-[#14382C] text-[#F6F0E3] border border-[#E6A63A]/35 font-serif font-bold tracking-tight select-none ${className}`}
        style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
      >
        <span className="text-[15px] leading-none">
          m<span className="text-[#E6A63A]">G</span>
        </span>
      </span>
    );
  }

  const isDark = variant === "dark";

  return (
    <span
      aria-label={microgkConfig.brandName}
      className={`inline-flex items-center gap-2 select-none ${className}`}
    >
      <span
        className="h-8 w-8 rounded-xl bg-[#14382C] text-[#F6F0E3] border border-[#E6A63A]/40 inline-flex items-center justify-center text-sm font-bold shrink-0"
        style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
      >
        m<span className="text-[#E6A63A]">G</span>
      </span>
      <span
        className={`text-xl font-bold tracking-tight leading-none ${
          isDark ? "text-[#F6F0E3]" : "text-[#14382C] dark:text-[#F6F0E3]"
        }`}
        style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
      >
        <span>{microgkConfig.brandPrefix}</span>
        <span className={isDark ? "text-[#E6A63A]" : "text-[#A54B22] dark:text-[#E6A63A]"}>
          {microgkConfig.brandAccent}
        </span>
      </span>
    </span>
  );
}
