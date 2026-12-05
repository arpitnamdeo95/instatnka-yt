-- Seed Data for Single-Course Launch (Phase C1)
-- Run after 20261203000001_single_course_schema.sql and 20261203000002_single_course_rls.sql

insert into public.courses (id, slug, title_ml, title_en, description_ml, description_en, price_paise, original_price_paise, access_duration_months, sequential_unlock, published)
values (
  '11111111-1111-1111-1111-111111111111',
  '2026-current-affairs-year-end',
  '2026 കറന്റ് അഫയേഴ്സ് ഇയർ-എൻഡ് കോഴ്സ്',
  '2026 Current Affairs Year-End Course',
  'PSC, SSC, RRB പരീക്ഷകൾക്ക് ആവശ്യമായ 2026-ലെ സമ്പൂർണ്ണ കറന്റ് അഫയേഴ്സ്.',
  'Complete 2026 Current Affairs in 15-20 minute Malayalam video lessons with slide e-book.',
  49900,
  149900,
  12,
  false,
  true
) on conflict (slug) do nothing;

insert into public.chapters (id, course_id, title_ml, title_en, sort_order, published)
values
  ('22222222-2222-2222-2222-222222222201', '11111111-1111-1111-1111-111111111111', 'അധ്യായം 1: ജനുവരി - മാർച്ച് 2026', 'Chapter 1: Jan - Mar 2026', 1, true),
  ('22222222-2222-2222-2222-222222222202', '11111111-1111-1111-1111-111111111111', 'അധ്യായം 2: ഏപ്രിൽ - ജൂൺ 2026', 'Chapter 2: Apr - Jun 2026', 2, true)
on conflict (id) do nothing;

insert into public.parts (id, chapter_id, course_id, title_ml, title_en, video_provider, video_id, duration_seconds, is_free_preview, sort_order, published)
values
  ('33333333-3333-3333-3333-333333333301', '22222222-2222-2222-2222-222222222201', '11111111-1111-1111-1111-111111111111', 'ഭാഗം 1: പ്രധാന നിയമനങ്ങളും അവാർഡുകളും (സൗജന്യ പ്രിവ്യൂ)', 'Part 1: Key Appointments & Awards (Free Preview)', 'bunny', 'demo-preview-video-id', 960, true, 1, true),
  ('33333333-3333-3333-3333-333333333302', '22222222-2222-2222-2222-222222222201', '11111111-1111-1111-1111-111111111111', 'ഭാഗം 2: കേന്ദ്ര ബജറ്റും പദ്ധതികളും 2026', 'Part 2: Union Budget & Govt Schemes 2026', 'bunny', 'demo-part-2-id', 1140, false, 2, true),
  ('33333333-3333-3333-3333-333333333303', '22222222-2222-2222-2222-222222222202', '11111111-1111-1111-1111-111111111111', 'ഭാഗം 3: കായിക നേട്ടങ്ങളും ഉച്ചകോടികളും', 'Part 3: Sports & Summits 2026', 'bunny', 'demo-part-3-id', 1020, false, 1, true)
on conflict (id) do nothing;

insert into public.partner_settings (share_bps, share_base, gst_bps, effective_from)
values (3000, 'net_of_fees_and_gst', 1800, now());

insert into public.site_settings (key, value)
values
  ('feature_flags', '{"flashcards": false, "quizzesAndMocks": false, "phoneOtp": false, "sequentialUnlock": false}'::jsonb)
on conflict (key) do nothing;
