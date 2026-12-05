"use client";

import React, { useEffect, useState } from "react";
import { Download } from "lucide-react";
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

  useEffect(() => {
    fetch("/api/admin/leads")
      .then((r) => r.json())
      .then((d) => {
        setConfigured(d.configured !== false);
        setLeads(d.leads || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const updateStatus = async (id: string, status: string) => {
    setLeads((prev) => prev.map((x) => (x.id === id ? { ...x, status } : x)));
    await fetch("/api/admin/leads", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    }).catch(() => {});
  };

  const exportCsv = () => {
    const header = "Name,Phone,Email,Status,UTM Source,UTM Campaign,Created At";
    const rows = leads.map(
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

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl text-forest">
            Guest Checkout Leads
          </h1>
          <p className="text-sm text-muted">
            Live leads captured from guest checkout before payment.
          </p>
        </div>
        <Button variant="outline" onClick={exportCsv} disabled={leads.length === 0}>
          <Download className="h-4 w-4" /> Export Leads CSV
        </Button>
      </div>

      {!configured && (
        <Card className="p-4 border-gold bg-gold/15 text-xs text-forest">
          Supabase is not connected yet. Add <code>NEXT_PUBLIC_SUPABASE_URL</code>, <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>, and <code>SUPABASE_SERVICE_ROLE_KEY</code> in <code>.env.local</code> to load live leads.
        </Card>
      )}

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-sand/60 border-b border-forest/15 text-xs uppercase text-muted font-mono">
              <tr>
                <th className="px-5 py-3.5">Lead</th>
                <th className="px-5 py-3.5">Phone</th>
                <th className="px-5 py-3.5">UTM Source / Campaign</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Follow-Up</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-forest/10">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-muted">
                    Loading real leads...
                  </td>
                </tr>
              ) : leads.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-muted">
                    No leads captured yet.
                  </td>
                </tr>
              ) : (
                leads.map((l) => (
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
                    <td className="px-5 py-4 text-right">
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
