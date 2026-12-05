"use client";

import React, { Suspense, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, ArrowRight, Mail } from "lucide-react";
import { trackMetaEvent } from "@/lib/meta";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

function CheckoutSuccessInner() {
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "your email";
  const amount = Number(searchParams.get("amount") || 499);
  const orderId = searchParams.get("order_id") || "demo_order";

  useEffect(() => {
    trackMetaEvent({
      eventName: "Purchase",
      eventId: `purchase_${orderId}`,
      email,
      valueInr: amount,
    });
  }, [amount, email, orderId]);

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center px-4 py-12">
      <Card className="max-w-md w-full p-8 text-center space-y-5 border-2 border-forest">
        <div className="h-14 w-14 mx-auto rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <Badge variant="success" className="mx-auto">Payment Confirmed</Badge>
        <h1 className="font-serif text-3xl text-forest">Welcome to the Course!</h1>
        <p className="text-sm text-muted leading-relaxed">
          Your access is now active. We&apos;ve sent a login link &amp; receipt to <strong className="text-forest">{email}</strong>.
        </p>
        <div className="rounded-xl bg-sand/70 p-3 text-xs text-forest flex items-center justify-center gap-2">
          <Mail className="h-4 w-4 text-peacock" /> Check your inbox (or spam folder) for your magic login link.
        </div>
        <Link href="/course" className="block">
          <Button variant="primary" size="lg" className="w-full">
            Start Watching Part 1 <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </Card>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-muted">Loading confirmation...</div>}>
      <CheckoutSuccessInner />
    </Suspense>
  );
}
