"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, BookOpen, FileText, LogIn } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

export function MobileBottomNav() {
  const pathname = usePathname();
  const { user } = useAuth();

  if (
    pathname === "/" ||
    pathname.startsWith("/try") ||
    pathname.startsWith("/topics") ||
    pathname.startsWith("/learn") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/partner") ||
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/packs") ||
    pathname.startsWith("/mock-tests") ||
    pathname.startsWith("/daily") ||
    pathname.startsWith("/flashcards") ||
    pathname.startsWith("/word-rain") ||
    pathname.startsWith("/weak-topics") ||
    pathname.startsWith("/account") ||
    (pathname.startsWith("/mock-tests/") && pathname !== "/mock-tests")
  ) {
    return null;
  }

  const items = user
    ? [
      { href: "/", label: "Home", icon: Home },
      { href: "/dashboard", label: "Dashboard", icon: BookOpen },
    ]
    : [
      { href: "/", label: "Home", icon: Home },
      { href: "/blog", label: "Blog", icon: FileText },
      { href: "/login", label: "Sign In", icon: LogIn },
    ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed bottom-0 left-0 right-0 z-40 md:hidden bg-cream-2/95 backdrop-blur-md border-t border-black/10 dark:border-white/10 px-2 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_rgba(15,23,42,0.08)]"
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
              className={`flex flex-col items-center justify-center gap-1 min-w-[64px] py-1.5 rounded-xl transition-colors ${active
                ? "text-[#A54B22] font-semibold"
                : "text-slate-500 hover:text-[#181A1F] dark:hover:text-white"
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
