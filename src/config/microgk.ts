/**
 * Single source of truth for microGK brand, pricing, limits, and theme tokens.
 * Change `brandName` here to rebrand the entire platform.
 */
export const microgkConfig = {
  brandName: process.env.NEXT_PUBLIC_BRAND_NAME || "microGK",
  brandPrefix: "micro",
  brandAccent: "GK",
  tagline: "Current Affairs 2026",
  defaultModuleSlug: "kerala-jan-2026",
  freeQuestionLimit: 5,
  pricing: {
    fullAccessInr: 99,
    fullAccessDurationLabel: "1 year",
    top500AddonInr: 49,
    top500AddonLabel: "Top 500 PSC LDC questions",
    /** Stays hidden until real Top 500 PSC LDC questions are imported in Admin. */
    top500AddonAvailable: false,
  },
  revisionDays: [3, 7] as const,
  colors: {
    cream: "#F6F0E3",
    cardSoft: "#ECE4D0",
    deepGreen: "#14382C",
    terracotta: "#A54B22",
    warmOrange: "#CC703E",
    gold: "#E6A63A",
    sage: "#A9C4AA",
    blush: "#F5DDD1",
  },
} as const;
