/*
# Smart auto-approve moderation

1. Plain-English summary
   Until now every new review waited as "pending" until an admin approved it.
   That does not scale. Now new reviews are approved automatically the moment
   they pass simple checks. A review is held as "pending" only when it:
   - contains a word from the abusive-words list,
   - contains a phone number (a run of 10 or more digits),
   - contains an external link (http/https/www or a .com/.in/... style address),
   - is very short spam (an optional taste note shorter than 4 characters),
   - or when the same signed-in user posts their 5th review within one minute.
   Additionally, when any review collects 2 or more user reports, it is
   automatically moved back to "pending" so an admin can check it.

2. Modified tables
   - `daily_food_reviews`: new nullable column `moderation_source`
     ('auto' when auto-approved, 'flagged' when held by the filters). Existing
     rows keep NULL; the admin dashboard treats those approved rows as auto.

3. New functions and triggers
   - `public.moderate_new_review()` — BEFORE INSERT trigger on
     `daily_food_reviews`. Recomputes `status` on every insert, overriding
     whatever the client sent, so the client cannot bypass the filters.
   - `public.handle_review_report()` — AFTER INSERT trigger on
     `review_reports`. Counts reports per review and re-pends at 2+.
   - `public.admin_approve_reviews(review_ids uuid[])` — SECURITY DEFINER,
     admin-only bulk approve used by the dashboard's bulk buttons.

4. Policy changes
   - "Signed-in users can submit reviews" on `daily_food_reviews` now accepts
     status 'pending' or 'approved' on entry (the trigger overwrites it, so
     this only relaxes the check the trigger needs; unauthenticated users and
     blocked users are still rejected, and the backdating window still applies).

5. Security changes
   - Execute on the two trigger helper functions is revoked from every role;
     triggers run inside the database, not through the API.
   - `admin_approve_reviews` is revoked from PUBLIC and anon, granted only to
     `authenticated`, and re-checks `is_admin()` inside on every call.

6. Important notes
   - The Report button and the reports table are unchanged.
   - Re-running this migration is safe.
*/

ALTER TABLE public.daily_food_reviews
  ADD COLUMN IF NOT EXISTS moderation_source text
  CHECK (moderation_source IS NULL OR moderation_source IN ('auto', 'flagged'));

CREATE OR REPLACE FUNCTION public.moderate_new_review()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  full_text text;
  digits_only text;
  recent_count integer;
BEGIN
  full_text := lower(new.restaurant_name || ' ' || new.dish_name || ' ' || coalesce(new.note, ''));
  digits_only := regexp_replace(full_text, '[^0-9]', '', 'g');

  SELECT count(*) INTO recent_count
  FROM public.daily_food_reviews
  WHERE user_id = new.user_id
    AND created_at > now() - interval '1 minute';

  IF recent_count >= 4
    OR full_text ~ '(fuck|shit|bitch|bastard|asshole|dick|pussy|cunt|motherfucker|idiot|stupid|lootia|looting|fraud|cheater|scam bast)'
    OR digits_only ~ '[0-9]{10,}'
    OR full_text ~ '(https?://|www\.)'
    OR full_text ~ '\.(com|net|org|in|co|xyz|info|link|bio)([^a-z]|$)'
    OR (new.note IS NOT NULL AND char_length(btrim(new.note)) < 4)
  THEN
    new.status := 'pending';
    new.moderation_source := 'flagged';
  ELSE
    new.status := 'approved';
    new.moderation_source := 'auto';
  END IF;

  RETURN new;
END;
$function$;

CREATE OR REPLACE FUNCTION public.handle_review_report()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  report_count integer;
BEGIN
  SELECT count(*) INTO report_count
  FROM public.review_reports
  WHERE review_id = new.review_id;

  IF report_count >= 2 THEN
    UPDATE public.daily_food_reviews
    SET status = 'pending'
    WHERE id = new.review_id
      AND status = 'approved';
  END IF;

  RETURN new;
END;
$function$;

CREATE OR REPLACE FUNCTION public.admin_approve_reviews(review_ids uuid[])
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  approved_count integer;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Not authorized' USING ERRCODE = '42501';
  END IF;

  UPDATE public.daily_food_reviews
  SET status = 'approved'
  WHERE id = ANY(review_ids)
    AND status <> 'approved';

  GET DIAGNOSTICS approved_count = ROW_COUNT;
  RETURN approved_count;
END;
$function$;

DROP TRIGGER IF EXISTS moderate_new_review_trigger ON public.daily_food_reviews;
CREATE TRIGGER moderate_new_review_trigger
BEFORE INSERT ON public.daily_food_reviews
FOR EACH ROW EXECUTE FUNCTION public.moderate_new_review();

DROP TRIGGER IF EXISTS handle_review_report_trigger ON public.review_reports;
CREATE TRIGGER handle_review_report_trigger
AFTER INSERT ON public.review_reports
FOR EACH ROW EXECUTE FUNCTION public.handle_review_report();

DROP POLICY IF EXISTS "Signed-in users can submit reviews" ON public.daily_food_reviews;
CREATE POLICY "Signed-in users can submit reviews"
ON public.daily_food_reviews FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() = user_id
  AND status IN ('pending', 'approved')
  AND NOT is_blocked_user(auth.uid())
  AND created_at >= (now() - interval '00:05:00')
  AND created_at <= (now() + interval '00:01:00')
);

REVOKE EXECUTE ON FUNCTION public.moderate_new_review() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.handle_review_report() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.admin_approve_reviews(uuid[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_approve_reviews(uuid[]) TO authenticated;
