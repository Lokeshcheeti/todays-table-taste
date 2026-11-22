# Same-day restaurant food reviews

## What to build
- Replace the starter screen with a usable app for browsing reviews written today and adding a review after a meal.
- Let diners search restaurants, compare dish ratings, and read short taste notes before deciding where to eat.
- Include a compact review form for restaurant, dish, star rating, and an optional note; keep today's reviews distinct from older dates.
- Use persistent storage so diners can see one another's reviews across visits. No sign-in is planned unless requested.

## Design and validation
- Apply the app name and visual direction after the open choices are answered.
- Make the primary browse-and-review flow clear on small screens and desktop.
- Verify the page renders, search/filtering updates results, and a submitted review appears in the current-day feed when storage is available.
- Add route-specific metadata and check the preview/build diagnostics.

## Technical details
- Use the existing TanStack Start index route and design tokens in `src/styles.css`.
- Use Lovable Cloud persistence with public review reads and narrowly scoped public review creation; do not add sign-in or profile data.
- Keep the default feed limited to the current local calendar day and label dates explicitly.