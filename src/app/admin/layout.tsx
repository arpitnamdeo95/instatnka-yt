"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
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
  Megaphone,
  MessageSquare,
  ExternalLink,
  LogOut,
  GraduationCap,
  HelpCircle,
  ClipboardCheck,
  FileSpreadsheet,
  Sparkles,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { BrandLogo } from "@/components/ui/BrandLogo";

interface AdminNavItem {
  href: string;
  label: string;
  short: string;
  icon: React.ComponentType<{ className?: string }>;
}

const ADMIN_GROUPS: { title: string; items: AdminNavItem[] }[] = [
  {
    title: "Daily Work",
    items: [
      { href: "/admin", label: "Admin Home", short: "Home", icon: LayoutGrid },
      { href: "/admin/packs", label: "Micro-Topic Packs", short: "Packs", icon: Sparkles },
      { href: "/admin/course", label: "Courses & Content", short: "Courses", icon: BookOpen },
      { href: "/admin/questions", label: "Quizzes & MCQs", short: "Quizzes", icon: HelpCircle },
      { href: "/admin/mock-tests", label: "Full Mock Tests", short: "Mocks", icon: ClipboardCheck },
      { href: "/admin/uploads", label: "Bulk CSV Upload", short: "Bulk CSV", icon: FileSpreadsheet },
      { href: "/admin/students", label: "Students & Access", short: "Students", icon: Users },
      { href: "/admin/payments", label: "Payments & Refunds", short: "Payments", icon: CreditCard },
      { href: "/admin/coupons", label: "Price & Coupons", short: "Coupons", icon: Tag },
      { href: "/admin/doubts", label: "Student Doubts", short: "Doubts", icon: MessageSquare },
      { href: "/admin/broadcast", label: "Send Announcement", short: "Notice", icon: Megaphone },
    ],
  },
  {
    title: "Sales & Reports",
    items: [
      { href: "/admin/leads", label: "Interested Leads", short: "Leads", icon: UserPlus },
      { href: "/admin/analytics", label: "Ad Traffic (UTM)", short: "Traffic", icon: BarChart3 },
      { href: "/admin/ledger", label: "Partner Earnings", short: "Partners", icon: Landmark },
    ],
  },
  {
    title: "System & Safety",
    items: [
      { href: "/admin/security", label: "Security Alerts", short: "Security", icon: ShieldAlert },
      { href: "/admin/health", label: "Email & System Check", short: "System", icon: Activity },
    ],
  },
];

const ALL_ADMIN_LINKS = ADMIN_GROUPS.flatMap((g) => g.items);

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [badges, setBadges] = useState<{ openDoubts: number; unpaidLeads: number }>({
    openDoubts: 0,
    unpaidLeads: 0,
  });

  useEffect(() => {
    let active = true;
    fetch("/api/admin/badges")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (active && d) {
          setBadges({
            openDoubts: Number(d.openDoubts || 0),
            unpaidLeads: Number(d.unpaidLeads || 0),
          });
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [pathname]);

  const getBadgeCount = (href: string): number => {
    if (href === "/admin/doubts") return badges.openDoubts;
    if (href === "/admin/leads") return badges.unpaidLeads;
    return 0;
  };

  const currentItem = ALL_ADMIN_LINKS.find((l) => l.href === pathname) || ALL_ADMIN_LINKS[0];
  const initials = (user?.name || "AD")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-[#F4F2FA] dark:bg-[#0E0B1A] text-[#181A1F] dark:text-slate-100 flex flex-col md:flex-row transition-colors">
      {/* Clear Readable Grouped Sidebar (Desktop) */}
      <aside className="hidden md:flex md:w-[244px] flex-col justify-between py-5 px-3.5 bg-white/95 dark:bg-[#141026] border-r border-violet-950/[0.08] dark:border-white/[0.08] sticky top-0 h-screen shrink-0 z-30">
        {/* Top Brand */}
        <div className="space-y-5 overflow-y-auto pr-0.5">
          <Link href="/admin" className="flex items-center gap-3 px-2 group">
            <BrandLogo
              variant="icon"
              className="h-10 w-10 rounded-2xl shadow-[0_8px_20px_-4px_rgba(109,40,217,0.4)] group-hover:scale-105 transition-transform shrink-0"
            />
            <div>
              <p className="font-bold text-sm text-[#181A1F] dark:text-white leading-tight">
                InstantKA
              </p>
              <p className="text-[11px] font-semibold text-violet-700 dark:text-violet-300">
                Admin Panel
              </p>
            </div>
          </Link>

          {/* Grouped Navigation */}
          <nav className="space-y-5" aria-label="Admin Navigation">
            {ADMIN_GROUPS.map((group) => (
              <div key={group.title} className="space-y-1">
                <p className="px-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {group.title}
                </p>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href;
                  const count = getBadgeCount(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-xs font-semibold transition-all ${
                        active
                          ? "bg-[#6D28D9] text-white shadow-[0_8px_18px_-6px_rgba(109,40,217,0.65)]"
                          : "text-slate-600 dark:text-slate-300 hover:bg-[#F4F2FA] dark:hover:bg-white/10 hover:text-violet-700 dark:hover:text-white"
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icon className="h-4 w-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {count > 0 && (
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[10px] font-mono font-extrabold leading-none shrink-0 ${
                            active
                              ? "bg-white text-[#6D28D9]"
                              : item.href === "/admin/doubts"
                                ? "bg-rose-500 text-white"
                                : "bg-amber-500 text-white"
                          }`}
                        >
                          {count}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            ))}
          </nav>
        </div>

        {/* Bottom Switch to Student Dashboard */}
        <div className="pt-3 border-t border-black/[0.06] dark:border-white/[0.08] space-y-1.5">
          <Link
            href="/dashboard"
            className="flex items-center gap-2.5 rounded-xl bg-violet-600/10 hover:bg-violet-600 text-violet-700 dark:text-violet-300 hover:text-white px-3 py-2.5 text-xs font-bold transition-colors"
          >
            <GraduationCap className="h-4 w-4 shrink-0" />
            <span>Open Student View</span>
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 bg-[#F4F2FA]/90 dark:bg-[#0E0B1A]/90 backdrop-blur-xl border-b border-violet-950/[0.06] dark:border-white/[0.06]">
          <div className="h-16 px-4 sm:px-8 flex items-center justify-between gap-4 max-w-[1440px] mx-auto w-full">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
              <h2 className="text-lg font-bold tracking-tight text-[#181A1F] dark:text-white truncate">
                {currentItem.label}
              </h2>
            </div>

            <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
              <Link
                href="/"
                className="hidden lg:inline-flex items-center gap-1.5 rounded-full bg-white dark:bg-[#161229] border border-violet-950/10 dark:border-white/10 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-violet-500 transition-colors shadow-xs"
              >
                View Website <ExternalLink className="h-3 w-3" />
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
                  router.push("/login");
                }}
                title="Sign Out"
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-full bg-white dark:bg-[#161229] border border-violet-950/10 dark:border-white/10 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer shadow-xs"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          </div>

          {/* Mobile Horizontal Pills */}
          <div className="md:hidden flex items-center gap-1.5 overflow-x-auto px-4 pb-3">
            {ALL_ADMIN_LINKS.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              const count = getBadgeCount(item.href);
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
                  {count > 0 && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-mono font-bold leading-none ${
                        active ? "bg-white text-[#6D28D9]" : "bg-rose-500 text-white"
                      }`}
                    >
                      {count}
                    </span>
                  )}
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
