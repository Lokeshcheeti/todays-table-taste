/*
# Restore required execute grants on moderation helpers

1. Plain-English summary
   The previous migration (0006) revoked every role's ability to call the admin
   helper functions. That was too strict: the admin dashboard calls these
   functions from the signed-in admin account, and the database's own
   row-level-security rules internally rely on `is_admin()` and
   `is_blocked_user()` being callable by regular visitors. This migration
   restores exactly the grants the app needs. Security is unchanged: every admin
   function keeps its internal is_admin() check, so a non-admin calling it
   fails with "Not authorized".

2. Grants restored
   - `is_admin()` → anon, authenticated (used inside read/moderation policies).
   - `is_blocked_user(uuid)` → anon, authenticated (used inside write policies).
   - `admin_block_user(uuid, text)`, `admin_unblock_user(uuid)`,
     `admin_count_users()`, `admin_set_review_status(uuid, text)` →
     authenticated only (called by the admin dashboard; still admin-checked
     inside, and NOT callable by anonymous visitors).

3. Security changes
   - anon keeps no EXECUTE on the four admin_* functions.
   - No table, column, or policy changes.

4. Notes
   - The remaining linter warnings for these functions are by design: the
     functions are callable but internally verify the admin email on every run.
   - Re-running this migration is safe.
*/

GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.is_blocked_user(uuid) TO anon, authenticated;

GRANT EXECUTE ON FUNCTION public.admin_block_user(uuid, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_unblock_user(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_count_users() TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_set_review_status(uuid, text) TO authenticated;
