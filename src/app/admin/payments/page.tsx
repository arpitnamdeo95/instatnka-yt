"use client";

import React, { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

interface PaymentRow {
  id: string;
  user_id: string;
  razorpay_payment_id: string | null;
  amount_paise: number;
  status: string;
  created_at: string;
}

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<PaymentRow[]>([]);
  const [configured, setConfigured] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/overview")
      .then((r) => r.json())
      .then((d) => {
        setConfigured(d.configured !== false);
        setPayments(d.payments || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const exportCsv = () => {
    const header = "Payment ID,User ID,Amount INR,Status,Date";
    const rows = payments.map(
      (p) =>
        `${p.razorpay_payment_id || p.id},${p.user_id},${(p.amount_paise / 100).toFixed(2)},${p.status},${p.created_at}`
    );
    const blob = new Blob([[header, ...rows].join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "instantka_payments.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl text-forest">
            Payments Overview
          </h1>
          <p className="text-sm text-muted">
            Verified Razorpay course purchases, refund status, and CSV export.
          </p>
        </div>
        <Button variant="outline" onClick={exportCsv} disabled={payments.length === 0}>
          <Download className="h-4 w-4" /> Export CSV
        </Button>
      </div>

      {!configured && (
        <Card className="p-4 border-gold bg-gold/15 text-xs text-forest">
          Supabase is not connected yet. Connect <code>.env.local</code> to view live payments.
        </Card>
      )}

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-sand/60 border-b border-forest/15 text-xs uppercase text-muted font-mono">
              <tr>
                <th className="px-5 py-3.5">Razorpay ID</th>
                <th className="px-5 py-3.5">Buyer ID</th>
                <th className="px-5 py-3.5">Amount</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Date</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-forest/10">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-muted">
                    Loading live payments...
                  </td>
                </tr>
              ) : payments.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-muted">
                    No course purchases recorded yet.
                  </td>
                </tr>
              ) : (
                payments.map((p) => (
                  <tr key={p.id} className="hover:bg-cream">
                    <td className="px-5 py-4 font-mono text-xs font-semibold text-peacock">
                      {p.razorpay_payment_id || p.id}
                    </td>
                    <td className="px-5 py-4 font-mono text-xs text-ink">{p.user_id}</td>
                    <td className="px-5 py-4 font-bold text-forest">
                      ₹{(p.amount_paise / 100).toFixed(2)}
                    </td>
                    <td className="px-5 py-4">
                      <Badge variant={p.status === "active" ? "success" : "danger"}>
                        {p.status}
                      </Badge>
                    </td>
                    <td className="px-5 py-4 text-muted text-xs">
                      {new Date(p.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-4 text-right">
                      {p.status === "active" && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={async () => {
                            const res = await fetch("/api/admin/refund", {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ purchaseId: p.id }),
                            });
                            if (res.ok) {
                              setPayments((prev) =>
                                prev.map((x) => (x.id === p.id ? { ...x, status: "refunded" } : x))
                              );
                            }
                          }}
                        >
                          Issue Refund
                        </Button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
