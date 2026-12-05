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
