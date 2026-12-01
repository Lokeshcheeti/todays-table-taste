# Project memory

## Product intent & audience

- **Today's Taste**: a local food review feed app focused on **Karimnagar**.
- Users can browse today's reviews, search restaurants/dishes, sort by latest or top-rated, see star ratings grouped by restaurant, and submit their own review via a dialog.
- Feed starts empty by default; first user-submitted review seeds it.
- Footer links to legal/info pages: Privacy Policy, Terms of Service, Community Guidelines, Contact Us.

## Brand personality & voice

- Local, community-oriented food discovery vibe.
- Tone is approachable and informal; reviews are user-generated.

## Visual design & UX direction

- Current UI is functional; a Karimnagar-specific redesign is planned.
- Planned redesign directions: **orange + cream theme**, restaurant photos, category filters.
- Core layout components: date header, search box, sort toggle, grouped review list, review-writing dialog, footer with legal/info links.
- Star ratings are a primary visual element.

## Decisions, constraints & rationale

- Framework: **Vite + React**.
- Package manager: **pnpm** chosen over npm due to npm peer-resolution crash.
- Database table `reviews` backs the review feed and write form.
- Security model: public read access; anyone may submit; rules prevent backdating/tampering.
- **Privacy Policy** content: collects only name, review, rating, photo; stored in Supabase; never sells or shares data; covers deletion and contact email.
- **Terms of Service** content: reviews are user opinions; Today's Taste is only a platform; doesn't own restaurants or guarantee food quality; user is fully responsible for their review; platform may delete any review without notice.
- **Community Guidelines**: honesty rules, prohibited content (fake reviews, attacks, spam), reporting, consequences.
- **Contact Us**: email button to lokeshcheeti6@gmail.com with common contact reasons.
- Build, tests, and database security checks all passing.

## Open questions & assumptions

- Assumption: a dev server auto-runs in the environment and serves the live preview.
- Assumption: reviews table schema matches what the app reads/writes (fields not yet enumerated).
- Unstarted: Karimnagar-specific redesign (orange/cream theme, photos, category filters) — user has not confirmed whether to proceed.
- Unknown: whether auth is required to submit reviews or "anyone" means truly anonymous writes.