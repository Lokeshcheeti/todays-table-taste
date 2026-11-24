import { useMemo, useState, type FormEvent } from "react";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { CalendarDays, Search, Star, Utensils } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { DailyFoodReview, dailyReviewsQueryOptions, reviewSchema } from "@/lib/reviews";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Today's Taste | Food reviews from today" },
      {
        name: "description",
        content: "Check today's restaurant dish ratings and taste notes from fellow diners.",
      },
      { property: "og:title", content: "Today's Taste | Food reviews from today" },
      {
        property: "og:description",
        content: "Check today's restaurant dish ratings and taste notes from fellow diners.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) =>
    context.queryClient.ensureQueryData(dailyReviewsQueryOptions()),
  component: Index,
  errorComponent: ReviewPageError,
});

type FeedSort = "recent" | "top";

type RestaurantGroup = {
  key: string;
  name: string;
  reviews: DailyFoodReview[];
  average: number;
};

function Index() {
  const { data: reviews } = useSuspenseQuery(dailyReviewsQueryOptions());
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<FeedSort>("recent");
  const [reviewOpen, setReviewOpen] = useState(false);
  const [form, setForm] = useState({ restaurantName: "", dishName: "", rating: 0, reviewerName: "", note: "" });
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const groups = useMemo(() => groupReviews(reviews, search, sort), [reviews, search, sort]);
  const todayLabel = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(new Date());

  const submitReview = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError("");

    const result = reviewSchema.safeParse(form);
    if (!result.success) {
      setFormError(result.error.issues[0]?.message ?? "Check your review details and try again.");
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await supabase.from("daily_food_reviews").insert({
        restaurant_name: result.data.restaurantName,
        dish_name: result.data.dishName,
        rating: result.data.rating,
        reviewer_name: result.data.reviewerName,
        note: result.data.note,
      });

      if (error) throw error;

      await queryClient.invalidateQueries({ queryKey: ["daily-food-reviews"] });
      setReviewOpen(false);
      setForm({ restaurantName: "", dishName: "", rating: 0, reviewerName: "", note: "" });
      toast.success("Your review is on today's list.");
    } catch {
      setFormError("We couldn't save your review. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur-sm">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link to="/" className="flex min-w-0 items-center gap-3 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <span className="grid size-10 shrink-0 place-items-center rounded-md bg-primary text-primary-foreground">
              <Utensils aria-hidden="true" className="size-5" />
            </span>
            <span className="truncate text-base font-semibold">Today's Taste</span>
          </Link>
          <div className="hidden items-center gap-2 text-sm text-muted-foreground sm:flex">
            <CalendarDays aria-hidden="true" className="size-4" />
            <span>{todayLabel}</span>
          </div>
          <Button type="button" onClick={() => setReviewOpen(true)} className="shrink-0">
            <Star aria-hidden="true" />
            <span>Write a review</span>
          </Button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 pb-16 pt-8 sm:px-6 sm:pt-11">
        <section className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase text-primary">
              <CalendarDays aria-hidden="true" className="size-4" />
              {todayLabel}
            </p>
            <h1 className="text-3xl font-semibold leading-tight sm:text-4xl">Today's table</h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
              See what diners thought of the food they tried today.
            </p>
          </div>
          <p className="text-sm text-muted-foreground" aria-live="polite">
            <span className="font-semibold text-foreground">{reviews.length}</span>{" "}
            {reviews.length === 1 ? "review today" : "reviews today"}
          </p>
        </section>

        <section aria-label="Today's restaurant reviews">
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-md">
              <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                aria-label="Search restaurants, dishes, and notes"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search restaurants or dishes"
                className="h-11 pl-9"
              />
            </div>
            <div className="inline-flex w-fit items-center gap-1 rounded-md border border-border bg-card p-1" aria-label="Sort reviews">
              <Button
                type="button"
                size="sm"
                variant={sort === "recent" ? "secondary" : "ghost"}
                aria-pressed={sort === "recent"}
                onClick={() => setSort("recent")}
              >
                Latest
              </Button>
              <Button
                type="button"
                size="sm"
                variant={sort === "top" ? "secondary" : "ghost"}
                aria-pressed={sort === "top"}
                onClick={() => setSort("top")}
              >
                Top rated
              </Button>
            </div>
          </div>

          {groups.length > 0 ? (
            <div className="space-y-3">
              {groups.map((group) => (
                <RestaurantCard key={group.key} group={group} />
              ))}
            </div>
          ) : (
            <div className="rounded-md border border-dashed border-border bg-card px-5 py-12 text-center sm:px-10">
              <span className="mx-auto mb-4 grid size-12 place-items-center rounded-md bg-secondary text-secondary-foreground">
                <Utensils aria-hidden="true" className="size-5" />
              </span>
              <h2 className="text-lg font-semibold">
                {search.trim() ? "No matches for that search" : "No reviews yet today"}
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
                {search.trim()
                  ? "Try another restaurant or dish name."
                  : "Be the first to share how your meal tasted."}
              </p>
              {!search.trim() && (
                <Button type="button" onClick={() => setReviewOpen(true)} className="mt-5">
                  <Star aria-hidden="true" />
                  Write the first review
                </Button>
              )}
            </div>
          )}
        </section>
      </main>

      <Dialog open={reviewOpen} onOpenChange={setReviewOpen}>
        <DialogContent className="max-h-[min(90vh,720px)] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>How was your meal?</DialogTitle>
            <DialogDescription>
              Share a quick taste review while it's fresh.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={submitReview} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="restaurant-name">Restaurant</Label>
              <Input
                id="restaurant-name"
                autoComplete="organization"
                maxLength={120}
                value={form.restaurantName}
                onChange={(event) => setForm((current) => ({ ...current, restaurantName: event.target.value }))}
                placeholder="Restaurant name"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dish-name">Dish</Label>
              <Input
                id="dish-name"
                maxLength={120}
                value={form.dishName}
                onChange={(event) => setForm((current) => ({ ...current, dishName: event.target.value }))}
                placeholder="What did you order?"
                required
              />
            </div>
            <fieldset className="space-y-2">
              <legend className="text-sm font-medium">Taste rating</legend>
              <div role="radiogroup" aria-label="Taste rating" className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((rating) => (
                  <Button
                    key={rating}
                    type="button"
                    variant="ghost"
                    size="icon"
                    role="radio"
                    aria-checked={form.rating === rating}
                    aria-label={`${rating} ${rating === 1 ? "star" : "stars"}`}
                    onClick={() => setForm((current) => ({ ...current, rating }))}
                    className="size-11"
                  >
                    <Star
                      aria-hidden="true"
                      className={form.rating >= rating ? "size-6 fill-current text-rating" : "size-6 text-muted-foreground"}
                    />
                  </Button>
                ))}
                <span className="ml-2 text-sm text-muted-foreground">
                  {form.rating > 0 ? `${form.rating} of 5` : "Choose a rating"}
                </span>
              </div>
            </fieldset>
            <div className="space-y-2">
              <Label htmlFor="reviewer-name">Your name</Label>
              <Input
                id="reviewer-name"
                autoComplete="name"
                maxLength={60}
                value={form.reviewerName}
                onChange={(event) => setForm((current) => ({ ...current, reviewerName: event.target.value }))}
                placeholder="e.g. Lokesh"
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-3">
                <Label htmlFor="review-note">Taste note</Label>
                <span className="text-xs text-muted-foreground">Optional · up to 500 characters</span>
              </div>
              <Textarea
                id="review-note"
                maxLength={500}
                value={form.note}
                onChange={(event) => setForm((current) => ({ ...current, note: event.target.value }))}
                placeholder="What stood out about the taste?"
                rows={3}
              />
            </div>
            {formError && <p role="alert" className="text-sm font-medium text-destructive">{formError}</p>}
            <DialogFooter className="gap-2 pt-1">
              <Button type="button" variant="outline" onClick={() => setReviewOpen(false)} disabled={submitting}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                <Star aria-hidden="true" />
                {submitting ? "Saving…" : "Share today's review"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function RestaurantCard({ group }: { group: RestaurantGroup }) {
  return (
    <article className="overflow-hidden rounded-md border border-border bg-card">
      <div className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="min-w-0">
          <h2 className="break-words text-lg font-semibold">{group.name}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {group.reviews.length} {group.reviews.length === 1 ? "dish review" : "dish reviews"} today
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2" aria-label={`Average rating ${group.average.toFixed(1)} out of 5`}>
          <Star aria-hidden="true" className="size-5 fill-current text-rating" />
          <span className="text-xl font-semibold tabular-nums">{group.average.toFixed(1)}</span>
          <span className="text-sm text-muted-foreground">/ 5</span>
        </div>
      </div>
      <div className="divide-y divide-border border-t border-border">
        {group.reviews.map((review) => (
          <div key={review.id} className="grid gap-3 px-4 py-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:px-5">
            <div className="min-w-0">
              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="grid size-9 shrink-0 place-items-center rounded-full bg-secondary text-sm font-semibold text-secondary-foreground"
                >
                  {(review.reviewer_name ?? "?").slice(0, 1).toLocaleUpperCase()}
                </span>
                <div className="min-w-0">
                  <h3 className="break-words font-medium">{review.dish_name}</h3>
                  {review.reviewer_name && (
                    <p className="truncate text-xs text-muted-foreground">Reviewed by {review.reviewer_name}</p>
                  )}
                </div>
              </div>
              {review.note ? (
                <p className="mt-2 break-words text-sm leading-6 text-muted-foreground">{review.note}</p>
              ) : (
                <p className="mt-2 text-sm text-muted-foreground">No taste note added.</p>
              )}
            </div>
            <div className="flex items-center gap-2 sm:justify-end">
              <Stars rating={review.rating} />
              <time dateTime={review.created_at} className="whitespace-nowrap text-xs text-muted-foreground">
                {formatReviewTime(review.created_at)}
              </time>
            </div>
          </div>
        ))}
      </div>
    </article>
  );
}

function Stars({ rating }: { rating: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" role="img" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          key={index}
          aria-hidden="true"
          className={index < rating ? "size-4 fill-current text-rating" : "size-4 text-border"}
        />
      ))}
    </span>
  );
}

