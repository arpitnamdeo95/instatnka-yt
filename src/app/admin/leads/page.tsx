"use client";

import React, { useEffect, useState } from "react";
import { Download, Search, RefreshCw, MessageCircle } from "lucide-react";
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
  const [statusFilter, setStatusFilter] = useState("all");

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

  const filtered = leads.filter((l) => {
    const matchesSearch =
      !search.trim() ||
      l.name.toLowerCase().includes(search.toLowerCase()) ||
      l.email.toLowerCase().includes(search.toLowerCase()) ||
      l.phone.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || l.status === statusFilter;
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
  const followUpCount = leads.filter((l) => l.status === "follow_up" || l.status === "initiated").length;

  return (
    <div className="space-y-6 max-w-7xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-forest">
            Guest Checkout Leads
          </h1>
          <p className="text-sm text-muted">
            Live leads captured from guest checkout before payment — track follow-ups and export CSV.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={loadLeads} isLoading={loading}>
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </Button>
          <Button variant="outline" size="sm" onClick={exportCsv} disabled={filtered.length === 0}>
            <Download className="h-4 w-4" /> Export Leads CSV
          </Button>
        </div>
      </div>

      {!configured && (
        <Card className="p-4 border-gold bg-gold/15 text-xs text-forest">
          Supabase is not connected yet. Connect <code>.env.local</code> to load live leads.
        </Card>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card className="p-4">
          <p className="text-xs text-muted">Total Leads</p>
          <p className="font-serif text-2xl font-bold text-forest mt-1">{leads.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted">Converted (Paid)</p>
          <p className="font-serif text-2xl font-bold text-emerald-600 mt-1">{paidCount}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted">Pending / Follow-Up</p>
          <p className="font-serif text-2xl font-bold text-terracotta mt-1">{followUpCount}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted">Conversion Rate</p>
          <p className="font-serif text-2xl font-bold text-peacock mt-1">
            {leads.length > 0 ? ((paidCount / leads.length) * 100).toFixed(1) : "0.0"}%
          </p>
        </Card>
      </div>

      {/* Search & Status Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="h-4 w-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, or phone..."
            className="w-full h-10 pl-10 pr-4 rounded-xl border border-forest/20 bg-cream-2 text-sm text-ink focus:outline-none focus:border-forest"
          />
        </div>
        <div className="flex items-center gap-1.5 flex-wrap">
          {["all", "initiated", "follow_up", "paid", "closed"].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition-colors cursor-pointer ${
                statusFilter === st
                  ? "bg-forest text-white"
                  : "bg-cream-2 text-forest/80 border border-forest/15"
              }`}
            >
              {st.replace("_", " ")}
            </button>
          ))}
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-sand/60 border-b border-forest/15 text-xs uppercase text-muted font-mono">
              <tr>
                <th className="px-5 py-3.5">Lead</th>
                <th className="px-5 py-3.5">Phone</th>
                <th className="px-5 py-3.5">UTM Source / Campaign</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Captured</th>
                <th className="px-5 py-3.5 text-right">Follow-Up</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-forest/10">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-muted">
                    Loading real leads...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-muted">
                    No matching leads found.
                  </td>
                </tr>
              ) : (
                filtered.map((l) => (
                  <tr key={l.id} className="hover:bg-cream">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-forest">{l.name}</p>
                      <p className="text-xs text-muted">{l.email}</p>
                    </td>
                    <td className="px-5 py-4 font-mono text-xs text-forest">{l.phone}</td>
                    <td className="px-5 py-4 text-xs text-muted">
                      {l.utm_source || "direct"} / {l.utm_campaign || "—"}
                    </td>
                    <td className="px-5 py-4">
                      <Badge variant={l.status === "paid" ? "success" : "amber"}>
                        {l.status}
                      </Badge>
                    </td>
                    <td className="px-5 py-4 text-xs text-muted">
                      {new Date(l.created_at).toLocaleDateString("en-IN")}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        {l.status !== "paid" && l.phone && (
                          <a
                            href={`https://wa.me/91${l.phone.replace(/\D/g, "").slice(-10)}?text=${encodeURIComponent(
                              `Hi ${l.name}, you recently checked out InstantKA's 2026 Current Affairs Course! Need any help completing your enrollment? You can finish anytime at https://instantka.com/#buy`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => updateStatus(l.id, "follow_up")}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/12 hover:bg-emerald-600 text-emerald-700 hover:text-white px-2.5 py-1 text-xs font-semibold transition-colors"
                            title="Send 1-click WhatsApp follow-up"
                          >
                            <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                          </a>
                        )}
                        <select
                          value={l.status}
                          onChange={(e) => updateStatus(l.id, e.target.value)}
                          className="rounded-lg border border-forest/20 bg-cream px-2.5 py-1 text-xs font-semibold text-forest"
                        >
                          <option value="initiated">initiated</option>
                          <option value="follow_up">follow_up</option>
                          <option value="paid">paid</option>
                          <option value="closed">closed</option>
                        </select>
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
