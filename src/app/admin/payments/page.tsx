"use client";

import React, { useEffect, useState } from "react";
import { Download, Search, FileText, RefreshCw } from "lucide-react";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

interface PaymentRow {
  id: string;
  user_id: string;
  buyer_name?: string;
  buyer_email?: string;
  razorpay_payment_id: string | null;
  amount_paise: number;
  status: string;
  created_at: string;
}

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<PaymentRow[]>([]);
  const [configured, setConfigured] = useState(true);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState("");

  const loadPayments = () => {
    setLoading(true);
    fetch("/api/admin/overview")
      .then((r) => r.json())
      .then((d) => {
        setConfigured(d.configured !== false);
        setPayments(d.payments || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const raf = requestAnimationFrame(loadPayments);
    return () => cancelAnimationFrame(raf);
  }, []);

  const filtered = payments.filter((p) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      (p.buyer_name || "").toLowerCase().includes(q) ||
      (p.buyer_email || "").toLowerCase().includes(q) ||
      (p.razorpay_payment_id || p.id).toLowerCase().includes(q)
    );
  });

  const activePayments = payments.filter((p) => p.status === "active");
  const totalRevenueInr = Math.round(
    activePayments.reduce((sum, p) => sum + (p.amount_paise || 0), 0) / 100
  );
  const refundedCount = payments.filter((p) => p.status === "refunded").length;

  const exportCsv = () => {
    const header = "Payment ID,Buyer Name,Buyer Email,Amount INR,Status,Date";
    const rows = filtered.map(
      (p) =>
        `"${p.razorpay_payment_id || p.id}","${p.buyer_name || ""}","${p.buyer_email || ""}",${(p.amount_paise / 100).toFixed(2)},${p.status},${p.created_at}`
    );
    const blob = new Blob([[header, ...rows].join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "instantka_payments.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const issueRefund = async (p: PaymentRow) => {
    if (
      !window.confirm(
        `Issue full refund of ₹${(p.amount_paise / 100).toFixed(2)} for ${p.buyer_email || p.user_id} and revoke course access?`
      )
    ) {
      return;
    }
    const res = await fetch("/api/admin/refund", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ purchaseId: p.id }),
    });
    if (res.ok) {
      setPayments((prev) =>
        prev.map((x) => (x.id === p.id ? { ...x, status: "refunded" } : x))
      );
      setToast("Refund processed and course access revoked.");
      setTimeout(() => setToast(""), 3500);
    } else {
      const d = await res.json().catch(() => ({}));
      setToast(d.error || "Could not process refund.");
    }
  };

  return (
    <div className="space-y-6 max-w-7xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-forest">
            Payments &amp; Refunds
          </h1>
          <p className="text-sm text-muted">
            Verified Razorpay course purchases, GST invoices, refund actions, and CSV export.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={loadPayments} isLoading={loading}>
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </Button>
          <Button variant="outline" size="sm" onClick={exportCsv} disabled={filtered.length === 0}>
            <Download className="h-4 w-4" /> Export CSV
          </Button>
        </div>
      </div>

      {toast && (
        <Card className="p-3 bg-peacock/10 border-peacock/30 text-xs font-semibold text-peacock">
          {toast}
        </Card>
      )}

      {!configured && (
        <Card className="p-4 border-gold bg-gold/15 text-xs text-forest">
          Supabase is not connected yet. Connect <code>.env.local</code> to view live payments.
        </Card>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-4">
          <p className="text-xs text-muted">Active Revenue</p>
          <p className="font-serif text-2xl font-bold text-emerald-600 mt-1">
            ₹{totalRevenueInr.toLocaleString("en-IN")}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted">Active Purchases</p>
          <p className="font-serif text-2xl font-bold text-forest mt-1">{activePayments.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted">Refunded Orders</p>
          <p className="font-serif text-2xl font-bold text-terracotta mt-1">{refundedCount}</p>
        </Card>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="h-4 w-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search buyer name, email, or Razorpay ID..."
          className="w-full h-10 pl-10 pr-4 rounded-xl border border-forest/20 bg-cream-2 text-sm text-ink focus:outline-none focus:border-forest"
        />
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-sand/60 border-b border-forest/15 text-xs uppercase text-muted font-mono">
              <tr>
                <th className="px-5 py-3.5">Payment ID</th>
                <th className="px-5 py-3.5">Buyer</th>
                <th className="px-5 py-3.5">Amount</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Date</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-forest/10">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-muted">
                    Loading live payments...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-muted">
                    No course purchases recorded yet.
                  </td>
                </tr>
              ) : (
                filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-cream">
                    <td className="px-5 py-4 font-mono text-xs font-semibold text-peacock">
                      {p.razorpay_payment_id || p.id.slice(0, 14)}
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-forest">{p.buyer_name || "Student"}</p>
                      <p className="text-xs text-muted">{p.buyer_email || p.user_id}</p>
                    </td>
                    <td className="px-5 py-4 font-bold text-forest">
                      ₹{(p.amount_paise / 100).toFixed(2)}
                    </td>
                    <td className="px-5 py-4">
                      <Badge variant={p.status === "active" ? "success" : "danger"}>
                        {p.status}
                      </Badge>
                    </td>
                    <td className="px-5 py-4 text-muted text-xs">
                      {new Date(p.created_at).toLocaleDateString("en-IN")}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <a
                          href={`/api/invoice/${p.id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-forest/15 px-2.5 py-1 text-xs font-semibold text-forest hover:bg-cream"
                        >
                          <FileText className="h-3.5 w-3.5" /> Invoice
                        </a>
                        {p.status === "active" && (
                          <Button variant="outline" size="sm" onClick={() => issueRefund(p)}>
                            Issue Refund
                          </Button>
                        )}
                      </div>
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
