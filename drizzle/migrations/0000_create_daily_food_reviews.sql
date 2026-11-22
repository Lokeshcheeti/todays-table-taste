CREATE TABLE public.daily_food_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_name text NOT NULL CHECK (btrim(restaurant_name) <> '' AND char_length(restaurant_name) <= 120),
  dish_name text NOT NULL CHECK (btrim(dish_name) <> '' AND char_length(dish_name) <= 120),
  rating smallint NOT NULL CHECK (rating BETWEEN 1 AND 5),
  note text CHECK (note IS NULL OR char_length(note) <= 500),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.daily_food_reviews TO anon, authenticated;
GRANT ALL ON public.daily_food_reviews TO service_role;
ALTER TABLE public.daily_food_reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Visitors can read food reviews"
  ON public.daily_food_reviews
  FOR SELECT
  TO anon, authenticated
  USING (true);
CREATE POLICY "Visitors can submit recent food reviews"
  ON public.daily_food_reviews
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    created_at >= now() - interval '5 minutes'
    AND created_at <= now() + interval '1 minute'
  );
CREATE INDEX daily_food_reviews_created_at_idx
  ON public.daily_food_reviews (created_at DESC);