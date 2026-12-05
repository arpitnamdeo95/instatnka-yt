"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, AlertTriangle, RefreshCw } from "lucide-react";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export default function AdminHealthPage() {
  const [mismatches, setMismatches] = useState<Array<{ type: string; id: string; detail: string }>>([]);
  const [webhooks, setWebhooks] = useState<Array<{ id: string; event_type: string; error_message: string | null }>>([]);
  const [checkedAt, setCheckedAt] = useState("");
  const [loading, setLoading] = useState(true);

  const runCheck = () => {
    setLoading(true);
    fetch("/api/cron/reconcile")
      .then((r) => r.json())
      .then((d) => {
        setMismatches(d.mismatches || []);
        setWebhooks(d.unresolvedWebhooks || []);
        if (d.checkedAt) setCheckedAt(d.checkedAt);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const raf = requestAnimationFrame(runCheck);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl text-forest">
            Content Health &amp; Payment Reconciliation
          </h1>
          <p className="text-sm text-muted">
            Daily Razorpay vs. Database reconciliation and failed webhook queue.
          </p>
        </div>
        <Button variant="outline" onClick={runCheck} isLoading={loading}>
          <RefreshCw className="h-4 w-4" /> Run Reconciliation Now
        </Button>
      </div>

      {checkedAt && (
        <p className="text-xs font-mono text-muted">Last checked: {new Date(checkedAt).toLocaleString()}</p>
      )}

      <Card className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-lg text-forest">Payment Mismatches</h2>
          <Badge variant={mismatches.length === 0 ? "success" : "danger"}>
            {mismatches.length} Issues
          </Badge>
        </div>
        {mismatches.length === 0 ? (
          <p className="text-sm text-peacock flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" /> All checked Razorpay payments match database access records.
          </p>
        ) : (
          <div className="space-y-2">
            {mismatches.map((m) => (
              <div key={m.id} className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-900 flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>{m.detail}</span>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-lg text-forest">Failed Webhooks Queue</h2>
          <Badge variant={webhooks.length === 0 ? "success" : "amber"}>
            {webhooks.length} Pending
          </Badge>
        </div>
        {webhooks.length === 0 ? (
          <p className="text-sm text-muted">No failed webhooks awaiting retry.</p>
        ) : (
          <div className="space-y-2">
            {webhooks.map((w) => (
              <div key={w.id} className="rounded-xl border border-forest/15 bg-cream p-3 text-xs">
                <strong>{w.event_type}:</strong> {w.error_message || "Unknown error"}
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
