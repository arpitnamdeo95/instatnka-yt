import type { Metadata } from "next";
import React, { Suspense } from "react";
import { DM_Serif_Display, Plus_Jakarta_Sans, Lora, Inter } from "next/font/google";
import "./globals.css";
import { brandConfig } from "@/config/brand";
import { LocaleProvider } from "@/i18n/LocaleContext";
import { AuthProvider } from "@/lib/auth-context";
import { Header } from "@/components/navigation/Header";
import { MobileBottomNav } from "@/components/navigation/MobileBottomNav";
import { Footer } from "@/components/navigation/Footer";
import { SplashIntro } from "@/components/ui/SplashIntro";

const dmSerif = DM_Serif_Display({
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-dm-serif",
  subsets: ["latin"],
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  weight: ["400", "700"],
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  display: "swap",
});

const lora = Lora({
  weight: ["500", "600", "700"],
  variable: "--font-lora",
  subsets: ["latin"],
  display: "swap",
});

const inter = Inter({
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(brandConfig.domain),
  title: {
    default: `${brandConfig.name} — ${brandConfig.course.titleEn}`,
    template: `%s | ${brandConfig.name}`,
  },
  description: `Master ${brandConfig.course.titleEn} with crisp 15-20 minute video lessons and slide-style e-books.`,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="light"
      suppressHydrationWarning
      className={`${dmSerif.variable} ${plusJakarta.variable} ${lora.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-cream text-ink font-sans">
        <AuthProvider>
          <LocaleProvider>
            <Suspense fallback={null}>
              <SplashIntro />
            </Suspense>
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
