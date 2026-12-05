"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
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
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/course", label: "Course & E-Book", icon: BookOpen },
  { href: "/admin/students", label: "Students & Access", icon: Users },
  { href: "/admin/leads", label: "Leads (CSV)", icon: UserPlus },
  { href: "/admin/payments", label: "Payments", icon: CreditCard },
  { href: "/admin/coupons", label: "Coupons & Price", icon: Tag },
  { href: "/admin/analytics", label: "UTM Attribution", icon: BarChart3 },
  { href: "/admin/ledger", label: "Partner Ledger", icon: Landmark },
  { href: "/admin/security", label: "Security Log", icon: ShieldAlert },
  { href: "/admin/health", label: "Health & Reconcile", icon: Activity },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const currentItem = adminLinks.find((l) => l.href === pathname) || adminLinks[0];

  return (
    <div className="min-h-screen bg-cream flex flex-col md:flex-row">
      {/* Royal Navy Command Sidebar */}
      <aside className="w-full md:w-68 bg-forest text-cream/85 shrink-0 border-r border-white/10 md:sticky md:top-0 md:h-screen flex flex-col">
        <div className="h-16 px-5 border-b border-white/10 flex items-center justify-between shrink-0">
          <Link href="/admin" className="flex flex-col">
            <span className="inline-flex items-baseline gap-0.5 leading-none">
              <span className="font-serif text-lg font-bold text-white">{brandConfig.logoText}</span>
              <span className="font-serif font-extrabold text-lg text-gold">{brandConfig.logoMark}</span>
              <span className="ml-1.5 rounded bg-terracotta px-1.5 py-0.5 text-[9px] font-mono font-bold uppercase text-white">
                Admin
              </span>
            </span>
            <span className="text-[10px] font-mono uppercase tracking-wider text-white/55 mt-1">
              Live Control Console
            </span>
          </Link>
          <Link
            href="/dashboard"
            className="text-xs text-gold hover:text-white flex items-center gap-1 font-medium transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> App
          </Link>
        </div>

        <nav className="p-3 flex md:flex-col gap-1 overflow-x-auto md:overflow-y-auto flex-1">
          {adminLinks.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium whitespace-nowrap transition-all ${
                  active
                    ? "bg-white text-forest font-bold shadow-md"
                    : "text-white/75 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:block p-3.5 border-t border-white/10 space-y-2 shrink-0">
          <Link
            href="/"
            className="flex items-center justify-between rounded-xl px-3.5 py-2 text-xs font-medium text-white/75 hover:bg-white/10 hover:text-white transition-colors"
          >
            <span>View Live Sales Page</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          {user && (
            <div className="px-3.5 py-2 rounded-xl bg-white/10 border border-white/10">
              <p className="text-xs font-semibold text-white truncate">{user.name}</p>
              <p className="text-[10px] font-mono text-white/65 truncate">{user.email}</p>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-8 bg-cream-2/95 backdrop-blur-md border-b border-forest/10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 shrink-0" />
            <h2 className="font-serif text-lg font-bold text-forest truncate">
              {currentItem.label}
            </h2>
            <span className="hidden sm:inline-block text-xs font-mono text-muted">
              • Live Supabase
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <ThemeToggle />
            <Link
              href="/course"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-forest/15 bg-cream px-3 py-1.5 text-xs font-semibold text-forest hover:border-forest/40 transition-colors"
            >
              Preview Course
            </Link>
            <button
              type="button"
              onClick={async () => {
                await logout();
                window.location.assign("/login");
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-forest/15 bg-cream px-3 py-1.5 text-xs font-semibold text-forest hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </header>

        <div className="flex-1 p-4 sm:p-8 overflow-x-auto">{children}</div>
      </div>
    </div>
  );
}
