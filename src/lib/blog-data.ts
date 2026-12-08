export interface BlogSection {
  heading: string;
  body: string;
  bullets?: string[];
}

export interface BlogPost {
  slug: string;
  title: string;
  metaDescription: string;
  keywords: string[];
  category: "Strategy" | "Economy" | "Polity" | "Sci-Tech" | "Awards" | "International" | "Banking" | "Sports" | "Schemes";
  readMinutes: number;
  publishedAt: string;
  excerpt: string;
  gradient: string;
  keyTakeaways: string[];
  sections: BlogSection[];
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "2026-current-affairs-complete-revision-strategy",
    title: "How to Revise 1 Full Year of 2026 Current Affairs in 7 Days (UPSC, SSC & State PSC)",
    metaDescription:
      "A practical 7-day revision blueprint to cover all 2026 Current Affairs for UPSC, SSC CGL, Banking, and State PSC exams without 3-hour video marathons.",
    keywords: [
      "2026 current affairs revision",
      "UPSC current affairs strategy",
      "SSC CGL current affairs 2026",
      "year end current affairs notes",
    ],
    category: "Strategy",
    readMinutes: 5,
    publishedAt: "2026-12-01",
    excerpt:
      "Stop drowning in 400-page Telegram PDFs. Use the 15-minute video + slide e-book method to lock in 12 months of high-yield 2026 Current Affairs in one week.",
    gradient: "from-blue-600 via-indigo-600 to-cyan-500",
    keyTakeaways: [
      "Group 12 months of news by theme (Polity, Economy, Sci-Tech, Awards, Summits) instead of reading random daily dates.",
      "Pair a 15–20 minute visual explanation with immediate slide-deck skimming to double retention.",
      "Reserve Days 6 and 7 exclusively for active recall and private revision notes.",
    ],
    sections: [
      {
        heading: "Why Most Aspirants Forget Current Affairs Before Exam Day",
        body: "Watching 3-hour marathon videos or passively highlighting 300-page monthly magazines creates an illusion of coverage. Without structured thematic grouping and visual recall triggers, memory decays within 48 hours.",
        bullets: [
          "Avoid collecting more than one primary source per topic.",
          "Focus on high-probability exam pillars: Polity, Economy, Science & Tech, Appointments, Awards, and Summits.",
          "Always test recall within 24 hours of watching a lesson.",
        ],
      },
      {
        heading: "The 7-Day High-Yield Revision Schedule",
        body: "Split your week into focused 45-minute daily blocks combining crisp video lessons and swipeable slide e-books.",
        bullets: [
          "Day 1: National Events, Constitutional Bills & Supreme Court Judgements",
          "Day 2: Union Budget, RBI Policy & Core Economic Indicators",
          "Day 3: ISRO Missions, Defence Exercises & Emerging Tech",
          "Day 4: International Summits, Indices & Bilateral Agreements",
          "Day 5: Padma Awards, Sports Tournaments & Appointments",
          "Days 6–7: Rapid Slide E-Book Revision + Private Notes Review",
        ],
      },
    ],
  },
  {
    slug: "union-budget-2026-27-key-highlights-exam-notes",
    title: "Union Budget 2026–27 Key Highlights: Fiscal Deficit, Tax Slabs & Major Schemes",
    metaDescription:
      "Concise, exam-ready notes on Union Budget 2026–27 covering fiscal deficit targets, capital expenditure, sector allocations, and direct tax updates.",
    keywords: [
      "Union Budget 2026 highlights",
      "Budget 2026 exam notes",
      "fiscal deficit target 2026",
      "Indian economy current affairs 2026",
    ],
    category: "Economy",
    readMinutes: 6,
    publishedAt: "2026-11-28",
    excerpt:
      "Every competitive exam asks 3 to 5 direct questions from the Union Budget and Economic Survey. Master the key numbers, ratios, and flagship allocations in 5 minutes.",
    gradient: "from-emerald-600 via-teal-500 to-cyan-500",
    keyTakeaways: [
      "Memorize the Fiscal Deficit glide path, Revenue Deficit, and Primary Deficit definitions.",
      "Track top capital expenditure sectors: Railways, Roads, Defence, and Green Energy.",
      "Note new income tax slab thresholds and standard deduction changes under the New Tax Regime.",
    ],
    sections: [
      {
        heading: "Must-Know Macroeconomic Numbers",
        body: "Examiners consistently test your clarity on how the government finances capital expenditure while keeping fiscal consolidation on track.",
        bullets: [
          "Fiscal Deficit = Total Expenditure minus Total Receipts (excluding borrowings).",
          "Capital Expenditure (CapEx) focuses on long-term asset creation like highways, ports, and digital public infrastructure.",
          "Primary Deficit = Fiscal Deficit minus Interest Payments.",
        ],
      },
      {
        heading: "Priority Sectors & Flagship Allocations",
        body: "Focus on schemes that received multi-year funding boosts and mission-mode targets.",
        bullets: [
          "Agriculture & Rural Development: Digital crop surveys, climate-resilient seeds, and cold-chain logistics.",
          "MSMEs & Manufacturing: Credit guarantee expansions and domestic electronics/semiconductor incentives.",
          "Green Transition: Solar rooftop expansion, green hydrogen hubs, and EV charging infrastructure.",
        ],
      },
    ],
  },
  {
    slug: "important-national-appointments-2026-india",
    title: "Top National & Constitutional Appointments 2026: Complete Revision List",
    metaDescription:
      "Updated 2026 revision guide for constitutional, judicial, defence, and regulatory appointments in India for SSC, Banking, Railways, and State PSC.",
    keywords: [
      "important appointments 2026",
      "constitutional heads of India 2026",
      "who is who India 2026",
      "SSC GK appointments 2026",
    ],
    category: "Polity",
    readMinutes: 4,
    publishedAt: "2026-11-25",
    excerpt:
      "Constitutional posts, regulatory chairpersons, and defence chiefs are guaranteed one-mark questions in SSC, Railways, and Banking exams. Here is how to structure your revision.",
    gradient: "from-violet-600 via-purple-600 to-indigo-600",
    keyTakeaways: [
      "Always pair the appointee's name with the relevant Constitutional Article or Statutory Act.",
      "Separate Constitutional Bodies (ECI, CAG, UPSC) from Statutory Regulators (SEBI, RBI, TRAI, IRDAI).",
      "Review term lengths and appointing authorities (President vs. Appointments Committee of the Cabinet).",
    ],
    sections: [
      {
        heading: "Constitutional vs. Statutory Bodies Framework",
        body: "Questions often mix up who appoints a chairperson and whether their tenure is fixed by the Constitution or by Parliament.",
        bullets: [
          "Comptroller and Auditor General (CAG): Article 148 — 6 years or 65 years of age.",
          "Election Commission of India (ECI): Article 324 — Chief Election Commissioner & Election Commissioners.",
          "Attorney General of India: Article 76 — holds office during the pleasure of the President.",
        ],
      },
      {
        heading: "Memory Hooks for Rapid Recall",
        body: "Group appointments by domain (Judiciary, Finance, Defence, Science) on a single revision slide rather than memorizing a chronological table.",
        bullets: [
          "Track RBI Governor, SEBI Chairperson, NABARD Chairman, and NITI Aayog Vice Chairperson together.",
          "Track CDS, Army, Navy, and Air Force Chiefs in a single defence block.",
        ],
      },
    ],
  },
  {
    slug: "isro-space-missions-2026-science-tech-gk",
    title: "ISRO & Space Technology 2026: Gaganyaan, Satellite Launches & Defence Milestones",
    metaDescription:
      "High-yield 2026 Science & Technology current affairs notes covering ISRO launch vehicles, Gaganyaan milestones, navigation satellites, and DRDO tests.",
    keywords: [
      "ISRO missions 2026",
      "Gaganyaan 2026 current affairs",
      "science and tech GK 2026",
      "DRDO missiles 2026",
    ],
    category: "Sci-Tech",
    readMinutes: 5,
    publishedAt: "2026-11-22",
    excerpt:
      "From LVM3 and SSLV launches to Gaganyaan crew-module tests and DRDO hypersonic milestones — master every 2026 Science & Tech highlight.",
    gradient: "from-sky-600 via-blue-600 to-indigo-700",
    keyTakeaways: [
      "Know the difference between PSLV (workhorse), GSLV Mk-II (cryogenic), LVM3 (heavy lift), and SSLV (small satellites).",
      "Track orbital types: LEO (Low Earth Orbit), MEO, GEO, and Lagrange Point L1.",
      "Review indigenous DRDO platforms: Agni series, Akash-NG, Astra, and Pinaka guided rockets.",
    ],
    sections: [
      {
        heading: "ISRO Launch Vehicles & Core Missions",
        body: "UPSC and State PSC frequently ask match-the-following questions linking a mission to its launch vehicle and target orbit.",
        bullets: [
          "Gaganyaan Programme: India's human spaceflight initiative using human-rated LVM3 (HLVM3).",
          "NavIC (IRNSS): India's regional navigation satellite constellation with L1 civil signal expansion.",
          "SSLV (Small Satellite Launch Vehicle): Rapid-turnaround, low-cost launcher for commercial LEO payloads.",
        ],
      },
      {
        heading: "DRDO & Defence Indigenisation",
        body: "Focus on missile range classes (tactical, medium, ICBM) and joint military exercises with partner nations.",
        bullets: [
          "Surface-to-Air Systems: Akash-NG and QRSAM.",
          "Joint Exercises: Yudh Abhyas (USA), Shakti (France), Dharma Guardian (Japan), Malabar (Quad).",
        ],
      },
    ],
  },
  {
    slug: "padma-awards-and-national-honours-2026-list",
    title: "Padma Awards, Bharat Ratna & Major National Honours 2026 — Exam Capsule",
    metaDescription:
      "Complete exam guide to Padma Vibhushan, Padma Bhushan, Padma Shri, Jnanpith, Dadasaheb Phalke, and international honours in 2026.",
    keywords: [
      "Padma Awards 2026 list",
      "awards and honours 2026 GK",
      "national awards current affairs 2026",
      "SSC awards questions 2026",
    ],
    category: "Awards",
    readMinutes: 4,
    publishedAt: "2026-11-19",
    excerpt:
      "Awards & Honours appear in almost every shift of SSC CGL, CHSL, NTPC, and State PSC. Learn the hierarchy, eligibility rules, and top 2026 winners.",
    gradient: "from-amber-500 via-orange-500 to-rose-500",
    keyTakeaways: [
      "Know the civilian award hierarchy: Bharat Ratna → Padma Vibhushan → Padma Bhushan → Padma Shri.",
      "Focus on Padma Vibhushan recipients and notable literature/science awardees (Jnanpith, Sahitya Akademi, Vigyan Ratna).",
      "Remember that civilian awards cannot be used as prefixes or suffixes to names (Article 18).",
    ],
    sections: [
      {
        heading: "Static Rules Examiners Love to Ask",
        body: "Beyond recipient names, UPSC and State PSC often test the institutional facts behind India's civilian and literary honours.",
        bullets: [
          "Instituted in 1954; announced every year on the eve of Republic Day (January 26).",
          "Total Padma awards in a year (excluding posthumous & NRI/foreigners) should not exceed 120.",
          "Rashtriya Vigyan Puraskar includes Vigyan Ratna, Vigyan Shri, Vigyan Yuva, and Vigyan Team.",
        ],
      },
      {
        heading: "Global & Literary Honours Checklist",
        body: "Keep a dedicated slide for Nobel Prizes, Booker Prize, International Booker Prize, Ramon Magsaysay, and Abel Prize.",
        bullets: [
          "Link each Nobel laureate to their specific discovery or breakthrough, not just their country.",
          "Note Indian-origin or India-linked winners in international literary and environmental prizes.",
        ],
      },
    ],
  },
  {
    slug: "global-summits-2026-g20-brics-cop-hosts",
    title: "Important International Summits 2026: G20, BRICS, ASEAN & Climate Conferences",
    metaDescription:
      "Quick-revision chart of 2026 international summits, host countries, themes, and key declarations for UPSC, CDS, Banking, and SSC exams.",
    keywords: [
      "international summits 2026",
      "G20 summit 2026 host",
      "BRICS 2026 current affairs",
      "COP climate summit 2026",
    ],
    category: "International",
    readMinutes: 5,
    publishedAt: "2026-11-15",
    excerpt:
      "Host nations, summit themes, and new member countries are classic one-liner and statement-based questions. Revise all major 2026 global summits at a glance.",
    gradient: "from-indigo-600 via-blue-600 to-teal-500",
    keyTakeaways: [
      "Always note 3 facts per summit: Host Country, Official Theme, and India's Key Initiative.",
      "Track the expanded BRICS+ membership and G20 Troika nations.",
      "Revise global indices alongside summits: HDI, Global Innovation Index, and Climate Change Performance Index.",
    ],
    sections: [
      {
        heading: "High-Priority Multilateral Groupings",
        body: "Group summits by strategic bloc so you never confuse host nations between consecutive years.",
        bullets: [
          "G20: Includes 19 sovereign nations, the European Union, and the African Union.",
          "SCO (Shanghai Cooperation Organisation): Focuses on regional security, connectivity, and counter-terrorism (RATS).",
          "QUAD: India, USA, Japan, and Australia — Indo-Pacific maritime security and critical tech.",
        ],
      },
      {
        heading: "Environment & Climate Summits (UNFCCC COP)",
        body: "Climate finance targets, Loss and Damage Fund operationalisation, and India's Panchamrit 2030/2070 goals remain top UPSC Prelims favourites.",
        bullets: [
          "India's Net Zero target year: 2070.",
          "500 GW non-fossil electricity capacity target by 2030.",
        ],
      },
    ],
  },
  {
    slug: "rbi-monetary-policy-banking-current-affairs-2026",
    title: "RBI Monetary Policy & Banking Current Affairs 2026 for IBPS, SBI & RBI Grade B",
    metaDescription:
      "Master RBI Repo Rate, MPC framework, UPI global expansion, CBDC (e-Rupee), and key 2026 banking awareness updates in 5 minutes.",
    keywords: [
      "RBI monetary policy 2026",
      "banking current affairs 2026",
      "IBPS PO GA 2026",
      "UPI international 2026",
    ],
    category: "Banking",
    readMinutes: 5,
    publishedAt: "2026-11-12",
    excerpt:
      "Preparing for IBPS PO, SBI Clerk, or RBI Grade B? Here is your crisp breakdown of Monetary Policy tools, digital payments, and financial inclusion updates.",
    gradient: "from-slate-800 via-blue-700 to-sky-500",
    keyTakeaways: [
      "Understand the 6-member Monetary Policy Committee (3 from RBI, 3 nominated by Government of India).",
      "Know the exact relationship between Repo Rate, SDF (Standing Deposit Facility), MSF, CRR, and SLR.",
      "Track NPCI milestones: UPI global corridors, UPI Lite, and Conversational Payments.",
    ],
    sections: [
      {
        heading: "Core Monetary Policy Tools Made Simple",
        body: "Banking exams frequently test how RBI absorbs or injects liquidity to keep CPI inflation within the 4% (±2%) tolerance band.",
        bullets: [
          "Repo Rate: Rate at which RBI lends short-term funds to commercial banks against securities.",
          "SDF (Standing Deposit Facility): Floor of the LAF corridor without collateral requirement.",
          "MSF (Marginal Standing Facility): Ceiling of the LAF corridor for overnight emergency liquidity.",
        ],
      },
      {
        heading: "Digital Public Infrastructure & Fintech",
        body: "India's DPI stack (UPI, Account Aggregator, ONDC, and e-Rupee CBDC) is a recurring favourite in Mains descriptive papers and interviews.",
        bullets: [
          "UPI cross-border linkages continue expanding across Southeast Asia, Middle East, and Europe.",
          "RBI's Financial Inclusion Index (FI-Index) tracks Access, Usage, and Quality on a 0–100 scale.",
        ],
      },
    ],
  },
  {
    slug: "sports-current-affairs-2026-winners-trophies",
    title: "Sports Current Affairs 2026: Major Tournaments, Winners, Venues & Records",
    metaDescription:
      "Complete 2026 Sports GK revision guide covering Cricket, Badminton, Tennis Grand Slams, Chess, Athletics, and National Sports Awards.",
    keywords: [
      "sports current affairs 2026",
      "grand slam winners 2026",
      "Major Dhyan Chand Khel Ratna 2026",
      "sports GK 2026",
    ],
    category: "Sports",
    readMinutes: 4,
    publishedAt: "2026-11-08",
    excerpt:
      "Don't lose easy marks on Sports GK. Revise Tennis Grand Slams, Indian Chess & Athletics breakthroughs, and upcoming host venues in one crisp sheet.",
    gradient: "from-rose-600 via-orange-500 to-amber-400",
    keyTakeaways: [
      "Memorize Tennis Grand Slams in calendar order: Australian Open → French Open → Wimbledon → US Open.",
      "Track Major Dhyan Chand Khel Ratna, Arjuna Award, and Dronacharya Award recipients.",
      "Always check upcoming multi-sport host cities (Olympics, Asian Games, Commonwealth Games).",
    ],
    sections: [
      {
        heading: "How to Remember Sports Winners Without Confusion",
        body: "Use court surfaces and venues as visual anchors so names never blur together during timed exams.",
        bullets: [
          "Australian Open & US Open: Hard Court.",
          "French Open (Roland-Garros): Clay Court.",
          "Wimbledon: Grass Court (oldest Grand Slam, est. 1877).",
        ],
      },
      {
        heading: "Indian Sports Milestones to Highlight",
        body: "Focus on India's record performances in Chess Olympiads, Shooting, Javelin/Athletics, Badminton, and Domestic Cricket (Ranji, Irani, Santosh Trophy).",
        bullets: [
          "Match famous trophies to their sports: Thomas Cup (Men's Badminton), Uber Cup (Women's Badminton), Durand Cup (Football), Deodhar Trophy (Cricket).",
        ],
      },
    ],
  },
  {
    slug: "government-schemes-2026-ministry-wise-notes",
    title: "Important Central Government Schemes 2026: Ministry-Wise Exam Notes",
    metaDescription:
      "Ministry-wise revision notes on flagship Central Government schemes in 2026 including PM-KISAN, Ayushman Bharat, PM Surya Ghar, and Lakhpati Didi.",
    keywords: [
      "government schemes 2026",
      "central govt schemes UPSC 2026",
      "ministry wise schemes GK",
      "welfare schemes India 2026",
    ],
    category: "Schemes",
    readMinutes: 6,
    publishedAt: "2026-11-04",
    excerpt:
      "Government schemes are tested in Prelims, Mains, and Interviews alike. Use this ministry-wise framework to remember objectives, eligibility, and funding patterns.",
    gradient: "from-teal-600 via-emerald-600 to-green-500",
    keyTakeaways: [
      "For every scheme, lock in 4 pillars: Nodal Ministry, Launch Year, Target Beneficiaries, and Funding Type (Central Sector vs. Centrally Sponsored).",
      "Pay special attention to energy transition, women-led SHGs, and health insurance expansions.",
      "Distinguish between 100% Centre-funded Central Sector Schemes and Centre-State shared Centrally Sponsored Schemes.",
    ],
    sections: [
      {
        heading: "The 4-Point Exam Template for Any Scheme",
        body: "Examiners rarely ask for vague summaries—they test specific eligibility cutoffs and which Ministry runs the scheme.",
        bullets: [
          "Nodal Ministry: e.g., Ministry of New and Renewable Energy (MNRE) for PM Surya Ghar.",
          "Beneficiary Group: Farmers, rural women SHGs, senior citizens (70+), or MSME artisans.",
          "Implementation Agency: Direct Benefit Transfer (DBT), NHA, or State Nodal Agencies.",
        ],
      },
      {
        heading: "Top Flagship Schemes to Keep on Your Fingertips",
        body: "Revisit these core welfare and infrastructure programmes before any 2026 exam:",
        bullets: [
          "Ayushman Bharat PM-JAY: Health coverage for vulnerable families and senior citizens.",
          "PM Vishwakarma: End-to-end artisan skilling, toolkit incentive, and collateral-free credit.",
          "PM Surya Ghar Muft Bijli Yojana: Rooftop solar adoption with direct capital subsidies.",
        ],
      },
    ],
  },
  {
    slug: "why-15-minute-slide-ebooks-beat-3-hour-marathons",
    title: "Why 15-Minute Video Lessons + Slide E-Books Beat 3-Hour Current Affairs Marathons",
    metaDescription:
      "Discover the cognitive science behind micro-learning: how 15–20 minute crisp video lessons paired with visual Slide E-Books boost exam retention.",
    keywords: [
      "micro learning current affairs",
      "slide ebook revision",
      "best way to study current affairs",
      "InstantKA learning method",
    ],
    category: "Strategy",
    readMinutes: 4,
    publishedAt: "2026-11-01",
    excerpt:
      "Attention drops sharply after 20 minutes of passive video watching. Here is why pairing short visual lessons with swipeable Slide E-Books transforms exam scores.",
    gradient: "from-[#181A1F] via-blue-700 to-indigo-600",
    keyTakeaways: [
      "Working memory peaks in focused 15–20 minute sprints followed by immediate visual review.",
      "Swipeable Slide E-Books eliminate wall-of-text fatigue on mobile phones.",
      "Writing 3–4 personal memory hooks per lesson locks facts into long-term memory.",
    ],
    sections: [
      {
        heading: "The Problem with Marathon Videos & Giant PDFs",
        body: "When you watch a 3-hour marathon video at 2x speed, your brain gets overloaded with hundreds of disconnected facts. By the end of the session, recall drops below 20%.",
        bullets: [
          "Long videos encourage passive watching instead of active encoding.",
          "Dense multi-column PDFs are painful to zoom and read on a phone screen.",
          "Scattered files across Telegram channels waste precious pre-exam hours.",
        ],
      },
      {
        heading: "How InstantKA's 2-Step Visual Loop Works",
        body: "Each topic is distilled into a crisp 15–20 minute HD lesson immediately followed by a paired Slide E-Book and private note box.",
        bullets: [
          "Step 1: Understand the story and exam angle in 15 minutes.",
          "Step 2: Swipe the visual slide deck in 3 minutes to cement dates, names, and numbers.",
          "Step 3: Track your mastery across chapters with the 3D Progress Dashboard.",
        ],
      },
    ],
  },
];

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((p) => p.slug === slug);
}
