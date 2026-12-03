# Project memory

## Product intent & audience

- **Today's Taste**: a local food review feed app focused on **Karimnagar**.
- Users can browse today's reviews, search restaurants/dishes, sort by latest or top-rated, see star ratings grouped by restaurant, and submit their own review via a dialog.
- Feed is publicly readable; guests can browse but must sign in to write a review.
- Footer links to legal/info pages: Privacy Policy, Terms of Service, Community Guidelines, Contact Us.

## Brand personality & voice

- Local, community-oriented food discovery vibe.
- Tone is approachable and informal; reviews are user-generated.

## Visual design & UX direction

- Current UI is functional; a Karimnagar-specific redesign is planned (orange + cream theme, restaurant photos, category filters).
- Core layout components: date header, search box, sort toggle, grouped review list, review-writing dialog, footer with legal/info links.
- **Header (top right)**: Login button for customers + small Admin link to `/admin`.
- **Customer login page**: three options — Continue with Google, Email + Password (Sign in / Create account toggle), Continue as Guest.
- Guest browsing shows a notice: "You're browsing as a guest. Sign in to share your own review." Write-review button redirects guests to login.
- Star ratings are a primary visual element.
- **Navigation pattern (established)**: every page — admin sign-in, admin dashboard, admin access-denied/error, login/signup, all legal pages, and error screens — has a small "< Back to Home" button top-left with arrow, identical style, mobile-visible. No separate Restaurant Detail or Write Review pages exist (review = home-page dialog; restaurant details = grouped cards).

## Decisions, constraints & rationale

- Framework: **Vite + React**. Package manager: **pnpm** chosen over npm due to npm peer-resolution crash.
- Database table `reviews` backs the review feed and write form.
- **Auth**: Supabase Auth. Public read; only signed-in users may submit reviews. Guest mode = no session, browse-only. Google OAuth needs console setup (falls back to error message if unconfigured); email+password and guest mode need no extra setup.
- **Admin access**: enforced in database security rules — only `todaystasteofficial@gmail.com` recognized as admin at `/admin`; account must be created once via app login (Create account).
- **Official contact/admin email**: `todaystasteofficial@gmail.com` — used on Contact Us, Footer, and all legal pages.
- Legal page content established: Privacy Policy (collects name/review/rating/photo, Supabase storage, no selling/sharing, deletion + contact), Terms (user opinions only, platform disclaimer, deletion rights), Community Guidelines (honesty, prohibited content, reporting, consequences).
- **Moderation: Smart Auto-Approve (live, tested, working)**:
  - Clean reviews auto-approve and publish immediately; check runs in the database so it can't be bypassed via direct API calls.
  - Held to Pending if: abusive-word-list match, phone number (10+ digits), external link (e.g. "www...", ".com"), very short spam (<4 chars taste note), or 5th review by same user within 1 minute.
  - **Report rule**: 2+ reports auto-move a review back to Pending. Reading status inside the same DB statement as the report insert shows stale (pre-trigger) values; test/verify in a separate statement.
  - Admin Pending tab: per-row checkboxes, "Select all", "Bulk approve" (selected only), "Approve all pending". Dashboard shows "Auto-approved" vs "Manually flagged" counts.
- **Back navigation (live)**: back button uses in-app history when the user came from inside the app, otherwise goes to Home (`/`); admin sign-in always has an escape to Home. After login, the login page is replaced in browser history so browser-back never lands on a blank/stuck screen.
- Build, tests, and database security checks all passing.

## Open questions & assumptions

- Assumption: a dev server auto-runs in the environment and serves the live preview.
- Assumption: reviews table schema matches what the app reads/writes (fields not yet enumerated).
- Unstarted: Karimnagar-specific redesign (orange/cream theme, photos, category filters) — user has not confirmed whether to proceed.
- Unknown: whether Google OAuth provider has been enabled in Supabase/Google Cloud consoles.
- Unknown: what Admin page (`/admin`) should show or do beyond access control and moderation tooling.