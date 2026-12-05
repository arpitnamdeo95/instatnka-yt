import { brandConfig } from "@/config/brand";

export interface CoursePart {
  id: string;
  chapterId: string;
  title: string;
  durationSeconds: number;
  isFreePreview: boolean;
  sortOrder: number;
  videoId: string;
  ebookPagesCount: number;
}

export interface CourseChapter {
  id: string;
  title: string;
  sortOrder: number;
  parts: CoursePart[];
}

export interface SingleCourseData {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  priceInr: number;
  originalPriceInr: number;
  countdownEndAt: string | null;
  accessDurationMonths: number | null;
  sequentialUnlock: boolean;
  chapters: CourseChapter[];
}

export const DEMO_SINGLE_COURSE: SingleCourseData = {
  id: "11111111-1111-1111-1111-111111111111",
  slug: brandConfig.course.slug,
  title: brandConfig.course.titleEn,
  subtitle:
    "Master all of 2026 Current Affairs in crisp 15–20 minute video lessons paired with a slide-style revision e-book.",
  priceInr: brandConfig.course.defaultPriceInr,
  originalPriceInr: brandConfig.course.defaultOriginalPriceInr,
  countdownEndAt: "2026-12-31T23:59:59+05:30",
  accessDurationMonths: 12,
  sequentialUnlock: false,
  chapters: [
    {
      id: "22222222-2222-2222-2222-222222222201",
      title: "Chapter 1: Jan – Mar 2026 (Appointments, Awards & Budget)",
      sortOrder: 1,
      parts: [
        {
          id: "33333333-3333-3333-3333-333333333301",
          chapterId: "22222222-2222-2222-2222-222222222201",
          title: "Part 1: Top National Appointments & Padma Awards 2026",
          durationSeconds: 960,
          isFreePreview: true,
          sortOrder: 1,
          videoId: "demo-preview-video-id",
          ebookPagesCount: 4,
        },
        {
          id: "33333333-3333-3333-3333-333333333302",
          chapterId: "22222222-2222-2222-2222-222222222201",
          title: "Part 2: Union Budget 2026–27 & Flagship Schemes",
          durationSeconds: 1140,
          isFreePreview: false,
          sortOrder: 2,
          videoId: "demo-part-2-id",
          ebookPagesCount: 4,
        },
      ],
    },
    {
      id: "22222222-2222-2222-2222-222222222202",
      title: "Chapter 2: Apr – Jun 2026 (Sports, ISRO & Summits)",
      sortOrder: 2,
      parts: [
        {
          id: "33333333-3333-3333-3333-333333333303",
          chapterId: "22222222-2222-2222-2222-222222222202",
          title: "Part 3: ISRO Missions, Defence Exercises & Global Summits",
          durationSeconds: 1020,
          isFreePreview: false,
          sortOrder: 1,
          videoId: "demo-part-3-id",
          ebookPagesCount: 4,
        },
        {
          id: "33333333-3333-3333-3333-333333333304",
          chapterId: "22222222-2222-2222-2222-222222222202",
          title: "Part 4: Sports Trophies, Grand Slams & Asian Games",
          durationSeconds: 1080,
          isFreePreview: false,
          sortOrder: 2,
          videoId: "demo-part-4-id",
          ebookPagesCount: 4,
        },
      ],
    },
    {
      id: "22222222-2222-2222-2222-222222222203",
      title: "Chapter 3: Jul – Dec 2026 (Year-End Rapid Revision)",
      sortOrder: 3,
      parts: [
        {
          id: "33333333-3333-3333-3333-333333333305",
          chapterId: "22222222-2222-2222-2222-222222222203",
          title: "Part 5: Indexes, Rankings, Books & Authors 2026",
          durationSeconds: 990,
          isFreePreview: false,
          sortOrder: 1,
          videoId: "demo-part-5-id",
          ebookPagesCount: 4,
        },
        {
          id: "33333333-3333-3333-3333-333333333306",
          chapterId: "22222222-2222-2222-2222-222222222203",
          title: "Part 6: Complete Year-End One-Liner Marathon",
          durationSeconds: 1200,
          isFreePreview: false,
          sortOrder: 2,
          videoId: "demo-part-6-id",
          ebookPagesCount: 4,
        },
      ],
    },
  ],
};
