"use client";

import React from "react";
import Link from "next/link";
import { Clock, Award, AlertCircle, ArrowRight, ArrowLeft } from "lucide-react";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { PremiumFeatureGate } from "@/components/course/PremiumFeatureGate";

export default function MockTestsPage() {
  const mocks = [
    {
      id: "ssc-cgl-ca-mock-1",
      title: "SSC CGL Tier-1: Current Affairs & GK Full Mock #1",
      duration: 30,
      questions: 25,
      negative: "0.50",
      passMark: "60%",
      sections: ["National CA", "Static GK", "Polity & Economy"],
    },
    {
      id: "rrb-ntpc-mock-1",
      title: "Railway RRB NTPC: General Awareness Mock #1",
      duration: 40,
      questions: 40,
      negative: "0.33",
      passMark: "60%",
      sections: ["Railway GK", "Science", "Current Affairs"],
    },
  ];

  return (
    <PremiumFeatureGate
      featureName="Full-Length Timed Mock Tests"
      description="Attempt SSC, Railway & UPSC pattern timed mock tests with negative marking, section-wise scores, answer review, and result history."
    >
      <div className="min-h-screen bg-cream bg-editorial-dots">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 space-y-6">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2563EB] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Dashboard
          </Link>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <Badge variant="violet" className="mb-2">TCS iON Exam Interface</Badge>
            <h1 className="font-serif text-2xl sm:text-4xl text-forest">
              Full-Length Mock Tests
            </h1>
            <p className="text-sm text-muted mt-1">
              Real SSC &amp; Railway exam interface with section timers, negative marking, question palette, and verifiable certificates.
            </p>
          </div>
          <Link href="/challenge/ssc-duel-1">
            <Button variant="outline" size="sm">
              1v1 Friend Duel →
            </Button>
          </Link>
        </div>

        {/* Sunday All-India Live Mega Mock Banner */}
        <Card className="p-6 bg-forest text-cream border-none flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <Badge className="bg-gold/25 text-gold border border-gold/40">
              Sunday 10:00 AM IST • Live Mega Mock
            </Badge>
            <h2 className="font-serif text-2xl text-cream">
              All-India SSC CGL &amp; RRB NTPC Live Scholarship Test
            </h2>
            <p className="text-xs text-sage">
              Compete simultaneously with 10,000+ aspirants across India. Instant AIR Rank &amp; Percentile.
            </p>
          </div>
          <Link href="/mock-tests/ssc-cgl-ca-mock-1" className="shrink-0">
            <Button variant="primary">Enter Live Lobby</Button>
          </Link>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {mocks.map((mock, i) => (
            <Card key={mock.id} hover className="p-6 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Badge variant={i === 0 ? "teal" : "violet"}>
                    {i === 0 ? "Free Sample Mock" : "SSC / Railway Pattern"}
                  </Badge>
                  <span className="text-xs font-semibold text-peacock flex items-center gap-1">
                    <Award className="h-3.5 w-3.5 text-gold" /> Certificate ≥ {mock.passMark}
                  </span>
                </div>
                <h2 className="font-serif text-xl text-forest">
                  {mock.title}
                </h2>
                <div className="flex flex-wrap gap-1.5">
                  {mock.sections.map((s) => (
                    <span
                      key={s}
                      className="rounded-full bg-sand px-2.5 py-0.5 text-xs font-medium text-forest"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-4 pt-4 border-t border-forest/10">
                <div className="flex items-center justify-between text-xs text-muted">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-peacock" /> {mock.duration} mins
                  </span>
                  <span>{mock.questions} Questions</span>
                  <span className="flex items-center gap-1 text-terracotta font-semibold">
                    <AlertCircle className="h-3.5 w-3.5" /> -{mock.negative} Neg
                  </span>
                </div>

                <Link href={`/mock-tests/${mock.id}`} className="block">
                  <Button variant="primary" className="w-full">
                    Start Mock Test
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
    </PremiumFeatureGate>
  );
}
