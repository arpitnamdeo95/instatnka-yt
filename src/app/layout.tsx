import type { Metadata } from "next";
import React, { Suspense } from "react";
import { DM_Serif_Display, Plus_Jakarta_Sans, Noto_Serif_Devanagari } from "next/font/google";
import "./globals.css";
import { LocaleProvider } from "@/i18n/LocaleContext";
import { AuthProvider } from "@/lib/auth-context";
import { Header } from "@/components/navigation/Header";
import { MobileBottomNav } from "@/components/navigation/MobileBottomNav";
import { Footer } from "@/components/navigation/Footer";

const dmSerif = DM_Serif_Display({
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-dm-serif",
  subsets: ["latin"],
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  display: "swap",
});

const notoDevanagari = Noto_Serif_Devanagari({
  weight: ["400", "700"],
  variable: "--font-noto-devanagari",
  subsets: ["devanagari"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "InstantKA — Current Affairs & GK Visual Learning (English + Hindi)",
    template: "%s | InstantKA",
  },
  description:
    "Master Current Affairs and GK for SSC CGL, CHSL, NTPC, and Railway exams visually with bilingual quizzes, Leitner flashcards, watermarked PDFs, and full mock tests.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${dmSerif.variable} ${plusJakarta.variable} ${notoDevanagari.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-cream text-ink">
        <AuthProvider>
          <LocaleProvider>
            <Suspense fallback={<div className="h-16" />}>
              <Header />
            </Suspense>
            <main className="flex-1 pb-16 md:pb-0">{children}</main>
            <Suspense fallback={null}>
              <Footer />
            </Suspense>
            <Suspense fallback={null}>
              <MobileBottomNav />
            </Suspense>
          </LocaleProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
