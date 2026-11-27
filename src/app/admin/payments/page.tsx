"use client";

import React from "react";
import { Download } from "lucide-react";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export default function AdminPaymentsPage() {
  const payments = [
    {
      id: "pay_P9x7aB2k",
      student: "priya@example.com",
      amount: "₹449",
      status: "captured",
      date: "2026-11-26",
    },
    {
      id: "pay_P9x1zC8m",
      student: "amit@example.com",
      amount: "₹399",
      status: "captured",
      date: "2026-11-25",
    },
  ];

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl text-forest">
            Payments Overview
          </h1>
          <p className="text-sm text-muted">
            Verified Razorpay transactions, plan statuses, and CSV export.
          </p>
        </div>
        <Button variant="outline">
          <Download className="h-4 w-4" /> Export CSV
        </Button>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-sand/60 border-b border-forest/15 text-xs uppercase text-muted font-mono">
              <tr>
                <th className="px-5 py-3.5">Razorpay ID</th>
                <th className="px-5 py-3.5">Student</th>
                <th className="px-5 py-3.5">Amount</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-forest/10">
              {payments.map((p) => (
                <tr key={p.id} className="hover:bg-cream">
                  <td className="px-5 py-4 font-mono text-xs font-semibold text-peacock">{p.id}</td>
                  <td className="px-5 py-4 text-ink">{p.student}</td>
                  <td className="px-5 py-4 font-bold text-forest">{p.amount}</td>
                  <td className="px-5 py-4">
                    <Badge variant="success">{p.status}</Badge>
                  </td>
                  <td className="px-5 py-4 text-muted">{p.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
