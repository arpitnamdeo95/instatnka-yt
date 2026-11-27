import React from "react";
import { Card, Badge } from "@/components/ui/Card";

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <Card className="p-6 sm:p-10 space-y-5">
        <Badge variant="amber">Draft — Pending Legal Review</Badge>
        <h1 className="font-display text-3xl font-extrabold text-slate-900">
          Privacy Policy
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          InstantKA collects only the minimum information required to deliver your learning experience:
        </p>
        <ul className="list-disc pl-5 space-y-2 text-sm text-slate-600">
          <li>Account details (Name, Email, or Phone Number) for authentication and PDF watermarking.</li>
          <li>Quiz, flashcard, and mock test progress to power your Weak Topic Report and IST streaks.</li>
          <li>Device identifiers to enforce the 2-device login limit.</li>
          <li>Payment processing is handled securely by Razorpay; we never store your card or UPI PIN.</li>
        </ul>
      </Card>
    </div>
  );
}
