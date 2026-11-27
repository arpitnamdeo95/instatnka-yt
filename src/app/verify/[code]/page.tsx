import React, { Suspense } from "react";
import Link from "next/link";
import { CheckCircle2, Award, ArrowLeft } from "lucide-react";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

async function VerifyCertificateContent({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;

  return (
    <Card className="p-8 text-center space-y-5 shadow-xl border-2 border-teal-100">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
        <CheckCircle2 className="h-9 w-9" />
      </div>

      <Badge variant="success">Verified Authentic Certificate</Badge>

      <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
        InstantKA Certificate
      </h1>

      <div className="rounded-2xl bg-slate-50 p-5 text-left space-y-2.5 text-sm border border-slate-200/80">
        <div className="flex justify-between">
          <span className="text-slate-500">Certificate Code:</span>
          <span className="font-mono font-bold text-slate-900">{code}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">Issued To:</span>
          <span className="font-semibold text-slate-900">Rahul Kumar (Demo)</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">Assessment:</span>
          <span className="font-semibold text-slate-900">SSC CGL Current Affairs Mock #1</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">Score Achieved:</span>
          <span className="font-bold text-teal-600">85% (Passed)</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">Issued On:</span>
          <span className="font-medium text-slate-900">27 Nov 2026</span>
        </div>
      </div>

      <div className="pt-2 flex justify-center gap-3">
        <Link href="/">
          <Button variant="outline">
            <ArrowLeft className="h-4 w-4" /> Home
          </Button>
        </Link>
        <Link href="/mock-tests">
          <Button variant="primary">
            <Award className="h-4 w-4" /> Take a Mock Test
          </Button>
        </Link>
      </div>
    </Card>
  );
}

export default function VerifyCertificatePage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  return (
    <div className="mx-auto max-w-xl px-4 py-16 sm:px-6">
      <Suspense fallback={<Card className="p-8 text-center text-sm text-slate-500">Verifying certificate...</Card>}>
        <VerifyCertificateContent params={params} />
      </Suspense>
    </div>
  );
}
