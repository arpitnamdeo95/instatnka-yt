-- Clean reset for fresh setup
DROP SCHEMA IF EXISTS public CASCADE;
CREATE SCHEMA public;
GRANT USAGE ON SCHEMA public TO postgres, anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO postgres, anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON FUNCTIONS TO postgres, anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO postgres, anon, authenticated, service_role;

-- === supabase/migrations/20261127000001_initial_schema.sql ===
-- InstantKA Initial Schema
-- Money is stored in paise (INT). Timestamps are TIMESTAMPTZ.

CREATE TYPE user_role AS ENUM ('student', 'admin', 'partner');

-- 1. Profiles
CREATE TABLE profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT,
    phone TEXT,
    name TEXT,
    role user_role DEFAULT 'student' NOT NULL,
    language TEXT DEFAULT 'en' NOT NULL,
    referral_code TEXT UNIQUE NOT NULL,
    referred_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
    trial_ends_at TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '7 days') NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 2. Devices (Max 2 active devices)
CREATE TABLE devices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    device_hash TEXT NOT NULL,
    label TEXT NOT NULL,
    ip_address TEXT,
    last_seen_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    UNIQUE(user_id, device_hash)
);

-- 3. Topics & Content Items
CREATE TABLE topics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT UNIQUE NOT NULL,
    name_en TEXT NOT NULL,
    name_hi TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE TABLE content_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT UNIQUE NOT NULL,
    title_en TEXT NOT NULL,
    title_hi TEXT NOT NULL,
    youtube_id TEXT NOT NULL,
    month TEXT NOT NULL,
    topic_id UUID REFERENCES topics(id) ON DELETE SET NULL,
    published BOOLEAN DEFAULT false NOT NULL,
    seo_title TEXT,
    seo_description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 4. Questions
CREATE TABLE questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    content_id UUID REFERENCES content_items(id) ON DELETE CASCADE,
    topic_id UUID REFERENCES topics(id) ON DELETE SET NULL,
    text_en TEXT NOT NULL,
    text_hi TEXT,
    options JSONB NOT NULL,
    correct_index SMALLINT NOT NULL CHECK (correct_index >= 0 AND correct_index <= 3),
    explanation_en TEXT NOT NULL,
    explanation_hi TEXT,
    difficulty TEXT DEFAULT 'medium',
    preview_order INT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 5. Flashcards & Leitner Progress
CREATE TABLE flashcards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    content_id UUID REFERENCES content_items(id) ON DELETE CASCADE,
    topic_id UUID REFERENCES topics(id) ON DELETE SET NULL,
    front_en TEXT NOT NULL,
    front_hi TEXT,
    back_en TEXT NOT NULL,
    back_hi TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE TABLE flashcard_progress (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    card_id UUID NOT NULL REFERENCES flashcards(id) ON DELETE CASCADE,
    box SMALLINT DEFAULT 1 NOT NULL CHECK (box >= 1 AND box <= 5),
    next_review_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    last_reviewed_at TIMESTAMPTZ,
    UNIQUE(user_id, card_id)
);

-- 6. Protected PDF Files
CREATE TABLE pdf_files (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    content_id UUID UNIQUE REFERENCES content_items(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    storage_path TEXT NOT NULL,
    file_size_bytes BIGINT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 7. Quiz Attempts & Bookmarks
CREATE TABLE quiz_attempts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    content_id UUID REFERENCES content_items(id) ON DELETE CASCADE,
    score INT NOT NULL,
    total INT NOT NULL,
    completed_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE TABLE quiz_answers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    attempt_id UUID NOT NULL REFERENCES quiz_attempts(id) ON DELETE CASCADE,
    question_id UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
    selected_index SMALLINT NOT NULL,
    is_correct BOOLEAN NOT NULL
);

CREATE TABLE bookmarks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    item_type TEXT NOT NULL CHECK (item_type IN ('question', 'flashcard')),
    item_id UUID NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    UNIQUE(user_id, item_type, item_id)
);

