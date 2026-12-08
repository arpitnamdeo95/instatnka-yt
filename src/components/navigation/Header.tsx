"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, User, LogOut, Shield, Sparkles } from "lucide-react";
import { brandConfig } from "@/config/brand";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/Button";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

export function Header() {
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
    { href: "/course", label: "Course", enabled: true },
    { href: "/dashboard", label: "Dashboard", enabled: true },
    { href: "/blog", label: "Blog", enabled: true },
    { href: "/word-rain", label: "Word Rain", enabled: true },
    { href: "/#buy", label: "Enroll", enabled: true },
  ].filter((item) => item.enabled);

  return (
    <header className="sticky top-0 z-50 w-full bg-cream/90 backdrop-blur-xl border-b border-forest/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="inline-flex items-center gap-2 select-none group">
          <span className="h-8 w-8 rounded-xl bg-gradient-to-br from-forest to-[#1E3560] text-gold flex items-center justify-center font-serif font-extrabold text-sm shadow-sm">
            {brandConfig.logoMark}
          </span>
          <span className="inline-flex items-baseline gap-0.5">
            <span className="font-serif font-bold tracking-tight leading-none text-xl text-forest">
              {brandConfig.logoText}
            </span>
            <span className="font-serif font-extrabold text-terracotta leading-none text-xl">
              {brandConfig.logoMark}
            </span>
          </span>
        </Link>

        <nav
          className="hidden lg:flex items-center gap-1 rounded-full bg-cream-2/80 border border-forest/10 px-2 py-1 shadow-xs"
          aria-label="Primary Navigation"
        >
          {navLinks.map((item) => {
            const active =
              item.href !== "/#buy" &&
              (pathname === item.href || pathname.startsWith(item.href + "/"));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition-all ${
                  active
                    ? "bg-forest text-white font-semibold shadow-xs"
                    : "text-forest/80 hover:text-forest hover:bg-forest/5"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 sm:gap-2.5">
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
                onClick={async () => {
                  await logout();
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
                className="inline-flex items-center px-3.5 py-2 text-sm font-semibold text-forest hover:text-terracotta transition-colors"
              >
                Sign In
              </Link>
              <Link href="/#buy">
                <Button variant="primary" size="sm">
                  <Sparkles className="h-3.5 w-3.5" /> Enroll Now
                </Button>
              </Link>
            </div>
          )}

          <button
            type="button"
            className="lg:hidden p-2 rounded-xl text-forest hover:bg-forest/8 cursor-pointer"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-forest/10 bg-cream-2/98 backdrop-blur-xl px-4 py-4 space-y-1.5 shadow-lg">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="block rounded-xl px-3.5 py-2.5 text-sm font-semibold text-forest hover:bg-sand/60"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href={user ? (user.role === "admin" ? "/admin" : "/dashboard") : "/login"}
            onClick={() => setMobileOpen(false)}
            className="block rounded-xl px-3.5 py-2.5 text-sm font-bold text-terracotta hover:bg-sand/60"
          >
            {user ? `Go to ${user.role === "admin" ? "Admin Console" : "Dashboard"}` : "Sign In"}
          </Link>
        </div>
      )}
    </header>
  );
}
