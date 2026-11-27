"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  TrainFront,
  Globe,
  Menu,
  X,
  User,
  Sparkles,
  BookOpen,
  Flame,
  Trophy,
} from "lucide-react";
import { useLocale } from "@/i18n/LocaleContext";
import { Button } from "@/components/ui/Button";

export function Header() {
  const { t, toggleLocale } = useLocale();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isHome = pathname === "/";
  const isExamRunner = pathname.startsWith("/mock-tests/") && pathname !== "/mock-tests";
  const isAppWorkspace =
    pathname.startsWith("/dashboard") || pathname.startsWith("/admin");

  if (isExamRunner || isAppWorkspace) return null;

  const navLinks = [
    { href: "/practice", label: t("common.practice"), icon: BookOpen },
    { href: "/daily", label: t("common.dailyQuiz"), icon: Flame },
    { href: "/mock-tests", label: t("common.mockTests"), icon: Trophy },
    { href: "/pricing", label: t("common.pricing"), icon: Sparkles },
  ];

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-colors ${
        isHome
          ? "bg-[#0A1128]/80 text-white backdrop-blur-md border-b border-white/10"
          : "bg-white/90 text-slate-900 backdrop-blur-md border-b border-slate-200/80"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#6366F1] to-[#14B8A6] text-white shadow-sm group-hover:scale-105 transition-transform">
            <TrainFront className="h-5 w-5" />
          </div>
          <span className="font-display text-xl font-bold tracking-tight">
            Instant<span className="text-[#14B8A6]">KA</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3.5 py-2 rounded-xl text-sm font-medium transition-colors ${
                  active
                    ? isHome
                      ? "bg-white/15 text-white"
                      : "bg-indigo-50 text-indigo-700"
                    : isHome
                    ? "text-slate-200 hover:bg-white/10 hover:text-white"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            href="/dashboard"
            className={`px-3.5 py-2 rounded-xl text-sm font-medium transition-colors ${
              pathname === "/dashboard"
                ? isHome
                  ? "bg-white/15 text-white"
                  : "bg-indigo-50 text-indigo-700"
                : isHome
                ? "text-slate-200 hover:bg-white/10 hover:text-white"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            {t("common.dashboard")}
          </Link>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={toggleLocale}
            type="button"
            aria-label="Toggle language"
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              isHome
                ? "bg-white/10 text-white hover:bg-white/20"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <Globe className="h-3.5 w-3.5 text-[#14B8A6]" />
            <span>{t("common.language")}</span>
          </button>

          <Link href="/login" className="hidden sm:block">
            <Button variant={isHome ? "teal" : "primary"} size="sm">
              <User className="h-4 w-4" />
              {t("common.login")}
            </Button>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
            className={`md:hidden rounded-xl p-2 ${
              isHome ? "text-white hover:bg-white/10" : "text-slate-700 hover:bg-slate-100"
            }`}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div
          className={`md:hidden border-t px-4 py-4 space-y-2 ${
            isHome
              ? "bg-[#0A1128] border-white/10 text-white"
              : "bg-white border-slate-200 text-slate-900"
          }`}
        >
          {navLinks.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-indigo-500/10"
              >
                <Icon className="h-4 w-4 text-[#14B8A6]" />
                {item.label}
              </Link>
            );
          })}
          <Link
            href="/dashboard"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-indigo-500/10"
          >
            <User className="h-4 w-4 text-[#6366F1]" />
            {t("common.dashboard")}
          </Link>
          <Link
            href="/admin"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-indigo-500/10"
          >
            <Sparkles className="h-4 w-4 text-amber-500" />
            {t("common.admin")}
          </Link>
          <div className="pt-2">
            <Link href="/login" onClick={() => setMobileOpen(false)}>
              <Button variant="primary" className="w-full">
                {t("common.startFree")}
              </Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
