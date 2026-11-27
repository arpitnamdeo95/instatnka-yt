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
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
            Admin Overview
          </h1>
          <p className="text-sm text-slate-500">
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
                <p className="text-xs font-medium text-slate-500">{s.label}</p>
                <Icon className="h-4 w-4 text-indigo-600" />
              </div>
              <p className="font-display text-2xl font-bold text-slate-900 mt-2">{s.value}</p>
              <p className="text-xs text-teal-600 font-medium mt-1">{s.sub}</p>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-slate-900">Recent Audit Log</h2>
            <Badge variant="default">Live Trail</Badge>
          </div>
          <div className="space-y-3 text-sm">
            {[
              { actor: "Admin", action: "Published 'Top 50 National Appointments 2026'", time: "10m ago" },
              { actor: "Admin", action: "Created coupon SSC50 (₹50 flat off)", time: "2h ago" },
              { actor: "Admin", action: "Extended trial (+7 days) for rahul@example.com", time: "1d ago" },
            ].map((log, i) => (
              <div key={i} className="flex items-center justify-between border-b border-slate-100 pb-2.5 last:border-none">
                <span className="text-slate-700">
                  <strong>{log.actor}:</strong> {log.action}
                </span>
                <span className="text-xs text-slate-400 shrink-0 ml-2">{log.time}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6 space-y-4">
          <h2 className="font-display font-bold text-slate-900">Quick Actions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Link href="/admin/content" className="rounded-xl border border-slate-200 p-4 hover:border-indigo-300 flex items-center justify-between">
              <span className="text-sm font-semibold">Add New Class</span>
              <ArrowRight className="h-4 w-4 text-indigo-600" />
            </Link>
            <Link href="/admin/mock-tests" className="rounded-xl border border-slate-200 p-4 hover:border-indigo-300 flex items-center justify-between">
              <span className="text-sm font-semibold">Create Mock Test</span>
              <ArrowRight className="h-4 w-4 text-indigo-600" />
            </Link>
            <Link href="/admin/students" className="rounded-xl border border-slate-200 p-4 hover:border-indigo-300 flex items-center justify-between">
              <span className="text-sm font-semibold">Manage Students</span>
              <ArrowRight className="h-4 w-4 text-indigo-600" />
            </Link>
            <Link href="/admin/coupons" className="rounded-xl border border-slate-200 p-4 hover:border-indigo-300 flex items-center justify-between">
              <span className="text-sm font-semibold">Edit Plan Price</span>
              <ArrowRight className="h-4 w-4 text-indigo-600" />
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
