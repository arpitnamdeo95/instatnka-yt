"use client";

import React from "react";
import Link from "next/link";
import { AlertTriangle, ArrowRight } from "lucide-react";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export default function WeakTopicsPage() {
  const weakTopics = [
    { topic: "National Appointments", mistakes: 14, total: 30, accuracy: 53, slug: "appointments" },
    { topic: "Govt Schemes 2026", mistakes: 9, total: 20, accuracy: 55, slug: "schemes" },
    { topic: "Awards & Honours", mistakes: 5, total: 25, accuracy: 80, slug: "awards" },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 space-y-6">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
          <AlertTriangle className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900">
            Weak Topic Report
          </h1>
          <p className="text-sm text-slate-500">
            Topics where you made the most mistakes across quizzes and mock tests.
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {weakTopics.map((item) => (
          <Card key={item.slug} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5 flex-1">
              <div className="flex items-center gap-2">
                <h2 className="font-display font-bold text-slate-900">{item.topic}</h2>
                <Badge variant={item.accuracy < 60 ? "danger" : "amber"}>
                  {item.accuracy}% Accuracy
                </Badge>
              </div>
              <p className="text-xs text-slate-500">
                {item.mistakes} mistakes out of {item.total} attempted questions
              </p>
              <div className="h-2 w-full max-w-xs rounded-full bg-slate-100 overflow-hidden">
                <div
                  className={`h-full ${item.accuracy < 60 ? "bg-red-500" : "bg-amber-500"}`}
                  style={{ width: `${item.accuracy}%` }}
                />
              </div>
            </div>

            <Link href="/practice">
              <Button variant="primary" size="sm">
                Practise Topic
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </Card>
        ))}
      </div>
    </div>
  );
}
