export type MicroGkLanguage = "en" | "ml";

export type MicroGkVisualKind = "microbe" | "trophy-64" | "double-decker-bridge";

export interface MicroGkCategory {
  id: string;
  slug: string;
  title: string;
  language: MicroGkLanguage;
  sortOrder: number;
  published: boolean;
}

export interface MicroGkModule {
  id: string;
  categoryId: string;
  slug: string;
  title: string;
  periodLabel: string;
  subtitle: string;
  isFreeSample: boolean;
  isAddonTop500?: boolean;
  language: MicroGkLanguage;
  sortOrder: number;
  published: boolean;
}

export interface MicroGkQuestion {
  id: string;
  moduleId: string;
  periodLabel: string;
  questionText: string;
  recallPrompt?: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  facts: string[];
  confusionNote?: string;
  imageUrl?: string;
  visualKind?: MicroGkVisualKind;
  imageCaption?: string;
  sourceUrl?: string;
  factCheckedDate?: string;
  language: MicroGkLanguage;
  sortOrder: number;
  published: boolean;
}

export const SEED_CATEGORIES: MicroGkCategory[] = [
  {
    id: "cat-kerala",
    slug: "kerala",
    title: "Kerala",
    language: "en",
    sortOrder: 1,
    published: true,
  },
];

export const SEED_MODULES: MicroGkModule[] = [
  {
    id: "mod-kerala-jan-2026",
    categoryId: "cat-kerala",
    slug: "kerala-jan-2026",
    title: "Kerala Current Affairs 2026",
    periodLabel: "KERALA · 2026",
    subtitle: "Free sample · 3 questions + recall check",
    isFreeSample: true,
    language: "en",
    sortOrder: 1,
    published: true,
  },
  {
    id: "mod-kerala-schemes",
    categoryId: "cat-kerala",
    slug: "kerala-schemes-2026",
    title: "Kerala Schemes & Governance",
    periodLabel: "KERALA · 2026",
    subtitle: "Full access module",
    isFreeSample: false,
    language: "en",
    sortOrder: 2,
    published: true,
  },
  {
    id: "mod-india-national",
    categoryId: "cat-kerala",
    slug: "india-national-2026",
    title: "India & National Affairs",
    periodLabel: "INDIA · 2026",
    subtitle: "Full access module",
    isFreeSample: false,
    language: "en",
    sortOrder: 3,
    published: true,
  },
  {
    id: "mod-awards-sports",
    categoryId: "cat-kerala",
    slug: "awards-sports-2026",
    title: "Awards, Books & Sports",
    periodLabel: "GK · 2026",
    subtitle: "Full access module",
    isFreeSample: false,
    language: "en",
    sortOrder: 4,
    published: true,
  },
];

/**
 * Strictly the 3 verified seed questions provided in the specification.
 * Never invent additional questions or facts.
 */
export const SEED_QUESTIONS: MicroGkQuestion[] = [
  {
    id: "q-kerala-state-microbe",
    moduleId: "mod-kerala-jan-2026",
    periodLabel: "KERALA · JANUARY 2026",
    questionText: "Which bacterium has Kerala chosen as its State Microbe?",
    recallPrompt: "Which bacterium did Kerala declare its 'State Microbe'?",
    options: [
      "Trichoderma",
      "Lactobacillus",
      "Bacillus subtilis",
      "Pseudomonas fluorescens",
    ],
    correctIndex: 2,
    facts: [
      "First Indian state to declare a state microbe",
      "Probiotic bacterium beneficial to humans",
      "Also called hay bacillus",
    ],
    confusionNote:
      "Lactobacillus is the bacterium in curd, not the state microbe.",
    visualKind: "microbe",
    imageCaption: "Rod-shaped bacteria (illustration)",
    language: "en",
    sortOrder: 1,
    published: true,
  },
  {
    id: "q-kerala-kalolsavam-64",
    moduleId: "mod-kerala-jan-2026",
    periodLabel: "KERALA · JANUARY 2026",
    questionText:
      "Which district won the gold cup at the 64th Kerala State School Kalolsavam?",
    recallPrompt:
      "Which district won the gold cup at the 64th State School Kalolsavam?",
    options: ["Kozhikode", "Thrissur", "Palakkad", "Kannur"],
    correctIndex: 3,
    facts: [
      "Winner – Kannur district",
      "Runner-up – Thrissur",
      "Chief guest at closing ceremony – Mohanlal",
    ],
    confusionNote:
      "Thrissur came second; the gold cup went to Kannur.",
    visualKind: "trophy-64",
    imageCaption: "Gold cup (illustration)",
    language: "en",
    sortOrder: 2,
    published: true,
  },
  {
    id: "q-kerala-padaharam-bridge",
    moduleId: "mod-kerala-jan-2026",
    periodLabel: "KERALA · MARCH 2026",
    questionText:
      "Which is Kerala's first double-decker bridge, built across the Pamba river?",
    recallPrompt: "Kerala's first double-decker bridge? Across which river?",
    options: ["Champakulam", "Padaharam", "Thakazhi", "Nedumudi"],
    correctIndex: 1,
    facts: [
      "Alappuzha district, across the Pamba river",
      "Connects Thakazhi and Nedumudi panchayats",
      "Road above, walkway below",
    ],
    confusionNote:
      "Thakazhi and Nedumudi are the panchayats it connects; the bridge itself is Padaharam.",
    visualKind: "double-decker-bridge",
    imageCaption: "Double-decker bridge (illustration)",
    language: "en",
    sortOrder: 3,
    published: true,
  },
];

export function getSeedModuleBySlug(slug: string): MicroGkModule | null {
  const normalized = slug.trim().toLowerCase();
  return (
    SEED_MODULES.find((m) => m.slug === normalized) ||
    (normalized === "kerala" || normalized === "sample" ? SEED_MODULES[0] : null)
  );
}

export function getSeedQuestionsForModule(moduleId: string): MicroGkQuestion[] {
  return SEED_QUESTIONS.filter((q) => q.moduleId === moduleId && q.published).sort(
    (a, b) => a.sortOrder - b.sortOrder
  );
}
