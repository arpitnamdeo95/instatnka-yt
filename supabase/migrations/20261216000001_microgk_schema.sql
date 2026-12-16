-- ============================================================
-- microGK Schema + Strict Row Level Security (RLS)
-- Coexists cleanly with existing tables using mgk_ prefix.
-- Paid questions/answers NEVER leave Postgres to unpaid clients.
-- ============================================================

CREATE TABLE IF NOT EXISTS public.mgk_categories (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  language TEXT NOT NULL DEFAULT 'en' CHECK (language IN ('en', 'ml')),
  sort_order INTEGER NOT NULL DEFAULT 1,
  published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.mgk_modules (
  id TEXT PRIMARY KEY,
  category_id TEXT NOT NULL REFERENCES public.mgk_categories(id) ON DELETE CASCADE,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  period_label TEXT NOT NULL DEFAULT 'KERALA · 2026',
  subtitle TEXT NOT NULL DEFAULT '',
  is_free_sample BOOLEAN NOT NULL DEFAULT false,
  is_addon_top500 BOOLEAN NOT NULL DEFAULT false,
  language TEXT NOT NULL DEFAULT 'en' CHECK (language IN ('en', 'ml')),
  sort_order INTEGER NOT NULL DEFAULT 1,
  published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.mgk_questions (
  id TEXT PRIMARY KEY,
  module_id TEXT NOT NULL REFERENCES public.mgk_modules(id) ON DELETE CASCADE,
  period_label TEXT NOT NULL DEFAULT 'KERALA · 2026',
  question_text TEXT NOT NULL,
  recall_prompt TEXT,
  options_json JSONB NOT NULL, -- array of 4 strings
  correct_index SMALLINT NOT NULL CHECK (correct_index BETWEEN 0 AND 3),
  facts_json JSONB NOT NULL DEFAULT '[]'::jsonb, -- up to 3 strings
  confusion_note TEXT,
  image_url TEXT,
  visual_kind TEXT,
  image_caption TEXT,
  source_url TEXT,
  fact_checked_date DATE,
  language TEXT NOT NULL DEFAULT 'en' CHECK (language IN ('en', 'ml')),
  sort_order INTEGER NOT NULL DEFAULT 1,
  published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_mgk_modules_category ON public.mgk_modules(category_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_mgk_questions_module ON public.mgk_questions(module_id, sort_order);

CREATE TABLE IF NOT EXISTS public.mgk_guests (
  anon_id TEXT PRIMARY KEY,
  phone TEXT,
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  utm_content TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.mgk_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  anon_id TEXT NOT NULL REFERENCES public.mgk_guests(anon_id) ON DELETE CASCADE,
  phone TEXT,
  question_id TEXT NOT NULL REFERENCES public.mgk_questions(id) ON DELETE CASCADE,
  selected_option SMALLINT,
  is_correct BOOLEAN,
  recall_status TEXT CHECK (recall_status IN ('knew', 'missed')),
  revision_stage SMALLINT NOT NULL DEFAULT 0 CHECK (revision_stage BETWEEN 0 AND 2),
  next_revision_at TIMESTAMPTZ NOT NULL DEFAULT (now() + INTERVAL '3 days'),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (anon_id, question_id)
);

CREATE INDEX IF NOT EXISTS idx_mgk_attempts_due ON public.mgk_attempts(anon_id, next_revision_at);

CREATE TABLE IF NOT EXISTS public.mgk_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  razorpay_order_id TEXT UNIQUE NOT NULL,
  razorpay_payment_id TEXT UNIQUE,
  anon_id TEXT REFERENCES public.mgk_guests(anon_id) ON DELETE SET NULL,
  phone TEXT NOT NULL,
  amount_paise INTEGER NOT NULL CHECK (amount_paise > 0),
  includes_top500_addon BOOLEAN NOT NULL DEFAULT false,
  status TEXT NOT NULL DEFAULT 'created' CHECK (status IN ('created', 'paid', 'failed', 'cancelled')),
  utm_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  paid_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS public.mgk_entitlements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  phone TEXT NOT NULL,
  anon_id TEXT REFERENCES public.mgk_guests(anon_id) ON DELETE SET NULL,
  product_code TEXT NOT NULL CHECK (product_code IN ('full_access', 'top500_ldc')),
  starts_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (now() + INTERVAL '1 year'),
  order_id UUID REFERENCES public.mgk_orders(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (phone, product_code)
);

CREATE INDEX IF NOT EXISTS idx_mgk_entitlements_phone ON public.mgk_entitlements(phone, expires_at);

CREATE TABLE IF NOT EXISTS public.mgk_funnel_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  anon_id TEXT NOT NULL,
  event_name TEXT NOT NULL,
  event_id TEXT UNIQUE,
  module_slug TEXT,
  utm_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_mgk_funnel_events_name ON public.mgk_funnel_events(event_name, created_at);

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================
ALTER TABLE public.mgk_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mgk_modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mgk_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mgk_guests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mgk_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mgk_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mgk_entitlements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mgk_funnel_events ENABLE ROW LEVEL SECURITY;

-- Public can only read published category/module metadata
DROP POLICY IF EXISTS "mgk_categories_public_read" ON public.mgk_categories;
CREATE POLICY "mgk_categories_public_read"
  ON public.mgk_categories FOR SELECT
  USING (published = true);

DROP POLICY IF EXISTS "mgk_modules_public_read" ON public.mgk_modules;
CREATE POLICY "mgk_modules_public_read"
  ON public.mgk_modules FOR SELECT
  USING (published = true);

-- STRICT SECURITY: Public can ONLY read published questions from free-sample modules (up to sort_order 5).
-- Paid questions can ONLY be fetched by server routes using service_role after entitlement verification.
DROP POLICY IF EXISTS "mgk_questions_free_sample_only" ON public.mgk_questions;
CREATE POLICY "mgk_questions_free_sample_only"
  ON public.mgk_questions FOR SELECT
  USING (
    published = true
    AND sort_order <= 5
    AND EXISTS (
      SELECT 1 FROM public.mgk_modules m
      WHERE m.id = mgk_questions.module_id
        AND m.published = true
        AND m.is_free_sample = true
    )
  );

-- Guests, attempts, orders, entitlements, funnel_events have NO public policies:
-- All reads/writes go strictly through server API routes using service_role.

-- ============================================================
-- VERIFIED SEED DATA (3 questions only)
-- ============================================================
INSERT INTO public.mgk_categories (id, slug, title, language, sort_order, published)
VALUES ('cat-kerala', 'kerala', 'Kerala', 'en', 1, true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.mgk_modules (id, category_id, slug, title, period_label, subtitle, is_free_sample, is_addon_top500, language, sort_order, published)
VALUES
  ('mod-kerala-jan-2026', 'cat-kerala', 'kerala-jan-2026', 'Kerala Current Affairs 2026', 'KERALA · 2026', 'Free sample · 3 questions + recall check', true, false, 'en', 1, true),
  ('mod-kerala-schemes', 'cat-kerala', 'kerala-schemes-2026', 'Kerala Schemes & Governance', 'KERALA · 2026', 'Full access module', false, false, 'en', 2, true),
  ('mod-india-national', 'cat-kerala', 'india-national-2026', 'India & National Affairs', 'INDIA · 2026', 'Full access module', false, false, 'en', 3, true),
  ('mod-awards-sports', 'cat-kerala', 'awards-sports-2026', 'Awards, Books & Sports', 'GK · 2026', 'Full access module', false, false, 'en', 4, true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.mgk_questions (
  id, module_id, period_label, question_text, recall_prompt,
  options_json, correct_index, facts_json, confusion_note,
  visual_kind, image_caption, language, sort_order, published
)
VALUES
  (
    'q-kerala-state-microbe',
    'mod-kerala-jan-2026',
    'KERALA · JANUARY 2026',
    'Which bacterium has Kerala chosen as its State Microbe?',
    'Which bacterium did Kerala declare its ''State Microbe''?',
    '["Trichoderma", "Lactobacillus", "Bacillus subtilis", "Pseudomonas fluorescens"]'::jsonb,
    2,
    '["First Indian state to declare a state microbe", "Probiotic bacterium beneficial to humans", "Also called hay bacillus"]'::jsonb,
    'Lactobacillus is the bacterium in curd, not the state microbe.',
    'microbe',
    'Rod-shaped bacteria (illustration)',
    'en',
    1,
    true
  ),
  (
    'q-kerala-kalolsavam-64',
    'mod-kerala-jan-2026',
    'KERALA · JANUARY 2026',
    'Which district won the gold cup at the 64th Kerala State School Kalolsavam?',
    'Which district won the gold cup at the 64th State School Kalolsavam?',
    '["Kozhikode", "Thrissur", "Palakkad", "Kannur"]'::jsonb,
    3,
    '["Winner – Kannur district", "Runner-up – Thrissur", "Chief guest at closing ceremony – Mohanlal"]'::jsonb,
    'Thrissur came second; the gold cup went to Kannur.',
    'trophy-64',
    'Gold cup (illustration)',
    'en',
    2,
    true
  ),
  (
    'q-kerala-padaharam-bridge',
    'mod-kerala-jan-2026',
    'KERALA · MARCH 2026',
    'Which is Kerala''s first double-decker bridge, built across the Pamba river?',
    'Kerala''s first double-decker bridge? Across which river?',
    '["Champakulam", "Padaharam", "Thakazhi", "Nedumudi"]'::jsonb,
    1,
    '["Alappuzha district, across the Pamba river", "Connects Thakazhi and Nedumudi panchayats", "Road above, walkway below"]'::jsonb,
    'Thakazhi and Nedumudi are the panchayats it connects; the bridge itself is Padaharam.',
    'double-decker-bridge',
    'Double-decker bridge (illustration)',
    'en',
    3,
    true
  )
ON CONFLICT (id) DO NOTHING;
