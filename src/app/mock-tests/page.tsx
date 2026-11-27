"use client";

import React from "react";
import Link from "next/link";
import { Clock, Award, AlertCircle, ArrowRight } from "lucide-react";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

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
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
          Full-Length Mock Tests
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Real SSC & Railway exam interface with section timers, negative marking, and verifiable certificates.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {mocks.map((mock) => (
          <Card key={mock.id} hover className="p-6 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Badge variant="violet">SSC / Railway Pattern</Badge>
                <span className="text-xs font-semibold text-teal-600 flex items-center gap-1">
                  <Award className="h-3.5 w-3.5" /> Certificate ≥ {mock.passMark}
                </span>
              </div>
              <h2 className="font-display text-xl font-bold text-slate-900">
                {mock.title}
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {mock.sections.map((s) => (
                  <span
                    key={s}
                    className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-slate-100">
              <div className="flex items-center justify-between text-xs text-slate-600">
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" /> {mock.duration} mins
                </span>
                <span>{mock.questions} Questions</span>
                <span className="flex items-center gap-1 text-red-600">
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
  );
}
