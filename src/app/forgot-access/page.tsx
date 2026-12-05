"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Mail, ArrowLeft, MessageCircle } from "lucide-react";
import { brandConfig } from "@/config/brand";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export default function ForgotAccessPage() {
  const [identifier, setIdentifier] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const res = await fetch("/api/auth/resend-access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier }),
      });
      const data = await res.json();
      setMessage(data.message || data.error || "Request processed.");
    } catch {
      setMessage("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center px-4 py-12">
      <Card className="max-w-md w-full p-7 space-y-5">
        <Link href="/login" className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-forest">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Login
        </Link>

        <div>
          <Badge variant="violet" className="mb-2">Account Recovery</Badge>
          <h1 className="font-serif text-2xl text-forest">Resend My Course Access Link</h1>
          <p className="text-xs text-muted mt-1">
            Enter the email or phone number you used during checkout.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <Mail className="h-4 w-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="Email or 10-digit phone"
              className="w-full h-11 pl-10 pr-4 rounded-xl border border-forest/20 bg-cream text-sm text-ink"
            />
          </div>
          <Button type="submit" variant="primary" size="lg" className="w-full" isLoading={loading}>
            Send Access Link
          </Button>
        </form>

        {message && (
          <p className="rounded-xl bg-peacock/10 border border-peacock/25 p-3 text-xs font-medium text-forest">
            {message}
          </p>
        )}

        <a
          href={`https://wa.me/${brandConfig.supportWhatsapp}?text=${encodeURIComponent(
            "Hi, I need help accessing my purchased course."
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-1.5 text-xs font-semibold text-peacock hover:underline"
        >
          <MessageCircle className="h-4 w-4" /> Having trouble? WhatsApp us
        </a>
      </Card>
    </div>
  );
}
