import React from "react";
import { Card, Badge } from "@/components/ui/Card";

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <Card className="p-6 sm:p-10 space-y-5">
        <Badge variant="amber">Draft — Pending Legal Review</Badge>
        <h1 className="font-display text-3xl font-extrabold text-slate-900">
          Terms of Service
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          Welcome to InstantKA (instantka.com). By creating an account or accessing our study materials,
          you agree to the following terms:
        </p>
        <ul className="list-disc pl-5 space-y-2 text-sm text-slate-600">
          <li>Each account is strictly for single-student personal use (maximum 2 active devices).</li>
          <li>Sharing, redistributing, or re-uploading watermarked PDF notes or mock test content is prohibited.</li>
          <li>New accounts receive a 7-day free trial, after which an annual subscription (₹449/year) is required for premium access.</li>
          <li>We reserve the right to suspend accounts violating fair-use or device-sharing policies.</li>
        </ul>
      </Card>
    </div>
  );
}
