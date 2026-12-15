"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Smartphone,
  Laptop,
  Copy,
  Check,
  CreditCard,
  Shield,
  Trash2,
  AlertTriangle,
} from "lucide-react";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { StudentDockShell } from "@/components/navigation/StudentDockShell";

interface DeviceRow {
  id: string;
  label: string;
  last_seen_at: string;
}

function AccountContentInner() {
  const searchParams = useSearchParams();
  const deviceLimitHit = searchParams.get("device_limit") === "1";

  const [copied, setCopied] = useState(false);
  const [devices, setDevices] = useState<DeviceRow[]>([
    { id: "d1", label: "Chrome on Android (Redmi Note 12)", last_seen_at: "Active now" },
    { id: "d2", label: "Edge on Windows 11", last_seen_at: "2 hours ago" },
  ]);

  useEffect(() => {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (!supabaseUrl || supabaseUrl.includes("placeholder")) return;

    fetch("/api/account/devices")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.devices && data.devices.length > 0) {
          setDevices(data.devices);
        }
      })
      .catch(() => {});
  }, []);

  const referralCode = "IKA-RAHUL26";

  const handleCopy = () => {
    navigator.clipboard.writeText(`${window.location.origin}/login?ref=${referralCode}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRemoveDevice = async (id: string) => {
    setDevices((d) => d.filter((x) => x.id !== id));
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (supabaseUrl && !supabaseUrl.includes("placeholder")) {
      await fetch("/api/account/devices", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ deviceId: id }),
      }).catch(() => {});
    }
  };

  return (
    <StudentDockShell pageTitle="My Account" backHref="/dashboard" backLabel="Dashboard">
      <div className="mx-auto max-w-4xl space-y-6">
        <h1 className="font-serif text-2xl sm:text-3xl text-forest">
          My Account
        </h1>

        {deviceLimitHit && (
          <Card className="p-4 border-gold bg-gold/15 flex items-center gap-3 text-forest text-sm">
            <AlertTriangle className="h-5 w-5 text-terracotta shrink-0" />
            <span>
              You have reached the maximum of <strong>2 active devices</strong>. Remove an older device below to log in on this device.
            </span>
          </Card>
        )}

        {/* Subscription Status */}
        <Card className="p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-peacock" />
              <h2 className="font-serif text-lg text-forest">Subscription Status</h2>
              <Badge variant="teal">7-Day Free Trial</Badge>
            </div>
            <p className="text-sm text-muted">
              Your trial ends in <strong className="text-forest">6 days</strong>. Upgrade to Yearly Pass for uninterrupted access.
            </p>
          </div>
          <Link href="/pricing">
            <Button variant="primary">Upgrade (₹449/yr)</Button>
          </Link>
        </Card>

        {/* Referral Card */}
        <Card className="p-6 space-y-3 bg-peacock/5 border-peacock/25">
          <h2 className="font-serif text-lg text-forest">Refer & Earn Rewards</h2>
          <p className="text-sm text-muted">
            Share your referral code with friends. When they subscribe, both of you receive bonus access days!
          </p>
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="flex-1 rounded-xl border border-peacock/25 bg-cream-2 px-4 py-2.5 font-mono text-sm font-bold text-peacock">
              {referralCode}
            </div>
            <Button variant="outline" onClick={handleCopy}>
              {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
              {copied ? "Copied!" : "Copy Invite Link"}
            </Button>
          </div>
        </Card>

        {/* Active Devices (Max 2) */}
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-peacock" />
              <h2 className="font-serif text-lg text-forest">
                Active Devices ({devices.length} / 2)
              </h2>
            </div>
            <Badge variant="default">Max 2 Allowed</Badge>
          </div>

          <div className="space-y-3">
            {devices.map((dev) => (
              <div
                key={dev.id}
                className="flex items-center justify-between rounded-xl border border-forest/15 bg-cream p-4"
              >
                <div className="flex items-center gap-3">
                  {dev.label.toLowerCase().includes("android") ||
                  dev.label.toLowerCase().includes("iphone") ? (
                    <Smartphone className="h-5 w-5 text-peacock" />
                  ) : (
                    <Laptop className="h-5 w-5 text-peacock" />
                  )}
                  <div>
                    <p className="text-sm font-semibold text-forest">{dev.label}</p>
                    <p className="text-xs text-muted">{dev.last_seen_at}</p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-red-700 hover:bg-red-50"
                  onClick={() => handleRemoveDevice(dev.id)}
                >
                  <Trash2 className="h-4 w-4" /> Remove
                </Button>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </StudentDockShell>
  );
}

export default function AccountPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-4xl px-4 py-12 text-sm text-muted">Loading account...</div>}>
      <AccountContentInner />
    </Suspense>
  );
}
