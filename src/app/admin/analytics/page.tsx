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

  return (
    <div className="space-y-6 max-w-6xl">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl text-forest">
          Sales by UTM Source &amp; Meta Ads
        </h1>
        <p className="text-sm text-muted">
          Live conversion attribution aggregated from captured leads and verified purchases.
        </p>
      </div>

      {!configured && (
        <Card className="p-4 border-gold bg-gold/15 text-xs text-forest">
          Supabase is not connected yet. Connect <code>.env.local</code> to view live UTM attribution.
        </Card>
      )}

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
                    No UTM attribution records yet.
                  </td>
                </tr>
              ) : (
                utmStats.map((c, idx) => {
                  const conv = c.leads > 0 ? ((c.paid / c.leads) * 100).toFixed(1) : "0.0";
                  return (
                    <tr key={`${c.source}-${c.campaign}-${idx}`} className="hover:bg-cream">
                      <td className="px-5 py-4 font-mono font-bold text-peacock uppercase">{c.source}</td>
                      <td className="px-5 py-4 font-semibold text-forest">{c.campaign}</td>
                      <td className="px-5 py-4">{c.leads}</td>
                      <td className="px-5 py-4 font-bold text-forest">{c.paid}</td>
                      <td className="px-5 py-4">
                        <Badge variant="success">{conv}%</Badge>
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
