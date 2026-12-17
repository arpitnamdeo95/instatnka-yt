"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutGrid,
  Sparkles,
  Compass,
  BookOpen,
  FileText,
  ClipboardCheck,
  User,
  Maximize2,
  Minimize2,
  LogOut,
  ArrowLeft,
} from "lucide-react";
import { brandConfig } from "@/config/brand";
import { useAuth } from "@/lib/auth-context";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { AvatarArtwork } from "@/components/ui/UserAvatar";

interface StudentDockShellProps {
  children: React.ReactNode;
  pageTitle?: string;
  pageSubtitle?: string;
  backHref?: string;
  backLabel?: string;
  rightSlot?: React.ReactNode;
}

interface DockItem {
  id: string;
  label: string;
  short: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  match: (pathname: string) => boolean;
  highlight?: boolean;
}

const DOCK_ITEMS: DockItem[] = [
  {
    id: "overview",
    label: "Studio Overview",
    short: "Studio",
    href: "/dashboard",
    icon: LayoutGrid,
    match: (p) => p === "/dashboard",
  },
  {
    id: "packs",
    label: "Micro-Topic Packs",
    short: "Packs",
    href: "/packs",
    icon: Sparkles,
    match: (p) => p.startsWith("/packs"),
    highlight: true,
  },
  {
    id: "courses",
    label: "All Courses",
    short: "Courses",
    href: "/course",
    icon: Compass,
    match: (p) => p === "/course",
  },
  {
    id: "curriculum",
    label: "Course Lessons",
    short: "Lessons",
    href: "/dashboard?tab=curriculum",
    icon: BookOpen,
    match: (p) => p.startsWith("/course/"),
  },
  {
    id: "practice",
    label: "Mock Tests & Practice",
    short: "Practice",
    href: "/mock-tests",
    icon: ClipboardCheck,
    match: (p) =>
      p.startsWith("/mock-tests") ||
      p.startsWith("/daily") ||
      p.startsWith("/flashcards") ||
      p.startsWith("/word-rain") ||
      p.startsWith("/weak-topics"),
  },
  {
    id: "account",
    label: "Settings & Profile",
    short: "Settings",
    href: "/dashboard?tab=account",
    icon: User,
    match: (p) => p.startsWith("/account"),
  },
];

