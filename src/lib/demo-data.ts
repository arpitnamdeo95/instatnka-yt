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
  { id: "t5", slug: "polity", name_en: "Polity & Articles", name_hi: "राजव्यवस्था और अनुच्छेद" },
  { id: "t6", slug: "science", name_en: "ISRO & Defence", name_hi: "विज्ञान और रक्षा" },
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
  {
    id: "c3",
    slug: "union-budget-govt-schemes-2026",
    title_en: "Union Budget & Flagship Govt Schemes 2026",
    title_hi: "केंद्रीय बजट और प्रमुख सरकारी योजनाएं 2026",
    youtube_id: "dQw4w9WgXcQ",
    month: "2026-11",
    topic_id: "t4",
    published: true,
    pdf_title: "Union_Budget_Govt_Schemes_2026.pdf",
  },
  {
    id: "c4",
    slug: "isro-missions-defence-exercises-2026",
    title_en: "ISRO Missions & Joint Military Exercises 2026",
    title_hi: "ISRO मिशन और संयुक्त सैन्य अभ्यास 2026",
    youtube_id: "dQw4w9WgXcQ",
    month: "2026-10",
    topic_id: "t6",
    published: true,
    pdf_title: "ISRO_Defence_Exercises_2026.pdf",
  },
  {
    id: "c5",
    slug: "important-constitutional-articles-ssc",
    title_en: "Most Repeated Constitutional Articles for SSC & RRB",
    title_hi: "SSC और RRB के लिए सर्वाधिक पूछे गए संवैधानिक अनुच्छेद",
    youtube_id: "dQw4w9WgXcQ",
    month: "2026-09",
    topic_id: "t5",
    published: true,
    pdf_title: "Constitutional_Articles_SSC_RRB.pdf",
  },
  {
    id: "c6",
    slug: "asian-games-olympics-sports-gk-2026",
    title_en: "Complete Sports Current Affairs & Trophies 2026",
    title_hi: "संपूर्ण खेल करंट अफेयर्स और ट्रॉफियां 2026",
    youtube_id: "dQw4w9WgXcQ",
    month: "2026-09",
    topic_id: "t3",
    published: true,
    pdf_title: "Sports_Current_Affairs_2026.pdf",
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
    topic_id: "t5",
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
    topic_id: "t5",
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
    content_id: "c5",
    topic_id: "t5",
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
    preview_order: 1,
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
  {
    id: "q8",
    content_id: "c3",
    topic_id: "t4",
    text_en: "PM Surya Ghar: Muft Bijli Yojana aims to provide how many units of free electricity per month?",
    text_hi: "पीएम सूर्य घर: मुफ्त बिजली योजना का उद्देश्य प्रति माह कितनी यूनिट मुफ्त बिजली देना है?",
    options: [
      { en: "150 units", hi: "150 यूनिट" },
      { en: "200 units", hi: "200 यूनिट" },
      { en: "300 units", hi: "300 यूनिट" },
      { en: "500 units", hi: "500 यूनिट" },
    ],
    correct_index: 2,
    explanation_en: "PM Surya Ghar provides up to 300 units of free electricity per month via rooftop solar.",
    explanation_hi: "पीएम सूर्य घर योजना रूफटॉप सोलर के जरिए हर महीने 300 यूनिट तक मुफ्त बिजली देती है।",
    preview_order: 1,
  },
  {
    id: "q9",
    content_id: "c4",
    topic_id: "t6",
    text_en: "What is the name of ISRO's first solar observation mission placed at Lagrange Point L1?",
    text_hi: "लैग्रेंज पॉइंट L1 पर स्थित ISRO के पहले सौर अवलोकन मिशन का नाम क्या है?",
    options: [
      { en: "Aditya-L1", hi: "आदित्य-L1" },
      { en: "Surya-1", hi: "सूर्या-1" },
      { en: "Gaganyaan", hi: "गगनयान" },
      { en: "Shukrayaan", hi: "शुक्रयान" },
    ],
    correct_index: 0,
    explanation_en: "Aditya-L1 was launched by PSLV-C57 to study the Sun from the L1 halo orbit.",
    explanation_hi: "आदित्य-L1 को PSLV-C57 द्वारा सूर्य के अध्ययन के लिए L1 ऑर्बिट में भेजा गया।",
    preview_order: 1,
  },
  {
    id: "q10",
    content_id: "c6",
    topic_id: "t3",
    text_en: "Thomas Cup is associated with which sport?",
    text_hi: "थॉमस कप किस खेल से संबंधित है?",
    options: [
      { en: "Table Tennis", hi: "टेबल टेनिस" },
      { en: "Men's Badminton", hi: "पुरुष बैडमिंटन" },
      { en: "Hockey", hi: "हॉकी" },
      { en: "Lawn Tennis", hi: "लॉन टेनिस" },
    ],
    correct_index: 1,
    explanation_en: "The Thomas Cup is the premier international men's team badminton championship.",
    explanation_hi: "थॉमस कप अंतरराष्ट्रीय पुरुष टीम बैडमिंटन चैंपियनशिप है।",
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
  {
    id: "f5",
    content_id: "c5",
    front_en: "Article 280",
    front_hi: "अनुच्छेद 280",
    back_en: "Finance Commission of India (constituted every 5 years by the President)",
    back_hi: "भारत का वित्त आयोग (राष्ट्रपति द्वारा प्रत्येक 5 वर्ष में गठित)",
    box: 2,
  },
  {
    id: "f6",
    content_id: "c4",
    front_en: "Aditya-L1 Mission",
    front_hi: "आदित्य-L1 मिशन",
    back_en: "India's first space-based solar observatory at Sun-Earth Lagrange Point 1 (1.5 million km away)",
    back_hi: "सूर्य-पृथ्वी लैग्रेंज पॉइंट 1 पर भारत की पहली अंतरिक्ष सौर वेधशाला",
    box: 4,
  },
  {
    id: "f7",
    content_id: "c3",
    front_en: "PM-JANMAN Scheme",
    front_hi: "पीएम-जनमन योजना",
    back_en: "Socio-economic welfare of Particularly Vulnerable Tribal Groups (PVTGs)",
    back_hi: "विशेष रूप से कमजोर जनजातीय समूहों (PVTGs) का सामाजिक-आर्थिक कल्याण",
    box: 1,
  },
  {
    id: "f8",
    content_id: "c6",
    front_en: "Uber Cup vs Thomas Cup",
    front_hi: "उबेर कप बनाम थॉमस कप",
    back_en: "Uber Cup = Women's World Badminton • Thomas Cup = Men's World Badminton",
    back_hi: "उबेर कप = महिला विश्व बैडमिंटन • थॉमस कप = पुरुष विश्व बैडमिंटन",
    box: 5,
  },
];
