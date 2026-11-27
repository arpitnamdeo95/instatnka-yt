# InstantKA: Master Prompt for Antigravity

How to use this file:
1. Paste **Part 1 (Master Prompt)** into Antigravity first. Ask it to produce a plan and wait for your approval before it writes code.
2. Then paste **Part 2 prompts one at a time**, one phase per prompt. Review and test each phase before moving on.
3. Never paste real secrets (Razorpay keys, Supabase service key) into the prompt. Put them in `.env.local` yourself.

---

# PART 1: MASTER PROMPT

## Role

You are a senior full-stack engineer. Build **InstantKA** (instantka.com), a production-ready, mobile-first learning website for SSC and Railway exam students in India. Work like a careful professional: plan first, build in small steps, test each step, and tell me clearly when something is unclear instead of guessing.

## Working rules for you (the agent)

- Start in planning mode. First produce an implementation plan (folder structure, data model, routes, phases) and wait for my approval before writing code.
- Build one phase at a time. After each phase: run type-check, lint and build, fix all errors, test the main flows in the browser, and give me a short summary of what works and what does not.
- Do not add features that are not in this prompt. If you think something is missing, ask me.
- Never hard-code secrets. Use environment variables and create a `.env.example`.
- Keep code simple and readable. Use TypeScript strict mode. Add short comments only where logic is not obvious.
- If a requirement depends on an outside service I have not set up yet (SMS, email, Razorpay live keys), build it behind a feature flag or a swappable interface and tell me what I need to provide.
- Write all user-facing text in simple English first, with Hindi translations through an i18n file.

## Product summary

- InstantKA is the website for a YouTube channel and Instagram page that teach Current Affairs and GK for SSC and Railway exams.
- Free YouTube videos bring students in. The website gives them quizzes, flashcards, PDF notes, daily practice and full mock tests for each class.
- Every new student gets a **7-day free trial**. After that, a paywall asks for a yearly plan of **Rs 449 per year** (price must be editable by admin).
- Initial users are the client's existing students. Most use cheap phones on slow mobile networks. Speed and simple design matter more than fancy effects.
- Example content: "Top 50 National Appointments 2026", "Super Memory tricks", monthly current affairs.

## Tech stack (use exactly this unless you find a strong reason, and then ask me)

- Next.js (latest stable, App Router) with TypeScript and Tailwind CSS
- Three.js with `@react-three/fiber` and `@react-three/drei` for the 3D home page, plus GSAP or Framer Motion for scroll and page animations. These load lazily and only where needed (see the 3D section below)
- Supabase: Postgres, Auth (Google login and phone OTP), Row Level Security, Storage
- Razorpay (Orders API plus webhooks) for payments
- `pdf-lib` for server-side PDF watermarking and certificate generation
- Resend (or any swappable email provider) for receipts and notifications
- `next-intl` (or similar) for English and Hindi
- Deploy target: Vercel
- Testing: Vitest for logic, Playwright for the main user flows

## Roles

- **Student:** default role.
- **Admin:** manages content, students, payments and coupons. Admin access is controlled by a `role` column, enforced on the server and in RLS. Never trust the client.

## Student features (all required)

