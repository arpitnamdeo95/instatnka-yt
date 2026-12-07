"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  CreditCard,
  UserPlus,
  IndianRupee,
  ArrowRight,
  RefreshCw,
  ShieldAlert,
  Tag,
  CheckCircle2,
  BookOpen,
  Landmark,
} from "lucide-react";
import { Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Tilt3DCard } from "@/components/dashboard/Tilt3DCard";

interface AuditRow {
  id: string;
  action: string;
  target_type: string | null;
  created_at: string;
}

interface PaymentPreview {
  id: string;
  buyer_name: string;
  buyer_email: string;
  amount_paise: number;
  status: string;
  created_at: string;
}

interface LeadPreview {
  id: string;
  name: string;
  email: string;
  utm_source: string | null;
  status: string;
  created_at: string;
}

export default function AdminOverviewPage() {
  const [configured, setConfigured] = useState(true);
  const [loading, setLoading] = useState(true);
  const [counts, setCounts] = useState({
    students: 0,
    purchases: 0,
    refunded: 0,
    leads: 0,
    revenueInr: 0,
    coupons: 0,
    securityEvents: 0,
    completedParts: 0,
  });
  const [auditLogs, setAuditLogs] = useState<AuditRow[]>([]);
  const [recentPayments, setRecentPayments] = useState<PaymentPreview[]>([]);
  const [recentLeads, setRecentLeads] = useState<LeadPreview[]>([]);

  const loadOverview = () => {
    setLoading(true);
    fetch("/api/admin/overview")
      .then((r) => r.json())
      .then((d) => {
        setConfigured(d.configured !== false);
        if (d.counts) setCounts(d.counts);
        setAuditLogs(d.auditLogs || []);
        setRecentPayments((d.payments || []).slice(0, 5));
        setRecentLeads(d.recentLeads || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const raf = requestAnimationFrame(loadOverview);
    return () => cancelAnimationFrame(raf);
  }, []);

  const conversionRate =
    counts.leads > 0 ? ((counts.purchases / counts.leads) * 100).toFixed(1) : "0.0";

  const stats = [
    {
      label: "Active Revenue",
      value: `₹${counts.revenueInr.toLocaleString("en-IN")}`,
      sub: `${counts.purchases} paid • ${counts.refunded} refunded`,
      icon: IndianRupee,
      grad: "from-violet-600 to-indigo-600",
    },
    {
      label: "Registered Students",
      value: String(counts.students),
      sub: `${counts.completedParts} lessons completed`,
      icon: Users,
      grad: "from-fuchsia-600 to-violet-600",
    },
    {
      label: "Checkout Leads",
      value: String(counts.leads),
      sub: `${conversionRate}% lead-to-sale rate`,
      icon: UserPlus,
      grad: "from-emerald-600 to-teal-500",
    },
    {
      label: "Security & Coupons",
      value: `${counts.securityEvents} / ${counts.coupons}`,
      sub: "Tamper logs / Active codes",
      icon: ShieldAlert,
      grad: "from-amber-500 to-orange-500",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#181A1F] dark:text-white">
            Executive Overview
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Live business telemetry from Supabase — revenue, enrollments, leads, and audit trail.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="outline" size="sm" onClick={loadOverview} isLoading={loading}>
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </Button>
          <Link href="/admin/course">
            <button
              type="button"
              className="inline-flex items-center gap-2 h-9 px-4 rounded-full bg-gradient-to-r from-[#6D28D9] to-[#4F46E5] text-white text-xs sm:text-sm font-semibold shadow-md hover:opacity-95 transition-all cursor-pointer"
            >
              <BookOpen className="h-3.5 w-3.5" /> Manage Course &amp; E-Book
            </button>
          </Link>
        </div>
      </div>

      {!configured && (
        <div className="rounded-2xl bg-amber-500/10 border border-amber-500/30 p-4 text-xs text-amber-800 dark:text-amber-200">
          Supabase is not connected yet. Add your Supabase keys in <code>.env.local</code> and run the SQL migrations to see live numbers.
        </div>
      )}

      {/* 3D Tilt KPI Bento Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <Tilt3DCard
              key={s.label}
              maxTilt={7}
              className="rounded-[24px] bg-white dark:bg-[#161229] border border-violet-950/[0.05] dark:border-white/[0.08] p-5 shadow-[0_10px_32px_-14px_rgba(109,40,217,0.14)]"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">{s.label}</p>
                <div
                  className={`h-9 w-9 rounded-xl bg-gradient-to-br ${s.grad} text-white flex items-center justify-center shadow-sm`}
                >
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="text-3xl font-bold text-[#181A1F] dark:text-white mt-3">{s.value}</p>
              <p className="text-xs text-violet-700 dark:text-violet-300 font-semibold mt-1">
                {s.sub}
              </p>
            </Tilt3DCard>
          );
        })}
      </div>

      {/* 12-Column Bento Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Funnel Card (8 cols) */}
        <div className="lg:col-span-8 rounded-[28px] bg-white dark:bg-[#161229] border border-violet-950/[0.05] dark:border-white/[0.08] p-6 sm:p-7 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-black/[0.05] dark:border-white/[0.07]">
            <div>
              <h2 className="text-xl font-bold text-[#181A1F] dark:text-white">
                Live Conversion &amp; Engagement Funnel
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Real-time ratio across leads, paid enrollments, and lessons finished
              </p>
            </div>
            <span className="rounded-full bg-violet-600/12 text-violet-700 dark:text-violet-300 px-3 py-1 text-xs font-bold">
              {conversionRate}% Lead → Paid
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                label: "1. Checkout Leads",
                value: counts.leads,
                pct: 100,
                bar: "from-violet-600 to-indigo-500",
              },
              {
                label: "2. Active Purchases",
                value: counts.purchases,
                pct:
                  counts.leads > 0
                    ? Math.min(100, Math.round((counts.purchases / counts.leads) * 100))
                    : counts.purchases > 0
                    ? 100
                    : 0,
                bar: "from-emerald-500 to-teal-500",
              },
              {
                label: "3. Lessons Completed",
                value: counts.completedParts,
                pct:
                  counts.students > 0
                    ? Math.min(
                        100,
                        Math.round((counts.completedParts / Math.max(1, counts.students * 6)) * 100)
                      )
                    : 0,
                bar: "from-fuchsia-500 to-purple-500",
              },
            ].map((stage) => (
              <div
                key={stage.label}
                className="rounded-2xl bg-[#F6F5FB] dark:bg-white/[0.04] border border-violet-950/[0.05] dark:border-white/[0.06] p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#181A1F] dark:text-white">{stage.label}</span>
                  <span className="font-mono font-bold text-violet-700 dark:text-violet-300">
                    {stage.value}
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-violet-950/10 dark:bg-white/10 overflow-hidden">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${stage.bar} transition-all duration-500`}
                    style={{ width: `${Math.max(stage.value > 0 ? 10 : 0, stage.pct)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 3D Quick Command Hubs (4 cols, Violet identity) */}
        <div className="lg:col-span-4 rounded-[28px] bg-white dark:bg-[#161229] border border-violet-950/[0.05] dark:border-white/[0.08] p-6 shadow-sm flex flex-col justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-[#181A1F] dark:text-white">Command Hubs</h2>
            <p className="text-[11px] text-slate-400">One-click operations</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Link href="/admin/course">
              <Tilt3DCard
                maxTilt={10}
                className="h-28 rounded-[20px] p-3.5 flex flex-col justify-between bg-gradient-to-br from-[#6D28D9] to-[#4338CA] text-white shadow-sm"
              >
                <BookOpen className="h-4 w-4 text-white/90" />
                <p className="text-xs font-bold leading-tight">Edit Course &amp; Videos</p>
              </Tilt3DCard>
            </Link>
            <Link href="/admin/students">
              <Tilt3DCard
                maxTilt={10}
                className="h-28 rounded-[20px] p-3.5 flex flex-col justify-between bg-gradient-to-br from-[#0F766E] to-[#0D9488] text-white shadow-sm"
              >
                <Users className="h-4 w-4 text-white/90" />
                <p className="text-xs font-bold leading-tight">Grant Student Access</p>
              </Tilt3DCard>
            </Link>
            <Link href="/admin/coupons">
              <Tilt3DCard
                maxTilt={10}
                className="h-28 rounded-[20px] p-3.5 flex flex-col justify-between bg-gradient-to-br from-[#9333EA] to-[#DB2777] text-white shadow-sm"
              >
                <Tag className="h-4 w-4 text-white/90" />
                <p className="text-xs font-bold leading-tight">Coupons &amp; Live Price</p>
              </Tilt3DCard>
            </Link>
            <Link href="/admin/ledger">
              <Tilt3DCard
                maxTilt={10}
                className="h-28 rounded-[20px] p-3.5 flex flex-col justify-between bg-gradient-to-br from-[#181A1F] to-[#4F46E5] text-white shadow-sm"
              >
                <Landmark className="h-4 w-4 text-white/90" />
                <p className="text-xs font-bold leading-tight">Partner Ledger</p>
              </Tilt3DCard>
            </Link>
          </div>
        </div>

        {/* Recent Purchases (6 cols) */}
        <div className="lg:col-span-6 rounded-[28px] bg-white dark:bg-[#161229] border border-violet-950/[0.05] dark:border-white/[0.08] p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-violet-600" />
              <h2 className="text-lg font-bold text-[#181A1F] dark:text-white">
                Recent Course Purchases
              </h2>
            </div>
            <Link href="/admin/payments" className="text-xs font-semibold text-violet-600 hover:underline">
              View all →
            </Link>
          </div>

          {recentPayments.length === 0 ? (
            <p className="text-sm text-slate-400 py-4">No course purchases recorded yet.</p>
          ) : (
            <div className="divide-y divide-black/[0.05] dark:divide-white/[0.06]">
              {recentPayments.map((p) => (
                <div key={p.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#181A1F] dark:text-white truncate">
                      {p.buyer_name}
                    </p>
                    <p className="text-xs text-slate-400 truncate">{p.buyer_email || p.id}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-[#181A1F] dark:text-white">
                      ₹{(p.amount_paise / 100).toFixed(0)}
                    </p>
                    <Badge variant={p.status === "active" ? "success" : "danger"}>{p.status}</Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Leads + Audit Trail (6 cols) */}
        <div className="lg:col-span-6 rounded-[28px] bg-white dark:bg-[#161229] border border-violet-950/[0.05] dark:border-white/[0.08] p-6 shadow-sm space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              <h2 className="text-lg font-bold text-[#181A1F] dark:text-white">
                Latest Leads &amp; Audit Trail
              </h2>
            </div>
            <Link href="/admin/leads" className="text-xs font-semibold text-violet-600 hover:underline flex items-center gap-1">
              Export CSV <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          {recentLeads.length > 0 ? (
            <div className="divide-y divide-black/[0.05] dark:divide-white/[0.06]">
              {recentLeads.slice(0, 3).map((l) => (
                <div key={l.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#181A1F] dark:text-white truncate">{l.name}</p>
                    <p className="text-xs text-slate-400 truncate">
                      {l.email} • <span className="font-mono">{l.utm_source || "direct"}</span>
                    </p>
                  </div>
                  <Badge variant={l.status === "paid" ? "success" : "amber"}>{l.status}</Badge>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400">No checkout leads captured yet.</p>
          )}

          <div className="pt-3 border-t border-black/[0.05] dark:border-white/[0.07] space-y-2">
            <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
              Recent Admin Actions
            </p>
            {auditLogs.length === 0 ? (
              <p className="text-xs text-slate-400">No admin actions logged yet.</p>
            ) : (
              auditLogs.slice(0, 4).map((log) => (
                <div key={log.id} className="flex items-center justify-between text-xs">
                  <span className="truncate">
                    <strong className="font-mono text-violet-700 dark:text-violet-300">
                      {log.action}
                    </strong>{" "}
                    <span className="text-slate-400">({log.target_type || "system"})</span>
                  </span>
                  <span className="text-[11px] font-mono text-slate-400 shrink-0 ml-2">
                    {new Date(log.created_at).toLocaleDateString("en-IN")}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
