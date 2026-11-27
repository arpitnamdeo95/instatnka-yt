"use client";

import React from "react";
import Link from "next/link";
import { Award, CheckCircle2, ExternalLink, ArrowLeft } from "lucide-react";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export default function ResultsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 space-y-6">
      <Link
        href="/mock-tests"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Mock Tests
      </Link>

      {/* Score Summary */}
      <Card className="p-6 sm:p-8 bg-gradient-to-br from-[#0A1128] to-[#162044] text-white border-none">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-2">
            <Badge variant="teal" className="bg-teal-500/20 text-teal-200 border-teal-400/30">
              Passed • Certificate Eligible
            </Badge>
            <h1 className="font-display text-2xl sm:text-3xl font-bold">
              SSC CGL Tier-1: Current Affairs Mock #1
            </h1>
            <p className="text-sm text-slate-300">
              Score: <strong className="text-white text-lg">42.5 / 50</strong> (85%) • Negative marks: -1.5
            </p>
          </div>

          <div className="flex flex-col gap-2 w-full sm:w-auto">
            <Button variant="teal">
              <Award className="h-4 w-4" />
              Download Certificate PDF
            </Button>
            <Link href="/verify/IKA-2026-DEMO" className="w-full">
              <Button
                variant="outline"
                size="sm"
                className="w-full border-white/25 bg-white/10 text-white hover:bg-white/20"
              >
                <ExternalLink className="h-3.5 w-3.5" /> Public Verify Link
              </Button>
            </Link>
          </div>
        </div>
      </Card>

      {/* Section Breakdown */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { name: "National CA", score: "18 / 20", acc: "90%" },
          { name: "Static GK", score: "14.5 / 18", acc: "81%" },
          { name: "Polity & Economy", score: "10 / 12", acc: "83%" },
        ].map((sec) => (
          <Card key={sec.name} className="p-5">
            <p className="text-xs font-medium text-slate-500">{sec.name}</p>
            <p className="font-display text-2xl font-bold text-slate-900 mt-1">{sec.score}</p>
            <p className="text-xs text-teal-600 font-semibold mt-0.5">Accuracy: {sec.acc}</p>
          </Card>
        ))}
      </div>

      {/* Answer Review Preview */}
      <Card className="p-6 space-y-4">
        <h2 className="font-display text-lg font-bold text-slate-900">
          Answer Review
        </h2>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 space-y-2">
          <div className="flex items-center gap-2 text-emerald-700 font-semibold text-sm">
            <CheckCircle2 className="h-4 w-4" /> Q1: Correct (+2.0)
          </div>
          <p className="text-sm font-medium text-slate-900">
            Who is the constitutional head of the Election Commission of India?
          </p>
          <p className="text-xs text-slate-600">
            Explanation: The Chief Election Commissioner (CEC) heads the Election Commission under Article 324.
          </p>
        </div>
      </Card>
    </div>
  );
}
