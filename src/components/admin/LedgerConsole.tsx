"use client";

import React, { useEffect, useState } from "react";
import { Download, Plus } from "lucide-react";
import { type ShareBase } from "@/lib/ledger";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

interface LedgerRow {
  id: string;
  razorpay_payment_id: string | null;
  gross_paise: number;
  gst_paise: number;
  gateway_fee_paise: number;
  refund_paise: number;
  net_paise: number;
  partner_share_paise: number;
  utm_source: string | null;
  utm_campaign: string | null;
  occurred_at: string;
}

interface AdSpendRow {
  id: string;
  spend_date: string;
  platform: string;
  amount_paise: number;
}

export function LedgerConsole({ readOnly = false }: { readOnly?: boolean }) {
  const [configured, setConfigured] = useState(true);
  const [loading, setLoading] = useState(true);
  const [ledger, setLedger] = useState<LedgerRow[]>([]);
  const [adSpends, setAdSpends] = useState<AdSpendRow[]>([]);
  const [shareBps, setShareBps] = useState(3000);
  const [shareBase, setShareBase] = useState<ShareBase>("net_of_fees_and_gst");
  const [newAdDate, setNewAdDate] = useState("");
  const [newAdAmount, setNewAdAmount] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      setNewAdDate(new Date().toISOString().slice(0, 10));
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    fetch("/api/admin/ledger")
      .then((r) => r.json())
      .then((d) => {
        setConfigured(d.configured !== false);
        setLedger(d.ledger || []);
        setAdSpends(d.adSpends || []);
        if (d.settings) {
          setShareBps(d.settings.share_bps ?? 3000);
          setShareBase((d.settings.share_base as ShareBase) ?? "net_of_fees_and_gst");
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const totalGrossPaise = ledger.reduce((a, r) => a + r.gross_paise, 0);
  const totalRefundPaise = ledger.reduce((a, r) => a + r.refund_paise, 0);
  const totalAdSpendPaise = adSpends.reduce((a, s) => a + s.amount_paise, 0);
  const totalSharePaise = ledger.reduce((a, r) => a + r.partner_share_paise, 0);

  const saveShareSettings = async () => {
    setStatusMsg("");
    const res = await fetch("/api/admin/ledger", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "partner_settings", shareBps, shareBase }),
    });
    setStatusMsg(res.ok ? "Effective-from share settings saved." : "Could not save settings.");
  };

  const logAdSpend = async () => {
    const amt = Number(newAdAmount);
    if (!amt || amt <= 0) return;
    const res = await fetch("/api/admin/ledger", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "ad_spend",
        spendDate: newAdDate,
        platform: "meta",
        amountInr: amt,
      }),
    });
    const d = await res.json();
    if (res.ok && d.adSpend) {
      setAdSpends((prev) => [d.adSpend, ...prev]);
      setNewAdAmount("");
      setStatusMsg("Ad spend entry recorded.");
    }
  };

  const exportCsv = () => {
    const header = "Payment ID,Date,Gross INR,GST INR,Gateway Fee INR,Refund INR,Net INR,Partner Share INR,UTM";
    const rows = ledger.map(
      (r) =>
        `${r.razorpay_payment_id || r.id},${r.occurred_at},${(r.gross_paise / 100).toFixed(2)},${(r.gst_paise / 100).toFixed(2)},${(r.gateway_fee_paise / 100).toFixed(2)},${(r.refund_paise / 100).toFixed(2)},${(r.net_paise / 100).toFixed(2)},${(r.partner_share_paise / 100).toFixed(2)},"${r.utm_source || ""}/${r.utm_campaign || ""}"`
    );
    const blob = new Blob([[header, ...rows].join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "partner_revenue_ledger.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Badge variant="violet" className="mb-1">
            {readOnly ? "Read-Only Partner Role" : "Admin Revenue Ledger"}
          </Badge>
          <h1 className="font-serif text-2xl sm:text-3xl text-forest">
            Partner Revenue Ledger
          </h1>
          <p className="text-sm text-muted">
            Live per-sale ledger from verified Razorpay webhooks (integer paise).
          </p>
        </div>
        <Button variant="outline" onClick={exportCsv} disabled={ledger.length === 0}>
          <Download className="h-4 w-4" /> Export Statement CSV
        </Button>
      </div>

      {!configured && (
        <Card className="p-4 border-gold bg-gold/15 text-xs text-forest">
          Supabase is not connected yet. Connect <code>.env.local</code> and run migrations to record and inspect live ledger entries.
        </Card>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4">
          <p className="text-xs text-muted">Gross Sales</p>
          <p className="font-serif text-2xl text-forest mt-1">
            ₹{(totalGrossPaise / 100).toFixed(2)}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted">Refunds</p>
          <p className="font-serif text-2xl text-terracotta mt-1">
            -₹{(totalRefundPaise / 100).toFixed(2)}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted">Ad Spend Logged</p>
          <p className="font-serif text-2xl text-forest mt-1">
            ₹{(totalAdSpendPaise / 100).toFixed(2)}
          </p>
        </Card>
        <Card className="p-4 bg-forest text-cream border-none">
          <p className="text-xs text-sage">Partner Share ({(shareBps / 100).toFixed(2)}%)</p>
          <p className="font-serif text-2xl text-gold mt-1">
            ₹{(totalSharePaise / 100).toFixed(2)}
          </p>
        </Card>
      </div>

      {!readOnly && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <Card className="p-5 space-y-4">
            <h2 className="font-serif text-lg text-forest">Share Settings (Effective-From)</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-muted mb-1">
                  Share Percentage (%)
                </label>
                <input
                  type="number"
                  value={shareBps / 100}
                  onChange={(e) => setShareBps(Math.round(Number(e.target.value) * 100))}
                  className="w-full h-10 px-3 rounded-xl border border-forest/20 bg-cream text-sm font-bold text-forest"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-muted mb-1">
                  Calculation Base
                </label>
                <select
                  value={shareBase}
                  onChange={(e) => setShareBase(e.target.value as ShareBase)}
                  className="w-full h-10 px-3 rounded-xl border border-forest/20 bg-cream text-xs font-semibold text-forest"
                >
                  <option value="gross">Gross Revenue</option>
                  <option value="net_of_fees_and_gst">Net of Fees &amp; GST</option>
                  <option value="net_of_fees_gst_and_ad_spend">Net of Fees, GST &amp; Ad Spend</option>
                </select>
              </div>
            </div>
            <Button variant="primary" size="sm" onClick={saveShareSettings}>
              Save Effective-From Setting
            </Button>
          </Card>

          <Card className="p-5 space-y-4">
            <h2 className="font-serif text-lg text-forest">Add Ad Spend Entry</h2>
            <div className="flex flex-wrap gap-2 items-end">
              <div>
                <label className="block text-xs text-muted mb-1">Date</label>
                <input
                  type="date"
                  value={newAdDate}
                  onChange={(e) => setNewAdDate(e.target.value)}
                  className="h-10 px-3 rounded-xl border border-forest/20 bg-cream text-xs"
                />
              </div>
              <div>
                <label className="block text-xs text-muted mb-1">Amount (₹)</label>
                <input
                  type="number"
                  value={newAdAmount}
                  onChange={(e) => setNewAdAmount(e.target.value)}
                  placeholder="1500"
                  className="h-10 w-28 px-3 rounded-xl border border-forest/20 bg-cream text-xs font-bold"
                />
              </div>
              <Button variant="primary" size="sm" onClick={logAdSpend}>
                <Plus className="h-4 w-4" /> Log Spend
              </Button>
            </div>
            {statusMsg && <p className="text-xs font-semibold text-peacock">{statusMsg}</p>}
          </Card>
        </div>
      )}

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-sand/60 border-b border-forest/15 text-xs uppercase text-muted font-mono">
              <tr>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Gross</th>
                <th className="px-4 py-3">GST</th>
                <th className="px-4 py-3">Fee</th>
                <th className="px-4 py-3">Refund</th>
                <th className="px-4 py-3">Net</th>
                <th className="px-4 py-3">Partner Share</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-forest/10">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-muted">
                    Loading live ledger...
                  </td>
                </tr>
              ) : ledger.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-muted">
                    No ledger entries recorded yet.
                  </td>
                </tr>
              ) : (
                ledger.map((r) => (
                  <tr key={r.id} className="hover:bg-cream">
                    <td className="px-4 py-3">
                      <p className="font-mono font-semibold text-peacock">
                        {r.razorpay_payment_id || r.id}
                      </p>
                      <p className="text-[11px] text-muted">
                        {new Date(r.occurred_at).toLocaleDateString()} • {r.utm_source || "direct"}
                      </p>
                    </td>
                    <td className="px-4 py-3">₹{(r.gross_paise / 100).toFixed(2)}</td>
                    <td className="px-4 py-3">₹{(r.gst_paise / 100).toFixed(2)}</td>
                    <td className="px-4 py-3">₹{(r.gateway_fee_paise / 100).toFixed(2)}</td>
                    <td className="px-4 py-3 text-terracotta">₹{(r.refund_paise / 100).toFixed(2)}</td>
                    <td className="px-4 py-3 font-semibold text-forest">₹{(r.net_paise / 100).toFixed(2)}</td>
                    <td className="px-4 py-3 font-bold text-forest">₹{(r.partner_share_paise / 100).toFixed(2)}</td>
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
