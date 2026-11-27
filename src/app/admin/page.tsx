import React from "react";
import Link from "next/link";
import { Users, CreditCard, BookOpen, Trophy, UploadCloud, ArrowRight } from "lucide-react";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export default function AdminOverviewPage() {
  const stats = [
    { label: "Total Students", value: "1,248", sub: "+42 this week", icon: Users },
    { label: "Active Paid Plans", value: "386", sub: "₹1,73,314 revenue", icon: CreditCard },
    { label: "Published Classes", value: "24", sub: "340+ Questions", icon: BookOpen },
    { label: "Mock Attempts", value: "892", sub: "148 Certificates issued", icon: Trophy },
  ];

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl text-forest">
            Admin Overview
          </h1>
          <p className="text-sm text-muted">
            Manage content, students, payments, coupons, and bulk uploads.
          </p>
        </div>
        <Link href="/admin/uploads">
          <Button variant="primary">
            <UploadCloud className="h-4 w-4" />
            Bulk CSV Upload
          </Button>
        </Link>
      </div>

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
        {/* Weekly Active Students Bar Chart */}
        <Card className="p-6 space-y-4 lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-serif text-lg text-forest">Weekly Active Aspirants &amp; Quiz Attempts</h2>
              <p className="text-xs text-muted">Last 7 days (IST) across Daily GK, Flashcards &amp; Mock Tests</p>
            </div>
            <Badge variant="teal">+18% vs last week</Badge>
          </div>
          <div className="grid grid-cols-7 gap-3 items-end h-36 pt-4">
            {[
              { day: "Mon", val: 62, count: "412" },
              { day: "Tue", val: 74, count: "498" },
              { day: "Wed", val: 68, count: "455" },
              { day: "Thu", val: 85, count: "570" },
              { day: "Fri", val: 92, count: "624" },
              { day: "Sat", val: 88, count: "590" },
              { day: "Sun", val: 98, count: "668" },
            ].map((bar) => (
              <div key={bar.day} className="flex flex-col items-center gap-1.5 h-full justify-end">
                <span className="text-[10px] font-mono font-semibold text-forest">{bar.count}</span>
                <div className="w-full max-w-[40px] rounded-t-xl bg-gradient-to-t from-forest to-peacock transition-all" style={{ height: `${bar.val}%` }} />
                <span className="text-xs font-mono text-muted">{bar.day}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-lg text-forest">Recent Audit Log</h2>
            <Badge variant="default">Live Trail</Badge>
          </div>
          <div className="space-y-3 text-sm">
            {[
              { actor: "Admin", action: "Published 'Top 50 National Appointments 2026'", time: "10m ago" },
              { actor: "Admin", action: "Created coupon SSC50 (₹50 flat off)", time: "2h ago" },
              { actor: "Admin", action: "Extended trial (+7 days) for rahul@example.com", time: "1d ago" },
            ].map((log, i) => (
              <div key={i} className="flex items-center justify-between border-b border-forest/10 pb-2.5 last:border-none">
                <span className="text-ink">
                  <strong className="text-forest">{log.actor}:</strong> {log.action}
                </span>
                <span className="text-xs text-muted shrink-0 ml-2">{log.time}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6 space-y-4">
          <h2 className="font-serif text-lg text-forest">Quick Actions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Link href="/admin/content" className="rounded-xl border border-forest/15 bg-cream p-4 hover:border-peacock flex items-center justify-between">
              <span className="text-sm font-semibold text-forest">Add New Class</span>
              <ArrowRight className="h-4 w-4 text-terracotta" />
            </Link>
            <Link href="/admin/mock-tests" className="rounded-xl border border-forest/15 bg-cream p-4 hover:border-peacock flex items-center justify-between">
              <span className="text-sm font-semibold text-forest">Create Mock Test</span>
              <ArrowRight className="h-4 w-4 text-terracotta" />
            </Link>
            <Link href="/admin/students" className="rounded-xl border border-forest/15 bg-cream p-4 hover:border-peacock flex items-center justify-between">
              <span className="text-sm font-semibold text-forest">Manage Students</span>
              <ArrowRight className="h-4 w-4 text-terracotta" />
            </Link>
            <Link href="/admin/coupons" className="rounded-xl border border-forest/15 bg-cream p-4 hover:border-peacock flex items-center justify-between">
              <span className="text-sm font-semibold text-forest">Edit Plan Price</span>
              <ArrowRight className="h-4 w-4 text-terracotta" />
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
