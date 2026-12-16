"use client";

import React, { useEffect, useState } from "react";
import {
  Download,
  Search,
  RefreshCw,
  MessageCircle,
  Mail,
  CheckCircle2,
  AlertCircle,
  Tag,
} from "lucide-react";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

interface LeadRow {
  id: string;
  name: string;
  phone: string;
  email: string;
  status: string;
  utm_source: string | null;
  utm_campaign: string | null;
  created_at: string;
}

export default function AdminLeadsPage() {
  const [leads, setLeads] = useState<LeadRow[]>([]);
  const [configured, setConfigured] = useState(true);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("unpaid");
  const [offerCoupon, setOfferCoupon] = useState("");
  const [sendingId, setSendingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const showNotice = (type: "ok" | "err", text: string) => {
    setNotice({ type, text });
    setTimeout(() => setNotice(null), 4000);
  };

  const loadLeads = () => {
    setLoading(true);
    fetch("/api/admin/leads")
      .then((r) => r.json())
      .then((d) => {
        setConfigured(d.configured !== false);
        setLeads(d.leads || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const raf = requestAnimationFrame(loadLeads);
    return () => cancelAnimationFrame(raf);
  }, []);

  const updateStatus = async (id: string, status: string) => {
    setLeads((prev) => prev.map((x) => (x.id === id ? { ...x, status } : x)));
    await fetch("/api/admin/leads", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    }).catch(() => {});
  };

  const sendReminderEmail = async (lead: LeadRow) => {
    if (!lead.email) {
      showNotice("err", "This lead does not have an email address.");
      return;
    }
    setSendingId(lead.id);
    try {
      const res = await fetch("/api/admin/leads/remind", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leadId: lead.id,
          email: lead.email,
          name: lead.name,
          couponCode: offerCoupon.trim() || undefined,
        }),
      });
      const d = await res.json().catch(() => ({}));
      if (res.ok) {
        setLeads((prev) =>
          prev.map((x) => (x.id === lead.id ? { ...x, status: "follow_up" } : x))
        );
        showNotice(
          "ok",
          `Reminder email sent to ${lead.name} (${lead.email})${
            offerCoupon.trim() ? ` with code ${offerCoupon.trim().toUpperCase()}` : ""
          }!`
        );
      } else {
        showNotice("err", d.error || "Could not send reminder email.");
      }
    } catch {
      showNotice("err", "Network error while sending email.");
    } finally {
      setSendingId(null);
    }
  };

  const filtered = leads.filter((l) => {
    const matchesSearch =
      !search.trim() ||
      l.name.toLowerCase().includes(search.toLowerCase()) ||
      l.email.toLowerCase().includes(search.toLowerCase()) ||
      l.phone.toLowerCase().includes(search.toLowerCase());
    const matchesStatus =
      statusFilter === "all"
        ? true
        : statusFilter === "unpaid"
          ? l.status !== "paid" && l.status !== "closed"
          : l.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const exportCsv = () => {
    const header = "Name,Phone,Email,Status,UTM Source,UTM Campaign,Created At";
    const rows = filtered.map(
      (l) =>
        `"${l.name}","${l.phone}","${l.email}","${l.status}","${l.utm_source || ""}","${l.utm_campaign || ""}","${l.created_at}"`
    );
    const blob = new Blob([[header, ...rows].join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "instantka_leads.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const paidCount = leads.filter((l) => l.status === "paid").length;
  const pendingCount = leads.filter((l) => l.status !== "paid" && l.status !== "closed").length;

  return (
    <div className="space-y-6 max-w-7xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#14382C] dark:text-white">
            Interested Leads &amp; Checkout Recovery
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            People who opened checkout. Send a 1-click reminder email or WhatsApp offer to recover unpaid sales.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={loadLeads} isLoading={loading}>
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </Button>
          <Button variant="outline" size="sm" onClick={exportCsv} disabled={filtered.length === 0}>
            <Download className="h-4 w-4" /> Download Excel (CSV)
          </Button>
        </div>
      </div>

      {notice && (
        <div
          className={`rounded-2xl border p-4 text-sm font-semibold flex items-center gap-2.5 ${
            notice.type === "ok"
              ? "bg-emerald-50 dark:bg-emerald-500/15 border-emerald-300 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-200"
              : "bg-rose-50 dark:bg-rose-500/15 border-rose-300 dark:border-rose-500/30 text-rose-800 dark:text-rose-200"
          }`}
        >
          {notice.type === "ok" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{notice.text}</span>
        </div>
      )}

      {!configured && (
        <Card className="p-4 border-amber-300 bg-amber-50 text-xs text-amber-900">
          Database is not connected yet. Connect Supabase in <code>.env.local</code> to see live leads.
        </Card>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card className="p-4">
          <p className="text-xs text-slate-500">Total Leads</p>
          <p className="font-serif text-2xl font-bold text-[#14382C] dark:text-white mt-1">
            {leads.length}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-slate-500">Paid Students</p>
          <p className="font-serif text-2xl font-bold text-emerald-600 mt-1">{paidCount}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-slate-500">Unpaid (Needs Follow-Up)</p>
          <p className="font-serif text-2xl font-bold text-amber-600 mt-1">{pendingCount}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-slate-500">Conversion Rate</p>
          <p className="font-serif text-2xl font-bold text-violet-600 mt-1">
            {leads.length > 0 ? ((paidCount / leads.length) * 100).toFixed(1) : "0.0"}%
          </p>
        </Card>
      </div>

      {/* Optional Recovery Coupon Code Bar */}
      <Card className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-violet-50/60 dark:bg-violet-500/10 border-violet-200 dark:border-violet-500/20">
        <div className="flex items-start gap-2.5">
          <Tag className="h-4 w-4 text-violet-600 dark:text-violet-300 shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-bold text-[#14382C] dark:text-white">
              Optional: Add a Discount Code to Your Reminder Emails &amp; WhatsApp Messages
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Type a coupon code you created (like <code>SAVE50</code>) and it will automatically be included when you click Send Email or WhatsApp below.
            </p>
          </div>
        </div>
        <input
          type="text"
          value={offerCoupon}
          onChange={(e) => setOfferCoupon(e.target.value.replace(/\s+/g, "").toUpperCase())}
          placeholder="Example: SAVE50"
          className="h-10 w-full sm:w-44 px-3.5 rounded-xl border border-violet-300 dark:border-white/15 bg-white dark:bg-[#0E0B1A] text-xs font-mono font-bold text-[#14382C] dark:text-white uppercase shrink-0"
        />
      </Card>

      {/* Search & Status Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, or phone..."
            className="w-full h-10 pl-10 pr-4 rounded-xl border border-black/10 dark:border-white/15 bg-white dark:bg-[#161229] text-sm text-[#181A1F] dark:text-white focus:outline-none focus:border-violet-500"
          />
        </div>
        <div className="flex items-center gap-1.5 flex-wrap">
          {[
            { id: "unpaid", label: "Needs Follow-Up" },
            { id: "initiated", label: "Unpaid (New)" },
            { id: "follow_up", label: "Reminded" },
            { id: "paid", label: "Converted (Paid)" },
            { id: "closed", label: "Closed" },
            { id: "all", label: "All" },
          ].map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => setStatusFilter(st.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                statusFilter === st.id
                  ? "bg-[#6D28D9] text-white"
                  : "bg-white dark:bg-[#161229] text-slate-600 dark:text-slate-300 border border-black/10 dark:border-white/10"
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F6F5FB] dark:bg-white/5 border-b border-black/[0.06] dark:border-white/10 text-xs uppercase text-slate-500 font-bold">
              <tr>
                <th className="px-5 py-3.5">Student</th>
                <th className="px-5 py-3.5">Phone</th>
                <th className="px-5 py-3.5">Source</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Date</th>
                <th className="px-5 py-3.5 text-right">1-Click Follow-Up</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.05] dark:divide-white/[0.07]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-slate-400">
                    Loading interested leads...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-slate-400">
                    No matching leads found.
                  </td>
                </tr>
              ) : (
                filtered.map((l) => {
                  const needsFollowUp = l.status !== "paid" && l.status !== "closed";
                  const cleanOffer = offerCoupon.trim().toUpperCase();
                  const waText = cleanOffer
                    ? `Hi ${l.name}, you recently checked out InstantKA's 2026 Current Affairs Course! Use coupon code ${cleanOffer} for an instant discount and finish enrolling here: https://instantka.com/#buy`
                    : `Hi ${l.name}, you recently checked out InstantKA's 2026 Current Affairs Course! Need any help completing your enrollment? You can finish anytime at https://instantka.com/#buy`;

                  return (
                    <tr
                      key={l.id}
                      className="hover:bg-[#FAF9FE] dark:hover:bg-white/[0.02] transition-colors"
                    >
                      <td className="px-5 py-4">
                        <p className="font-bold text-[#14382C] dark:text-white">{l.name}</p>
                        <p className="text-xs text-slate-500">{l.email}</p>
                      </td>
                      <td className="px-5 py-4 font-mono text-xs text-[#14382C] dark:text-slate-300">
                        {l.phone}
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-500">
                        {l.utm_source || "direct"} / {l.utm_campaign || "—"}
                      </td>
                      <td className="px-5 py-4">
                        <Badge variant={l.status === "paid" ? "success" : "amber"}>
                          {l.status === "paid"
                            ? "Paid"
                            : l.status === "follow_up"
                            ? "Reminded"
                            : l.status === "closed"
                            ? "Closed"
                            : "Needs Follow-Up"}
                        </Badge>
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-500">
                        {new Date(l.created_at).toLocaleDateString("en-IN")}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                          {needsFollowUp && l.email && (
                            <button
                              type="button"
                              disabled={sendingId === l.id}
                              onClick={() => sendReminderEmail(l)}
                              className="inline-flex items-center gap-1 rounded-xl bg-violet-600/10 hover:bg-violet-600 text-violet-700 dark:text-violet-300 hover:text-white px-2.5 py-1.5 text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
                            >
                              <Mail className="h-3.5 w-3.5" />
                              {sendingId === l.id ? "Sending..." : "Send Email"}
                            </button>
                          )}

                          {needsFollowUp && l.phone && (
                            <a
                              href={`https://wa.me/91${l.phone.replace(/\D/g, "").slice(-10)}?text=${encodeURIComponent(
                                waText
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => updateStatus(l.id, "follow_up")}
                              className="inline-flex items-center gap-1 rounded-xl bg-emerald-500/12 hover:bg-emerald-600 text-emerald-700 dark:text-emerald-300 hover:text-white px-2.5 py-1.5 text-xs font-bold transition-colors"
                            >
                              <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                            </a>
                          )}

                          <select
                            value={l.status}
                            onChange={(e) => updateStatus(l.id, e.target.value)}
                            className="rounded-xl border border-black/10 dark:border-white/15 bg-white dark:bg-[#0E0B1A] px-2 py-1 text-xs font-bold text-[#14382C] dark:text-white"
                          >
                            <option value="initiated">Unpaid</option>
                            <option value="follow_up">Reminded</option>
                            <option value="paid">Paid</option>
                            <option value="closed">Closed</option>
                          </select>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
