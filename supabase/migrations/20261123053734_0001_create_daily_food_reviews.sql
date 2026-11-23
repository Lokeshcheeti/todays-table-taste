/*
# Create daily_food_reviews table for Today's Taste

1. New Tables
- `daily_food_reviews`
  - `id` (uuid, primary key, auto-generated)
  - `restaurant_name` (text, required, non-blank, max 120 chars)
  - `dish_name` (text, required, non-blank, max 120 chars)
  - `rating` (smallint, required, 1-5)
  - `note` (text, optional, max 500 chars)
  - `created_at` (timestamptz, defaults to now)
2. Security
- Enable RLS on `daily_food_reviews`.
- Grant SELECT and INSERT to `anon` and `authenticated` (single-tenant app with no sign-in).
- Allow everyone to read all reviews (public feed by design).
- Allow inserting only reviews stamped within the last 5 minutes, so visitors cannot
  backdate entries and keep the "today only" feed honest.
3. Performance
- Index on `created_at` descending, since the home page sorts by newest first.
*/

CREATE TABLE IF NOT EXISTS public.daily_food_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_name text NOT NULL CHECK (btrim(restaurant_name) <> '' AND char_length(restaurant_name) <= 120),
  dish_name text NOT NULL CHECK (btrim(dish_name) <> '' AND char_length(dish_name) <= 120),
  rating smallint NOT NULL CHECK (rating BETWEEN 1 AND 5),
  note text CHECK (note IS NULL OR char_length(note) <= 500),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.daily_food_reviews ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT ON public.daily_food_reviews TO anon, authenticated;
GRANT ALL ON public.daily_food_reviews TO service_role;

DROP POLICY IF EXISTS "Visitors can read food reviews" ON public.daily_food_reviews;
CREATE POLICY "Visitors can read food reviews"
  ON public.daily_food_reviews
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Visitors can submit recent food reviews" ON public.daily_food_reviews;
CREATE POLICY "Visitors can submit recent food reviews"
  ON public.daily_food_reviews
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    created_at >= now() - interval '5 minutes'
    AND created_at <= now() + interval '1 minute'
  );

CREATE INDEX IF NOT EXISTS daily_food_reviews_created_at_idx
  ON public.daily_food_reviews (created_at DESC);