function groupReviews(reviews: DailyFoodReview[], search: string, sort: FeedSort): RestaurantGroup[] {
  const term = search.trim().toLocaleLowerCase();
  const filtered = reviews.filter((review) =>
    [review.restaurant_name, review.dish_name, review.note ?? ""].some((value) =>
      value.toLocaleLowerCase().includes(term),
    ),
  );
  const grouped = new Map<string, DailyFoodReview[]>();

  for (const review of filtered) {
    const key = review.restaurant_name.trim().toLocaleLowerCase();
    const existing = grouped.get(key) ?? [];
    existing.push(review);
    grouped.set(key, existing);
  }

  const result = Array.from(grouped.entries()).flatMap(([key, restaurantReviews]) => {
    const firstReview = restaurantReviews[0];
    if (!firstReview) return [];

    const total = restaurantReviews.reduce((sum, review) => sum + review.rating, 0);
    return [{
      key,
      name: firstReview.restaurant_name,
      reviews: restaurantReviews,
      average: total / restaurantReviews.length,
    }];
  });

  return result.sort((left, right) => {
    if (sort === "top") {
      return right.average - left.average || right.reviews.length - left.reviews.length;
    }
    const leftNewest = left.reviews[0]?.created_at ?? "";
    const rightNewest = right.reviews[0]?.created_at ?? "";
    return rightNewest.localeCompare(leftNewest);
  });
}

function formatReviewTime(createdAt: string) {
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(createdAt).getTime()) / 60_000));
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  return `${hours} ${hours === 1 ? "hour" : "hours"} ago`;
}

function ReviewPageError() {
  const router = useRouter();
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center px-4 text-center">
      <h1 className="text-2xl font-semibold">Today's reviews couldn't load</h1>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">Please try again in a moment.</p>
      <Button type="button" onClick={() => void router.invalidate()} className="mt-5">Try again</Button>
    </main>
  );
}