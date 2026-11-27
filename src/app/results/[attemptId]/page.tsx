"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Award,
  CheckCircle2,
  ExternalLink,
  ArrowLeft,
  Trophy,
  Share2,
  Check,
  TrendingUp,
} from "lucide-react";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export default function ResultsPage() {
  const [copiedShare, setCopiedShare] = useState(false);

  const handleShareScore = () => {
    const shareText = `I scored 42.5/50 (94.8 Percentile • All-India Rank #142) in InstantKA's SSC CGL Current Affairs Mock Test! Try it free: ${window.location.origin}/?ref=IKA-TOPPER`;
    navigator.clipboard.writeText(shareText);
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2500);
  };

  return (
    <div className="min-h-screen bg-cream bg-editorial-dots">
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 space-y-6">
        <Link
          href="/mock-tests"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-forest"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Mock Tests
        </Link>

        {/* Score Summary */}
        <Card className="p-6 sm:p-8 bg-forest text-cream border-none shadow-[6px_8px_0px_rgba(15,118,110,0.25)]">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="space-y-2.5">
              <Badge className="bg-gold/25 text-gold border border-gold/40">
                Passed • Certificate Eligible
              </Badge>
              <h1 className="font-serif text-2xl sm:text-3xl text-cream">
                SSC CGL Tier-1: Current Affairs Mock #1
              </h1>
              <p className="text-sm text-sage">
                Score: <strong className="text-cream text-lg">42.5 / 50</strong> (85%) • Negative marks: -1.5
              </p>

              {/* All-India Rank & Percentile Strip */}
              <div className="flex flex-wrap gap-3 pt-1">
                <div className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 border border-cream/15 px-3 py-1.5 text-xs">
                  <Trophy className="h-3.5 w-3.5 text-gold" />
                  <span>
                    All-India Rank: <strong className="text-gold">#142</strong> / 2,840
                  </span>
                </div>
                <div className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 border border-cream/15 px-3 py-1.5 text-xs">
                  <TrendingUp className="h-3.5 w-3.5 text-sage" />
                  <span>
                    Percentile: <strong className="text-cream">94.8%ile</strong>
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2 w-full sm:w-auto">
              <Button variant="primary">
                <Award className="h-4 w-4" />
                Download Certificate PDF
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleShareScore}
                className="w-full border-cream/30 text-cream hover:bg-white/15 hover:text-cream"
              >
                {copiedShare ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-gold" /> Copied Score Card!
                  </>
                ) : (
                  <>
                    <Share2 className="h-3.5 w-3.5" /> Share Score & Invite
                  </>
                )}
              </Button>
              <Link href="/verify/IKA-2026-DEMO" className="w-full">
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full border-cream/25 bg-white/10 text-cream hover:bg-white/20 hover:text-cream"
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
            { name: "National CA", score: "18 / 20", acc: "90%", time: "9m 20s" },
            { name: "Static GK", score: "14.5 / 18", acc: "81%", time: "10m 15s" },
            { name: "Polity & Economy", score: "10 / 12", acc: "83%", time: "6m 45s" },
          ].map((sec) => (
            <Card key={sec.name} className="p-5">
              <div className="flex items-center justify-between text-xs font-medium text-muted">
                <span>{sec.name}</span>
                <span className="font-mono">{sec.time}</span>
              </div>
              <p className="font-serif text-2xl text-forest mt-1.5">{sec.score}</p>
              <p className="text-xs text-peacock font-semibold mt-0.5">Accuracy: {sec.acc}</p>
            </Card>
          ))}
        </div>

        {/* Answer Review Preview */}
        <Card className="p-6 space-y-4">
          <h2 className="font-serif text-xl text-forest">
            Answer Review
          </h2>
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-emerald-800 font-semibold text-sm">
                <CheckCircle2 className="h-4 w-4" /> Q1: Correct (+2.0)
              </div>
              <Badge variant="amber">Memory Trick</Badge>
            </div>
            <p className="text-sm font-medium text-forest">
              Who is the constitutional head of the Election Commission of India?
            </p>
            <p className="text-xs text-muted">
              Explanation: The Chief Election Commissioner (CEC) heads the Election Commission under Article 324.
            </p>
            <p className="text-xs text-peacock font-medium bg-peacock/10 rounded-lg px-3 py-2">
              Mnemonic: <strong>3-2-4 = 3</strong> Election Commissioners, <strong>2</strong>4×7 Free &amp; Fair Elections (Article 324).
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}
