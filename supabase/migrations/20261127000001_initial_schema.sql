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
