"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, BookOpen, Flame, Trophy, Bookmark } from "lucide-react";
import { useLocale } from "@/i18n/LocaleContext";

export function MobileBottomNav() {
  const pathname = usePathname();
  const { t } = useLocale();

  // Hide on admin routes and inside active timed mock test runner
  if (
    pathname.startsWith("/admin") ||
    (pathname.startsWith("/mock-tests/") && pathname !== "/mock-tests")
  ) {
    return null;
  }

  const items = [
    { href: "/dashboard", label: t("nav.home"), icon: Home },
    { href: "/practice", label: t("nav.classes"), icon: BookOpen },
    { href: "/daily", label: t("nav.daily"), icon: Flame },
    { href: "/mock-tests", label: t("nav.mocks"), icon: Trophy },
    { href: "/saved", label: t("nav.saved"), icon: Bookmark },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed bottom-0 left-0 right-0 z-40 md:hidden bg-white/95 backdrop-blur-md border-t border-slate-200 px-2 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_rgba(0,0,0,0.06)]"
    >
      <div className="flex items-center justify-around h-16">
        {items.map((item) => {
          const active =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(item.href));
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center gap-1 min-w-[56px] py-1.5 rounded-xl transition-colors ${
                active
                  ? "text-[#6366F1] font-semibold"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <Icon className={`h-5 w-5 ${active ? "stroke-[2.5]" : ""}`} />
              <span className="text-[11px] leading-none">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
