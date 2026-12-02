/*
# Update admin email to todaystasteofficial@gmail.com

1. Plain-English summary
   The app's admin check decides who may use the admin dashboard and its
   moderation powers by comparing the signed-in user's email against a fixed
   admin address. That address was a personal email
   (lokeshcheeti6@gmail.com); it is now the official team address
   (todaystasteofficial@gmail.com). This migration rewrites the check so the
   new address is the ONLY admin.

2. Functions changed
   - `public.is_admin()` — recreated with the new admin email. Used by every
     row-level-security policy and admin helper; logic otherwise unchanged.

3. Security changes
   - No policy, grant, or table changes. The admin allowlist shrinks from the
     old personal address to the new official address only.

4. Important notes
   - Execute grants on is_admin() are preserved by CREATE OR REPLACE; no need
     to re-grant.
   - The old personal address no longer grants admin anywhere in the database.
   - Re-running this migration is safe.
*/

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
SELECT auth.jwt() ->> 'email' = 'todaystasteofficial@gmail.com';
$function$;
