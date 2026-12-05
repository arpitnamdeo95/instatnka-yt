"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, BookOpen, User } from "lucide-react";
import { useLocale } from "@/i18n/LocaleContext";

export function MobileBottomNav() {
  const pathname = usePathname();
  const { t } = useLocale();

  // Hide on sales page (has its own sticky Buy Now bar), admin, partner, and active exam runner
  if (
    pathname === "/" ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/partner") ||
    (pathname.startsWith("/mock-tests/") && pathname !== "/mock-tests")
  ) {
    return null;
  }

  const items = [
    { href: "/", label: t("nav.home"), icon: Home },
    { href: "/dashboard", label: "Dashboard", icon: BookOpen },
    { href: "/account", label: t("nav.account"), icon: User },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed bottom-0 left-0 right-0 z-40 md:hidden bg-cream-2/95 backdrop-blur-md border-t border-forest/15 px-2 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_rgba(13,46,32,0.08)]"
    >
      <div className="flex items-center justify-around h-16">
        {items.map((item) => {
          const active =
            pathname === item.href ||
            (item.href !== "/" && pathname.startsWith(item.href));
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center gap-1 min-w-[64px] py-1.5 rounded-xl transition-colors ${
                active
                  ? "text-terracotta font-semibold"
                  : "text-forest/70 hover:text-forest"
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