1. **Login:** Google login and phone number OTP. Make the SMS provider swappable. Phone OTP in India needs a provider with DLT registration, so put phone login behind a feature flag and ship Google login first if SMS is not ready.
2. **Content pages:** one page per YouTube class (slug URL) with the embedded video, quiz, flashcards and PDF together. Fields: title (EN/HI), YouTube video ID, month, topic, published flag.
3. **Quizzes:** multiple choice, optional timer, score, correct answer with a short explanation, saved attempt history.
4. **Flashcards:** flip cards with two buttons, "Knew it" and "Forgot". Use a simple Leitner box system (5 boxes). Forgotten cards go back to box 1. Cards come back sooner when in a lower box. Store progress per user.
5. **PDF notes:** download only through a protected server route. Stamp the student's phone number (or email if no phone) as a light diagonal watermark on every page. Never expose a direct public storage URL for paid PDFs.
6. **Free preview:** the first 5 questions of each content page are visible without login. This must be server-rendered so Google can index it.
7. **7-day free trial:** starts automatically at first signup (`trial_ends_at = created_at + 7 days`).
8. **Paywall and payment:** after the trial, show a paywall page with the plan and a Razorpay checkout (UPI, cards, net banking). Never trust the browser for payment status. Create the order on the server, verify the payment signature on the server, and activate the plan only from the verified webhook (`payment.captured`). Make webhook handling idempotent. Send an automatic receipt email.
9. **Device limit:** maximum 2 active devices per account. On a 3rd login, show the list of devices and let the student remove one.
10. **Daily quiz and streak:** 10 new questions every day, selected from the question bank, with a streak counter (reset after a missed day, using India time, IST).
11. **Weak topic report:** from quiz and mock test answers, show the topics where the student makes the most mistakes, with a button to practise those topics.
12. **Bookmarks:** save questions and flashcards, with a "Saved" page.
13. **Hindi and English:** a language toggle for the interface and for content that has both versions. Fall back to English when Hindi is missing.
14. **Filters:** filter content by month and by topic (Appointments, Awards, Sports, Schemes, and others; topics are managed by admin).
15. **Referral code:** every student has a code. When a referred student signs up and pays, both get a reward. Reward type (extra days or discount) and value are set by admin.
16. **Full mock tests:** full-length timed tests in SSC and Railway style. Features: sections with their own questions, overall timer, auto-submit when time ends, question palette (answered, not answered, marked for review), negative marking (configurable per test), section-wise score, full answer review with explanations, and result history. Tests are created from the admin panel using questions from the question bank or a bulk upload.
17. **Certificates:** after completing a mock test, generate a downloadable PDF certificate with the student's name, test name, date, score and a unique certificate code. Add a public verify page (`/verify/[code]`) that confirms the certificate is real. The minimum score for a certificate must be configurable.

## Admin features (all required)

1. **Admin panel (`/admin`):** create, edit, delete and publish content pages, quizzes, questions, flashcards, PDFs, video links, topics and mock tests, without a developer.
2. **Bulk upload:** upload CSV or Google Sheet export for questions, flashcards and mock test questions. Always show a preview with row-by-row errors before importing. Provide downloadable CSV templates. Support English and Hindi columns.
3. **Student list:** search students, see trial status and payment status, extend a trial or plan manually, and export to CSV.
4. **Payment overview:** list payments, plan status and expiry dates, with filters and CSV export.
5. **Coupons and referrals:** create discount codes (percentage or flat, expiry, usage limit) and manage referral rewards.

## Access rules (the most important business logic)

- `has_access = now() < trial_ends_at OR the user has an active subscription (now() between starts_at and ends_at)`.
- Enforce this on the server for every premium route and also in Postgres RLS. Premium content includes: questions beyond the free preview, flashcards, PDFs, daily quiz, mock tests and certificates.
- Public (no login): marketing pages, content page title and video, and the first 5 quiz questions of each content page.
- Build one shared helper for access checks and reuse it everywhere. Write tests for it.

## Data model (propose the final SQL in your plan, with migrations)

Start from this list and improve it if needed:

- `profiles` (id, name, phone, email, role, language, referral_code, referred_by, trial_ends_at, created_at)
- `topics`, `content_items` (slug, title_en, title_hi, youtube_id, month, topic_id, published)
- `questions` (content_id nullable, topic_id, text_en, text_hi, options jsonb, correct_index, explanation_en, explanation_hi, difficulty)
- `flashcards` (content_id, front_en, front_hi, back_en, back_hi), `flashcard_progress` (user_id, card_id, box, next_review_at)
- `pdf_files` (content_id, storage_path, title)
- `quiz_attempts`, `quiz_answers`
- `bookmarks` (user_id, item_type, item_id)
- `daily_quizzes` (date, question_ids), `streaks` (user_id, current, longest, last_day)
- `mock_tests` (title, duration_min, sections jsonb, negative_marking, pass_mark, published), `mock_test_questions`, `mock_attempts` (answers jsonb, section_scores jsonb, score, started_at, submitted_at)
- `certificates` (code, user_id, mock_attempt_id, issued_at)
- `plans` (name, price_paise, duration_days, active), `subscriptions`, `payments` (razorpay ids, amount, status, raw payload)
- `coupons`, `coupon_redemptions`, `referral_rewards`
- `devices` (user_id, device_hash, label, last_seen_at)
- `audit_log` for admin actions

