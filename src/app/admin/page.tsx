"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Users, CreditCard, BookOpen, Trophy, ArrowRight } from "lucide-react";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

interface AuditRow {
  id: string;
  action: string;
  target_type: string | null;
  created_at: string;
}

export default function AdminOverviewPage() {
  const [configured, setConfigured] = useState(true);
  const [counts, setCounts] = useState({ students: 0, purchases: 0, leads: 0, revenueInr: 0 });
  const [auditLogs, setAuditLogs] = useState<AuditRow[]>([]);

  useEffect(() => {
    fetch("/api/admin/overview")
      .then((r) => r.json())
      .then((d) => {
        setConfigured(d.configured !== false);
        if (d.counts) setCounts(d.counts);
        setAuditLogs(d.auditLogs || []);
      })
      .catch(() => {});
  }, []);

  const stats = [
    { label: "Total Students", value: String(counts.students), sub: "Registered profiles", icon: Users },
    { label: "Course Purchases", value: String(counts.purchases), sub: `₹${counts.revenueInr} revenue`, icon: CreditCard },
    { label: "Checkout Leads", value: String(counts.leads), sub: "Captured for follow-up", icon: BookOpen },
    { label: "Audit Events", value: String(auditLogs.length), sub: "Admin actions logged", icon: Trophy },
  ];

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl text-forest">
            Admin Overview
          </h1>
          <p className="text-sm text-muted">
            Live metrics from Supabase Postgres—course sales, leads, security logs, and ledger.
          </p>
        </div>
        <Link href="/admin/course">
          <Button variant="primary">
            Manage Course &amp; E-Book
          </Button>
        </Link>
      </div>

      {!configured && (
        <Card className="p-4 border-gold bg-gold/15 text-xs text-forest">
          Supabase is not connected yet. Add your Supabase keys in <code>.env.local</code> and run the SQL migrations to see live numbers.
        </Card>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <Card key={s.label} className="p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-muted">{s.label}</p>
                <Icon className="h-4 w-4 text-peacock" />
              </div>
              <p className="font-serif text-2xl text-forest mt-2">{s.value}</p>
              <p className="text-xs text-peacock font-medium mt-1">{s.sub}</p>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-lg text-forest">Recent Audit Log</h2>
            <Badge variant="default">Live Trail</Badge>
          </div>
          {auditLogs.length === 0 ? (
            <p className="text-sm text-muted">No admin audit actions recorded yet.</p>
          ) : (
            <div className="space-y-3 text-sm">
              {auditLogs.slice(0, 6).map((log) => (
                <div key={log.id} className="flex items-center justify-between border-b border-forest/10 pb-2.5 last:border-none">
                  <span className="text-ink">
                    <strong className="text-forest">{log.action}</strong> ({log.target_type || "system"})
                  </span>
                  <span className="text-xs text-muted shrink-0 ml-2">
                    {new Date(log.created_at).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-6 space-y-4">
          <h2 className="font-serif text-lg text-forest">Quick Actions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Link href="/admin/course" className="rounded-xl border border-forest/15 bg-cream p-4 hover:border-peacock flex items-center justify-between">
              <span className="text-sm font-semibold text-forest">Edit Course &amp; Price</span>
              <ArrowRight className="h-4 w-4 text-terracotta" />
            </Link>
            <Link href="/admin/leads" className="rounded-xl border border-forest/15 bg-cream p-4 hover:border-peacock flex items-center justify-between">
              <span className="text-sm font-semibold text-forest">Export Leads CSV</span>
              <ArrowRight className="h-4 w-4 text-terracotta" />
            </Link>
            <Link href="/admin/analytics" className="rounded-xl border border-forest/15 bg-cream p-4 hover:border-peacock flex items-center justify-between">
              <span className="text-sm font-semibold text-forest">UTM Attribution</span>
              <ArrowRight className="h-4 w-4 text-terracotta" />
            </Link>
            <Link href="/admin/ledger" className="rounded-xl border border-forest/15 bg-cream p-4 hover:border-peacock flex items-center justify-between">
              <span className="text-sm font-semibold text-forest">Partner Ledger</span>
              <ArrowRight className="h-4 w-4 text-terracotta" />
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
