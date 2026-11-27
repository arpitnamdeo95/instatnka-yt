"use client";

import React, { useState } from "react";
import { MapPin, Sparkles, CheckCircle2, XCircle, Calendar } from "lucide-react";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

interface StateGK {
  id: string;
  name: string;
  capital: string;
  park: string;
  riverDam: string;
  giTag: string;
  unesco: string;
  x: number;
  y: number;
  quiz: {
    q: string;
    options: string[];
    correct: number;
  };
}

const STATES_DATA: StateGK[] = [
  {
    id: "rj",
    name: "Rajasthan",
    capital: "Jaipur",
    park: "Ranthambore & Keoladeo NP",
    riverDam: "Chambal (Rana Pratap Sagar)",
    giTag: "Makrana Marble, Blue Pottery",
    unesco: "Hill Forts of Rajasthan, Jantar Mantar",
    x: 24,
    y: 38,
    quiz: {
      q: "Which National Park in Rajasthan is a UNESCO World Heritage wetland?",
      options: ["Keoladeo National Park", "Sariska Tiger Reserve", "Desert National Park"],
      correct: 0,
    },
  },
  {
    id: "uk",
    name: "Uttarakhand",
    capital: "Dehradun",
    park: "Jim Corbett & Valley of Flowers",
    riverDam: "Bhagirathi (Tehri Dam — Highest in India)",
    giTag: "Aipan Art, Munsiyari Rajma",
    unesco: "Nanda Devi & Valley of Flowers",
    x: 42,
    y: 22,
    quiz: {
      q: "Tehri Dam, India's highest dam, is built on which river?",
      options: ["Alaknanda", "Bhagirathi", "Yamuna"],
      correct: 1,
    },
  },
  {
    id: "as",
    name: "Assam",
    capital: "Dispur",
    park: "Kaziranga & Manas NP",
    riverDam: "Brahmaputra (Subansiri Lower)",
    giTag: "Muga Silk, Kaji Nemu, Gamosa",
    unesco: "Kaziranga, Manas & Charaideo Moidams",
    x: 78,
    y: 36,
    quiz: {
      q: "Which 2024 UNESCO site in Assam represents the royal burial mounds of the Ahom Dynasty?",
      options: ["Majuli Island", "Charaideo Moidams", "Sivasagar"],
      correct: 1,
    },
  },
  {
    id: "mp",
    name: "Madhya Pradesh",
    capital: "Bhopal",
    park: "Kuno, Kanha & Bandhavgarh",
    riverDam: "Narmada (Indira Sagar Dam)",
    giTag: "Chanderi Fabric, Gond Painting",
    unesco: "Khajuraho, Sanchi Stupa, Bhimbetka",
    x: 40,
    y: 50,
    quiz: {
      q: "Which National Park in Madhya Pradesh is the reintroduction home of Cheetahs in India?",
      options: ["Kuno National Park", "Panna National Park", "Satpura NP"],
      correct: 0,
    },
  },
  {
    id: "tn",
    name: "Tamil Nadu",
    capital: "Chennai",
    park: "Mudumalai & Gulf of Mannar",
    riverDam: "Kaveri (Mettur Dam)",
    giTag: "Kanchipuram Silk, Madurai Sungudi",
    unesco: "Great Living Chola Temples, Mahabalipuram",
    x: 44,
    y: 84,
    quiz: {
      q: "Mettur Dam, one of the largest dams in South India, is located on which river?",
      options: ["Vaigai", "Kaveri", "Palar"],
      correct: 1,
    },
  },
  {
    id: "mh",
    name: "Maharashtra",
    capital: "Mumbai",
    park: "Tadoba Andhari & Sanjay Gandhi NP",
    riverDam: "Koyna (Koyna Dam)",
    giTag: "Alphonso Mango, Kolhapuri Chappal",
    unesco: "Ajanta, Ellora, Elephanta Caves",
    x: 32,
    y: 62,
    quiz: {
      q: "Tadoba Andhari Tiger Reserve is located in which state?",
      options: ["Maharashtra", "Karnataka", "Telangana"],
      correct: 0,
    },
  },
];

const TIMELINE_EVENTS = [
  { date: "Jan 2026", title: "National Voters' Day & 77th Republic Day", tag: "Polity" },
  { date: "Feb 2026", title: "Union Budget 2026-27 Key Allocations", tag: "Economy" },
  { date: "Apr 2026", title: "ISRO Gaganyaan Uncrewed Orbital Test", tag: "Science" },
  { date: "Jul 2026", title: "UNESCO World Heritage Committee Session", tag: "Culture" },
  { date: "Sep 2026", title: "Asian Games & National Sports Awards", tag: "Sports" },
];

