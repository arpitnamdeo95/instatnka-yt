import React from "react";
import { Card, Badge } from "@/components/ui/Card";

export default function RefundPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <Card className="p-6 sm:p-10 space-y-5">
        <Badge variant="amber">Draft — Pending Legal Review</Badge>
        <h1 className="font-display text-3xl font-extrabold text-slate-900">
          Refund & Cancellation Policy
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          Every new student receives a full 7-day free trial before purchasing the Yearly All-Access Pass.
        </p>
        <ul className="list-disc pl-5 space-y-2 text-sm text-slate-600">
          <li>Because digital content (quizzes, flashcards, and PDFs) is unlocked immediately upon payment, subscriptions are generally non-refundable after purchase.</li>
          <li>Duplicate charges or failed transactions where money was debited will be automatically refunded within 5–7 business days via Razorpay.</li>
          <li>For billing support, contact support@instantka.com with your Razorpay Payment ID.</li>
        </ul>
      </Card>
    </div>
  );
}
