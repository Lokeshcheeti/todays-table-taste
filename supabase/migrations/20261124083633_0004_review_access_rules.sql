/*
# Review access rules: sign-in required, blocked users refused, approval gate

1. New Functions
- is_blocked_user(uuid): security-definer check used by the insert policy to
  refuse reviews from blocked users. EXECUTE revoked from PUBLIC/anon.
2. Security changes on `daily_food_reviews`
- Read: everyone sees APPROVED reviews; the admin sees everything; signed-in
  users also see their own pending/rejected reviews.
- Insert: only signed-in (authenticated) users can post, never blocked users,
  and the row is always created as 'pending' with the poster's user id.
- Update: users may edit only their own pending reviews; admin can update any.
- Delete: admin only.
- Column-restricted writes: users cannot set user_id, status, or created_at on
  update; grants restricted accordingly.
*/

CREATE OR REPLACE FUNCTION public.is_blocked_user(target_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (SELECT 1 FROM public.blocked_users WHERE user_id = target_user_id);
$$;

REVOKE EXECUTE ON FUNCTION public.is_blocked_user(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_blocked_user(uuid) TO authenticated, service_role;

-- Reads: approved for all; own rows for the author; everything for admin
DROP POLICY IF EXISTS "Visitors can read food reviews" ON public.daily_food_reviews;
CREATE POLICY "Anyone can read approved reviews"
  ON public.daily_food_reviews
  FOR SELECT
  TO anon, authenticated
  USING (
    status = 'approved'
    OR (auth.uid() IS NOT NULL AND auth.uid() = user_id)
    OR public.is_admin()
  );

-- Writes: signed-in, unblocked users only; forced pending status and ownership
DROP POLICY IF EXISTS "Visitors can submit recent food reviews" ON public.daily_food_reviews;
CREATE POLICY "Signed-in users can submit reviews"
  ON public.daily_food_reviews
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    AND status = 'pending'
    AND NOT public.is_blocked_user(auth.uid())
    AND created_at >= now() - interval '5 minutes'
    AND created_at <= now() + interval '1 minute'
  );

CREATE POLICY "Users update own pending reviews"
  ON public.daily_food_reviews
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id AND status = 'pending' AND NOT public.is_blocked_user(auth.uid()))
  WITH CHECK (auth.uid() = user_id AND status = 'pending');

CREATE POLICY "Admin moderates reviews"
  ON public.daily_food_reviews
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin deletes reviews"
  ON public.daily_food_reviews
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- Column-restricted writes: regular users cannot touch identity/moderation columns
REVOKE INSERT, UPDATE ON public.daily_food_reviews FROM anon, authenticated;
GRANT INSERT (restaurant_name, dish_name, rating, note, reviewer_name, photo_url, user_id, status, created_at)
  ON public.daily_food_reviews TO authenticated;
GRANT UPDATE (restaurant_name, dish_name, rating, note, reviewer_name, photo_url)
  ON public.daily_food_reviews TO authenticated;
GRANT SELECT ON public.daily_food_reviews TO anon, authenticated;
GRANT ALL ON public.daily_food_reviews TO service_role;

-- Seed the restaurant directory with the Karimnagar places already reviewed
INSERT INTO public.restaurants (name) VALUES
  ('Paradise Biryani'),
  ('Meghana Foods'),
  ('Swagath Grand'),
  ('Kakatiya Restaurant'),
  ('Haritha Hotel'),
  ('Chaitanya Food Court')
ON CONFLICT (name) DO NOTHING;
