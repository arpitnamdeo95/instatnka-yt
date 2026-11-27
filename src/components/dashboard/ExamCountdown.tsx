"use client";

import React, { useEffect, useState } from "react";
import { Calendar, Target } from "lucide-react";
import { Card, Badge } from "@/components/ui/Card";

const EXAMS = [
  { id: "ssc-cgl", name: "SSC CGL 2026 Tier-1", targetDate: "2026-12-28", dailyGoal: "15 MCQs + 10 Cards" },
  { id: "rrb-ntpc", name: "RRB NTPC CBT-1", targetDate: "2027-01-18", dailyGoal: "20 GK Qs + 1 Mock/wk" },
  { id: "ssc-chsl", name: "SSC CHSL 2026", targetDate: "2027-02-05", dailyGoal: "10 Daily CA + 5 Cards" },
];

export function ExamCountdown() {
  const [selectedId, setSelectedId] = useState("ssc-cgl");
  const [daysLeft, setDaysLeft] = useState(31);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      try {
        const saved = localStorage.getItem("instantka_target_exam");
        if (saved && EXAMS.some((e) => e.id === saved)) {
          setSelectedId(saved);
        }
      } catch {
        // ignore storage errors
      }
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    const exam = EXAMS.find((e) => e.id === selectedId) ?? EXAMS[0];
    const diff = Math.max(
      1,
      Math.ceil((new Date(exam.targetDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    );
    const raf = requestAnimationFrame(() => setDaysLeft(diff));
    return () => cancelAnimationFrame(raf);
  }, [selectedId]);

  const activeExam = EXAMS.find((e) => e.id === selectedId) ?? EXAMS[0];

  const handleChange = (id: string) => {
    setSelectedId(id);
    try {
      localStorage.setItem("instantka_target_exam", id);
    } catch {
      // ignore
    }
  };

  return (
    <Card className="p-4 sm:p-5 bg-cream-2 border-peacock/25 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-start gap-3">
        <div className="h-11 w-11 rounded-xl bg-peacock/15 text-peacock flex items-center justify-center shrink-0">
          <Target className="h-5 w-5" />
        </div>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[11px] uppercase tracking-wider text-peacock font-bold">
              Target Exam Countdown
            </span>
            <Badge variant="amber">{activeExam.dailyGoal}</Badge>
          </div>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {EXAMS.map((ex) => (
              <button
                key={ex.id}
                type="button"
                onClick={() => handleChange(ex.id)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  ex.id === selectedId
                    ? "bg-forest text-cream-2"
                    : "bg-sand text-forest/80 hover:bg-forest/10"
                }`}
              >
                {ex.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 rounded-2xl bg-forest text-cream px-4 py-2.5 shrink-0">
        <Calendar className="h-5 w-5 text-gold" />
        <div>
          <p className="font-serif text-2xl leading-none text-gold">{daysLeft} Days</p>
          <p className="text-[11px] text-sage mt-0.5">Remaining</p>
        </div>
      </div>
    </Card>
  );
}
