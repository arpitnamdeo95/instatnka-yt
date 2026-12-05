import React from "react";
import { Star } from "lucide-react";

interface StarLadderProps {
  completedCount: number;
  totalCount: number;
}

export function StarLadder({ completedCount, totalCount }: StarLadderProps) {
  const pct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const stages = [
    { label: "New", minPct: 0, desc: "Started the course" },
    { label: "Growing", minPct: 35, desc: "Consistent revision" },
    { label: "Mastered", minPct: 80, desc: "Exam-ready recall" },
  ];

  return (
    <div className="rounded-2xl border border-forest/15 bg-cream-2 p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-serif text-lg text-forest">Progress Star Ladder</h3>
        <span className="font-mono text-xs font-bold text-peacock">{pct}% Complete</span>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {stages.map((st) => {
          const unlocked = pct >= st.minPct;
          return (
            <div
              key={st.label}
              className={`rounded-xl border p-3 text-center space-y-1.5 transition-all ${
                unlocked
                  ? "border-gold bg-gold/15 text-forest"
                  : "border-forest/10 bg-sand/50 text-muted opacity-70"
              }`}
            >
              <Star
                className={`h-5 w-5 mx-auto ${
                  unlocked ? "text-gold fill-gold" : "text-muted"
                }`}
              />
              <p className="font-serif text-sm">{st.label}</p>
              <p className="text-[10px] leading-tight">{st.desc}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
