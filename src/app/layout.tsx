import type { Metadata } from "next";
import React, { Suspense } from "react";
import { DM_Serif_Display, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { brandConfig } from "@/config/brand";
import { LocaleProvider } from "@/i18n/LocaleContext";
import { AuthProvider } from "@/lib/auth-context";
import { Header } from "@/components/navigation/Header";
import { MobileBottomNav } from "@/components/navigation/MobileBottomNav";
import { Footer } from "@/components/navigation/Footer";
import { StudentSidebar } from "@/components/navigation/StudentSidebar";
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
      className={`${dmSerif.variable} ${plusJakarta.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-cream text-ink font-sans">
        <AuthProvider>
          <LocaleProvider>
            <SplashIntro />
            <Suspense fallback={null}>
              <Header />
            </Suspense>
            <div className="flex-1 flex flex-col md:flex-row min-h-0">
              <Suspense fallback={null}>
                <StudentSidebar />
              </Suspense>
              <main className="flex-1 min-w-0 pb-16 md:pb-0">{children}</main>
            </div>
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
