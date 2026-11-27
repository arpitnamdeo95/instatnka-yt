"use client";

import React from "react";
import Link from "next/link";
import { Trophy, Flame, Medal, ArrowLeft } from "lucide-react";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export default function LeaderboardPage() {
  const leaders = [
    { rank: 1, name: "Ananya Verma", city: "Lucknow", streak: 28, accuracy: "94%", points: 2480 },
    { rank: 2, name: "Vikramaditya Singh", city: "Patna", streak: 24, accuracy: "92%", points: 2390 },
    { rank: 3, name: "Sneha Kulkarni", city: "Pune", streak: 21, accuracy: "91%", points: 2260 },
    { rank: 4, name: "Rahul Kumar (You)", city: "Jaipur", streak: 4, accuracy: "85%", points: 1640, isYou: true },
    { rank: 5, name: "Deepak Meena", city: "Kota", streak: 14, accuracy: "83%", points: 1580 },
    { rank: 6, name: "Pooja Tiwari", city: "Prayagraj", streak: 11, accuracy: "81%", points: 1490 },
  ];

  return (
    <div className="min-h-screen bg-cream bg-editorial-dots">
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-forest mb-2"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Cockpit
            </Link>
            <h1 className="font-serif text-2xl sm:text-4xl text-forest">
              Weekly All-India Leaderboard
            </h1>
            <p className="text-sm text-muted mt-1">
              Ranked by IST Daily Streak, Mock Accuracy &amp; Leitner Cards Mastered.
            </p>
          </div>
          <Link href="/daily">
            <Button variant="primary" size="sm">
              <Flame className="h-4 w-4" /> Boost Streak Today
            </Button>
          </Link>
        </div>

        <Card className="p-5 bg-forest text-cream border-none flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-xl bg-gold/20 text-gold flex items-center justify-center">
              <Trophy className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-mono uppercase tracking-wider text-gold">Your Current Standing</p>
              <p className="font-serif text-xl text-cream">Rank #4 in Weekly Cohort • 1,640 XP</p>
            </div>
          </div>
          <Badge className="bg-peacock text-cream-2 border-none">Top 5% Aspirant</Badge>
        </Card>

        <Card className="overflow-hidden">
          <div className="divide-y divide-forest/10">
            {leaders.map((row) => (
              <div
                key={row.rank}
                className={`p-4 sm:px-6 flex items-center justify-between gap-4 ${
                  row.isYou ? "bg-peacock/10" : "bg-cream-2"
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <div
                    className={`h-9 w-9 rounded-full flex items-center justify-center font-serif text-base font-bold shrink-0 ${
                      row.rank === 1
                        ? "bg-gold text-forest"
                        : row.rank === 2
                        ? "bg-sand text-forest border border-forest/20"
                        : row.rank === 3
                        ? "bg-terracotta/20 text-terracotta"
                        : "bg-cream text-muted border border-forest/10"
                    }`}
                  >
                    {row.rank <= 3 ? <Medal className="h-4 w-4" /> : `#${row.rank}`}
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-forest">
                      {row.name}
                    </p>
                    <p className="text-xs text-muted">{row.city}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-xs">
                  <span className="hidden sm:inline-flex items-center gap-1 font-semibold text-terracotta">
                    <Flame className="h-3.5 w-3.5" /> {row.streak}d
                  </span>
                  <span className="hidden sm:inline font-mono text-peacock font-semibold">
                    {row.accuracy} Acc
                  </span>
                  <Badge variant={row.isYou ? "teal" : "default"}>{row.points} XP</Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
