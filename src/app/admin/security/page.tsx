"use client";

import React, { useEffect, useState } from "react";
import { ShieldAlert, Smartphone, ShieldCheck } from "lucide-react";
import { Card, Badge } from "@/components/ui/Card";

interface SecurityRow {
  id: string;
  user_id: string | null;
  user_email?: string | null;
  user_name?: string | null;
  event_type: string;
  details: Record<string, unknown>;
  created_at: string;
}

export default function AdminSecurityPage() {
  const [logs, setLogs] = useState<SecurityRow[]>([]);
  const [configured, setConfigured] = useState(true);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    fetch("/api/admin/overview")
      .then((r) => r.json())
      .then((d) => {
        setConfigured(d.configured !== false);
        setLogs(d.securityLogs || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = logs.filter(
    (l) => filter === "all" || l.event_type === filter
  );

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-forest">
          Watermark &amp; Security Log
        </h1>
        <p className="text-sm text-muted">
          Live watermark tamper detections, concurrent stream overrides, and device flags.
        </p>
      </div>

      {!configured && (
        <Card className="p-4 border-gold bg-gold/15 text-xs text-forest">
          Supabase is not connected yet. Connect <code>.env.local</code> to view live security logs.
        </Card>
      )}

      <div className="flex items-center gap-1.5 flex-wrap">
        {["all", "watermark_tamper", "device_limit_hit", "concurrent_stream"].map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              filter === f
                ? "bg-forest text-white"
                : "bg-cream-2 text-forest/80 border border-forest/15"
            }`}
          >
            {f.replaceAll("_", " ")}
          </button>
        ))}
      </div>

      {loading ? (
        <Card className="p-8 text-center text-sm text-muted">Loading security logs...</Card>
      ) : filtered.length === 0 ? (
        <Card className="p-8 text-center space-y-2">
          <ShieldCheck className="h-8 w-8 text-emerald-600 mx-auto" />
          <p className="font-semibold text-sm text-forest">All clear — no security incidents logged</p>
          <p className="text-xs text-muted">
            Any watermark tampering or suspicious multi-device playback will appear here automatically.
          </p>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((log) => (
            <Card key={log.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                {log.event_type === "watermark_tamper" ? (
                  <ShieldAlert className="h-5 w-5 text-terracotta shrink-0 mt-0.5" />
                ) : (
                  <Smartphone className="h-5 w-5 text-gold shrink-0 mt-0.5" />
                )}
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-semibold text-sm text-forest">
                      {log.user_name || log.user_email || log.user_id || "Anonymous"}
                    </p>
                    <Badge variant={log.event_type === "watermark_tamper" ? "danger" : "amber"}>
                      {log.event_type}
                    </Badge>
                  </div>
                  {log.user_email && (
                    <p className="text-xs font-mono text-muted">{log.user_email}</p>
                  )}
                  <p className="text-xs text-muted mt-1 font-mono break-all">
                    {JSON.stringify(log.details)}
                  </p>
                </div>
              </div>
              <span className="text-xs font-mono text-muted shrink-0">
                {new Date(log.created_at).toLocaleString("en-IN")}
              </span>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
