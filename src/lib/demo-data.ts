export interface DemoTopic {
  id: string;
  slug: string;
  name_en: string;
  name_hi: string;
}

export interface DemoQuestion {
  id: string;
  content_id: string;
  topic_id: string;
  text_en: string;
  text_hi: string;
  options: { en: string; hi: string }[];
  correct_index: number;
  explanation_en: string;
  explanation_hi: string;
  preview_order: number | null;
}

export interface DemoFlashcard {
  id: string;
  content_id: string;
  front_en: string;
  front_hi: string;
  back_en: string;
  back_hi: string;
  box: number;
}

export interface DemoContentItem {
  id: string;
  slug: string;
  title_en: string;
  title_hi: string;
  youtube_id: string;
  month: string;
  topic_id: string;
  published: boolean;
  pdf_title: string;
}

export const DEMO_TOPICS: DemoTopic[] = [
  { id: "t1", slug: "appointments", name_en: "Appointments", name_hi: "नियुक्तियाँ" },
  { id: "t2", slug: "awards", name_en: "Awards & Honours", name_hi: "पुरस्कार और सम्मान" },
  { id: "t3", slug: "sports", name_en: "Sports", name_hi: "खेल" },
  { id: "t4", slug: "schemes", name_en: "Govt Schemes", name_hi: "सरकारी योजनाएं" },
];

export const DEMO_CLASSES: DemoContentItem[] = [
  {
    id: "c1",
    slug: "top-50-national-appointments-2026",
    title_en: "Top 50 National Appointments 2026",
    title_hi: "शीर्ष 50 राष्ट्रीय नियुक्तियाँ 2026",
    youtube_id: "dQw4w9WgXcQ",
    month: "2026-11",
    topic_id: "t1",
    published: true,
    pdf_title: "Top_50_National_Appointments_2026_Notes.pdf",
  },
  {
    id: "c2",
    slug: "super-memory-tricks-awards-sports-2026",
    title_en: "Super Memory Tricks: Awards & Sports 2026",
    title_hi: "सुपर मेमोरी ट्रिक्स: पुरस्कार और खेल 2026",
    youtube_id: "dQw4w9WgXcQ",
    month: "2026-10",
    topic_id: "t2",
    published: true,
    pdf_title: "Super_Memory_Tricks_Awards_Sports.pdf",
  },
];