export default function IndiaGKMapPage() {
  const [selected, setSelected] = useState<StateGK>(STATES_DATA[0]);
  const [pickedOpt, setPickedOpt] = useState<number | null>(null);

  const handleSelectState = (st: StateGK) => {
    setSelected(st);
    setPickedOpt(null);
  };

  return (
    <div className="min-h-screen bg-cream bg-editorial-dots">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-10">
        <div>
          <Badge variant="violet" className="mb-2">Visual Static GK Atlas</Badge>
          <h1 className="font-serif text-3xl sm:text-4xl text-forest">
            Interactive India GK Map &amp; Timeline
          </h1>
          <p className="text-sm text-muted mt-1">
            Click any state pin to revise National Parks, Dams, GI Tags, UNESCO Sites &amp; test yourself instantly.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Interactive Stylized Map Canvas */}
          <Card className="lg:col-span-6 p-6 bg-cream-2 relative overflow-hidden">
            <div className="flex items-center justify-between mb-4">
              <span className="font-mono text-xs uppercase tracking-wider text-peacock font-bold">
                Select State Pin
              </span>
              <span className="text-xs text-muted">{STATES_DATA.length} High-Yield States</span>
            </div>

            <div className="relative h-80 sm:h-96 rounded-2xl bg-gradient-to-br from-sage/25 via-cream to-peacock/10 border border-forest/15 overflow-hidden">
              {/* Decorative Latitude / Longitude Grid */}
              <div
                className="absolute inset-0 opacity-25"
                style={{
                  backgroundImage:
                    "linear-gradient(to right, rgba(18,56,41,0.15) 1px, transparent 1px), linear-gradient(to bottom, rgba(18,56,41,0.15) 1px, transparent 1px)",
                  backgroundSize: "40px 40px",
                }}
              />

              {/* Stylized India Silhouette SVG */}
              <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full opacity-20 text-forest fill-current pointer-events-none">
                <path d="M40,8 L52,14 L48,24 L62,28 L84,32 L88,42 L74,48 L64,56 L55,70 L46,92 L38,84 L32,68 L22,52 L16,38 L28,26 L36,16 Z" />
              </svg>

              {STATES_DATA.map((st) => {
                const isActive = st.id === selected.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => handleSelectState(st)}
                    style={{ left: `${st.x}%`, top: `${st.y}%` }}
                    className={`-translate-x-1/2 -translate-y-1/2 absolute flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold transition-all cursor-pointer shadow-sm ${
                      isActive
                        ? "bg-terracotta text-cream-2 scale-110 z-20 ring-2 ring-gold"
                        : "bg-forest text-cream hover:bg-peacock z-10"
                    }`}
                  >
                    <MapPin className="h-3 w-3 shrink-0" />
                    <span>{st.name}</span>
                  </button>
                );
              })}
            </div>
          </Card>

          {/* Selected State Details & Mini-Quiz */}
          <Card className="lg:col-span-6 p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-forest/10 pb-3">
              <div>
                <h2 className="font-serif text-2xl text-forest">{selected.name}</h2>
                <p className="text-xs font-mono text-peacock">Capital: {selected.capital}</p>
              </div>
              <Badge variant="amber">Exam High-Yield</Badge>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-cream p-3 border border-forest/10">
                <p className="font-mono uppercase text-muted mb-1">National Parks</p>
                <p className="font-semibold text-forest">{selected.park}</p>
              </div>
              <div className="rounded-xl bg-cream p-3 border border-forest/10">
                <p className="font-mono uppercase text-muted mb-1">River &amp; Dam</p>
                <p className="font-semibold text-forest">{selected.riverDam}</p>
              </div>
              <div className="rounded-xl bg-cream p-3 border border-forest/10">
                <p className="font-mono uppercase text-muted mb-1">GI Tags</p>
                <p className="font-semibold text-forest">{selected.giTag}</p>
              </div>
              <div className="rounded-xl bg-cream p-3 border border-forest/10">
                <p className="font-mono uppercase text-muted mb-1">UNESCO Sites</p>
                <p className="font-semibold text-forest">{selected.unesco}</p>
              </div>
            </div>

            <div className="rounded-2xl bg-peacock/5 border border-peacock/20 p-4 space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-bold text-peacock">
                <Sparkles className="h-3.5 w-3.5" /> Quick State Check
              </div>
              <p className="text-sm font-semibold text-forest">{selected.quiz.q}</p>
              <div className="space-y-2">
                {selected.quiz.options.map((opt, idx) => {
                  const answered = pickedOpt !== null;
                  const correct = idx === selected.quiz.correct;
                  const chosen = pickedOpt === idx;
                  let cls = "border-forest/15 bg-cream-2 hover:border-peacock";
                  if (answered) {
                    if (correct) cls = "border-emerald-600 bg-emerald-50 text-emerald-950";
                    else if (chosen) cls = "border-red-500 bg-red-50 text-red-950";
                    else cls = "border-forest/10 opacity-60";
                  }
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setPickedOpt(idx)}
                      className={`w-full flex items-center justify-between rounded-xl border p-2.5 text-left text-xs font-medium cursor-pointer ${cls}`}
                    >
                      <span>{opt}</span>
                      {answered && correct && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
                      {answered && chosen && !correct && <XCircle className="h-4 w-4 text-red-500" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </Card>
        </div>

        {/* Visual Chronology Timeline */}
        <Card className="p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-terracotta" />
              <h2 className="font-serif text-xl text-forest">2026 Current Affairs Visual Timeline</h2>
            </div>
            <Button variant="outline" size="sm" onClick={() => setPickedOpt(null)}>
              Reset Quiz
            </Button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {TIMELINE_EVENTS.map((ev) => (
              <div key={ev.date} className="rounded-xl border border-forest/15 bg-cream p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-terracotta">{ev.date}</span>
                  <Badge variant="default">{ev.tag}</Badge>
                </div>
                <p className="text-xs font-semibold text-forest leading-snug">{ev.title}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
