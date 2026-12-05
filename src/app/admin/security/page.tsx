"use client";

import React, { useEffect, useState } from "react";
import { ShieldAlert, Smartphone } from "lucide-react";
import { Card, Badge } from "@/components/ui/Card";

interface SecurityRow {
  id: string;
  user_id: string | null;
  event_type: string;
  details: Record<string, unknown>;
  created_at: string;
}

export default function AdminSecurityPage() {
  const [logs, setLogs] = useState<SecurityRow[]>([]);
  const [configured, setConfigured] = useState(true);
  const [loading, setLoading] = useState(true);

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

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl text-forest">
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

      {loading ? (
        <Card className="p-8 text-center text-sm text-muted">Loading security logs...</Card>
      ) : logs.length === 0 ? (
        <Card className="p-8 text-center text-sm text-muted">No security or tamper events logged yet.</Card>
      ) : (
        <div className="space-y-3">
          {logs.map((log) => (
            <Card key={log.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                {log.event_type === "watermark_tamper" ? (
                  <ShieldAlert className="h-5 w-5 text-terracotta shrink-0 mt-0.5" />
                ) : (
                  <Smartphone className="h-5 w-5 text-gold shrink-0 mt-0.5" />
                )}
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-mono font-semibold text-xs text-forest">
                      User: {log.user_id || "Anonymous"}
                    </p>
                    <Badge variant={log.event_type === "watermark_tamper" ? "danger" : "amber"}>
                      {log.event_type}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted mt-1">{JSON.stringify(log.details)}</p>
                </div>
              </div>
              <span className="text-xs font-mono text-muted shrink-0">
                {new Date(log.created_at).toLocaleString()}
              </span>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
