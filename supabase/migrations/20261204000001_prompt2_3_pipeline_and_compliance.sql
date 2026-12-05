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
