import React from "react";
import { brandConfig } from "@/config/brand";

interface BrandLogoProps {
  variant?: "auto" | "light" | "dark" | "icon";
  className?: string;
}

/**
 * Renders the official InstantKA brand logo variants:
 * - "auto": transparent navy/yellow wordmark in Light Mode, dark navy pill in Dark Mode
 * - "light": transparent navy/yellow wordmark
 * - "dark": dark navy pill wordmark
 * - "icon": square ⚡कअ app icon / favicon mark
 */
export function BrandLogo({ variant = "auto", className = "h-8 w-auto" }: BrandLogoProps) {
  if (variant === "icon") {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src="/brand/logo-icon.png"
        alt={brandConfig.name}
        className={`object-contain select-none ${className}`}
      />
    );
  }

  if (variant === "light") {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src="/brand/logo-light.png"
        alt={brandConfig.name}
        className={`object-contain select-none ${className}`}
      />
    );
  }

  if (variant === "dark") {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src="/brand/logo-dark.png"
        alt={brandConfig.name}
        className={`object-contain select-none ${className}`}
      />
    );
  }

  return (
    <span className="inline-flex items-center select-none">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/brand/logo-light.png"
        alt={brandConfig.name}
        className={`object-contain dark:hidden ${className}`}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/brand/logo-dark.png"
        alt={brandConfig.name}
        className={`object-contain hidden dark:block ${className}`}
      />
    </span>
  );
}
