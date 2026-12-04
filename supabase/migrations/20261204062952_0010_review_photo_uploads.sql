/*
# Review photo uploads

1. Plain-English summary
   Reviews can now include one optional photo of the food. Photos are stored in
   a new private storage bucket, each signed-in user uploads only into their
   own folder, and the app displays photos through short-lived signed links so
   the underlying files are never permanently public. The reviews table gains
   a column to remember where each review's photo lives.

2. New storage objects
   - Bucket `review-photos` (private): holds reviewer food photos.
     - Max file size: 5 MB.
     - Allowed types: image/jpeg, image/png, image/webp.
     - Objects live at `<user_id>/<uuid>.<ext>` so a user can only write and
       replace files inside their own folder.

3. Modified tables
   - `daily_food_reviews`: new nullable column `photo_path` (text, max 500
     chars). It stores the bucket path (not a public URL) of the review photo.
     Existing rows are unaffected (NULL).

4. Security changes
   - Storage policies on `storage.objects` for bucket `review-photos`:
     - INSERT: authenticated users only, own folder only, type and size
       enforced by the bucket.
     - SELECT/READ: same user, admins via is_admin(), or anyone who knows a
       valid signed URL (signed URLs bypass RLS by design).
   - Bucket is private: no public URL access, only signed URLs.
   - Column grant: `photo_path` added to the review INSERT/UPDATE column
     grants so signed-in users can save their photo reference.

5. Important notes
   - Upload happens client-side with the user's own session; the storage
     policies are the enforcement layer.
   - Display uses `createSignedUrl` (1 hour expiry) fetched per review card.
   - Re-running this migration is safe.
*/

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'review-photos',
  'review-photos',
  false,
  5242880,
  ARRAY['image/jpeg'::text, 'image/png'::text, 'image/webp'::text]
)
ON CONFLICT (id) DO UPDATE
SET public = false,
    file_size_limit = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types;

ALTER TABLE public.daily_food_reviews
  ADD COLUMN IF NOT EXISTS photo_path text
  CHECK (photo_path IS NULL OR char_length(photo_path) <= 500);

REVOKE INSERT ON public.daily_food_reviews FROM authenticated;
GRANT INSERT (restaurant_name, dish_name, rating, note, created_at, reviewer_name, photo_url, photo_path, user_id, status)
ON public.daily_food_reviews TO authenticated;

REVOKE UPDATE ON public.daily_food_reviews FROM authenticated;
GRANT UPDATE (restaurant_name, dish_name, rating, note, reviewer_name, photo_url, photo_path)
ON public.daily_food_reviews TO authenticated;

DROP POLICY IF EXISTS "Users upload photos to own folder" ON storage.objects;
CREATE POLICY "Users upload photos to own folder"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'review-photos'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

DROP POLICY IF EXISTS "Users read own photos" ON storage.objects;
CREATE POLICY "Users read own photos"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'review-photos'
  AND ((storage.foldername(name))[1] = auth.uid()::text OR is_admin())
);
