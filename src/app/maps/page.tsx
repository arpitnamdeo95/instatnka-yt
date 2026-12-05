"use client";

import React, { useState } from "react";
import indiaMap from "@svg-maps/india";
import { MapPin, Sparkles, CheckCircle2, XCircle, Calendar, Search } from "lucide-react";
import { Card, Badge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

interface StateGKProfile {
  capital: string;
  park: string;
  riverDam: string;
  giTag: string;
  unesco: string;
  dance: string;
  quiz: {
    q: string;
    options: string[];
    correct: number;
  };
}

const STATE_PROFILES: Record<string, StateGKProfile> = {
  rj: {
    capital: "Jaipur",
    park: "Ranthambore, Sariska & Keoladeo NP",
    riverDam: "Chambal (Rana Pratap Sagar)",
    giTag: "Makrana Marble, Blue Pottery",
    unesco: "Hill Forts of Rajasthan, Jantar Mantar",
    dance: "Ghoomar, Kalbelia",
    quiz: {
      q: "Which National Park in Rajasthan is a UNESCO World Heritage wetland?",
      options: ["Keoladeo National Park", "Sariska Tiger Reserve", "Desert National Park"],
      correct: 0,
    },
  },
  ut: {
    capital: "Dehradun (Winter) / Gairsain (Summer)",
    park: "Jim Corbett (First NP of India), Valley of Flowers",
    riverDam: "Bhagirathi (Tehri Dam — Highest in India)",
    giTag: "Aipan Art, Munsiyari Rajma",
    unesco: "Nanda Devi & Valley of Flowers",
    dance: "Chholiya, Jhora",
    quiz: {
      q: "Tehri Dam, India's highest dam, is built on which river?",
      options: ["Alaknanda", "Bhagirathi", "Yamuna"],
      correct: 1,
    },
  },
  as: {
    capital: "Dispur",
    park: "Kaziranga, Manas, Dibru-Saikhowa",
    riverDam: "Brahmaputra (Subansiri Lower)",
    giTag: "Muga Silk, Kaji Nemu, Gamosa",
    unesco: "Kaziranga, Manas & Charaideo Moidams",
    dance: "Sattriya (Classical), Bihu",
    quiz: {
      q: "Which 2024 UNESCO site in Assam represents the royal burial mounds of the Ahom Dynasty?",
      options: ["Majuli Island", "Charaideo Moidams", "Sivasagar"],
      correct: 1,
    },
  },
  mp: {
    capital: "Bhopal",
    park: "Kuno, Kanha, Bandhavgarh, Pench",
    riverDam: "Narmada (Indira Sagar & Omkareshwar)",
    giTag: "Chanderi Fabric, Gond Painting",
    unesco: "Khajuraho, Sanchi Stupa, Bhimbetka",
    dance: "Matki, Jawara",
    quiz: {
      q: "Which National Park in Madhya Pradesh is the reintroduction home of Cheetahs in India?",
      options: ["Kuno National Park", "Panna National Park", "Satpura NP"],
      correct: 0,
    },
  },
  tn: {
    capital: "Chennai",
    park: "Mudumalai, Guindy, Gulf of Mannar",
    riverDam: "Kaveri (Mettur Dam)",
    giTag: "Kanchipuram Silk, Madurai Sungudi",
    unesco: "Great Living Chola Temples, Mahabalipuram",
    dance: "Bharatanatyam (Classical)",
    quiz: {
      q: "Mettur Dam, one of the largest dams in South India, is located on which river?",
      options: ["Vaigai", "Kaveri", "Palar"],
      correct: 1,
    },
  },
  mh: {
    capital: "Mumbai",
    park: "Tadoba Andhari, Sanjay Gandhi, Pench",
    riverDam: "Koyna (Koyna Dam), Godavari (Jayakwadi)",
    giTag: "Alphonso Mango, Kolhapuri Chappal",
    unesco: "Ajanta, Ellora, Elephanta Caves, CST",
    dance: "Lavani, Tamasha",
    quiz: {
      q: "Tadoba Andhari Tiger Reserve is located in which state?",
      options: ["Maharashtra", "Karnataka", "Telangana"],
      correct: 0,
    },
  },
  up: {
    capital: "Lucknow",
    park: "Dudhwa National Park, Pilibhit Tiger Reserve",
    riverDam: "Rihand (Govind Ballabh Pant Sagar)",
    giTag: "Banarasi Silk, Lucknow Chikankari",
    unesco: "Taj Mahal, Agra Fort, Fatehpur Sikri",
    dance: "Kathak (Classical), Charkula",
    quiz: {
      q: "Dudhwa National Park is located in which district belt of Uttar Pradesh?",
      options: ["Lakhimpur Kheri", "Varanasi", "Prayagraj"],
      correct: 0,
    },
  },
  gj: {
    capital: "Gandhinagar",
    park: "Gir National Park (Asiatic Lions), Blackbuck NP",
    riverDam: "Narmada (Sardar Sarovar Dam)",
    giTag: "Patola Saree, Gir Kesar Mango",
    unesco: "Dholavira, Rani ki Vav, Champaner-Pavagadh",
    dance: "Garba, Dandiya Raas",
    quiz: {
      q: "Which Indus Valley Civilization site in Gujarat is a UNESCO World Heritage Site?",
      options: ["Lothal", "Dholavira", "Surkotada"],
      correct: 1,
    },
  },
  ka: {
    capital: "Bengaluru",
    park: "Bandipur, Nagarhole, Bannerghatta",
    riverDam: "Krishna (Almatti Dam), Kaveri (KRS)",
    giTag: "Mysore Silk, Coorg Arabica Coffee",
    unesco: "Hampi, Pattadakal, Hoysala Temples",
    dance: "Yakshagana, Dollu Kunitha",
    quiz: {
      q: "Hampi, the capital of the Vijayanagara Empire, lies on the banks of which river?",
      options: ["Tungabhadra", "Kaveri", "Godavari"],
      correct: 0,
    },
  },
  kl: {
    capital: "Thiruvananthapuram",
    park: "Periyar, Silent Valley, Eravikulam",
    riverDam: "Periyar (Idukki Arch Dam)",
    giTag: "Aranmula Kannadi, Malabar Pepper",
    unesco: "Western Ghats Clusters",
    dance: "Kathakali & Mohiniyattam (Classical)",
    quiz: {
      q: "Silent Valley National Park is famous for which endangered primate?",
      options: ["Lion-tailed Macaque", "Hoolock Gibbon", "Golden Langur"],
      correct: 0,
    },
  },
  br: {
    capital: "Patna",
    park: "Valmiki National Park & Tiger Reserve",
    riverDam: "Kosi & Gandak Barrage",
    giTag: "Madhubani Painting, Shahi Litchi, Makhana",
    unesco: "Mahabodhi Temple (Bodh Gaya), Nalanda",
    dance: "Jat-Jatin, Bidesia",
    quiz: {
      q: "Which is the only National Park in Bihar?",
      options: ["Valmiki National Park", "Kaimur Sanctuary", "Bhimbandh"],
      correct: 0,
    },
  },
  wb: {
    capital: "Kolkata",
    park: "Sundarbans, Buxa, Jaldapara, Singalila",
    riverDam: "Damodar (Panchet), Hooghly (Farakka)",
    giTag: "Darjeeling Tea (India's 1st GI Tag), Rosogolla",
    unesco: "Sundarbans NP, Darjeeling Himalayan Railway, Santiniketan",
    dance: "Chhau, Baul",
    quiz: {
      q: "Which product from West Bengal was India's very first GI-tagged product (2004)?",
      options: ["Darjeeling Tea", "Baluchari Saree", "Gobindobhog Rice"],
      correct: 0,
    },
  },
  or: {
    capital: "Bhubaneswar",
    park: "Simlipal, Bhitarkanika (Saltwater Crocodiles)",
    riverDam: "Mahanadi (Hirakud Dam — Longest in India)",
    giTag: "Konark Stone Carving, Rasagola, Pattachitra",
    unesco: "Konark Sun Temple",
    dance: "Odissi (Classical), Ghumura",
    quiz: {
      q: "Hirakud Dam, India's longest earthen dam, is built across which river?",
      options: ["Brahmani", "Mahanadi", "Baitarani"],
      correct: 1,
    },
  },
};

function getProfile(id: string, name: string): StateGKProfile {
  if (STATE_PROFILES[id]) return STATE_PROFILES[id];
  return {
    capital: `${name} Capital Region`,
    park: `Protected Wildlife Sanctuaries & Biosphere Reserves of ${name}`,
    riverDam: `Major River Basins & Hydro Projects of ${name}`,
    giTag: `Regional Handlooms, Spices & Handicrafts of ${name}`,
    unesco: `Cultural & Natural Heritage Sites of ${name}`,
    dance: `Traditional Folk Arts & Festivals of ${name}`,
    quiz: {
      q: `Which constitutional article deals with the Governor's executive power in Indian states like ${name}?`,
      options: ["Article 154", "Article 214", "Article 356"],
      correct: 0,
    },
  };
}

const TIMELINE_EVENTS = [
  { date: "Jan 2026", title: "National Voters' Day & 77th Republic Day", tag: "Polity" },
  { date: "Feb 2026", title: "Union Budget 2026-27 Key Allocations", tag: "Economy" },
  { date: "Apr 2026", title: "ISRO Gaganyaan Uncrewed Orbital Test", tag: "Science" },
  { date: "Jul 2026", title: "UNESCO World Heritage Committee Session", tag: "Culture" },
  { date: "Sep 2026", title: "Asian Games & National Sports Awards", tag: "Sports" },
];

export default function IndiaGKMapPage() {
  const [selectedId, setSelectedId] = useState("rj");
  const [hoveredName, setHoveredName] = useState<string | null>(null);
  const [pickedOpt, setPickedOpt] = useState<number | null>(null);

  const selectedLocation =
    indiaMap.locations.find((loc) => loc.id === selectedId) ?? indiaMap.locations[0];
  const profile = getProfile(selectedLocation.id, selectedLocation.name);

  const handleSelectState = (id: string) => {
    setSelectedId(id);
    setPickedOpt(null);
  };

  return (
    <div className="bg-cream bg-editorial-dots">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <Badge variant="violet" className="mb-2">36 States &amp; UTs Interactive Atlas</Badge>
            <h1 className="font-serif text-2xl sm:text-4xl text-forest">
              Interactive India GK Map &amp; Timeline
            </h1>
            <p className="text-sm text-muted mt-1">
              Click any state directly on the map of India to revise National Parks, Dams, GI Tags, UNESCO Sites &amp; test yourself.
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={selectedId}
              onChange={(e) => handleSelectState(e.target.value)}
              aria-label="Select Indian State or UT"
              className="w-full h-10 pl-9 pr-3 rounded-xl border border-forest/20 bg-cream-2 text-sm font-semibold text-forest cursor-pointer"
            >
              {indiaMap.locations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Authentic 36-State Interactive SVG Map of India */}
          <Card className="lg:col-span-6 p-4 sm:p-5 bg-cream-2 relative">
            <div className="flex items-center justify-between mb-3">
              <span className="font-mono text-xs uppercase tracking-wider text-peacock font-bold flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-terracotta" />
                {hoveredName || selectedLocation.name}
              </span>
              <span className="text-[11px] font-mono text-muted">
                Click any state
              </span>
            </div>

            <div className="relative rounded-2xl bg-gradient-to-br from-sage/15 via-cream to-peacock/10 border border-forest/15 p-3 flex items-center justify-center">
              <svg
                viewBox={indiaMap.viewBox}
                aria-label={indiaMap.label}
                className="w-full max-h-[430px] h-auto select-none"
              >
                {indiaMap.locations.map((loc) => {
                  const isSelected = loc.id === selectedId;
                  const hasRichPack = Boolean(STATE_PROFILES[loc.id]);
                  return (
                    <path
                      key={loc.id}
                      d={loc.path}
                      name={loc.name}
                      onClick={() => handleSelectState(loc.id)}
                      onMouseEnter={() => setHoveredName(loc.name)}
                      onMouseLeave={() => setHoveredName(null)}
                      className="cursor-pointer transition-colors duration-150 outline-none"
                      fill={
                        isSelected
                          ? "#D96038"
                          : hasRichPack
                          ? "#1F5C45"
                          : "#A9C4A5"
                      }
                      stroke="#FBF8F1"
                      strokeWidth={isSelected ? 1.8 : 0.9}
                    >
                      <title>{loc.name}</title>
                    </path>
                  );
                })}
              </svg>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4 mt-3 text-[11px] text-muted">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-sm bg-terracotta inline-block" /> Selected State
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-sm bg-forest-2 inline-block" /> Full Exam Pack
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-sm bg-sage inline-block" /> Other States / UTs
              </span>
            </div>
          </Card>

          {/* Selected State Details & Mini-Quiz */}
          <Card className="lg:col-span-6 p-5 sm:p-6 space-y-4">
            <div className="flex items-start justify-between border-b border-forest/10 pb-3 gap-2">
              <div>
                <h2 className="font-serif text-2xl text-forest">{selectedLocation.name}</h2>
                <p className="text-xs font-mono text-peacock mt-0.5">
                  Capital: {profile.capital}
                </p>
              </div>
              <Badge variant="amber">Exam High-Yield</Badge>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-cream p-3 border border-forest/10">
                <p className="font-mono uppercase text-muted mb-1">National Parks</p>
                <p className="font-semibold text-forest">{profile.park}</p>
              </div>
              <div className="rounded-xl bg-cream p-3 border border-forest/10">
                <p className="font-mono uppercase text-muted mb-1">River &amp; Dam</p>
                <p className="font-semibold text-forest">{profile.riverDam}</p>
              </div>
              <div className="rounded-xl bg-cream p-3 border border-forest/10">
                <p className="font-mono uppercase text-muted mb-1">GI Tags</p>
                <p className="font-semibold text-forest">{profile.giTag}</p>
              </div>
              <div className="rounded-xl bg-cream p-3 border border-forest/10">
                <p className="font-mono uppercase text-muted mb-1">UNESCO &amp; Culture</p>
                <p className="font-semibold text-forest">
                  {profile.unesco} • {profile.dance}
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-peacock/5 border border-peacock/20 p-4 space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-bold text-peacock">
                <Sparkles className="h-3.5 w-3.5" /> Quick State Check
              </div>
              <p className="text-sm font-semibold text-forest">{profile.quiz.q}</p>
              <div className="space-y-2">
                {profile.quiz.options.map((opt, idx) => {
                  const answered = pickedOpt !== null;
                  const correct = idx === profile.quiz.correct;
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
