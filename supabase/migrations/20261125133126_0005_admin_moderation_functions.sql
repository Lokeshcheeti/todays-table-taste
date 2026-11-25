/*
# Admin moderation RPCs

The status column on daily_food_reviews is not writable by clients (column grants
exclude it), and blocked_users has no client INSERT grant, so the admin dashboard
performs privileged actions through these security-definer functions. Each one
re-checks is_admin() internally, so a non-admin session can never call them.

- admin_set_review_status: approve / reject / re-pend a review.
- admin_block_user: block a diner from posting (upsert on user id).
- admin_unblock_user: lift a block.
- admin_count_users: total registered accounts, for the dashboard stat.
*/

CREATE OR REPLACE FUNCTION public.admin_set_review_status(target_review_id uuid, new_status text)
RETURNS void
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Not authorized' USING ERRCODE = '42501';
  END IF;
  IF new_status NOT IN ('pending', 'approved', 'rejected') THEN
    RAISE EXCEPTION 'Invalid status';
  END IF;
  UPDATE public.daily_food_reviews SET status = new_status WHERE id = target_review_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_block_user(target_user_id uuid, block_reason text DEFAULT NULL)
RETURNS void
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Not authorized' USING ERRCODE = '42501';
  END IF;
  INSERT INTO public.blocked_users (user_id, reason)
  VALUES (target_user_id, NULLIF(btrim(block_reason), ''))
  ON CONFLICT (user_id) DO UPDATE
    SET reason = EXCLUDED.reason, blocked_at = now();
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_unblock_user(target_user_id uuid)
RETURNS void
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Not authorized' USING ERRCODE = '42501';
  END IF;
  DELETE FROM public.blocked_users WHERE user_id = target_user_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_count_users()
RETURNS integer
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Not authorized' USING ERRCODE = '42501';
  END IF;
  RETURN (SELECT count(*)::integer FROM auth.users);
END;
$$;

REVOKE EXECUTE ON FUNCTION
  public.admin_set_review_status(uuid, text),
  public.admin_block_user(uuid, text),
  public.admin_unblock_user(uuid),
  public.admin_count_users()
FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION
  public.admin_set_review_status(uuid, text),
  public.admin_block_user(uuid, text),
  public.admin_unblock_user(uuid),
  public.admin_count_users()
TO authenticated, service_role;
