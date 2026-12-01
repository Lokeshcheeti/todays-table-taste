/*
# Harden admin helper functions

1. Plain-English summary
   The admin dashboard uses small helper functions in the database (approve/reject
   reviews, count users, block/unblock users, and two admin/blocked checks). They
   were readable (callable) by every signed-in user through the public API. Each
   function already checks admin permission inside, so no data was exposed, but
   the check functions could be probed by anyone. This change removes the public
   callability so only the database's own rules and the admin can use them.

2. Functions changed (recreated identically, permissions tightened)
   - `public.is_admin()` — used by row-level security policies; stays callable
     where needed internally, EXECUTE revoked from public/anon/authenticated.
   - `public.is_blocked_user(target_user_id uuid)` — used by policies.
   - `public.admin_block_user(target_user_id uuid, block_reason text)`
   - `public.admin_unblock_user(target_user_id uuid)`
   - `public.admin_count_users()`
   - `public.admin_set_review_status(target_review_id uuid, new_status text)`

3. Security changes
   - REVOKE EXECUTE on all six functions from PUBLIC, anon, and authenticated.
   - Because CREATE OR REPLACE preserves existing grants, revocations are applied
     after each function definition.
   - No table, column, or policy changes; RLS remains enabled on all tables.

4. Important notes
   - SECURITY DEFINER is kept: these functions must bypass row-level security to
     manage moderation data, and each retains its internal is_admin() check
     (or is used only from within policies).
   - Re-running this migration is safe.
*/

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
SELECT auth.jwt() ->> 'email' = 'lokeshcheeti6@gmail.com';
$function$;

CREATE OR REPLACE FUNCTION public.is_blocked_user(target_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
SELECT EXISTS (SELECT 1 FROM public.blocked_users WHERE user_id = target_user_id);
$function$;

CREATE OR REPLACE FUNCTION public.admin_block_user(target_user_id uuid, block_reason text DEFAULT NULL::text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Not authorized' USING ERRCODE = '42501';
  END IF;
  INSERT INTO public.blocked_users (user_id, reason)
  VALUES (target_user_id, NULLIF(btrim(block_reason), ''))
  ON CONFLICT (user_id) DO UPDATE
  SET reason = EXCLUDED.reason, blocked_at = now();
END;
$function$;

CREATE OR REPLACE FUNCTION public.admin_unblock_user(target_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Not authorized' USING ERRCODE = '42501';
  END IF;
  DELETE FROM public.blocked_users WHERE user_id = target_user_id;
END;
$function$;

CREATE OR REPLACE FUNCTION public.admin_count_users()
RETURNS integer
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Not authorized' USING ERRCODE = '42501';
  END IF;
  RETURN (SELECT count(*)::integer FROM auth.users);
END;
$function$;

CREATE OR REPLACE FUNCTION public.admin_set_review_status(target_review_id uuid, new_status text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Not authorized' USING ERRCODE = '42501';
  END IF;
  IF new_status NOT IN ('pending', 'approved', 'rejected') THEN
    RAISE EXCEPTION 'Invalid status';
  END IF;
  UPDATE public.daily_food_reviews SET status = new_status WHERE id = target_review_id;
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.is_admin() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.is_blocked_user(uuid) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.admin_block_user(uuid, text) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.admin_unblock_user(uuid) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.admin_count_users() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.admin_set_review_status(uuid, text) FROM PUBLIC, anon, authenticated;
