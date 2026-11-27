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