Rules: RLS on every table, no table without a policy, indexes on foreign keys and on common filters, and money stored in paise as integers.

## Pages and routes

- Public: `/`, `/pricing`, `/c/[slug]` (content page and free preview), `/verify/[code]`, `/login`, `/terms`, `/refund`, `/privacy`
- Student: `/dashboard`, `/practice`, `/daily`, `/flashcards`, `/mock-tests`, `/mock-tests/[id]`, `/results/[attemptId]`, `/saved`, `/weak-topics`, `/account` (profile, devices, referral, subscription)
- Admin: `/admin`, `/admin/content`, `/admin/questions`, `/admin/mock-tests`, `/admin/students`, `/admin/payments`, `/admin/coupons`, `/admin/uploads`
- API routes: payment order creation, Razorpay webhook, protected PDF download, certificate PDF

## Design and experience

- Mobile-first. Design for a 360px wide phone first, then scale up.
- Clean, modern, trustworthy. Use design tokens so the client's logo and brand colours can be applied by changing one theme file. Use a placeholder logo for now.
- Large tap targets, readable font sizes, clear progress indicators, and a sticky bottom navigation on mobile.
- Light theme by default. Support dark mode only if it is easy.
- Friendly empty states, loading skeletons and clear error messages.
- Performance targets: Lighthouse mobile score of 90 or more on all public pages except the 3D home page (target 80 or more there, see the 3D rules below), fast first load on 4G, images optimised, no unnecessary client-side JavaScript on public pages.

## Premium look and 3D home screen (very important)

The website must look **premium, modern and memorable**, like a high-end product, not a template. The whole home screen is a **3D animated experience**, with a train as the main hero.

### Look and feel

