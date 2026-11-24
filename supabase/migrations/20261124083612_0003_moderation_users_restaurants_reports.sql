/*
# Moderation, user accounts, restaurants, reports, and admin controls

1. New Functions
- is_admin(): security-definer helper comparing the caller's auth email to the
  admin address (lokeshcheeti6@gmail.com); used by policies so the admin can
  moderate everything. EXECUTE revoked from PUBLIC/anon.
2. Modified Tables
- `daily_food_reviews`
  - `user_id` (uuid, optional) — set for reviews written by a signed-in customer.
  - `status` (text, default 'approved') — 'pending' while awaiting admin approval,
    'approved' once visible, 'rejected' if an admin rejects it.
3. New Tables
- `restaurants` — the directory of restaurants admins can add.
- `review_reports` — community reports against a review.
- `blocked_users` — users blocked by the admin from posting.
4. Security
- RLS enabled on all three new tables.
- Everyone (anon + authenticated) can read the restaurant directory and file a
  report. Only the admin can manage restaurants or read reports/blocks.
*/

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT auth.jwt() ->> 'email' = 'lokeshcheeti6@gmail.com';
$$;

REVOKE EXECUTE ON FUNCTION public.is_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated, service_role;

-- Reviews: ownership + moderation status
ALTER TABLE public.daily_food_reviews
  ADD COLUMN IF NOT EXISTS user_id uuid,
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'approved'
    CHECK (status IN ('pending', 'approved', 'rejected'));

DROP INDEX IF EXISTS daily_food_reviews_status_idx;
CREATE INDEX daily_food_reviews_status_idx
  ON public.daily_food_reviews (status, created_at DESC);

-- Restaurant directory
CREATE TABLE IF NOT EXISTS public.restaurants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE CHECK (btrim(name) <> '' AND char_length(name) <= 120),
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.restaurants ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT ON public.restaurants TO anon, authenticated;
GRANT ALL ON public.restaurants TO service_role;

DROP POLICY IF EXISTS "Anyone can read restaurants" ON public.restaurants;
CREATE POLICY "Anyone can read restaurants"
  ON public.restaurants FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admin manages restaurants" ON public.restaurants;
CREATE POLICY "Admin manages restaurants"
  ON public.restaurants FOR INSERT
  TO anon, authenticated
  WITH CHECK (public.is_admin());

-- Community reports
CREATE TABLE IF NOT EXISTS public.review_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  review_id uuid NOT NULL REFERENCES public.daily_food_reviews(id) ON DELETE CASCADE,
  reason text NOT NULL CHECK (btrim(reason) <> '' AND char_length(reason) <= 500),
  reported_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.review_reports ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT ON public.review_reports TO anon, authenticated;
GRANT ALL ON public.review_reports TO service_role;

DROP POLICY IF EXISTS "Admin can read reports" ON public.review_reports;
CREATE POLICY "Admin can read reports"
  ON public.review_reports FOR SELECT
  TO anon, authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "Anyone can file a report" ON public.review_reports;
CREATE POLICY "Anyone can file a report"
  ON public.review_reports FOR INSERT
  TO anon, authenticated
  WITH CHECK (char_length(reason) > 0);

-- Blocked users
CREATE TABLE IF NOT EXISTS public.blocked_users (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  reason text CHECK (reason IS NULL OR char_length(reason) <= 500),
  blocked_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.blocked_users ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.blocked_users TO authenticated;
GRANT ALL ON public.blocked_users TO service_role;

DROP POLICY IF EXISTS "Admin can read blocked users" ON public.blocked_users;
CREATE POLICY "Admin can read blocked users"
  ON public.blocked_users FOR SELECT
  TO authenticated
  USING (public.is_admin());
