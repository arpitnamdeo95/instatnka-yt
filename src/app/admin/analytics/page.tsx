"use client";

import React, { useEffect, useState } from "react";
import { Card, Badge } from "@/components/ui/Card";

interface UtmRow {
  source: string;
  campaign: string;
  leads: number;
  paid: number;
}

export default function AdminAnalyticsPage() {
  const [utmStats, setUtmStats] = useState<UtmRow[]>([]);
  const [configured, setConfigured] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/overview")
      .then((r) => r.json())
      .then((d) => {
        setConfigured(d.configured !== false);
        setUtmStats(d.utmStats || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const totalLeads = utmStats.reduce((s, r) => s + r.leads, 0);
  const totalPaid = utmStats.reduce((s, r) => s + r.paid, 0);
  const overallConv = totalLeads > 0 ? ((totalPaid / totalLeads) * 100).toFixed(1) : "0.0";

  return (
    <div className="space-y-6 max-w-6xl">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-forest">
          Sales by UTM Source &amp; Meta Ads
        </h1>
        <p className="text-sm text-muted">
          Live conversion attribution aggregated from captured checkout leads and verified purchases.
        </p>
      </div>

      {!configured && (
        <Card className="p-4 border-gold bg-gold/15 text-xs text-forest">
          Supabase is not connected yet. Connect <code>.env.local</code> to view live UTM attribution.
        </Card>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-4">
          <p className="text-xs text-muted">Attributed Leads</p>
          <p className="font-serif text-2xl font-bold text-forest mt-1">{totalLeads}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted">Attributed Paid Sales</p>
          <p className="font-serif text-2xl font-bold text-emerald-600 mt-1">{totalPaid}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted">Blended Conversion</p>
          <p className="font-serif text-2xl font-bold text-peacock mt-1">{overallConv}%</p>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-sand/60 border-b border-forest/15 text-xs uppercase text-muted font-mono">
              <tr>
                <th className="px-5 py-3.5">Source</th>
                <th className="px-5 py-3.5">Campaign</th>
                <th className="px-5 py-3.5">Leads</th>
                <th className="px-5 py-3.5">Paid Sales</th>
                <th className="px-5 py-3.5">Conversion</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-forest/10">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-muted">
                    Loading live UTM data...
                  </td>
                </tr>
              ) : utmStats.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-muted">
                    No UTM attribution records yet. Share links with <code>?utm_source=instagram&amp;utm_campaign=launch</code> to track ad ROI.
                  </td>
                </tr>
              ) : (
                utmStats.map((c, idx) => {
                  const convNum = c.leads > 0 ? (c.paid / c.leads) * 100 : 0;
                  return (
                    <tr key={`${c.source}-${c.campaign}-${idx}`} className="hover:bg-cream">
                      <td className="px-5 py-4 font-mono font-bold text-peacock uppercase">{c.source}</td>
                      <td className="px-5 py-4 font-semibold text-forest">{c.campaign}</td>
                      <td className="px-5 py-4">{c.leads}</td>
                      <td className="px-5 py-4 font-bold text-forest">{c.paid}</td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-24 h-2 rounded-full bg-cream border border-forest/10 overflow-hidden">
                            <div
                              className="h-full bg-emerald-500 rounded-full"
                              style={{ width: `${Math.min(100, convNum)}%` }}
                            />
                          </div>
                          <Badge variant="success">{convNum.toFixed(1)}%</Badge>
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
