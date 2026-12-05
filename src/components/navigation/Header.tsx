"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, User, LogOut, Shield } from "lucide-react";
import { brandConfig } from "@/config/brand";
import { useLocale } from "@/i18n/LocaleContext";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/Button";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

export function Header() {
  const { t } = useLocale();
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isExamRunner = pathname.startsWith("/mock-tests/") && pathname !== "/mock-tests";
  const isAppWorkspace =
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/partner");

  if (isExamRunner || isAppWorkspace) return null;

  const navLinks = [
    { href: "/practice", label: t("common.practice"), enabled: true },
    { href: "/dashboard", label: "Dashboard", enabled: true },
    { href: "/daily", label: t("common.dailyQuiz"), enabled: brandConfig.features.quizzesAndMocks },
    { href: "/flashcards", label: t("common.flashcards"), enabled: brandConfig.features.flashcards },
    { href: "/mock-tests", label: t("common.mockTests"), enabled: brandConfig.features.quizzesAndMocks },
  ].filter((item) => item.enabled);

  return (
    <header className="sticky top-0 z-50 w-full bg-cream/95 backdrop-blur-md border-b border-forest/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="inline-flex items-baseline gap-1 select-none group">
          <span className="font-bold tracking-tight leading-none text-2xl text-forest">
            {brandConfig.logoText}
          </span>
          <span className="font-bold text-terracotta leading-none text-2xl">
            {brandConfig.logoMark}
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-6" aria-label="Primary Navigation">
          {navLinks.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-sm font-medium transition-colors ${
                  active ? "text-terracotta font-semibold" : "text-forest/80 hover:text-forest"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <ThemeToggle />
          {user ? (
            <div className="hidden sm:flex items-center gap-2">
              <Link href={user.role === "admin" ? "/admin" : "/dashboard"}>
                <Button variant="outline" size="sm">
                  {user.role === "admin" ? (
                    <Shield className="h-3.5 w-3.5 text-terracotta" />
                  ) : (
                    <User className="h-3.5 w-3.5 text-forest" />
                  )}
                  {user.name.split(" ")[0]}
                </Button>
              </Link>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  logout();
                  router.push("/");
                }}
                aria-label="Log out"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Link
                href="/login"
                className="inline-flex items-center px-3.5 py-2 text-sm font-medium text-forest hover:text-terracotta transition-colors"
              >
                {t("common.login")}
              </Link>
              <Link href="/#buy">
                <Button variant="primary" size="sm">
                  {t("common.buyNow")}
                </Button>
              </Link>
            </div>
          )}

          <button
            type="button"
            className="lg:hidden p-2 rounded-lg text-forest hover:bg-forest/5 cursor-pointer"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-forest/10 bg-cream-2 px-4 py-4 space-y-2">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="block rounded-xl px-3 py-2 text-sm font-semibold text-forest hover:bg-sand"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/login"
            onClick={() => setMobileOpen(false)}
            className="block rounded-xl px-3 py-2 text-sm font-semibold text-terracotta hover:bg-sand"
          >
            {t("common.login")}
          </Link>
        </div>
      )}
    </header>
  );
}
