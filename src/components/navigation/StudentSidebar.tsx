"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  BookOpen,
  ClipboardCheck,
  CloudRain,
  Compass,
  FileText,
  Flame,
  Layers,
  LayoutGrid,
  LogOut,
  Shield,
  Sparkles,
  User,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

export function isStudentWorkspacePath(pathname: string): boolean {
  if (pathname.startsWith("/mock-tests/") && pathname !== "/mock-tests") {
    return false;
  }
  const prefixes = [
    "/dashboard",
    "/packs",
    "/course",
    "/flashcards",
    "/word-rain",
    "/daily",
    "/mock-tests",
    "/weak-topics",
    "/saved",
    "/practice",
    "/rapid-fire",
    "/maps",
  ];
  return prefixes.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

interface TaskbarLink {
  id: string;
  href: string;
  label: string;
  short: string;
  badge?: string;
  accentDot: string;
  activeBg: string;
  icon: React.ComponentType<{ className?: string }>;
  match: (pathname: string, tab: string | null) => boolean;
}

const TASKBAR_GROUPS: Array<{ title: string; items: TaskbarLink[] }> = [
  {
    title: "Main Courses",
    items: [
      {
        id: "overview",
        href: "/dashboard",
        label: "Dashboard Home",
        short: "Home",
        accentDot: "bg-emerald-600",
        activeBg: "bg-[#142620] dark:bg-emerald-700 text-white",
        icon: LayoutGrid,
        match: (p, tab) => p === "/dashboard" && (!tab || tab === "overview"),
      },
      {
        id: "packs",
        href: "/packs",
        label: "Micro-Topic Packs",
        short: "Micro-Packs",
        badge: "MAIN",
        accentDot: "bg-[#C2410C]",
        activeBg: "bg-[#C2410C] text-white",
        icon: Sparkles,
        match: (p) => p === "/packs" || p.startsWith("/packs/"),
      },
      {
        id: "curriculum",
        href: "/dashboard?tab=curriculum",
        label: "Video & E-Book Lessons",
        short: "Lessons",
        accentDot: "bg-teal-600",
        activeBg: "bg-[#0F5C4C] text-white",
        icon: BookOpen,
        match: (p, tab) =>
          (p === "/dashboard" && tab === "curriculum") ||
          p === "/course" ||
          p.startsWith("/course/"),
      },
      {
        id: "courses",
        href: "/dashboard?tab=courses",
        label: "Course Catalog",
        short: "Catalog",
        accentDot: "bg-stone-600",
        activeBg: "bg-stone-800 dark:bg-slate-700 text-white",
        icon: Compass,
        match: (p, tab) => p === "/dashboard" && tab === "courses",
      },
    ],
  },
  {
    title: "Practice & Recall",
    items: [
      {
        id: "flashcards",
        href: "/flashcards",
        label: "Flashcards Deck",
        short: "Flashcards",
        accentDot: "bg-amber-600",
        activeBg: "bg-[#B45309] text-white",
        icon: Layers,
        match: (p) => p === "/flashcards" || p.startsWith("/flashcards/"),
      },
      {
        id: "word-rain",
        href: "/word-rain",
        label: "Word Rain Sprint",
        short: "Word Rain",
        accentDot: "bg-rose-600",
        activeBg: "bg-rose-700 text-white",
        icon: CloudRain,
        match: (p) => p === "/word-rain" || p.startsWith("/word-rain/"),
      },
      {
        id: "daily",
        href: "/daily",
        label: "Daily 5-MCQ Drill",
        short: "Daily MCQ",
        accentDot: "bg-orange-600",
        activeBg: "bg-orange-700 text-white",
        icon: Flame,
        match: (p) => p === "/daily" || p.startsWith("/daily/"),
      },
      {
        id: "mock-tests",
        href: "/mock-tests",
        label: "Full Mock Tests",
        short: "Mocks",
        accentDot: "bg-violet-600",
        activeBg: "bg-violet-700 text-white",
        icon: ClipboardCheck,
        match: (p) => p === "/mock-tests",
      },
    ],
  },
  {
    title: "Workspace",
    items: [
      {
        id: "notes",
        href: "/dashboard?tab=notes",
        label: "Revision Notes",
        short: "Notes",
        accentDot: "bg-indigo-600",
        activeBg: "bg-indigo-700 text-white",
        icon: FileText,
        match: (p, tab) => p === "/dashboard" && tab === "notes",
      },
      {
        id: "account",
        href: "/dashboard?tab=account",
        label: "Account & Billing",
        short: "Account",
        accentDot: "bg-stone-600",
        activeBg: "bg-[#142620] dark:bg-slate-700 text-white",
        icon: User,
        match: (p, tab) => p === "/dashboard" && tab === "account",
      },
    ],
  },
];

const ALL_TASKBAR_ITEMS = TASKBAR_GROUPS.flatMap((g) => g.items);

export function StudentSidebar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user, logout } = useAuth();

  if (!isStudentWorkspacePath(pathname)) {
    return null;
  }

  const currentTab = searchParams.get("tab");
  const initials = (user?.name || "ST")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      {/* DESKTOP PERSISTENT LEFT TASKBAR */}
      <aside
        aria-label="Student Taskbar"
        className="hidden md:flex md:w-[248px] flex-col justify-between py-5 px-3.5 bg-white dark:bg-[#131820] border-r border-stone-200/90 dark:border-white/[0.08] sticky top-0 h-screen shrink-0 z-30"
      >
        <div className="space-y-5 overflow-y-auto pr-0.5">
          {/* Brand Header */}
          <div className="flex items-center justify-between px-2">
            <Link href="/" className="flex items-center gap-2.5 group">
              <BrandLogo variant="icon" className="h-9 w-9 rounded-xl shadow-xs" />
              <div className="leading-tight">
                <p className="font-bold text-sm text-[#18181B] dark:text-white tracking-tight">
                  InstantKA
                </p>
                <p className="text-[11px] text-stone-500 dark:text-slate-400 font-medium">
                  Student Portal
                </p>
              </div>
            </Link>
            <ThemeToggle />
          </div>

          {/* Grouped Navigation */}
          <nav className="space-y-4">
            {TASKBAR_GROUPS.map((group) => (
              <div key={group.title} className="space-y-1">
                <p className="px-2.5 text-[10px] font-bold uppercase tracking-wider text-stone-400 dark:text-slate-500">
                  {group.title}
                </p>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = item.match(pathname, currentTab);
                  return (
                    <Link
                      key={item.id}
                      href={item.href}
                      className={`flex items-center justify-between gap-2 rounded-xl px-2.5 py-2.5 text-xs font-semibold transition-colors ${
                        active
                          ? `${item.activeBg} shadow-xs`
                          : "text-stone-600 dark:text-slate-300 hover:bg-stone-100 dark:hover:bg-white/[0.06] hover:text-[#18181B] dark:hover:text-white"
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icon className="h-4 w-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.badge ? (
                        <span
                          className={`rounded-md px-1.5 py-0.5 text-[9px] font-extrabold tracking-wide shrink-0 ${
                            active
                              ? "bg-white/20 text-white"
                              : "bg-[#C2410C]/12 text-[#C2410C] dark:bg-orange-400/15 dark:text-orange-300"
                          }`}
                        >
                          {item.badge}
                        </span>
                      ) : !active ? (
                        <span className={`h-1.5 w-1.5 rounded-full shrink-0 opacity-60 ${item.accentDot}`} />
                      ) : null}
                    </Link>
                  );
                })}
              </div>
            ))}
          </nav>
        </div>

        {/* Bottom User Profile & Quick Actions */}
        <div className="pt-3 border-t border-stone-200/80 dark:border-white/[0.08] space-y-2">
          {user?.role === "admin" && (
            <Link
              href="/admin"
              className="flex items-center gap-2 rounded-xl bg-amber-500/12 text-amber-800 dark:text-amber-300 hover:bg-amber-500/20 px-3 py-2 text-xs font-bold transition-colors"
            >
              <Shield className="h-3.5 w-3.5 shrink-0" />
              <span>Admin Console</span>
            </Link>
          )}

          {user ? (
            <div className="flex items-center justify-between gap-2 px-2 py-1.5 rounded-xl bg-stone-100/80 dark:bg-white/[0.04]">
              <Link
                href="/dashboard?tab=account"
                className="flex items-center gap-2 min-w-0"
              >
                <span className="h-7 w-7 rounded-lg bg-[#142620] dark:bg-emerald-700 text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                  {initials}
                </span>
                <div className="min-w-0 leading-tight">
                  <p className="text-xs font-bold text-[#18181B] dark:text-white truncate">
                    {user.name}
                  </p>
                  <p className="text-[10px] text-stone-500 dark:text-slate-400 truncate">
                    {user.email}
                  </p>
                </div>
              </Link>
              <button
                type="button"
                title="Sign Out"
                onClick={async () => {
                  await logout();
                  router.push("/login");
                }}
                className="h-7 w-7 rounded-lg flex items-center justify-center text-stone-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors shrink-0 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="flex items-center justify-center rounded-xl bg-[#0F5C4C] hover:bg-[#0B463A] text-white py-2.5 text-xs font-bold transition-colors"
            >
              Sign In to Save Progress
            </Link>
          )}
        </div>
      </aside>

      {/* MOBILE STICKY TASKBAR STRIP */}
      <div className="md:hidden sticky top-0 z-30 bg-white/95 dark:bg-[#131820]/95 backdrop-blur-md border-b border-stone-200/90 dark:border-white/[0.08]">
        <div className="h-13 px-3.5 flex items-center justify-between gap-2">
          <Link href="/" className="flex items-center gap-2">
            <BrandLogo variant="icon" className="h-8 w-8 rounded-lg" />
            <span className="font-bold text-sm text-[#18181B] dark:text-white">InstantKA</span>
          </Link>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            {user ? (
              <Link
                href="/dashboard?tab=account"
                className="h-8 w-8 rounded-lg bg-[#142620] text-white text-xs font-bold flex items-center justify-center"
              >
                {initials}
              </Link>
            ) : (
              <Link
                href="/login"
                className="px-3 py-1.5 rounded-lg bg-[#0F5C4C] text-white text-xs font-bold"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto px-3 pb-2.5 no-scrollbar">
          {ALL_TASKBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = item.match(pathname, currentTab);
            return (
              <Link
                key={item.id}
                href={item.href}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                  active
                    ? item.activeBg
                    : "bg-stone-100 dark:bg-white/[0.05] text-stone-600 dark:text-slate-300"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.short}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </>
  );
}
