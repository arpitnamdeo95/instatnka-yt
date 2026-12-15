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
  icon: React.ComponentType<{ className?: string }>;
  match: (pathname: string, tab: string | null) => boolean;
}

const TASKBAR_GROUPS: Array<{ title: string; items: TaskbarLink[] }> = [
  {
    title: "Courses",
    items: [
      {
        id: "overview",
        href: "/dashboard",
        label: "Dashboard",
        short: "Home",
        icon: LayoutGrid,
        match: (p, tab) => p === "/dashboard" && (!tab || tab === "overview"),
      },
      {
        id: "packs",
        href: "/packs",
        label: "Micro-Topic Packs",
        short: "Micro-Packs",
        badge: "Core",
        icon: Sparkles,
        match: (p) => p === "/packs" || p.startsWith("/packs/"),
      },
      {
        id: "curriculum",
        href: "/dashboard?tab=curriculum",
        label: "Video & E-Books",
        short: "Lessons",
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
        icon: Compass,
        match: (p, tab) => p === "/dashboard" && tab === "courses",
      },
    ],
  },
  {
    title: "Practice",
    items: [
      {
        id: "flashcards",
        href: "/flashcards",
        label: "Flashcards",
        short: "Flashcards",
        icon: Layers,
        match: (p) => p === "/flashcards" || p.startsWith("/flashcards/"),
      },
      {
        id: "word-rain",
        href: "/word-rain",
        label: "Word Rain",
        short: "Word Rain",
        icon: CloudRain,
        match: (p) => p === "/word-rain" || p.startsWith("/word-rain/"),
      },
      {
        id: "daily",
        href: "/daily",
        label: "Daily 5-MCQ",
        short: "Daily MCQ",
        icon: Flame,
        match: (p) => p === "/daily" || p.startsWith("/daily/"),
      },
      {
        id: "mock-tests",
        href: "/mock-tests",
        label: "Mock Tests",
        short: "Mocks",
        icon: ClipboardCheck,
        match: (p) => p === "/mock-tests",
      },
    ],
  },
  {
    title: "Account",
    items: [
      {
        id: "notes",
        href: "/dashboard?tab=notes",
        label: "Revision Notes",
        short: "Notes",
        icon: FileText,
        match: (p, tab) => p === "/dashboard" && tab === "notes",
      },
      {
        id: "account",
        href: "/dashboard?tab=account",
        label: "Settings & Billing",
        short: "Settings",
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
      {/* DESKTOP PERSISTENT TASKBAR */}
      <aside
        aria-label="Student Taskbar"
        className="hidden md:flex md:w-[244px] flex-col justify-between py-4 px-3 bg-white dark:bg-[#111114] border-r border-zinc-200 dark:border-zinc-800 sticky top-0 h-screen shrink-0 z-30"
      >
        <div className="space-y-5 overflow-y-auto pr-0.5">
          {/* Brand Header */}
          <div className="flex items-center justify-between px-2 pt-0.5">
            <Link href="/" className="flex items-center gap-2.5">
              <BrandLogo variant="icon" className="h-8 w-8 rounded-lg" />
              <div className="leading-tight">
                <p className="font-bold text-sm text-zinc-900 dark:text-white tracking-tight">
                  InstantKA
                </p>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Learning Portal</p>
              </div>
            </Link>
            <ThemeToggle />
          </div>

          {/* Clean Grouped Navigation */}
          <nav className="space-y-4">
            {TASKBAR_GROUPS.map((group) => (
              <div key={group.title} className="space-y-0.5">
                <p className="px-2.5 pb-1 text-[11px] font-medium uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                  {group.title}
                </p>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = item.match(pathname, currentTab);
                  return (
                    <Link
                      key={item.id}
                      href={item.href}
                      className={`flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-[13px] transition-colors ${
                        active
                          ? "bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300 font-semibold"
                          : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100/80 dark:hover:bg-zinc-800/60 hover:text-zinc-900 dark:hover:text-zinc-100 font-medium"
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            active ? "text-blue-600 dark:text-blue-400" : "text-zinc-400"
                          }`}
                        />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.badge && (
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-semibold shrink-0 ${
                            active
                              ? "bg-blue-100 text-blue-700 dark:bg-blue-500/25 dark:text-blue-200"
                              : "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            ))}
          </nav>
        </div>

        {/* Bottom Profile & Actions */}
        <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 space-y-2">
          {user?.role === "admin" && (
            <Link
              href="/admin"
              className="flex items-center gap-2 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-zinc-700 px-3 py-2 text-xs font-semibold transition-colors"
            >
              <Shield className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
              <span>Admin Console</span>
            </Link>
          )}

          {user ? (
            <div className="flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800">
              <Link href="/dashboard?tab=account" className="flex items-center gap-2 min-w-0">
                <span className="h-7 w-7 rounded-md bg-zinc-900 dark:bg-zinc-700 text-white text-[11px] font-semibold flex items-center justify-center shrink-0">
                  {initials}
                </span>
                <div className="min-w-0 leading-tight">
                  <p className="text-xs font-semibold text-zinc-900 dark:text-white truncate">
                    {user.name}
                  </p>
                  <p className="text-[10px] text-zinc-500 truncate">{user.email}</p>
                </div>
              </Link>
              <button
                type="button"
                title="Sign Out"
                onClick={async () => {
                  await logout();
                  router.push("/login");
                }}
                className="h-7 w-7 rounded-md flex items-center justify-center text-zinc-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors shrink-0 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="flex items-center justify-center rounded-lg bg-zinc-900 hover:bg-zinc-800 dark:bg-blue-600 dark:hover:bg-blue-700 text-white py-2 text-xs font-semibold transition-colors"
            >
              Sign In
            </Link>
          )}
        </div>
      </aside>

      {/* MOBILE STICKY TASKBAR */}
      <div className="md:hidden sticky top-0 z-30 bg-white/95 dark:bg-[#111114]/95 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800">
        <div className="h-13 px-3.5 flex items-center justify-between gap-2">
          <Link href="/" className="flex items-center gap-2">
            <BrandLogo variant="icon" className="h-7 w-7 rounded-lg" />
            <span className="font-bold text-sm text-zinc-900 dark:text-white">InstantKA</span>
          </Link>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            {user ? (
              <Link
                href="/dashboard?tab=account"
                className="h-7 w-7 rounded-md bg-zinc-900 text-white text-xs font-semibold flex items-center justify-center"
              >
                {initials}
              </Link>
            ) : (
              <Link
                href="/login"
                className="px-3 py-1.5 rounded-lg bg-zinc-900 text-white text-xs font-semibold"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1 overflow-x-auto px-3 pb-2.5 no-scrollbar">
          {ALL_TASKBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = item.match(pathname, currentTab);
            return (
              <Link
                key={item.id}
                href={item.href}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  active
                    ? "bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300 font-semibold"
                    : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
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