export const DEMO_QUESTIONS: DemoQuestion[] = [
  {
    id: "q1",
    content_id: "c1",
    topic_id: "t1",
    text_en: "Who is the constitutional head of the Election Commission of India?",
    text_hi: "भारत के चुनाव आयोग का संवैधानिक प्रमुख कौन होता है?",
    options: [
      { en: "Chief Election Commissioner", hi: "मुख्य चुनाव आयुक्त" },
      { en: "Cabinet Secretary", hi: "कैबिनेट सचिव" },
      { en: "Attorney General", hi: "महान्यायवादी" },
      { en: "Solicitor General", hi: "सॉलिसिटर जनरल" },
    ],
    correct_index: 0,
    explanation_en: "The Chief Election Commissioner (CEC) heads the Election Commission under Article 324.",
    explanation_hi: "अनुच्छेद 324 के तहत मुख्य चुनाव आयुक्त (CEC) चुनाव आयोग का प्रमुख होता है।",
    preview_order: 1,
  },
  {
    id: "q2",
    content_id: "c1",
    topic_id: "t1",
    text_en: "Under which Article is the Comptroller and Auditor General (CAG) of India appointed?",
    text_hi: "भारत के नियंत्रक और महालेखा परीक्षक (CAG) की नियुक्ति किस अनुच्छेद के तहत की जाती है?",
    options: [
      { en: "Article 76", hi: "अनुच्छेद 76" },
      { en: "Article 148", hi: "अनुच्छेद 148" },
      { en: "Article 280", hi: "अनुच्छेद 280" },
      { en: "Article 315", hi: "अनुच्छेद 315" },
    ],
    correct_index: 1,
    explanation_en: "Article 148 of the Constitution provides for an independent office of the CAG.",
    explanation_hi: "संविधान का अनुच्छेद 148 CAG के स्वतंत्र पद का प्रावधान करता है।",
    preview_order: 2,
  },
  {
    id: "q3",
    content_id: "c1",
    topic_id: "t1",
    text_en: "Who appoints the Chairperson of UPSC?",
    text_hi: "UPSC के अध्यक्ष की नियुक्ति कौन करता है?",
    options: [
      { en: "Prime Minister", hi: "प्रधानमंत्री" },
      { en: "Chief Justice of India", hi: "भारत के मुख्य न्यायाधीश" },
      { en: "President of India", hi: "भारत के राष्ट्रपति" },
      { en: "Lok Sabha Speaker", hi: "लोकसभा अध्यक्ष" },
    ],
    correct_index: 2,
    explanation_en: "Under Article 316, the President of India appoints the Chairman and members of UPSC.",
    explanation_hi: "अनुच्छेद 316 के तहत भारत के राष्ट्रपति UPSC के अध्यक्ष और सदस्यों की नियुक्ति करते हैं।",
    preview_order: 3,
  },
  {
    id: "q4",
    content_id: "c1",
    topic_id: "t1",
    text_en: "What is the normal tenure of the Chief Justice of India?",
    text_hi: "भारत के मुख्य न्यायाधीश का सामान्य कार्यकाल क्या होता है?",
    options: [
      { en: "5 years", hi: "5 वर्ष" },
      { en: "Until age 65", hi: "65 वर्ष की आयु तक" },
      { en: "Until age 62", hi: "62 वर्ष की आयु तक" },
      { en: "6 years or age 65", hi: "6 वर्ष या 65 वर्ष की आयु" },
    ],
    correct_index: 1,
    explanation_en: "Supreme Court judges, including the CJI, hold office until they attain the age of 65 years.",
    explanation_hi: "CJI सहित सर्वोच्च न्यायालय के न्यायाधीश 65 वर्ष की आयु प्राप्त करने तक पद पर रहते हैं।",
    preview_order: 4,
  },
  {
    id: "q5",
    content_id: "c1",
    topic_id: "t1",
    text_en: "Who is the ex-officio Chairperson of NITI Aayog?",
    text_hi: "नीति आयोग के पदेन अध्यक्ष कौन होते हैं?",
    options: [
      { en: "Finance Minister", hi: "वित्त मंत्री" },
      { en: "President of India", hi: "भारत के राष्ट्रपति" },
      { en: "Prime Minister of India", hi: "भारत के प्रधानमंत्री" },
      { en: "RBI Governor", hi: "RBI गवर्नर" },
    ],
    correct_index: 2,
    explanation_en: "The Prime Minister of India serves as the ex-officio Chairperson of NITI Aayog.",
    explanation_hi: "भारत के प्रधानमंत्री नीति आयोग के पदेन अध्यक्ष होते हैं।",
    preview_order: 5,
  },
  {
    id: "q6",
    content_id: "c1",
    topic_id: "t1",
    text_en: "Which body recommends the distribution of tax revenues between the Centre and States?",
    text_hi: "केंद्र और राज्यों के बीच कर राजस्व के वितरण की सिफारिश कौन सा निकाय करता है?",
    options: [
      { en: "NITI Aayog", hi: "नीति आयोग" },
      { en: "Finance Commission", hi: "वित्त आयोग" },
      { en: "GST Council", hi: "GST परिषद" },
      { en: "RBI", hi: "भारतीय रिज़र्व बैंक" },
    ],
    correct_index: 1,
    explanation_en: "The Finance Commission (Article 280) recommends vertical and horizontal tax devolution.",
    explanation_hi: "वित्त आयोग (अनुच्छेद 280) कर वितरण की सिफारिश करता है।",
    preview_order: null,
  },
  {
    id: "q7",
    content_id: "c2",
    topic_id: "t2",
    text_en: "Which prestigious award is given for excellence in sports coaching in India?",
    text_hi: "भारत में खेल प्रशिक्षण में उत्कृष्टता के लिए कौन सा प्रतिष्ठित पुरस्कार दिया जाता है?",
    options: [
      { en: "Arjuna Award", hi: "अर्जुन पुरस्कार" },
      { en: "Dronacharya Award", hi: "द्रोणाचार्य पुरस्कार" },
      { en: "Dhyan Chand Award", hi: "ध्यानचंद पुरस्कार" },
      { en: "Khel Ratna Award", hi: "खेल रत्न पुरस्कार" },
    ],
    correct_index: 1,
    explanation_en: "Instituted in 1985, the Dronacharya Award honours outstanding coaches.",
    explanation_hi: "1985 में स्थापित द्रोणाचार्य पुरस्कार उत्कृष्ट प्रशिक्षकों को दिया जाता है।",
    preview_order: 1,
  },
];

export const DEMO_FLASHCARDS: DemoFlashcard[] = [
  {
    id: "f1",
    content_id: "c1",
    front_en: "Article 324",
    front_hi: "अनुच्छेद 324",
    back_en: "Election Commission of India (Superintendence, direction and control of elections)",
    back_hi: "भारत का चुनाव आयोग (चुनावों का अधीक्षण, निर्देशन और नियंत्रण)",
    box: 1,
  },
  {
    id: "f2",
    content_id: "c1",
    front_en: "Article 148",
    front_hi: "अनुच्छेद 148",
    back_en: "Comptroller and Auditor General (CAG) of India",
    back_hi: "भारत के नियंत्रक एवं महालेखा परीक्षक (CAG)",
    box: 2,
  },
  {
    id: "f3",
    content_id: "c1",
    front_en: "Article 76",
    front_hi: "अनुच्छेद 76",
    back_en: "Attorney General for India (Highest law officer)",
    back_hi: "भारत के महान्यायवादी (सर्वोच्च विधि अधिकारी)",
    box: 1,
  },
  {
    id: "f4",
    content_id: "c2",
    front_en: "Major Dhyan Chand Khel Ratna",
    front_hi: "मेजर ध्यानचंद खेल रत्न",
    back_en: "Highest sporting honour in India (originally Rajiv Gandhi Khel Ratna, 1991-92)",
    back_hi: "भारत का सर्वोच्च खेल सम्मान (स्थापना 1991-92)",
    box: 3,
  },
];
