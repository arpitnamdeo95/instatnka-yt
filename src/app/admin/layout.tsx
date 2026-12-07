"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutGrid,
  BookOpen,
  Users,
  UserPlus,
  CreditCard,
  Tag,
  BarChart3,
  ShieldAlert,
  Activity,
  Landmark,
  ArrowLeft,
  ExternalLink,
  LogOut,
} from "lucide-react";
import { brandConfig } from "@/config/brand";
import { useAuth } from "@/lib/auth-context";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

const adminLinks = [
  { href: "/admin", label: "Overview", short: "Home", icon: LayoutGrid },
  { href: "/admin/course", label: "Course & E-Book", short: "Course", icon: BookOpen },
  { href: "/admin/students", label: "Students & Access", short: "Students", icon: Users },
  { href: "/admin/leads", label: "Leads (CSV)", short: "Leads", icon: UserPlus },
  { href: "/admin/payments", label: "Payments", short: "Payments", icon: CreditCard },
  { href: "/admin/coupons", label: "Coupons & Price", short: "Coupons", icon: Tag },
  { href: "/admin/analytics", label: "UTM Attribution", short: "UTM", icon: BarChart3 },
  { href: "/admin/ledger", label: "Partner Ledger", short: "Ledger", icon: Landmark },
  { href: "/admin/security", label: "Security Log", short: "Security", icon: ShieldAlert },
  { href: "/admin/health", label: "Health & Email", short: "Health", icon: Activity },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const currentItem = adminLinks.find((l) => l.href === pathname) || adminLinks[0];
  const initials = (user?.name || "AD")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-[#F4F2FA] dark:bg-[#0E0B1A] text-[#181A1F] dark:text-slate-100 flex flex-col md:flex-row transition-colors">
      {/* Slim Architectural Violet-Identity Icon Rail (Desktop) */}
      <aside className="hidden md:flex md:w-[92px] flex-col items-center justify-between py-5 bg-[#F4F2FA] dark:bg-[#0E0B1A] border-r border-violet-950/[0.07] dark:border-white/[0.07] sticky top-0 h-screen shrink-0 z-30">
        {/* Top-Left Corner Brand Emblem */}
        <Link href="/admin" className="flex flex-col items-center gap-1 group">
          <span className="h-11 w-11 rounded-2xl bg-gradient-to-br from-[#6D28D9] to-[#4F46E5] text-white shadow-[0_8px_20px_-4px_rgba(109,40,217,0.5)] flex items-center justify-center font-serif font-black text-base group-hover:scale-105 transition-transform">
            {brandConfig.logoMark}
          </span>
          <span className="text-[10px] font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">
            Admin
          </span>
        </Link>

        {/* Scrollable Center Navigation Icons with Labels */}
        <nav className="flex flex-col items-center gap-1.5 overflow-y-auto py-2 px-1 w-full no-scrollbar">
          {adminLinks.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                title={item.label}
                className="flex flex-col items-center gap-0.5 group w-full"
              >
                <span
                  className={`h-9 w-9 rounded-2xl flex items-center justify-center transition-all duration-200 ${
                    active
                      ? "bg-[#6D28D9] text-white shadow-[0_8px_18px_-4px_rgba(109,40,217,0.55)] scale-105"
                      : "text-slate-500 dark:text-slate-400 group-hover:bg-white dark:group-hover:bg-white/10 group-hover:text-violet-700 dark:group-hover:text-white"
                  }`}
                >
                  <Icon className="h-[17px] w-[17px]" />
                </span>
                <span
                  className={`text-[9px] font-semibold ${
                    active
                      ? "text-violet-700 dark:text-violet-300 font-bold"
                      : "text-slate-500 dark:text-slate-400"
                  }`}
                >
                  {item.short}
                </span>
              </Link>
            );
          })}
        </nav>

        {/* Bottom-Left Corner: Glowing 3D Violet Student App Switcher Orb */}
        <Link
          href="/dashboard"
          title="Switch to Student Dashboard"
          className="flex flex-col items-center gap-1 group"
        >
          <span className="relative h-11 w-11 rounded-full flex items-center justify-center">
            <span
              aria-hidden="true"
              className="absolute inset-0 rounded-full bg-gradient-to-tr from-violet-600 via-fuchsia-500 to-indigo-400 blur-md opacity-70 group-hover:opacity-100 transition-opacity"
            />
            <span className="relative h-10 w-10 rounded-full bg-gradient-to-br from-[#6D28D9] to-[#A855F7] text-white font-bold text-[11px] flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
              <ArrowLeft className="h-4 w-4" />
            </span>
          </span>
          <span className="text-[10px] font-bold text-violet-700 dark:text-violet-300">App</span>
        </Link>
      </aside>

      {/* Main Bento Shell */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 bg-[#F4F2FA]/90 dark:bg-[#0E0B1A]/90 backdrop-blur-xl border-b border-violet-950/[0.06] dark:border-white/[0.06]">
          <div className="h-16 px-4 sm:px-8 flex items-center justify-between gap-4 max-w-[1440px] mx-auto w-full">
            <div className="flex items-center gap-3 min-w-0">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
              <h2 className="text-lg font-bold tracking-tight text-[#181A1F] dark:text-white truncate">
                {currentItem.label}
              </h2>
              <span className="hidden sm:inline-flex items-center rounded-full bg-violet-600/10 text-violet-700 dark:text-violet-300 px-2.5 py-0.5 text-[11px] font-semibold">
                Executive Console
              </span>
            </div>

            <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
              <Link
                href="/"
                className="hidden lg:inline-flex items-center gap-1.5 rounded-full bg-white dark:bg-[#161229] border border-violet-950/10 dark:border-white/10 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-violet-500 transition-colors shadow-xs"
              >
                Live Site <ExternalLink className="h-3 w-3" />
              </Link>

              <Link
                href="/dashboard"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-violet-600 text-white px-3.5 py-1.5 text-xs font-semibold hover:bg-violet-700 transition-colors shadow-xs"
              >
                Student View
              </Link>

              <ThemeToggle />

              {user && (
                <span className="hidden md:inline-flex items-center gap-2 h-9 pl-1.5 pr-3 rounded-full bg-white dark:bg-[#161229] border border-violet-950/10 dark:border-white/10 shadow-xs">
                  <span className="h-6 w-6 rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 text-white text-[10px] font-bold flex items-center justify-center">
                    {initials}
                  </span>
                  <span className="text-xs font-semibold text-[#181A1F] dark:text-white">
                    {user.name.split(" ")[0]}
                  </span>
                </span>
              )}

              <button
                type="button"
                onClick={async () => {
                  await logout();
                  window.location.assign("/login");
                }}
                title="Sign Out"
                className="inline-flex items-center justify-center h-9 w-9 rounded-full bg-white dark:bg-[#161229] border border-violet-950/10 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer shadow-xs"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Mobile Horizontal Pills */}
          <div className="md:hidden flex items-center gap-1.5 overflow-x-auto px-4 pb-3">
            {adminLinks.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap ${
                    active
                      ? "bg-[#6D28D9] text-white"
                      : "bg-white dark:bg-[#161229] text-slate-600 dark:text-slate-300 border border-black/[0.05]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.short}
                </Link>
              );
            })}
          </div>
        </header>

        <div className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto overflow-x-auto">
          {children}
        </div>
      </div>
    </div>
  );
}