-- 8. Daily Quizzes & IST Streaks
CREATE TABLE daily_quizzes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    quiz_date DATE UNIQUE NOT NULL,
    question_ids UUID[] NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE TABLE streaks (
    user_id UUID PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
    current_streak INT DEFAULT 0 NOT NULL,
    longest_streak INT DEFAULT 0 NOT NULL,
    last_activity_date DATE,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 9. Mock Tests & Certificates
CREATE TABLE mock_tests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title_en TEXT NOT NULL,
    title_hi TEXT,
    duration_min INT NOT NULL,
    sections JSONB NOT NULL,
    negative_marking NUMERIC(4, 2) DEFAULT 0.50 NOT NULL,
    pass_mark NUMERIC(5, 2) DEFAULT 40.00 NOT NULL,
    certificate_eligible_mark NUMERIC(5, 2) DEFAULT 60.00 NOT NULL,
    published BOOLEAN DEFAULT false NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE TABLE mock_test_questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    mock_test_id UUID NOT NULL REFERENCES mock_tests(id) ON DELETE CASCADE,
    question_id UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
    section_name TEXT NOT NULL,
    sort_order INT NOT NULL,
    UNIQUE(mock_test_id, question_id)
);

CREATE TABLE mock_attempts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    mock_test_id UUID NOT NULL REFERENCES mock_tests(id) ON DELETE CASCADE,
    answers JSONB DEFAULT '{}'::jsonb NOT NULL,
    section_scores JSONB DEFAULT '{}'::jsonb NOT NULL,
    total_score NUMERIC(6, 2) NOT NULL,
    passed BOOLEAN NOT NULL,
    started_at TIMESTAMPTZ NOT NULL,
    submitted_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE TABLE certificates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code TEXT UNIQUE NOT NULL,
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    mock_attempt_id UUID UNIQUE NOT NULL REFERENCES mock_attempts(id) ON DELETE CASCADE,
    student_name TEXT NOT NULL,
    test_title TEXT NOT NULL,
    score NUMERIC(6, 2) NOT NULL,
    issued_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 10. Plans, Subscriptions, Payments, Coupons, Referrals
CREATE TABLE plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    price_paise INT NOT NULL,
    duration_days INT DEFAULT 365 NOT NULL,
    active BOOLEAN DEFAULT true NOT NULL
);

CREATE TABLE subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    plan_id UUID NOT NULL REFERENCES plans(id),
    starts_at TIMESTAMPTZ NOT NULL,
    ends_at TIMESTAMPTZ NOT NULL,
    is_active BOOLEAN DEFAULT true NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    razorpay_order_id TEXT UNIQUE NOT NULL,
    razorpay_payment_id TEXT UNIQUE,
    amount_paise INT NOT NULL,
    currency TEXT DEFAULT 'INR' NOT NULL,
    status TEXT NOT NULL,
    raw_payload JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE TABLE coupons (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code TEXT UNIQUE NOT NULL,
    discount_type TEXT NOT NULL CHECK (discount_type IN ('percent', 'flat')),
    discount_value INT NOT NULL,
    max_uses INT,
    used_count INT DEFAULT 0 NOT NULL,
    expires_at TIMESTAMPTZ,
    active BOOLEAN DEFAULT true NOT NULL
);

CREATE TABLE coupon_redemptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    coupon_id UUID NOT NULL REFERENCES coupons(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    redeemed_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    UNIQUE(coupon_id, user_id)
);

CREATE TABLE referral_rewards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    referrer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    referred_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    reward_type TEXT NOT NULL CHECK (reward_type IN ('days_extension', 'discount')),
    reward_value INT NOT NULL,
    applied BOOLEAN DEFAULT false NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 11. Audit Log
CREATE TABLE audit_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
    action TEXT NOT NULL,
    entity TEXT NOT NULL,
    entity_id TEXT,
    details JSONB,
    ip_address TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Indexes for foreign keys & common filters
CREATE INDEX idx_content_items_month_topic ON content_items(month, topic_id) WHERE published = true;
CREATE INDEX idx_questions_content_id ON questions(content_id);
CREATE INDEX idx_questions_topic_id ON questions(topic_id);
CREATE INDEX idx_flashcards_content_id ON flashcards(content_id);
CREATE INDEX idx_flashcard_progress_user_next ON flashcard_progress(user_id, next_review_at);
CREATE INDEX idx_subscriptions_user_active ON subscriptions(user_id, ends_at) WHERE is_active = true;
CREATE INDEX idx_payments_user_id ON payments(user_id);
CREATE INDEX idx_devices_user_id ON devices(user_id);
CREATE INDEX idx_quiz_attempts_user ON quiz_attempts(user_id);
CREATE INDEX idx_mock_attempts_user ON mock_attempts(user_id);


