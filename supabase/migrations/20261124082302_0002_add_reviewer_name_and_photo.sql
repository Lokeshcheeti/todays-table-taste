/*
# Add reviewer name and photo to daily_food_reviews

1. Modified Tables
- `daily_food_reviews`
  - `reviewer_name` (text, optional, max 60 chars) — the person sharing the review.
  - `photo_url` (text, optional) — a photo of the dish shown on the review card.
2. Security
- No policy changes: existing read/insert rules still apply, both new columns are
  optional so older inserts keep working.
*/

ALTER TABLE public.daily_food_reviews
  ADD COLUMN IF NOT EXISTS reviewer_name text CHECK (reviewer_name IS NULL OR char_length(reviewer_name) <= 60),
  ADD COLUMN IF NOT EXISTS photo_url text CHECK (photo_url IS NULL OR char_length(photo_url) <= 500);
