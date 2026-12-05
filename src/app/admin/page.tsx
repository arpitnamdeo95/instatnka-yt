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
} from "lucide-react";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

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
      accent: "text-emerald-600 bg-emerald-500/10",
    },
    {
      label: "Registered Students",
      value: String(counts.students),
      sub: `${counts.completedParts} lessons completed`,
      icon: Users,
      accent: "text-forest bg-forest/10",
    },
    {
      label: "Checkout Leads",
      value: String(counts.leads),
      sub: `${conversionRate}% lead-to-sale rate`,
      icon: UserPlus,
      accent: "text-terracotta bg-terracotta/10",
    },
    {
      label: "Security & Coupons",
      value: `${counts.securityEvents} / ${counts.coupons}`,
      sub: "Tamper events / Active codes",
      icon: ShieldAlert,
      accent: "text-gold bg-gold/15",
    },
  ];

  return (
    <div className="space-y-6 max-w-7xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-forest">
            Executive Overview
          </h1>
          <p className="text-sm text-muted">
            Real-time metrics from Supabase Postgres — sales, enrollments, leads, and audit trail.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="outline" size="sm" onClick={loadOverview} isLoading={loading}>
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </Button>
          <Link href="/admin/course">
            <Button variant="primary" size="sm">
              <BookOpen className="h-3.5 w-3.5" /> Manage Course &amp; E-Book
            </Button>
          </Link>
        </div>
      </div>

      {!configured && (
        <Card className="p-4 border-gold bg-gold/15 text-xs text-forest">
          Supabase is not connected yet. Add your Supabase keys in <code>.env.local</code> and run the SQL migrations to see live numbers.
        </Card>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <Card key={s.label} hover className="p-5 relative overflow-hidden">
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-forest via-peacock to-gold opacity-80" />
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-muted">{s.label}</p>
                <div className={`h-9 w-9 rounded-xl flex items-center justify-center ${s.accent}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="font-serif text-3xl font-bold text-forest mt-3">{s.value}</p>
              <p className="text-xs text-peacock font-medium mt-1">{s.sub}</p>
            </Card>
          );
        })}
      </div>

      {/* Live Funnel Snapshot */}
      <Card className="p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-serif text-lg font-bold text-forest">Live Conversion &amp; Engagement Funnel</h2>
            <p className="text-xs text-muted">
              Real-time ratio across captured leads, paid enrollments, and completed lessons.
            </p>
          </div>
          <Badge variant="violet">{conversionRate}% Lead → Paid</Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              label: "1. Checkout Leads",
              value: counts.leads,
              pct: 100,
              bar: "from-forest to-peacock",
            },
            {
              label: "2. Active Purchases",
              value: counts.purchases,
              pct: counts.leads > 0 ? Math.min(100, Math.round((counts.purchases / counts.leads) * 100)) : counts.purchases > 0 ? 100 : 0,
              bar: "from-emerald-500 to-teal-500",
            },
            {
              label: "3. Lessons Completed",
              value: counts.completedParts,
              pct: counts.students > 0 ? Math.min(100, Math.round((counts.completedParts / Math.max(1, counts.students * 6)) * 100)) : 0,
              bar: "from-gold to-terracotta",
            },
          ].map((stage) => (
            <div key={stage.label} className="rounded-2xl bg-cream border border-forest/10 p-4 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-forest">{stage.label}</span>
                <span className="font-mono font-bold text-peacock">{stage.value}</span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-sand/60 overflow-hidden">
                <div
                  className={`h-full rounded-full bg-gradient-to-r ${stage.bar} transition-all duration-500`}
                  style={{ width: `${Math.max(stage.value > 0 ? 8 : 0, stage.pct)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Live Tables Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Purchases */}
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-peacock" />
              <h2 className="font-serif text-lg font-bold text-forest">Recent Course Purchases</h2>
            </div>
            <Link href="/admin/payments" className="text-xs font-semibold text-terracotta hover:underline">
              View all →
            </Link>
          </div>

          {recentPayments.length === 0 ? (
            <p className="text-sm text-muted py-4">No course purchases recorded yet.</p>
          ) : (
            <div className="divide-y divide-forest/10">
              {recentPayments.map((p) => (
                <div key={p.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-forest truncate">{p.buyer_name}</p>
                    <p className="text-xs text-muted truncate">{p.buyer_email || p.id}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-forest">₹{(p.amount_paise / 100).toFixed(0)}</p>
                    <Badge variant={p.status === "active" ? "success" : "danger"}>{p.status}</Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Recent Leads */}
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <UserPlus className="h-4 w-4 text-terracotta" />
              <h2 className="font-serif text-lg font-bold text-forest">Latest Checkout Leads</h2>
            </div>
            <Link href="/admin/leads" className="text-xs font-semibold text-terracotta hover:underline">
              Export CSV →
            </Link>
          </div>

          {recentLeads.length === 0 ? (
            <p className="text-sm text-muted py-4">No guest checkout leads captured yet.</p>
          ) : (
            <div className="divide-y divide-forest/10">
              {recentLeads.map((l) => (
                <div key={l.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-forest truncate">{l.name}</p>
                    <p className="text-xs text-muted truncate">
                      {l.email} • <span className="font-mono">{l.utm_source || "direct"}</span>
                    </p>
                  </div>
                  <Badge variant={l.status === "paid" ? "success" : "amber"}>{l.status}</Badge>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Quick Actions + Audit Log */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6 space-y-4">
          <h2 className="font-serif text-lg font-bold text-forest">Quick Management Actions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Link
              href="/admin/course"
              className="rounded-xl border border-forest/15 bg-cream p-4 hover:border-forest transition-all flex items-center justify-between"
            >
              <span className="text-sm font-semibold text-forest flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-peacock" /> Edit Course &amp; Videos
              </span>
              <ArrowRight className="h-4 w-4 text-terracotta" />
            </Link>
            <Link
              href="/admin/students"
              className="rounded-xl border border-forest/15 bg-cream p-4 hover:border-forest transition-all flex items-center justify-between"
            >
              <span className="text-sm font-semibold text-forest flex items-center gap-2">
                <Users className="h-4 w-4 text-peacock" /> Grant Student Access
              </span>
              <ArrowRight className="h-4 w-4 text-terracotta" />
            </Link>
            <Link
              href="/admin/coupons"
              className="rounded-xl border border-forest/15 bg-cream p-4 hover:border-forest transition-all flex items-center justify-between"
            >
              <span className="text-sm font-semibold text-forest flex items-center gap-2">
                <Tag className="h-4 w-4 text-peacock" /> Create Coupon Code
              </span>
              <ArrowRight className="h-4 w-4 text-terracotta" />
            </Link>
            <Link
              href="/admin/ledger"
              className="rounded-xl border border-forest/15 bg-cream p-4 hover:border-forest transition-all flex items-center justify-between"
            >
              <span className="text-sm font-semibold text-forest flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-peacock" /> Partner Revenue Ledger
              </span>
              <ArrowRight className="h-4 w-4 text-terracotta" />
            </Link>
          </div>
        </Card>

        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-lg font-bold text-forest">Recent Admin Audit Trail</h2>
            <Badge variant="default">Live</Badge>
          </div>
          {auditLogs.length === 0 ? (
            <p className="text-sm text-muted">No admin audit actions recorded yet.</p>
          ) : (
            <div className="space-y-2.5 text-sm">
              {auditLogs.slice(0, 6).map((log) => (
                <div
                  key={log.id}
                  className="flex items-center justify-between border-b border-forest/10 pb-2.5 last:border-none"
                >
                  <span className="text-ink text-xs">
                    <strong className="font-mono text-forest">{log.action}</strong>{" "}
                    <span className="text-muted">({log.target_type || "system"})</span>
                  </span>
                  <span className="text-[11px] font-mono text-muted shrink-0 ml-2">
                    {new Date(log.created_at).toLocaleString("en-IN", {
                      day: "2-digit",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
