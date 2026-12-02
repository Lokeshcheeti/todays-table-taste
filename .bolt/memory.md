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

- Current UI is functional; a Karimnagar-specific redesign is planned.
- Planned redesign directions: **orange + cream theme**, restaurant photos, category filters.
- Core layout components: date header, search box, sort toggle, grouped review list, review-writing dialog, footer with legal/info links.
- **Header (top right)**: Login button for customers + small Admin link to `/admin`.
- **Customer login page**: three options — Continue with Google, Email + Password (toggle between Sign in / Create account), Continue as Guest.
- Guest browsing shows a notice: "You're browsing as a guest. Sign in to share your own review." Write-review button redirects guests to login.
- Star ratings are a primary visual element.

## Decisions, constraints & rationale

- Framework: **Vite + React**.
- Package manager: **pnpm** chosen over npm due to npm peer-resolution crash.
- Database table `reviews` backs the review feed and write form.
- **Auth**: Supabase Auth. Public read; only signed-in users may submit reviews. Guest mode = no session, browse-only.
- Google OAuth requires provider enablement in Supabase dashboard + Google Cloud client ID/secret — cannot be enabled from app code; shows fallback error message if not configured.
- Email + password and guest mode work with no extra Supabase setup.
- Security model: rules prevent backdating/tampering; write requires auth.
- **Admin access**: enforced inside database security rules — only `todaystasteofficial@gmail.com` is recognized as admin at `/admin`. Old email (`lokeshcheeti6@gmail.com`) fully removed from live code; old database snapshot kept only as applied-migration history.
- **Official contact/admin email**: `todaystasteofficial@gmail.com` — used on Contact Us page, Footer, and all legal pages (Privacy Policy, Terms of Service, Community Guidelines). No other email appears in the app.
- **Privacy Policy** content: collects only name, review, rating, photo; stored in Supabase; never sells or shares data; covers deletion and contact email.
- **Terms of Service** content: reviews are user opinions; Today's Taste is only a platform; doesn't own restaurants or guarantee food quality; user is fully responsible for their review; platform may delete any review without notice.
- **Community Guidelines**: honesty rules, prohibited content (fake reviews, attacks, spam), reporting, consequences.
- The admin email account (`todaystasteofficial@gmail.com`) must be created once through the app login page (Create account) before admin access works.
- Build, tests, and database security checks all passing.

## Open questions & assumptions

- Assumption: a dev server auto-runs in the environment and serves the live preview.
- Assumption: reviews table schema matches what the app reads/writes (fields not yet enumerated).
- Unstarted: Karimnagar-specific redesign (orange/cream theme, photos, category filters) — user has not confirmed whether to proceed.
- Unknown: whether Google OAuth provider has been enabled in Supabase/Google Cloud consoles.
- Unknown: what Admin page (`/admin`) should show or do beyond access control (admin functionality not yet specified).