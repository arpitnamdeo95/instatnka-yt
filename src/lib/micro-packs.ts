export type SlideVisualType = "indus-map" | "image" | "concept-card";

export interface MicroSlide {
  id: string;
  heading: string;
  bullets: string[]; // Wrap keywords in **double asterisks** to highlight in accent pink
  narrationScript: string;
  narrationScriptHi?: string;
  visualType: SlideVisualType;
  visualImageUrl?: string;
  visualHighlightKey?: string; // e.g. "all" | "indus" | "jhelum" | "chenab" | "ravi" | "beas" | "sutlej"
  visualCaption?: string;
  audioUrl?: string; // Optional custom recorded MP3/audio URL (falls back to free Voice Assistant)
}

export interface MicroFlashcard {
  id: string;
  question: string;
  answer: string;
  memoryTrick?: string;
  tag?: string;
  visualImageUrl?: string;
  visualHighlightKey?: string;
}

export interface MicroWordRainItem {
  id: string;
  prompt: string; // Falling word or short clue
  options: string[]; // 3-4 answer buttons
  correctIndex: number;
  hint?: string;
}

export interface MicroQuizQuestion {
  id: string;
  question: string;
  options: string[]; // 4 options
  correctIndex: number;
  explanation?: string;
}

export interface MicroTopicPack {
  id: string;
  slug: string;
  breadcrumb: string;
  title: string;
  subject: string;
  estimatedMinutes: number;
  accentColor: string; // Hex e.g. #EC135F
  published: boolean;
  isFreePreview: boolean;
  sortOrder: number;
  footnote?: string;
  slides: MicroSlide[];
  flashcards: MicroFlashcard[];
  wordRain: MicroWordRainItem[];
  quiz: MicroQuizQuestion[];
}

export const MICRO_PACKS_SETTINGS_KEY = "micro_topic_packs";

