/**
 * Centralized brand design tokens for InstantKA.
 * Re-theme the entire site (including 3D scene colors) from this single file.
 */
export const theme = {
  brand: {
    name: "InstantKA",
    taglineEn: "Master Current Affairs & GK for SSC & Railway Exams",
    taglineHi: "SSC और रेलवे परीक्षाओं के लिए करंट अफेयर्स और GK में महारत हासिल करें",
    domain: "https://instantka.com",
    priceInr: 449,
    pricePaise: 44900,
    trialDays: 7,
  },
  colors: {
    navy: "#0A1128",
    navyLight: "#162044",
    violet: "#6366F1",
    violetDark: "#4F46E5",
    teal: "#14B8A6",
    tealDark: "#0D9488",
    amber: "#F59E0B",
    surface: "#F8FAFC",
    surfaceCard: "#FFFFFF",
    textPrimary: "#0F172A",
    textSecondary: "#475569",
    border: "#E2E8F0",
    danger: "#EF4444",
    success: "#10B981",
  },
  fonts: {
    display: "var(--font-outfit), system-ui, sans-serif",
    body: "var(--font-plus-jakarta), system-ui, sans-serif",
  },
} as const;
