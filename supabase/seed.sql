-- Seed Data for InstantKA
-- 1. Yearly Plan (Rs 449)
INSERT INTO plans (id, name, price_paise, duration_days, active)
VALUES ('11111111-1111-1111-1111-111111111111', 'Yearly All-Access Pass', 44900, 365, true)
ON CONFLICT DO NOTHING;

-- 2. Topics
INSERT INTO topics (id, slug, name_en, name_hi) VALUES
('22222222-2222-2222-2222-222222222201', 'appointments', 'Appointments', 'नियुक्तियाँ'),
('22222222-2222-2222-2222-222222222202', 'awards', 'Awards & Honours', 'पुरस्कार और सम्मान'),
('22222222-2222-2222-2222-222222222203', 'sports', 'Sports', 'खेल'),
('22222222-2222-2222-2222-222222222204', 'schemes', 'Govt Schemes', 'सरकारी योजनाएं')
ON CONFLICT DO NOTHING;

-- 3. Two Demo Content Pages
INSERT INTO content_items (id, slug, title_en, title_hi, youtube_id, month, topic_id, published, seo_title, seo_description) VALUES
('33333333-3333-3333-3333-333333333301', 'top-50-national-appointments-2026', 'Top 50 National Appointments 2026', 'शीर्ष 50 राष्ट्रीय नियुक्तियाँ 2026', 'dQw4w9WgXcQ', '2026-11', '22222222-2222-2222-2222-222222222201', true, 'Top 50 National Appointments 2026 | SSC & Railway GK', 'Free quiz, flashcards and PDF notes for Top 50 National Appointments 2026.'),
('33333333-3333-3333-3333-333333333302', 'super-memory-tricks-awards-sports-2026', 'Super Memory Tricks: Awards & Sports 2026', 'सुपर मेमोरी ट्रिक्स: पुरस्कार और खेल 2026', 'dQw4w9WgXcQ', '2026-10', '22222222-2222-2222-2222-222222222202', true, 'Awards & Sports 2026 Memory Tricks | InstantKA', 'Learn Awards & Sports 2026 with memory tricks, MCQs, and flashcards.')
ON CONFLICT DO NOTHING;

-- 4. One Demo PDF
INSERT INTO pdf_files (content_id, title, storage_path, file_size_bytes)
VALUES ('33333333-3333-3333-3333-333333333301', 'Top_50_National_Appointments_2026_Notes.pdf', 'private-pdfs/top-50-appointments-2026.pdf', 245000)
ON CONFLICT DO NOTHING;

-- 5. One Demo Mock Test
INSERT INTO mock_tests (id, title_en, title_hi, duration_min, sections, negative_marking, pass_mark, certificate_eligible_mark, published)
VALUES (
  '44444444-4444-4444-4444-444444444401',
  'SSC CGL Tier-1: Current Affairs & GK Full Mock #1',
  'SSC CGL टियर-1: करंट अफेयर्स और GK फुल मॉक #1',
  30,
  '[{"name": "National CA", "count": 10}, {"name": "Static GK", "count": 10}]'::jsonb,
  0.50,
  40.00,
  60.00,
  true
)
ON CONFLICT DO NOTHING;
