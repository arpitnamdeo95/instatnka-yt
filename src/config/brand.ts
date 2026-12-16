import { microgkConfig } from "@/config/microgk";

/**
 * White-label Brand, Course & Feature-Flag Configuration.
 * Changing environment variables or microgkConfig restyles and rebrands the platform.
 */
export const brandConfig = {
  name: microgkConfig.brandName,
  domain: (process.env.NEXT_PUBLIC_APP_URL || "https://microgk.in").replace(/\/$/, ""),
  logoText: process.env.NEXT_PUBLIC_LOGO_TEXT || microgkConfig.brandPrefix,
  logoMark: process.env.NEXT_PUBLIC_LOGO_MARK || microgkConfig.brandAccent,
  logoUrl: process.env.NEXT_PUBLIC_LOGO_URL || "",
  supportWhatsapp: process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP || "919000000000",
  supportEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "support@example.com",
  legalBusinessName:
    process.env.NEXT_PUBLIC_LEGAL_BUSINESS_NAME || "Your Academy Pvt. Ltd.",
  gstNumber: process.env.NEXT_PUBLIC_GST_NUMBER || "32AAAAA0000A1Z5",
  course: {
    slug: process.env.NEXT_PUBLIC_COURSE_SLUG || "2026-current-affairs-year-end",
    titleMl:
      process.env.NEXT_PUBLIC_COURSE_TITLE_ML ||
      "2026 കറന്റ് അഫയേഴ്സ് ഇയർ-എൻഡ് കോഴ്സ്", // needs native review
    titleEn:
      process.env.NEXT_PUBLIC_COURSE_TITLE_EN ||
      "2026 Current Affairs Year-End Course",
    defaultPriceInr: Number(process.env.NEXT_PUBLIC_COURSE_PRICE_INR || 499),
    defaultOriginalPriceInr: Number(
      process.env.NEXT_PUBLIC_COURSE_ORIGINAL_PRICE_INR || 1499
    ),
  },
  colors: {
    forest: process.env.NEXT_PUBLIC_COLOR_FOREST || "#142341",
    forestDark: process.env.NEXT_PUBLIC_COLOR_FOREST_DARK || "#0D172B",
    gold: process.env.NEXT_PUBLIC_COLOR_GOLD || "#F5B041",
    crimson: process.env.NEXT_PUBLIC_COLOR_CRIMSON || "#E85D3F",
    cream: process.env.NEXT_PUBLIC_COLOR_CREAM || "#FFFEF7",
  },
  features: {
    flashcards: process.env.NEXT_PUBLIC_FEATURE_FLASHCARDS === "true",
    phoneOtp: process.env.NEXT_PUBLIC_ENABLE_PHONE_OTP === "true",
    quizzesAndMocks: process.env.NEXT_PUBLIC_FEATURE_QUIZZES_MOCKS === "true",
    sequentialUnlock:
      process.env.NEXT_PUBLIC_FEATURE_SEQUENTIAL_UNLOCK === "true",
  },
} as const;
