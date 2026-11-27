"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Languages,
  Menu,
  X,
  User,
  LogOut,
  Shield,
} from "lucide-react";
import { useLocale } from "@/i18n/LocaleContext";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/Button";

export function Header() {
  const { t, toggleLocale } = useLocale();
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isExamRunner = pathname.startsWith("/mock-tests/") && pathname !== "/mock-tests";
  const isAppWorkspace = pathname.startsWith("/dashboard") || pathname.startsWith("/admin");

  if (isExamRunner || isAppWorkspace) return null;

  const navLinks = [
    { href: "/practice", label: t("common.practice") },
    { href: "/daily", label: t("common.dailyQuiz") },
    { href: "/flashcards", label: t("common.flashcards") },
    { href: "/mock-tests", label: t("common.mockTests") },
    { href: "/pricing", label: t("common.pricing") },
  ];

  return (
    <header className="sticky top-0 z-50 w-full bg-cream/92 backdrop-blur-md border-b border-forest/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-4">
        <Link href="/" className="inline-flex items-baseline gap-0.5 select-none group">
          <span className="font-serif tracking-tight leading-none text-2xl sm:text-[26px] text-forest">
            instant
          </span>
          <span className="font-devanagari font-bold text-terracotta leading-none text-2xl sm:text-[26px] transition-transform duration-200 group-hover:-translate-y-0.5">
            कअ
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
          <Link
            href="/dashboard"
            className="text-sm font-medium text-forest/80 hover:text-forest transition-colors"
          >
            {t("common.dashboard")}
          </Link>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={toggleLocale}
            type="button"
            aria-label="Toggle language"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-forest/20 bg-cream-2 text-xs font-mono uppercase tracking-wider text-forest hover:border-terracotta transition-colors cursor-pointer"
          >
            <Languages className="w-3.5 h-3.5 text-terracotta" />
            <span>{t("common.language")}</span>
          </button>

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
              <Link href="/login">
                <Button variant="primary" size="sm">
                  Start learning free
                </Button>
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
            className="lg:hidden p-2 rounded-lg border border-forest/15 text-forest hover:bg-cream-2"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-forest/10 bg-cream-2 px-4 py-4 space-y-2 text-forest">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="block rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-cream"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/dashboard"
            onClick={() => setMobileOpen(false)}
            className="block rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-cream"
          >
            {t("common.dashboard")}
          </Link>
          <Link
            href="/admin"
            onClick={() => setMobileOpen(false)}
            className="block rounded-xl px-3 py-2.5 text-sm font-medium text-terracotta hover:bg-cream"
          >
            {t("common.admin")}
          </Link>
          <div className="pt-2">
            <Link href="/login" onClick={() => setMobileOpen(false)}>
              <Button variant="primary" className="w-full">
                {user ? `Signed in (${user.name})` : "Log in / Demo Access"}
              </Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