export function StudentDockShell({
  children,
  pageTitle,
  pageSubtitle,
  backHref,
  backLabel,
  rightSlot,
}: StudentDockShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout, openProfileModal } = useAuth();
  const [isFullscreen, setIsFullscreen] = useState(false);

  const toggleFullscreen = () => {
    if (typeof document === "undefined") return;
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  const firstName = user?.name?.split(" ")[0] || "Student";
  const initials = (user?.name || "ST")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-[#F6F0E3] dark:bg-[#0E1C17] text-[#181A1F] dark:text-slate-100 flex flex-col md:flex-row transition-colors">
      {/* PERSISTENT FLOATING GLASS STUDIO DOCK RAIL (DESKTOP) */}
      <aside className="hidden md:flex md:w-[92px] md:my-3 md:ml-3 flex-col items-center justify-between py-5 rounded-[28px] bg-white/95 dark:bg-[#142620]/95 backdrop-blur-xl border border-black/[0.06] dark:border-white/[0.08] shadow-[0_20px_50px_-18px_rgba(20,56,44,0.16)] sticky top-3 h-[calc(100vh-24px)] shrink-0 z-30">
        {/* Top Brand Mark */}
        <Link
          href="/"
          title={`${brandConfig.name} — Back to Home`}
          className="flex flex-col items-center gap-1 group"
        >
          <BrandLogo
            variant="icon"
            className="h-11 w-11 rounded-2xl shadow-md group-hover:scale-105 transition-transform"
          />
          <span className="text-[10px] font-bold tracking-tight text-[#14382C] dark:text-slate-300">
            Studio
          </span>
        </Link>

        {/* Center Navigation Icons */}
        <nav className="flex flex-col items-center gap-1.5 overflow-y-auto py-1" aria-label="Student Workspace Navigation">
          {DOCK_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = item.match(pathname);
            return (
              <Link
                key={item.id}
                href={item.href}
                title={item.label}
                className="relative flex flex-col items-center gap-1 group focus:outline-none"
              >
                <span
                  className={`relative h-11 w-11 rounded-2xl flex items-center justify-center transition-all duration-200 ${
                    active
                      ? "bg-gradient-to-br from-[#14382C] to-[#A54B22] text-white shadow-[0_10px_22px_-5px_rgba(165,75,34,0.55)] scale-105"
                      : item.highlight
                      ? "bg-[#A54B22]/12 text-[#A54B22] dark:text-[#E6A63A] group-hover:bg-[#14382C] group-hover:text-white"
                      : "text-slate-500 dark:text-slate-400 bg-transparent group-hover:bg-[#F6F0E3] dark:group-hover:bg-white/10 group-hover:text-[#14382C] dark:group-hover:text-white"
                  }`}
                >
                  <Icon className="h-[18px] w-[18px]" />
                  {item.highlight && !active && (
                    <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-[#E6A63A] ring-2 ring-white dark:ring-[#142620]" />
                  )}
                </span>
                <span
                  className={`text-[10px] font-bold transition-colors ${
                    active
                      ? "text-[#14382C] dark:text-white"
                      : item.highlight
                      ? "text-[#A54B22] dark:text-[#E6A63A]"
                      : "text-slate-400 group-hover:text-[#14382C] dark:group-hover:text-white"
                  }`}
                >
                  {item.short}
                </span>
              </Link>
            );
          })}
        </nav>

        {/* Bottom Fullscreen Toggle */}
        <div className="flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={toggleFullscreen}
            title={isFullscreen ? "Exit Fullscreen" : "Fullscreen Mode"}
            className="flex flex-col items-center gap-0.5 group cursor-pointer focus:outline-none"
          >
            <span className="h-9 w-9 rounded-xl bg-[#F6F0E3] dark:bg-white/10 text-slate-600 dark:text-slate-300 group-hover:bg-[#14382C] group-hover:text-white flex items-center justify-center transition-colors">
              {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </span>
            <span className="text-[9px] font-bold text-slate-400 group-hover:text-[#14382C] dark:group-hover:text-white">
              {isFullscreen ? "Exit" : "Full"}
            </span>
          </button>
        </div>
      </aside>

      {/* MAIN WORKSPACE COLUMN */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* TOP GLASS WORKSPACE BAR */}
        <header className="sticky top-0 z-20 bg-[#F6F0E3]/85 dark:bg-[#0E1C17]/85 backdrop-blur-xl border-b border-black/[0.05] dark:border-white/[0.06]">
          <div className="h-16 px-4 sm:px-7 flex items-center justify-between gap-3 max-w-[1440px] mx-auto w-full">
            <div className="flex items-center gap-3 min-w-0">
              <Link href="/" className="md:hidden shrink-0">
                <BrandLogo variant="icon" className="h-9 w-9 rounded-xl" />
              </Link>
              {backHref && (
                <Link
                  href={backHref}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white dark:bg-[#142620] border border-black/[0.06] dark:border-white/10 hover:border-[#A54B22] px-3 py-1.5 text-xs font-bold text-[#14382C] dark:text-white transition-colors shrink-0 shadow-xs"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{backLabel || "Back"}</span>
                </Link>
              )}
              {(pageTitle || pageSubtitle) && (
                <div className="min-w-0">
                  {pageTitle && (
                    <p className="text-sm sm:text-base font-bold text-[#14382C] dark:text-white truncate">
                      {pageTitle}
                    </p>
                  )}
                  {pageSubtitle && (
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate hidden sm:block">
                      {pageSubtitle}
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
              {rightSlot}
              <ThemeToggle />
              {user ? (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={openProfileModal}
                    title="Edit Username & Avatar"
                    className="hidden sm:inline-flex items-center gap-2 h-9 pl-1 pr-3 rounded-full bg-white dark:bg-[#142620] border border-black/[0.06] dark:border-white/10 hover:border-[#A54B22]/40 shadow-xs transition-colors cursor-pointer"
                  >
                    {user.avatarId ? (
                      <AvatarArtwork avatarId={user.avatarId} className="h-7 w-7" />
                    ) : (
                      <span className="h-7 w-7 rounded-full bg-gradient-to-br from-[#14382C] to-[#A54B22] text-white text-[10px] font-bold flex items-center justify-center">
                        {initials}
                      </span>
                    )}
                    <span className="text-xs font-bold text-[#14382C] dark:text-white">
                      {firstName}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await logout();
                      router.push("/login");
                    }}
                    title="Sign Out"
                    className="inline-flex items-center justify-center h-9 w-9 rounded-full bg-white dark:bg-[#142620] border border-black/[0.06] dark:border-white/10 text-slate-600 dark:text-slate-300 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer shadow-xs"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center h-9 px-4 rounded-full bg-[#14382C] hover:bg-[#A54B22] text-white text-xs font-bold transition-colors shadow-xs"
                >
                  Sign In
                </Link>
              )}
            </div>
          </div>

        </header>

        {/* WORKSPACE CONTENT */}
        <main className="flex-1 px-3.5 pt-4 pb-24 sm:p-6 lg:p-7 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* NATIVE MOBILE APP BOTTOM TAB BAR (MOBILE ONLY) */}
      <nav
        aria-label="Mobile workspace navigation"
        className="fixed bottom-0 inset-x-0 z-40 md:hidden bg-[#F6F0E3]/95 dark:bg-[#0E1C17]/95 backdrop-blur-xl border-t border-[#14382C]/12 dark:border-white/10 px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-8px_28px_rgba(20,56,44,0.12)]"
      >
        <div className="grid grid-cols-5 items-center gap-1 max-w-md mx-auto">
          {DOCK_ITEMS.filter((i) =>
            ["overview", "packs", "courses", "practice", "account"].includes(i.id)
          ).map((item) => {
            const Icon = item.icon;
            const active = item.match(pathname);
            return (
              <Link
                key={item.id}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-1 py-1.5 rounded-2xl transition-colors ${
                  active
                    ? "bg-[#14382C] text-[#F6F0E3] shadow-xs"
                    : item.highlight
                    ? "bg-[#ECE4D0] dark:bg-[#142620] text-[#A54B22] dark:text-[#E6A63A]"
                    : "text-[#14382C]/65 dark:text-[#F6F0E3]/65"
                }`}
              >
                <Icon className="h-[18px] w-[18px]" />
                <span className="text-[10px] font-bold leading-none">{item.short}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
