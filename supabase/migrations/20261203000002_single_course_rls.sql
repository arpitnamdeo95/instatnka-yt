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