- Premium style: deep navy and violet gradients with teal accents (replace with the client's brand colours later), soft glow, glass-effect cards, smooth shadows, rounded corners, and generous spacing.
- Typography: one strong display font for headings and one clean font for body text. Use design tokens so the whole look can be re-themed from one file.
- Micro-interactions everywhere that does not slow the student down: button hover and press effects, animated counters, smooth page transitions, card tilt on hover (desktop), and gentle scroll reveals.
- Keep it consistent. The same colours, shapes and motion style on every page.

### 3D home screen (one continuous scene)

Build the home page as a **scroll-driven 3D story** using Three.js (react-three-fiber). The 3D canvas fills the full screen behind the page content. As the student scrolls, the camera moves and the scene changes.

- **Scene 1, Hero:** a low-poly **3D train** (modern Indian express style) comes along a curved track through a glowing dusk landscape with soft stars, particles and light trails. The headline "InstantKA", one line of text and the main button ("Start free for 7 days") are visible immediately in real HTML on top of the scene.
- **Scene 2, Features:** the camera follows the train. 3D floating objects appear around it, one for each part of the product: a book (notes and PDFs), a flip card (flashcards), a question mark block (quizzes), a clock (mock tests), a globe (GK and current affairs), a trophy or certificate (certificates), and a pencil. Each object has a gentle float and rotate animation, and shows its feature text when it comes into view.
- **Scene 3, Proof and pricing:** the train slows into a glowing station. The pricing card (Rs 449 per year, 7-day free trial) appears as a 3D-styled card.
- **Scene 4, Final call to action:** the train leaves toward the horizon and a clear "Start free" button stays on screen.
- Add subtle **mouse parallax** on desktop and **gyroscope or touch parallax** on mobile (only if allowed by the device).
- Add ambient motion: moving clouds or light beams, glowing track lights, drifting particles, and a soft bloom effect that is cheap to render.
- Build the train, track and objects as **simple low-poly models**. Prefer procedural shapes or free CC0 `.glb` models. Compress with Draco or meshopt. Check and list the licence of every model used. Do not use copyrighted or branded train designs.
- Use the app's brand colours in the scene so it matches the rest of the site.

### Rules so the 3D does not hurt the students (do not skip)

Most students use cheap Android phones on slow mobile data, so the 3D must be safe and fast:

- **Show real content first.** The headline, text and buttons are server-rendered HTML. The page must be usable before the 3D loads.
- **Lazy-load the 3D.** Load the 3D scene only on the home page, after the first paint (dynamic import, no server rendering for the canvas). Show a light poster image or CSS gradient while it loads.
- **Size budget:** all 3D code and assets together stay under about 1.5 MB. Report the real number in your summary.
- **Low-end fallback:** detect weak devices and slow connections (low CPU cores, low memory, Save-Data on, slow network, no WebGL) and show a **lightweight 2D version** instead: a CSS or SVG animated train on a gradient background. This fallback must still look good.
- **Respect `prefers-reduced-motion`:** show a static or very gentle version.
- **Performance controls:** cap pixel ratio at 1.5 on mobile, use a small number of draw calls and lights, no heavy real-time shadows, pause rendering when the tab is hidden or the scene is off-screen, and dispose of objects properly.
- **Targets:** smooth 60 fps on a normal laptop, at least 30 fps on a 3-year-old mid-range Android phone, LCP under 2.5 seconds on the home page measured by the HTML content (not the 3D), and a Lighthouse mobile score of 80 or more on the home page.
- **No 3D on working pages.** Login, paywall, quizzes, flashcards, mock tests, results and the admin panel stay clean, fast and distraction-free. Use only light, subtle motion there.
- **Accessibility:** the canvas is decorative (`aria-hidden`), all information must also be available as normal text, keep colour contrast good, and keep keyboard focus visible.
- **SEO:** all home page text (headings, features, pricing) must be real HTML that Google can read. The 3D is only decoration on top.

## SEO (needed because the client is getting 3 months of SEO work after launch)

- Server-render all public pages with unique titles and meta descriptions.
- Generate `sitemap.xml` and `robots.txt`. Include content pages that have a free preview.
- Add Open Graph and Twitter tags, canonical URLs, and structured data (`VideoObject` and `Article` where suitable).
- Clean, readable URLs. Do not index logged-in pages.
- Make it easy for admin to edit the SEO title and description of every content page.

## Security and quality

- Verify Razorpay webhook signatures with the raw request body. Reject unsigned requests.
- Rate-limit OTP, login, coupon and referral endpoints.
- Validate every input with a schema (Zod). Protect against XSS and CSRF. Sanitise any HTML from admin.
- Never expose the Supabase service role key or Razorpay secret to the browser.
- Store only what is needed. Add a privacy-friendly analytics hook (provider swappable).
- Add Terms, Refund Policy and Privacy Policy pages with sensible draft text. Mark them clearly as drafts that need legal review. Razorpay needs these pages.

## Out of scope (do not build)

- Mobile app (Android or iOS)
- Leaderboard
- Live classes
- AI chatbot
- Community chat
- Creating study content (the client provides it)

## Definition of done

- All 17 student features and 5 admin features work end to end.
- The home page is a premium, scroll-driven 3D experience with an animated train and floating 3D objects, with a working lightweight fallback for weak devices, reduced motion and no-WebGL, and it meets the performance targets above.
- A new user can: sign up, use the 7-day trial, hit the paywall, pay through Razorpay test mode, and get access for 1 year.
- Webhook handling is idempotent and verified.
- RLS blocks free users from premium data (prove it with tests).
- Admin can add content and bulk upload without touching code.
- `npm run build`, lint and tests all pass.
- A `README.md` explains setup, environment variables, how to run migrations, how to seed demo data, and how to deploy to Vercel.
- A seed script creates demo content: 2 content pages, 20 questions, 15 flashcards, 1 PDF and 1 mock test, so everything can be demonstrated.

## First task

Do not write code yet. Reply with:
1. Your implementation plan in phases
2. Your proposed folder structure
3. The full database schema and RLS approach, and your plan for the 3D home page (scenes, models or procedural shapes, size budget and fallback)
4. A list of any questions or decisions you need from me
5. A list of accounts and keys I must create (Supabase, Razorpay, Resend, SMS provider, Vercel)

---

# PART 2: PHASE PROMPTS (paste one at a time)

## Phase 1: Foundation

> Set up the Next.js project with TypeScript, Tailwind, ESLint and the folder structure we agreed. Add Supabase client setup, environment variable handling with `.env.example`, the theme file with design tokens, the English and Hindi i18n setup, and the base layout (header, mobile bottom nav, footer). Write all database migrations and RLS policies from the approved schema, and a seed script. Run build and lint, and confirm the app starts.

## Phase 1B: Premium 3D home screen

> Build the home page as a scroll-driven 3D experience using react-three-fiber, following the "Premium look and 3D home screen" rules exactly. Scene 1: low-poly train arriving on a curved track at dusk, with the headline and button as real HTML on top. Scene 2: the camera follows the train, with floating 3D objects (book, flip card, question block, clock, globe, trophy, pencil) that reveal each feature. Scene 3: pricing at a glowing station. Scene 4: final call to action as the train leaves. Add parallax, ambient motion and cheap glow. Lazy-load everything after first paint. Build the lightweight CSS or SVG animated-train fallback for weak devices, slow networks, reduced motion and no-WebGL. Measure and report: total 3D size, fps, LCP and Lighthouse mobile score for the home page. Do not add 3D to any other page.

## Phase 2: Auth, trial and access control

> Build Google login and phone OTP (behind a feature flag with a swappable SMS provider). On first signup create the profile, referral code and `trial_ends_at`. Build the shared `hasAccess` helper, the paywall redirect, the 2-device limit with the device management screen, and the account page. Write Vitest tests for access rules and device limits. Prove with a test that RLS blocks a free user from premium rows.

## Phase 3: Content, quizzes, flashcards, PDFs

> Build content pages with the embedded video, the free preview (server-rendered), the quiz engine with timer and explanations, the Leitner flashcards, bookmarks, month and topic filters, and the protected PDF download with the watermark. Add the Hindi and English toggle across these pages. Test the main flows with Playwright.

## Phase 4: Payments

> Build the pricing page and paywall, the Razorpay order creation route, checkout, the signature-verified idempotent webhook, subscription activation, coupon and referral handling, and the receipt email. Use Razorpay test mode. Write tests for webhook idempotency and for a failed or duplicate payment. Show the subscription status and expiry on the account page.

## Phase 5: Daily quiz, weak topics, mock tests, certificates

> Build the daily quiz and streak (IST), the weak topic report, the full mock test engine (sections, timer, auto-submit, question palette, negative marking, section scores, answer review, result history), and certificate generation with the public verify page. Make the pass mark for certificates configurable. Test timer and auto-submit carefully, including a page refresh in the middle of a test.

## Phase 6: Admin panel

> Build the admin panel: content, questions, flashcards, PDFs, topics, mock tests, student list with trial and plan extension, payments overview, coupons, referral reward settings, and CSV export. Build bulk upload for questions, flashcards and mock test questions with downloadable templates and a row-by-row error preview before import. Add the audit log. Make sure only admins can reach these routes, on the server and in RLS.

## Phase 7: SEO, performance, legal pages, launch

> Add metadata, Open Graph, canonical URLs, structured data, `sitemap.xml` and `robots.txt`. Add Terms, Refund and Privacy draft pages. Optimise performance and run Lighthouse on the public pages, then fix the issues found. Write the final README and a launch checklist (production environment variables, Razorpay live mode, Supabase production project, domain, email sending domain, and a backup plan). Run the full test suite and report any known issues.

---

# CHECKLIST: things you must get from the client before you start

- Logo and brand colours (use placeholders until then)
- At least 2 complete content pages: video link, 20+ questions with explanations, 15+ flashcards, 1 PDF
- Final plan price and refund policy wording
- Razorpay account (test keys first, live keys at launch)
- Domain access for instantka.com
- SMS provider decision for phone OTP (DLT registration is needed in India)
- Who will create and upload the content every week
- Approval of the 3D train theme and colours (show a short preview of the home screen before building the other pages)