-- === supabase/migrations/20261127000002_rls_policies.sql ===
-- Enable Row Level Security on EVERY table
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE devices ENABLE ROW LEVEL SECURITY;
ALTER TABLE topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE flashcards ENABLE ROW LEVEL SECURITY;
ALTER TABLE flashcard_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE pdf_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE streaks ENABLE ROW LEVEL SECURITY;
ALTER TABLE mock_tests ENABLE ROW LEVEL SECURITY;
ALTER TABLE mock_test_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE mock_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE coupon_redemptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE referral_rewards ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;

-- Helper: Is Admin
CREATE OR REPLACE FUNCTION public.is_admin(uid UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (SELECT 1 FROM profiles WHERE id = uid AND role = 'admin');
$$;

-- Helper: Has Active Access (Admin OR Active Trial OR Active Subscription)
CREATE OR REPLACE FUNCTION public.check_user_has_access(uid UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF uid IS NULL THEN
    RETURN false;
  END IF;

  IF public.is_admin(uid) THEN
    RETURN true;
  END IF;

  IF EXISTS (SELECT 1 FROM profiles WHERE id = uid AND trial_ends_at > NOW()) THEN
    RETURN true;
  END IF;

  IF EXISTS (
    SELECT 1 FROM subscriptions
    WHERE user_id = uid AND is_active = true AND NOW() BETWEEN starts_at AND ends_at
  ) THEN
    RETURN true;
  END IF;

  RETURN false;
END;
$$;

-- Policies: Profiles & Devices
CREATE POLICY "Users read own profile" ON profiles FOR SELECT USING (auth.uid() = id OR public.is_admin(auth.uid()));
CREATE POLICY "Users update own profile" ON profiles FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
CREATE POLICY "Admins manage all profiles" ON profiles FOR ALL USING (public.is_admin(auth.uid()));

CREATE POLICY "Users manage own devices" ON devices FOR ALL USING (auth.uid() = user_id OR public.is_admin(auth.uid()));

-- Policies: Publicly Readable Topics & Published Content
CREATE POLICY "Anyone reads topics" ON topics FOR SELECT USING (true);
CREATE POLICY "Admins manage topics" ON topics FOR ALL USING (public.is_admin(auth.uid()));

CREATE POLICY "Anyone reads published content" ON content_items FOR SELECT USING (published = true OR public.is_admin(auth.uid()));
CREATE POLICY "Admins manage content" ON content_items FOR ALL USING (public.is_admin(auth.uid()));

-- Policies: Questions (First 5 preview public; all others require active access)
CREATE POLICY "Public reads free preview questions" ON questions
  FOR SELECT USING (
    (preview_order IS NOT NULL AND preview_order <= 5)
    OR public.check_user_has_access(auth.uid())
  );
CREATE POLICY "Admins manage questions" ON questions FOR ALL USING (public.is_admin(auth.uid()));

-- Policies: Flashcards & Progress (Premium)
CREATE POLICY "Access users read flashcards" ON flashcards FOR SELECT USING (public.check_user_has_access(auth.uid()));
CREATE POLICY "Admins manage flashcards" ON flashcards FOR ALL USING (public.is_admin(auth.uid()));

CREATE POLICY "Users manage own flashcard progress" ON flashcard_progress FOR ALL USING (auth.uid() = user_id AND public.check_user_has_access(auth.uid()));

-- Policies: PDF Metadata (Never expose storage URLs to unauthorized users)
CREATE POLICY "Access users read pdf metadata" ON pdf_files FOR SELECT USING (public.check_user_has_access(auth.uid()));
CREATE POLICY "Admins manage pdfs" ON pdf_files FOR ALL USING (public.is_admin(auth.uid()));

-- Policies: Attempts, Bookmarks, Daily Quizzes, Streaks
CREATE POLICY "Users manage own quiz attempts" ON quiz_attempts FOR ALL USING (auth.uid() = user_id OR public.is_admin(auth.uid()));
CREATE POLICY "Users manage own quiz answers" ON quiz_answers FOR ALL USING (
  EXISTS (SELECT 1 FROM quiz_attempts qa WHERE qa.id = attempt_id AND qa.user_id = auth.uid())
  OR public.is_admin(auth.uid())
);
CREATE POLICY "Users manage own bookmarks" ON bookmarks FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Access users read daily quizzes" ON daily_quizzes FOR SELECT USING (public.check_user_has_access(auth.uid()));
CREATE POLICY "Admins manage daily quizzes" ON daily_quizzes FOR ALL USING (public.is_admin(auth.uid()));
CREATE POLICY "Users manage own streaks" ON streaks FOR ALL USING (auth.uid() = user_id OR public.is_admin(auth.uid()));

-- Policies: Mock Tests & Certificates
CREATE POLICY "Anyone reads published mock test info" ON mock_tests FOR SELECT USING (published = true OR public.is_admin(auth.uid()));
CREATE POLICY "Admins manage mock tests" ON mock_tests FOR ALL USING (public.is_admin(auth.uid()));

CREATE POLICY "Access users read mock questions" ON mock_test_questions FOR SELECT USING (public.check_user_has_access(auth.uid()));
CREATE POLICY "Admins manage mock questions" ON mock_test_questions FOR ALL USING (public.is_admin(auth.uid()));

CREATE POLICY "Users manage own mock attempts" ON mock_attempts FOR ALL USING (
  (auth.uid() = user_id AND public.check_user_has_access(auth.uid()))
  OR public.is_admin(auth.uid())
);

-- Public verification of certificates by code
CREATE POLICY "Anyone can verify certificates" ON certificates FOR SELECT USING (true);
CREATE POLICY "System inserts certificates" ON certificates FOR INSERT WITH CHECK (auth.uid() = user_id OR public.is_admin(auth.uid()));

-- Policies: Plans, Subscriptions, Payments, Coupons
CREATE POLICY "Anyone reads active plans" ON plans FOR SELECT USING (active = true OR public.is_admin(auth.uid()));
CREATE POLICY "Admins manage plans" ON plans FOR ALL USING (public.is_admin(auth.uid()));

CREATE POLICY "Users read own subscriptions" ON subscriptions FOR SELECT USING (auth.uid() = user_id OR public.is_admin(auth.uid()));
CREATE POLICY "Admins manage subscriptions" ON subscriptions FOR ALL USING (public.is_admin(auth.uid()));

CREATE POLICY "Users read own payments" ON payments FOR SELECT USING (auth.uid() = user_id OR public.is_admin(auth.uid()));
CREATE POLICY "Admins manage payments" ON payments FOR ALL USING (public.is_admin(auth.uid()));

CREATE POLICY "Anyone reads active coupons" ON coupons FOR SELECT USING (active = true OR public.is_admin(auth.uid()));
CREATE POLICY "Admins manage coupons" ON coupons FOR ALL USING (public.is_admin(auth.uid()));

CREATE POLICY "Users read own redemptions" ON coupon_redemptions FOR SELECT USING (auth.uid() = user_id OR public.is_admin(auth.uid()));
CREATE POLICY "Users read own referral rewards" ON referral_rewards FOR SELECT USING (auth.uid() = referrer_id OR auth.uid() = referred_id OR public.is_admin(auth.uid()));

-- Policies: Audit Log (Admin only)
CREATE POLICY "Admins read audit log" ON audit_log FOR SELECT USING (public.is_admin(auth.uid()));
CREATE POLICY "Admins insert audit log" ON audit_log FOR INSERT WITH CHECK (public.is_admin(auth.uid()));


-- === supabase/migrations/20261127000003_profile_trigger.sql ===
-- Automatic profile creation trigger when a user signs up via Supabase Auth
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  ref_code TEXT;
BEGIN
  ref_code := 'IKA-' || UPPER(SUBSTRING(REPLACE(NEW.id::TEXT, '-', ''), 1, 6));

  INSERT INTO public.profiles (id, email, phone, name, referral_code, trial_ends_at)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.phone,
    COALESCE(NEW.raw_user_meta_data->>'full_name', SPLIT_PART(NEW.email, '@', 1), 'Student'),
    ref_code,
    NOW() + INTERVAL '7 days'
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();


-- === supabase/migrations/20261203000001_single_course_schema.sql ===
-- Single-Course Pivot Schema (Phase C1)
-- Adds course, chapters, parts, ebook_pages, course_purchases, part_progress,
-- leads, tracking_events, active_streams, security_logs, partner_ledger,
-- partner_settings, ad_spend_entries, site_settings, and partner role.

-- 1. Extend profiles role constraint to allow 'partner'
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check check (role in ('student', 'admin', 'partner'));

-- 2. Courses
create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title_ml text not null,
  title_en text not null,
  description_ml text,
  description_en text,
  price_paise integer not null default 49900,
  original_price_paise integer not null default 149900,
  countdown_end_at timestamptz,
  access_duration_months integer, -- NULL = lifetime access
  sequential_unlock boolean not null default false,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Chapters
create table if not exists public.chapters (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  title_ml text not null,
  title_en text not null,
  sort_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

-- 4. Parts (15-20 min video + optional e-book)
create table if not exists public.parts (
  id uuid primary key default gen_random_uuid(),
  chapter_id uuid not null references public.chapters(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  title_ml text not null,
  title_en text not null,
  video_provider text not null default 'bunny',
  video_id text not null,
  duration_seconds integer not null default 900,
  is_free_preview boolean not null default false,
  sort_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

-- 5. E-Book Pages (WebP pages stored in private Supabase Storage)
create table if not exists public.ebook_pages (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  chapter_id uuid references public.chapters(id) on delete cascade,
  part_id uuid references public.parts(id) on delete cascade,
  page_number integer not null,
  storage_path text not null,
  created_at timestamptz not null default now()
);

-- 6. Course Purchases (one-time payment)
create table if not exists public.course_purchases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  razorpay_order_id text unique,
  razorpay_payment_id text unique,
  amount_paise integer not null,
  coupon_code text,
  status text not null default 'active' check (status in ('active', 'refunded', 'revoked')),
  expires_at timestamptz,
  granted_by text not null default 'razorpay',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 7. Student Part Progress (resume, watched %, completed, last e-book page)
create table if not exists public.part_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  part_id uuid not null references public.parts(id) on delete cascade,
  watched_seconds integer not null default 0,
  watched_percent integer not null default 0,
  completed boolean not null default false,
  last_ebook_page integer not null default 1,
  updated_at timestamptz not null default now(),
  unique(user_id, part_id)
);

-- 8. Guest Checkout Leads & UTM Attribution
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  email text not null,
  status text not null default 'initiated' check (status in ('initiated', 'paid', 'follow_up', 'closed')),
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_content text,
  utm_term text,
  fbclid text,
  fbp text,
  fbc text,
  created_at timestamptz not null default now()
);

-- 9. Meta Pixel & Conversions API Event Deduplication Log
create table if not exists public.tracking_events (
  id uuid primary key default gen_random_uuid(),
  event_id text unique not null,
  event_name text not null,
  user_email text,
  value_paise integer,
  utm_source text,
  utm_campaign text,
  capi_sent boolean not null default false,
  created_at timestamptz not null default now()
);

-- 10. Active Video Streams (1 active stream per account) & Security Logs
create table if not exists public.active_streams (
  user_id uuid primary key references auth.users(id) on delete cascade,
  session_token text not null,
  device_label text,
  updated_at timestamptz not null default now()
);

create table if not exists public.security_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  event_type text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- 11. Partner Revenue Ledger, Settings & Ad Spend
create table if not exists public.partner_settings (
  id uuid primary key default gen_random_uuid(),
  share_bps integer not null check (share_bps >= 0 and share_bps <= 10000),
  share_base text not null check (share_base in ('gross', 'net_of_fees_and_gst', 'net_of_fees_gst_and_ad_spend')),
  gst_bps integer not null default 1800,
  effective_from timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table if not exists public.partner_ledger (
  id uuid primary key default gen_random_uuid(),
  purchase_id uuid references public.course_purchases(id) on delete set null,
  razorpay_payment_id text,
  gross_paise integer not null,
  gst_paise integer not null default 0,
  gateway_fee_paise integer not null default 0,
  refund_paise integer not null default 0,
  net_paise integer not null,
  share_bps integer not null,
  share_base text not null,
  partner_share_paise integer not null,
  utm_source text,
  utm_campaign text,
  utm_content text,
  occurred_at timestamptz not null default now()
);

create table if not exists public.ad_spend_entries (
  id uuid primary key default gen_random_uuid(),
  spend_date date not null,
  platform text not null default 'meta',
  campaign_name text,
  amount_paise integer not null check (amount_paise >= 0),
  created_at timestamptz not null default now()
);

-- 12. Site Settings (brand overrides, feature flags, sales copy overrides)
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- Helpful indexes
create index if not exists idx_chapters_course on public.chapters(course_id, sort_order);
create index if not exists idx_parts_chapter on public.parts(chapter_id, sort_order);
create index if not exists idx_ebook_pages_part on public.ebook_pages(part_id, page_number);
create index if not exists idx_purchases_user on public.course_purchases(user_id, status);
create index if not exists idx_leads_created on public.leads(created_at desc);
create index if not exists idx_ledger_occurred on public.partner_ledger(occurred_at desc);


-- === supabase/migrations/20261203000002_single_course_rls.sql ===
-- Single-Course RLS Policies (Phase C1)

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.is_admin(auth.uid());
$$;

create or replace function public.is_partner_or_admin()
returns boolean
language sql
stable
security definer
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('admin', 'partner')
  );
$$;

create or replace function public.has_active_course_access(target_course_id uuid)
returns boolean
language sql
stable
security definer
as $$
  select exists (
    select 1 from public.course_purchases
    where user_id = auth.uid()
      and course_id = target_course_id
      and status = 'active'
      and (expires_at is null or expires_at > now())
  ) or public.is_admin();
$$;

-- Enable RLS on all new tables
alter table public.courses enable row level security;
alter table public.chapters enable row level security;
alter table public.parts enable row level security;
alter table public.ebook_pages enable row level security;
alter table public.course_purchases enable row level security;
alter table public.part_progress enable row level security;
alter table public.leads enable row level security;
alter table public.tracking_events enable row level security;
alter table public.active_streams enable row level security;
alter table public.security_logs enable row level security;
alter table public.partner_settings enable row level security;
alter table public.partner_ledger enable row level security;
alter table public.ad_spend_entries enable row level security;
alter table public.site_settings enable row level security;

-- Public read for published course catalog & free preview metadata
create policy "Public read published courses" on public.courses
  for select using (published = true or public.is_admin());

create policy "Public read published chapters" on public.chapters
  for select using (published = true or public.is_admin());

create policy "Read preview or owned parts" on public.parts
  for select using (
    published = true and (is_free_preview = true or public.has_active_course_access(course_id))
  );

-- E-Book pages: ONLY course owners or admins
create policy "Owners read ebook pages" on public.ebook_pages
  for select using (public.has_active_course_access(course_id));

-- Course purchases: users read own; admin manages all
create policy "Users read own purchases" on public.course_purchases
  for select using (auth.uid() = user_id or public.is_admin());

-- Part progress: users read/write own
create policy "Users manage own progress" on public.part_progress
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Active streams: users manage own
create policy "Users manage own active stream" on public.active_streams
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Security logs: authenticated users can insert own tamper event; admin reads all
create policy "Insert own security log" on public.security_logs
  for insert with check (auth.uid() = user_id or auth.uid() is null);
create policy "Admin read security logs" on public.security_logs
  for select using (public.is_admin());

-- Partner & Admin read-only access to ledger, settings, ad spend
create policy "Partner and admin read ledger" on public.partner_ledger
  for select using (public.is_partner_or_admin());
create policy "Partner and admin read settings" on public.partner_settings
  for select using (public.is_partner_or_admin());
create policy "Partner and admin read ad spend" on public.ad_spend_entries
  for select using (public.is_partner_or_admin());

-- Leads & Tracking: admin only for reads (writes via service role API)
create policy "Admin manage leads" on public.leads
  for all using (public.is_admin());
create policy "Admin read tracking events" on public.tracking_events
  for select using (public.is_admin());

-- Site settings: public read, admin write
create policy "Public read site settings" on public.site_settings
  for select using (true);
create policy "Admin manage site settings" on public.site_settings
  for all using (public.is_admin());

-- Admin full write policies on course structure
create policy "Admin manage courses" on public.courses
  for all using (public.is_admin());
create policy "Admin manage chapters" on public.chapters
  for all using (public.is_admin());
create policy "Admin manage parts" on public.parts
  for all using (public.is_admin());
create policy "Admin manage ebook pages" on public.ebook_pages
  for all using (public.is_admin());
create policy "Admin manage purchases" on public.course_purchases
  for all using (public.is_admin());
create policy "Admin manage partner settings" on public.partner_settings
  for all using (public.is_admin());
create policy "Admin manage partner ledger" on public.partner_ledger
  for all using (public.is_admin());
create policy "Admin manage ad spend" on public.ad_spend_entries
  for all using (public.is_admin());


-- === supabase/migrations/20261204000001_prompt2_3_pipeline_and_compliance.sql ===
-- Prompt 2 & 3: Real Data Pipeline, Corrections Log, Testimonials/FAQs, Webhook Queue, Consents & Part Notes

alter table public.courses
  add column if not exists is_demo boolean not null default false,
  add column if not exists deleted_at timestamptz;

alter table public.parts
  add column if not exists is_demo boolean not null default false,
  add column if not exists workflow_status text not null default 'published' check (workflow_status in ('draft', 'in_review', 'published')),
  add column if not exists author_id uuid references auth.users(id) on delete set null,
  add column if not exists reviewer_id uuid references auth.users(id) on delete set null,
  add column if not exists last_updated_at timestamptz not null default now(),
  add column if not exists source_links jsonb not null default '[]'::jsonb,
  add column if not exists deleted_at timestamptz;

create table if not exists public.content_corrections (
  id uuid primary key default gen_random_uuid(),
  part_id uuid not null references public.parts(id) on delete cascade,
  note text not null,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.webhook_failures (
  id uuid primary key default gen_random_uuid(),
  provider text not null default 'razorpay',
  event_type text not null,
  payload jsonb not null,
  error_message text,
  resolved boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  student_name text not null,
  exam_tag text not null,
  quote text not null,
  published boolean not null default false,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  sort_order integer not null default 0,
  published boolean not null default true
);

create table if not exists public.user_consents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  email text,
  tracking_consent boolean not null default false,
  marketing_consent boolean not null default false,
  consented_at timestamptz not null default now()
);

create table if not exists public.part_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  part_id uuid not null references public.parts(id) on delete cascade,
  note_text text not null default '',
  updated_at timestamptz not null default now(),
  unique(user_id, part_id)
);

-- Enable RLS
alter table public.content_corrections enable row level security;
alter table public.webhook_failures enable row level security;
alter table public.testimonials enable row level security;
alter table public.faqs enable row level security;
alter table public.user_consents enable row level security;
alter table public.part_notes enable row level security;

create policy "Public read published testimonials" on public.testimonials
  for select using (published = true and is_demo = false);
create policy "Admin manage testimonials" on public.testimonials
  for all using (public.is_admin());

create policy "Public read published faqs" on public.faqs
  for select using (published = true);
create policy "Admin manage faqs" on public.faqs
  for all using (public.is_admin());

create policy "Public read corrections" on public.content_corrections
  for select using (true);
create policy "Admin manage corrections" on public.content_corrections
  for all using (public.is_admin());

create policy "Admin manage webhook failures" on public.webhook_failures
  for all using (public.is_admin());

create policy "Users manage own consents" on public.user_consents
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own part notes" on public.part_notes
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);


-- === supabase/seed_single_course.sql ===
-- Seed Data for Single-Course Launch (Phase C1)
-- Run after 20261203000001_single_course_schema.sql and 20261203000002_single_course_rls.sql

insert into public.courses (id, slug, title_ml, title_en, description_ml, description_en, price_paise, original_price_paise, access_duration_months, sequential_unlock, published)
values (
  '11111111-1111-1111-1111-111111111111',
  '2026-current-affairs-year-end',
  '2026 à´•à´±à´¨àµà´±àµ à´…à´«à´¯àµ‡à´´àµà´¸àµ à´‡à´¯àµ¼-à´Žàµ»à´¡àµ à´•àµ‹à´´àµà´¸àµ',
  '2026 Current Affairs Year-End Course',
  'PSC, SSC, RRB à´ªà´°àµ€à´•àµà´·à´•àµ¾à´•àµà´•àµ à´†à´µà´¶àµà´¯à´®à´¾à´¯ 2026-à´²àµ† à´¸à´®àµà´ªàµ‚àµ¼à´£àµà´£ à´•à´±à´¨àµà´±àµ à´…à´«à´¯àµ‡à´´àµà´¸àµ.',
  'Complete 2026 Current Affairs in 15-20 minute Malayalam video lessons with slide e-book.',
  49900,
  149900,
  12,
  false,
  true
) on conflict (slug) do nothing;

insert into public.chapters (id, course_id, title_ml, title_en, sort_order, published)
values
  ('22222222-2222-2222-2222-222222222201', '11111111-1111-1111-1111-111111111111', 'à´…à´§àµà´¯à´¾à´¯à´‚ 1: à´œà´¨àµà´µà´°à´¿ - à´®à´¾àµ¼à´šàµà´šàµ 2026', 'Chapter 1: Jan - Mar 2026', 1, true),
  ('22222222-2222-2222-2222-222222222202', '11111111-1111-1111-1111-111111111111', 'à´…à´§àµà´¯à´¾à´¯à´‚ 2: à´à´ªàµà´°à´¿àµ½ - à´œàµ‚àµº 2026', 'Chapter 2: Apr - Jun 2026', 2, true)
on conflict (id) do nothing;

insert into public.parts (id, chapter_id, course_id, title_ml, title_en, video_provider, video_id, duration_seconds, is_free_preview, sort_order, published)
values
  ('33333333-3333-3333-3333-333333333301', '22222222-2222-2222-2222-222222222201', '11111111-1111-1111-1111-111111111111', 'à´­à´¾à´—à´‚ 1: à´ªàµà´°à´§à´¾à´¨ à´¨à´¿à´¯à´®à´¨à´™àµà´™à´³àµà´‚ à´…à´µà´¾àµ¼à´¡àµà´•à´³àµà´‚ (à´¸àµ—à´œà´¨àµà´¯ à´ªàµà´°à´¿à´µàµà´¯àµ‚)', 'Part 1: Key Appointments & Awards (Free Preview)', 'bunny', 'demo-preview-video-id', 960, true, 1, true),
  ('33333333-3333-3333-3333-333333333302', '22222222-2222-2222-2222-222222222201', '11111111-1111-1111-1111-111111111111', 'à´­à´¾à´—à´‚ 2: à´•àµ‡à´¨àµà´¦àµà´° à´¬à´œà´±àµà´±àµà´‚ à´ªà´¦àµà´§à´¤à´¿à´•à´³àµà´‚ 2026', 'Part 2: Union Budget & Govt Schemes 2026', 'bunny', 'demo-part-2-id', 1140, false, 2, true),
  ('33333333-3333-3333-3333-333333333303', '22222222-2222-2222-2222-222222222202', '11111111-1111-1111-1111-111111111111', 'à´­à´¾à´—à´‚ 3: à´•à´¾à´¯à´¿à´• à´¨àµ‡à´Ÿàµà´Ÿà´™àµà´™à´³àµà´‚ à´‰à´šàµà´šà´•àµ‹à´Ÿà´¿à´•à´³àµà´‚', 'Part 3: Sports & Summits 2026', 'bunny', 'demo-part-3-id', 1020, false, 1, true)
on conflict (id) do nothing;

insert into public.partner_settings (share_bps, share_base, gst_bps, effective_from)
values (3000, 'net_of_fees_and_gst', 1800, now());

insert into public.site_settings (key, value)
values
  ('feature_flags', '{"flashcards": false, "quizzesAndMocks": false, "phoneOtp": false, "sequentialUnlock": false}'::jsonb)
on conflict (key) do nothing;


