"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FileVideo,
  HelpCircle,
  Trophy,
  Users,
  CreditCard,
  Tag,
  UploadCloud,
  ArrowLeft,
} from "lucide-react";

const adminLinks = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/course", label: "Course & E-Book", icon: FileVideo },
  { href: "/admin/leads", label: "Leads (CSV)", icon: Users },
  { href: "/admin/payments", label: "Payments", icon: CreditCard },
  { href: "/admin/coupons", label: "Coupons", icon: Tag },
  { href: "/admin/analytics", label: "UTM Sales", icon: Trophy },
  { href: "/admin/security", label: "Security Log", icon: HelpCircle },
  { href: "/admin/health", label: "Health & Reconcile", icon: Trophy },
  { href: "/admin/ledger", label: "Partner Ledger", icon: UploadCloud },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-cream flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-forest text-cream/85 shrink-0 border-r border-forest/20">
        <div className="p-4 border-b border-cream/10 flex items-center justify-between">
          <div>
            <p className="font-serif text-cream text-lg">InstantKA Admin</p>
            <p className="text-[11px] font-mono uppercase tracking-wider text-gold">
              Role-Protected Console
            </p>
          </div>
          <Link href="/dashboard" className="text-xs text-sage hover:text-cream flex items-center gap-1">
            <ArrowLeft className="h-3.5 w-3.5" /> App
          </Link>
        </div>

        <nav className="p-3 flex md:flex-col gap-1 overflow-x-auto">
          {adminLinks.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium whitespace-nowrap transition-colors ${
                  active
                    ? "bg-cream-2 text-forest font-bold shadow-sm"
                    : "text-cream/80 hover:bg-white/10 hover:text-cream"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex-1 p-4 sm:p-8 overflow-x-auto">{children}</div>
    </div>
  );
}
