# Hyperframes Composition Brief: InstantKA (60-Second Full Platform & Student Dashboard Tour)

## Objective
Create a 60-second (`1920x1080`, `30fps`) detailed product walkthrough video for **InstantKA** (`instantka.com`) covering both the Kinetic Home Page and every tab and tool inside the Student Dashboard.

## Output
- Composition directory: `brag-output-2026-12-11-002124/composition/`
- Sub-compositions: `compositions/scene-1.html` through `compositions/scene-8.html` mounted cleanly in `index.html`
- Rendered video: `brag-output-2026-12-11-002124/brag.mp4`
- Format: landscape — `1920x1080` at `30fps`
- Duration: `60s`

## Grounded Features Covered (All Verified in `src/app/` & `src/components/`)
1. **Home Page (`src/app/page.tsx`)**: Kinetic flip-word hero, 2026 Interactive Time-Reel, Free Sample Preview, Google + Email OTP Sign-In.
2. **Student Dashboard Shell (`src/app/dashboard/page.tsx`)**: Left navigation dock (`Overview`, `Courses`, `Notes`, `Doubts`, `Analytics`, `Profile`, `AI Copilot` orb), top command bar (`⌘K Search`, `15:00 Focus Sprint Timer`, `Resume` pill).
3. **3-Day Free Trial → VIP PRO Upgrade (`DashboardHeroBanner.tsx`)**: Automatic 3-day trial banner, golden `Buy Premium` button, and VIP Premium Member transformation (`Crown PRO` profile chip, gold border, `Full 1-Year Access`, 4 KPI cards).
4. **Curriculum, Filters, Bookmarks & Multi-Course (`dashboard/page.tsx`)**: Month filters (`Jan–Dec 2026`), Topic filters (`ISRO & Space`, `Union Budget`, `Appointments`, `Awards`, `Sports`, `Schemes`), `★ Saved` Watch Later bookmarks, and Multi-Course Catalog.
5. **Combined Lesson Player (`src/app/course/[partId]/page.tsx`)**: 16-min HD Video Sprint, Audio Revision Mode, Swipeable Mobile Slide E-Book, Private Notes, and Phone-Watermarked PDF Notes.
6. **Active Recall Suite**: Daily 5-MCQ Check-In with streak counter, 3D Spaced-Repetition Flashcards (`Knew It` / `Forgot`), and Current Affairs Word Rain Arcade.
7. **Full Mock Tests & Analytics (`WeeklyReportCard.tsx`, `/mock-tests`, `/weak-topics`)**: Timed SSC/Railway/UPSC-pattern full mock tests, Weak Topic Report, and WhatsApp-shareable Weekly Scholar Report Card.
8. **Doubts, Cram Sheet & VIP Account (`StudentDoubtsPanel.tsx`, `CramSheetWidget.tsx`, `StudentSettingsPanel.tsx`)**: 1-Page Exam-Eve Cram Sheet, Direct Student Doubt Box, 2-Device Sync (`Phone + Laptop`), Referral Rewards, and 3D Printable GST Tax Invoice.

## Privacy & Safety Rule
Use fictional student placeholder `Aarav • PRO` (`Aarav Sharma`) — zero real database rows, emails, phone numbers, or secrets.

## Architecture & Gate
- Modular Hyperframes sub-composition architecture (`index.html` + 8 `<template>` scene files in `compositions/`).
- Local `@font-face` (`assets/fonts/dm-serif.woff2` & `assets/fonts/jakarta-800.woff2`) + exact sRGB hex colors.
- Must pass `npx hyperframes check` with **0 errors**.
