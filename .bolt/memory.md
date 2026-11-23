# Project memory

## Product intent & audience

- **Today's Taste**: a local food review feed app focused on **Karimnagar**.
- Users can browse today's reviews, search restaurants/dishes, sort by latest or top-rated, see star ratings grouped by restaurant, and submit their own review via a dialog.
- Feed starts empty by default; first user-submitted review seeds it.

## Brand personality & voice

- Local, community-oriented food discovery vibe.
- Tone is approachable and informal; reviews are user-generated.

## Visual design & UX direction

- Current UI is functional; a Karimnagar-specific redesign is planned.
- Planned redesign directions: **orange + cream theme**, restaurant photos, category filters.
- Core layout components inferred: date header, search box, sort toggle (latest/top-rated), grouped review list, review-writing dialog.
- Star ratings are a primary visual element.

## Decisions, constraints & rationale

- Framework: **Vite + React**.
- Package manager: **pnpm** chosen over npm due to npm peer-resolution crash; handles peer conflicts more gracefully.
- Database table `reviews` created to back the review feed and write form.
- Security model: public read access to feed; anyone may submit a review; rules prevent backdating/tampering with entries.
- Build, tests, and database security checks all passing.

## Open questions & assumptions

- Assumption: a dev server auto-runs in the environment and serves the live preview.
- Assumption: reviews table schema matches what the app reads/writes (fields not yet enumerated).
- Unstarted: Karimnagar-specific redesign (orange/cream theme, photos, category filters) — user has not confirmed whether to proceed.
- Unknown: whether auth is required to submit reviews or "anyone" means truly anonymous writes.