export const DEFAULT_MICRO_PACKS: MicroTopicPack[] = [
  {
    id: "pack-kerala-renaissance",
    slug: "kerala-renaissance-social-reformers",
    breadcrumb: "Kerala PSC · LDC & Degree Level › History › Micro-topic 1 of 3",
    title: "Kerala Renaissance & Social Reformers",
    subject: "Kerala PSC",
    estimatedMinutes: 8,
    accentColor: "#2563EB",
    published: true,
    isFreePreview: true,
    sortOrder: 1,
    footnote:
      "Curated for Kerala PSC LDC, LGS & Degree Level Prelims. Concise 9:16 mobile e-book + flashcards + quiz.",
    slides: [
      {
        id: "kr-s1",
        heading: "Sree Narayana Guru (1856–1928)",
        bullets: [
          "Born at **Chempazhanthy** (Thiruvananthapuram) in 1856",
          "Famous message: **“One Caste, One Religion, One God for Mankind”**",
          "Founded **SNDP Yogam** in **1903** (Aruvippuram Consecration in 1888)",
          "Key works: **Atmopadesa Satakam**, **Daiva Dasakam**",
        ],
        narrationScript:
          "Sree Narayana Guru was born at Chempazhanthy in 1856. His timeless message is One Caste, One Religion, One God for Mankind. He consecrated the Shiva idol at Aruvippuram in 1888 and founded SNDP Yogam in 1903.",
        visualType: "concept-card",
        visualCaption: "1888 Aruvippuram · 1903 SNDP Yogam",
      },
      {
        id: "kr-s2",
        heading: "Ayyankali (1863–1941)",
        bullets: [
          "Born at **Venganoor** (Thiruvananthapuram) in 1863",
          "Led the famous **Villuvandi Samaram** (Bullock Cart Strike) in **1893**",
          "Founded **Sadhujana Paripalana Sangham (SJPS)** in **1907**",
          "First Dalit member nominated to the **Sree Moolam Praja Sabha**",
        ],
        narrationScript:
          "Ayyankali led the historic Villuvandi Samaram in 1893 to demand equal road access. In 1907 he founded Sadhujana Paripalana Sangham and championed education for all.",
        visualType: "concept-card",
        visualCaption: "1893 Villuvandi · 1907 SJPS",
      },
      {
        id: "kr-s3",
        heading: "Chattampi Swamikal & Mannathu Padmanabhan",
        bullets: [
          "**Chattampi Swamikal**: Known as **Vidhyadhiraja**; wrote **Pracheena Malayalam** & **Vedadhikara Nirupanam**",
          "**Mannathu Padmanabhan**: Founded **Nair Service Society (NSS)** in **1914** at Perunna",
          "Mannathu Padmanabhan led the **Savarna Jatha** during the **Vaikom Satyagraha (1924)**",
        ],
        narrationScript:
          "Chattampi Swamikal wrote Pracheena Malayalam and Vedadhikara Nirupanam. Mannathu Padmanabhan founded the Nair Service Society in 1914 and led the Savarna Jatha in 1924.",
        visualType: "concept-card",
        visualCaption: "1914 NSS · 1924 Savarna Jatha",
      },
      {
        id: "kr-s4",
        heading: "Vakkam Abdul Khader Moulavi & Poykayil Yohannan",
        bullets: [
          "**Vakkam Moulavi**: Father of Muslim Renaissance in Kerala; started **Swadeshabhimani** newspaper (1905)",
          "**Poykayil Yohannan** (Kumara Gurudevan): Founded **PRDS** (Prathyaksha Raksha Daiva Sabha) in **1909**",
          "Both fought against superstition and promoted modern education",
        ],
        narrationScript:
          "Vakkam Abdul Khader Moulavi launched the Swadeshabhimani newspaper in 1905. Poykayil Yohannan founded PRDS in 1909.",
        visualType: "concept-card",
        visualCaption: "1905 Swadeshabhimani · 1909 PRDS",
      },
      {
        id: "kr-s5",
        heading: "Temple Entry & Key Milestones",
        bullets: [
          "**Vaikom Satyagraha**: **1924–1925** (led by T.K. Madhavan, K. Kelappan, Mannathu Padmanabhan)",
          "**Guruvayur Satyagraha**: **1931–1932** (K. Kelappan — Kerala Gandhi)",
          "**Temple Entry Proclamation**: **12 November 1936** by **Sree Chithira Thirunal Balarama Varma**",
        ],
        narrationScript:
          "Vaikom Satyagraha took place in 1924, Guruvayur Satyagraha in 1931, and the historic Temple Entry Proclamation was signed on 12 November 1936 by Sree Chithira Thirunal Balarama Varma.",
        visualType: "concept-card",
        visualCaption: "1924 Vaikom · 1931 Guruvayur · 1936 Proclamation",
      },
    ],
    flashcards: [
      {
        id: "kr-fc1",
        tag: "SNDP & Sree Narayana Guru",
        question: "In which year was SNDP Yogam founded, and who was its first President?",
        answer: "1903 · Sree Narayana Guru (Permanent President); Kumaran Asan was first General Secretary",
        memoryTrick: "1903 = 1-9-0-3 (Guru's 3-word motto: One Caste, One Religion, One God)",
      },
      {
        id: "kr-fc2",
        tag: "Ayyankali",
        question: "What was Villuvandi Samaram (1893) and who led it?",
        answer: "Bullock Cart Strike led by Ayyankali in Venganoor demanding freedom to use public roads",
        memoryTrick: "1893 = Ayyankali rode a Villuvandi (bullock cart) in style",
      },
      {
        id: "kr-fc3",
        tag: "NSS & Vaikom",
        question: "Who led the Savarna Jatha during the Vaikom Satyagraha (1924)?",
        answer: "Mannathu Padmanabhan (Founder of NSS in 1914)",
        memoryTrick: "Vaikom 1924 → Mannam walked from Vaikom to Thiruvananthapuram",
      },
      {
        id: "kr-fc4",
        tag: "Press & Reform",
        question: "Who started the 'Swadeshabhimani' newspaper in 1905?",
        answer: "Vakkam Abdul Khader Moulavi (edited by Swadeshabhimani Ramakrishna Pillai)",
        memoryTrick: "Vakkam = Voice of Swadeshabhimani (1905)",
      },
      {
        id: "kr-fc5",
        tag: "Temple Entry",
        question: "On which exact date was the Temple Entry Proclamation issued in Travancore?",
        answer: "12 November 1936 (by Maharaja Sree Chithira Thirunal Balarama Varma)",
        memoryTrick: "12-11-36: 12 Nov 1936 — Magna Carta of Travancore",
      },
    ],
    wordRain: [],
    quiz: [
      {
        id: "kr-q1",
        question: "Who founded the Sadhujana Paripalana Sangham (SJPS) in 1907?",
        options: ["Sree Narayana Guru", "Ayyankali", "Chattampi Swamikal", "Poykayil Yohannan"],
        correctIndex: 1,
        explanation: "Ayyankali founded Sadhujana Paripalana Sangham in 1907 to uplift depressed classes.",
      },
      {
        id: "kr-q2",
        question: "The historic Temple Entry Proclamation of Travancore was issued on:",
        options: ["12 November 1936", "1 November 1956", "30 March 1924", "15 August 1947"],
        correctIndex: 0,
        explanation: "Maharaja Sree Chithira Thirunal Balarama Varma issued it on 12 November 1936.",
      },
      {
        id: "kr-q3",
        question: "Who is the author of 'Vedadhikara Nirupanam' and 'Pracheena Malayalam'?",
        options: ["Mannathu Padmanabhan", "Vakkam Moulavi", "Chattampi Swamikal", "Kumaran Asan"],
        correctIndex: 2,
        explanation: "Chattampi Swamikal (Vidhyadhiraja) authored both landmark texts.",
      },
      {
        id: "kr-q4",
        question: "Which reformer founded the Nair Service Society (NSS) in 1914?",
        options: ["K. Kelappan", "Mannathu Padmanabhan", "T.K. Madhavan", "A.K. Gopalan"],
        correctIndex: 1,
        explanation: "Mannathu Padmanabhan founded NSS on 31 October 1914 at Perunna.",
      },
      {
        id: "kr-q5",
        question: "Who started the 'Swadeshabhimani' newspaper in 1905?",
        options: ["Vakkam Abdul Khader Moulavi", "K.P. Kesava Menon", "Sahodaran Ayyappan", "Vagbhatananda"],
        correctIndex: 0,
        explanation: "Vakkam Moulavi founded Swadeshabhimani in 1905 from Anchuthengu.",
      },
    ],
  },
  {
    id: "pack-indus-rivers",
    slug: "indus-and-five-tributaries",
    breadcrumb: "SSC · Railway GK › Geography › Rivers › Micro-topic 1 of 3",
    title: "The Indus and its five tributaries",
    subject: "Geography",
    estimatedMinutes: 10,
    accentColor: "#EC135F",
    published: true,
    isFreePreview: true,
    sortOrder: 1,
    footnote:
      "Facts follow NCERT Class 11 Geography (India: Physical Environment, Drainage). Sound-alike tricks are original memory aids.",
    slides: [
      {
        id: "s1",
        heading: "Five waters, one river system",
        bullets: [
          "**Punjab** means “land of five waters”",
          "The five rivers are the **Jhelum, Chenab, Ravi, Beas and Sutlej**",
          "From north-west to south-east they lie in that exact order",
          "Together they join the **Indus** at Panjnad / Mithankot",
        ],
        narrationScript:
          "Welcome to InstantKA. In the next few minutes you will learn the Indus and its five famous tributaries. Punjab means the land of five waters. Those five rivers are the Jhelum, the Chenab, the Ravi, the Beas, and the Sutlej. Look at the map. From west to east, they lie in exactly that order, and all of them end up in the Indus.",
        narrationScriptHi:
          "InstantKA mein aapka swagat hai. Agle kuch minute mein aap Sindhu nadi aur uski paanch sahayak nadiyon ko yaad karenge. Punjab ka matlab hai paanch paaniyon ki bhoomi: Jhelum, Chenab, Ravi, Beas aur Sutlej.",
        visualType: "indus-map",
        visualHighlightKey: "all",
        visualCaption: "Indus Basin — Panjnad (Five Rivers)",
      },
      {
        id: "s2",
        heading: "Indus: Born in Tibet, ends in Arabian Sea",
        bullets: [
          "Originates near **Bokhar Chu** glacier in Tibet (near Lake Mansarovar)",
          "Known as **Singi Khamban** (Lion’s Mouth) in Tibet",
          "Enters India through **Ladakh** and flows between Ladakh & Zaskar ranges",
          "Empties into the **Arabian Sea** near Karachi",
        ],
        narrationScript:
          "The main Indus river begins near the Bokhar Chu glacier in Tibet, where it is called Singi Khamban, meaning the Lion's Mouth. It enters India in Ladakh, flows between the Ladakh and Zaskar ranges, and finally empties into the Arabian Sea near Karachi.",
        visualType: "indus-map",
        visualHighlightKey: "indus",
        visualCaption: "Indus (Singi Khamban in Tibet)",
      },
      {
        id: "s3",
        heading: "Jhelum & Chenab: The northern pair",
        bullets: [
          "**Jhelum** rises from **Verinag** spring in Kashmir and flows through **Wular Lake**",
          "**Chenab** is the **largest tributary** of the Indus",
          "Chenab is formed by two streams: **Chandra and Bhaga** (Chandrabhaga)",
          "Memory trick: **J**helum loves **W**ular; **Ch**enab = **Ch**andra + Bhaga",
        ],
        narrationScript:
          "Next are Jhelum and Chenab. Jhelum rises from the Verinag spring in Kashmir and passes right through Wular Lake, India's largest freshwater lake. Chenab is the largest tributary of the Indus, formed when the Chandra and Bhaga streams meet in Himachal Pradesh.",
        visualType: "indus-map",
        visualHighlightKey: "chenab",
        visualCaption: "Jhelum (Verinag) & Chenab (Largest Tributary)",
      },
      {
        id: "s4",
        heading: "Ravi & Beas: Born near Rohtang Pass",
        bullets: [
          "Both **Ravi** and **Beas** originate near **Rohtang Pass** in Himachal Pradesh",
          "**Beas** is the **only tributary** that flows **entirely within India**",
          "Beas meets the **Sutlej** at **Harike** in Punjab (source of Indira Gandhi Canal)",
          "Memory trick: **Beas** stays **Best** inside India — never crosses to Pakistan",
        ],
        narrationScript:
          "Now remember this super frequent exam question: both Ravi and Beas rise near the Rohtang Pass in Himachal Pradesh. Beas is the only Indus tributary that flows entirely inside India. It merges with the Sutlej at Harike in Punjab.",
        visualType: "indus-map",
        visualHighlightKey: "beas",
        visualCaption: "Beas meets Sutlej at Harike (100% in India)",
      },
      {
        id: "s5",
        heading: "Sutlej: The trans-Himalayan giant",
        bullets: [
          "Originates from **Rakas Tal** (near Mansarovar) in Tibet as **Langchen Khambab**",
          "Enters India through **Shipki La** pass in Himachal Pradesh",
          "Feeds the famous **Bhakra Nangal Dam** project",
          "Remember order N→S: **I-J-C-R-B-S** (“In June, Cold Rivers Become Sunny”)",
        ],
        narrationScript:
          "Finally, the Sutlej is a trans-Himalayan river, rising from Rakas Tal in Tibet where it is called Langchen Khambab. It enters India via Shipki La pass and feeds the Bhakra Nangal Dam. Remember the north-to-south order: Indus, Jhelum, Chenab, Ravi, Beas, Sutlej.",
        visualType: "indus-map",
        visualHighlightKey: "sutlej",
        visualCaption: "Sutlej enters via Shipki La → Bhakra Dam",
      },
    ],
    flashcards: [
      {
        id: "fc1",
        question: "What is the Indus called in Tibet, and where does it end?",
        answer: "Singi Khamban (Lion’s Mouth); it empties into the Arabian Sea near Karachi.",
        memoryTrick: "Singi = Singh (Lion) — the Indus roars out of Tibet like a Lion’s Mouth!",
        tag: "Origin",
        visualHighlightKey: "indus",
      },
      {
        id: "fc2",
        question: "Which tributary of the Indus flows entirely within India?",
        answer: "Beas — it rises near Rohtang Pass and joins the Sutlej at Harike (Punjab).",
        memoryTrick: "Beas = 'Bharat only' — never crosses the border into Pakistan.",
        tag: "High-Yield",
        visualHighlightKey: "beas",
      },
      {
        id: "fc3",
        question: "Which is the largest tributary of the Indus, and what two streams form it?",
        answer: "Chenab — formed by Chandra and Bhaga streams (known as Chandrabhaga).",
        memoryTrick: "CHenab = CHandra + Bhaga (and Chenab is the 'Chief' largest tributary).",
        tag: "Tributaries",
        visualHighlightKey: "chenab",
      },
      {
        id: "fc4",
        question: "Where does the Jhelum originate, and which famous lake does it pass through?",
        answer: "Originates at Verinag spring (Pir Panjal, Kashmir) and flows through Wular Lake.",
        memoryTrick: "Jhelum → Very cool Wular (Verinag + Wular Lake).",
        tag: "Lakes",
        visualHighlightKey: "jhelum",
      },
      {
        id: "fc5",
        question: "Through which mountain pass does the Sutlej enter India from Tibet?",
        answer: "Shipki La pass (Himachal Pradesh); it originates from Rakas Tal in Tibet.",
        memoryTrick: "Sutlej sails in like a 'Ship' through Shipki La!",
        tag: "Passes",
        visualHighlightKey: "sutlej",
      },
      {
        id: "fc6",
        question: "What is the correct North-to-South order of the Indus and its 5 tributaries?",
        answer: "Indus → Jhelum → Chenab → Ravi → Beas → Sutlej (I-J-C-R-B-S).",
        memoryTrick: "In June, Cold Rivers Become Sunny (I-J-C-R-B-S).",
        tag: "Order",
        visualHighlightKey: "all",
      },
    ],
    wordRain: [
      {
        id: "wr1",
        prompt: "Flows 100% inside India",
        options: ["Beas", "Ravi", "Jhelum"],
        correctIndex: 0,
        hint: "Meets Sutlej at Harike in Punjab",
      },
      {
        id: "wr2",
        prompt: "Singi Khamban (Lion’s Mouth)",
        options: ["Sutlej", "Indus", "Chenab"],
        correctIndex: 1,
        hint: "Tibetan name of the main river",
      },
      {
        id: "wr3",
        prompt: "Largest tributary (Chandrabhaga)",
        options: ["Jhelum", "Ravi", "Chenab"],
        correctIndex: 2,
        hint: "Formed by Chandra + Bhaga",
      },
      {
        id: "wr4",
        prompt: "Passes through Wular Lake",
        options: ["Jhelum", "Beas", "Sutlej"],
        correctIndex: 0,
        hint: "Rises from Verinag spring",
      },
      {
        id: "wr5",
        prompt: "Enters India via Shipki La",
        options: ["Ravi", "Sutlej", "Chenab"],
        correctIndex: 1,
        hint: "Feeds the Bhakra Nangal Dam",
      },
      {
        id: "wr6",
        prompt: "Harike Barrage confluence",
        options: ["Jhelum + Chenab", "Beas + Sutlej", "Ravi + Indus"],
        correctIndex: 1,
        hint: "Source of Indira Gandhi Canal",
      },
    ],
    quiz: [
      {
        id: "q1",
        question: "Which tributary of the Indus flows entirely within India?",
        options: ["Beas", "Ravi", "Chenab", "Jhelum"],
        correctIndex: 0,
        explanation:
          "The Beas originates at Beas Kund near Rohtang Pass and merges with the Sutlej at Harike in Punjab, staying completely inside India.",
      },
      {
        id: "q2",
        question: "In Tibet, the Indus River is known by which name?",
        options: ["Tsangpo", "Singi Khamban", "Langchen Khambab", "Karnali"],
        correctIndex: 1,
        explanation:
          "Indus is called Singi Khamban (Lion's Mouth) in Tibet, whereas Sutlej is called Langchen Khambab.",
      },
      {
        id: "q3",
        question: "Which is the largest tributary of the Indus river system?",
        options: ["Jhelum", "Sutlej", "Chenab", "Ravi"],
        correctIndex: 2,
        explanation:
          "Chenab (Chandrabhaga) is the largest tributary of the Indus, formed by the confluence of the Chandra and Bhaga streams.",
      },
      {
        id: "q4",
        question: "The Sutlej enters India through which Himalayan pass?",
        options: ["Zoji La", "Rohtang Pass", "Shipki La", "Nathu La"],
        correctIndex: 2,
        explanation:
          "Originating at Rakas Tal in Tibet, the Sutlej enters Himachal Pradesh through Shipki La pass.",
      },
      {
        id: "q5",
        question: "Which river flows through Srinagar and Wular Lake?",
        options: ["Chenab", "Jhelum", "Ravi", "Beas"],
        correctIndex: 1,
        explanation:
          "Jhelum rises at Verinag spring in Kashmir and flows through Srinagar and Wular Lake before entering Pakistan.",
      },
    ],
  },
  {
    id: "pack-polity-articles",
    slug: "must-know-constitutional-articles",
    breadcrumb: "SSC · Kerala PSC · UPSC › Polity › Constitution › Micro-topic 2 of 3",
    title: "Must-Know Constitutional Bodies & Articles",
    subject: "Indian Polity",
    estimatedMinutes: 8,
    accentColor: "#D946EF",
    published: true,
    isFreePreview: true,
    sortOrder: 2,
    footnote: "High-frequency articles asked across SSC CGL, RRB NTPC, and State PSC prelims.",
    slides: [
      {
        id: "p-s1",
        heading: "Watchdogs of Indian Democracy",
        bullets: [
          "**Article 148** — Comptroller and Auditor General (**CAG**), guardian of public purse",
          "**Article 324** — **Election Commission of India** (free & fair elections)",
          "**Article 280** — **Finance Commission** (centre-state tax sharing every 5 years)",
          "**Article 76** — **Attorney General of India** (highest law officer)",
        ],
        narrationScript:
          "Let's master four constitutional bodies asked in almost every exam. Article 76 is the Attorney General, India's top lawyer. Article 148 is the CAG, guardian of the public purse. Article 280 is the Finance Commission, constituted every five years. And Article 324 is the Election Commission of India.",
        visualType: "concept-card",
        visualCaption: "Art 76 (AG) · Art 148 (CAG) · Art 280 (FC) · Art 324 (ECI)",
      },
      {
        id: "p-s2",
        heading: "Writs & Constitutional Remedies",
        bullets: [
          "**Article 32** — Supreme Court writs (“Heart and Soul of the Constitution” — Dr. Ambedkar)",
          "**Article 226** — High Court writs (wider jurisdiction than Article 32)",
          "Five writs: **Habeas Corpus, Mandamus, Prohibition, Certiorari, Quo Warranto**",
        ],
        narrationScript:
          "Article 32 empowers the Supreme Court to issue writs for Fundamental Rights, which Dr. B. R. Ambedkar called the heart and soul of the Constitution. High Courts have even wider writ powers under Article 226.",
        visualType: "concept-card",
        visualCaption: "Article 32 (SC) vs Article 226 (HC)",
      },
    ],
    flashcards: [
      {
        id: "p-fc1",
        question: "Which Article establishes the Election Commission of India?",
        answer: "Article 324 (Part XV of the Constitution).",
        memoryTrick: "3-2-4 = Count 3, 2, 4 — go vote at the door!",
        tag: "Polity",
      },
      {
        id: "p-fc2",
        question: "Which Article provides for the Finance Commission of India?",
        answer: "Article 280 — constituted by the President every 5 years.",
        memoryTrick: "280 = 'Two-Eighty' → Money split nicely between Centre & States.",
        tag: "Economy",
      },
      {
        id: "p-fc3",
        question: "Which Article establishes the Comptroller and Auditor General (CAG)?",
        answer: "Article 148 — tenure is 6 years or 65 years of age.",
        memoryTrick: "1-4-8 = 1 auditor checks 4+8 = 12 months of accounts!",
        tag: "Watchdog",
      },
      {
        id: "p-fc4",
        question: "Who is the highest law officer of India and under which Article?",
        answer: "Attorney General of India — Article 76.",
        memoryTrick: "76 = 'Seventy-Six' legal tricks!",
        tag: "Law",
      },
    ],
    wordRain: [
      {
        id: "p-wr1",
        prompt: "Article 324",
        options: ["Election Commission", "Finance Commission", "UPSC"],
        correctIndex: 0,
      },
      {
        id: "p-wr2",
        prompt: "Article 148",
        options: ["Attorney General", "CAG of India", "Supreme Court"],
        correctIndex: 1,
      },
      {
        id: "p-wr3",
        prompt: "Article 280",
        options: ["NITI Aayog", "GST Council", "Finance Commission"],
        correctIndex: 2,
      },
      {
        id: "p-wr4",
        prompt: "Article 76",
        options: ["Attorney General", "Solicitor General", "Advocate General"],
        correctIndex: 0,
      },
      {
        id: "p-wr5",
        prompt: "Article 32",
        options: ["Uniform Civil Code", "Constitutional Remedies", "Panchayati Raj"],
        correctIndex: 1,
      },
    ],
    quiz: [
      {
        id: "p-q1",
        question: "Which Article did Dr. B.R. Ambedkar call the 'Heart and Soul of the Constitution'?",
        options: ["Article 14", "Article 19", "Article 32", "Article 226"],
        correctIndex: 2,
        explanation: "Article 32 guarantees the Right to Constitutional Remedies in the Supreme Court.",
      },
      {
        id: "p-q2",
        question: "The Finance Commission of India is constituted under which Article?",
        options: ["Article 148", "Article 280", "Article 315", "Article 324"],
        correctIndex: 1,
        explanation: "Article 280 provides for a Finance Commission every 5 years.",
      },
      {
        id: "p-q3",
        question: "Who is appointed under Article 76 of the Indian Constitution?",
        options: [
          "Comptroller and Auditor General",
          "Chief Election Commissioner",
          "Attorney General of India",
          "Chairman of UPSC",
        ],
        correctIndex: 2,
        explanation: "Article 76 establishes the Attorney General of India, the highest law officer.",
      },
    ],
  },
];
