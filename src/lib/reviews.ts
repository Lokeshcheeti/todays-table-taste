import { queryOptions } from "@tanstack/react-query";
import { z } from "zod";

import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export type DailyFoodReview = Tables<"daily_food_reviews">;
export type Restaurant = Tables<"restaurants">;

export const ADMIN_EMAIL = "todaystasteofficial@gmail.com";

export const reviewSchema = z.object({
  restaurantName: z
    .string()
    .trim()
    .min(1, "Add the restaurant name.")
    .max(120, "Restaurant names can be up to 120 characters."),
  dishName: z
    .string()
    .trim()
    .min(1, "Add the dish name.")
    .max(120, "Dish names can be up to 120 characters."),
  rating: z.number().int().min(1, "Choose a taste rating.").max(5),
  reviewerName: z
    .string()
    .trim()
    .max(60, "Names can be up to 60 characters.")
    .transform((name) => (name.length > 0 ? name : null)),
  confirmed: z.literal(true, {
    errorMap: () => ({ message: "Please confirm this is your honest opinion." }),
  }),
  note: z
    .string()
    .trim()
    .max(500, "Notes can be up to 500 characters.")
    .transform((note) => (note.length > 0 ? note : null)),
});

export function getLocalDayWindow(day: Date = new Date()) {
  const start = new Date(day.getFullYear(), day.getMonth(), day.getDate());
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  return { start, end };
}

export function isReviewFromLocalDay(createdAt: string | Date, day: Date = new Date()) {
  const timestamp = new Date(createdAt).getTime();
  const { start, end } = getLocalDayWindow(day);
  return timestamp >= start.getTime() && timestamp < end.getTime();
}

export function dailyReviewsQueryOptions(day: Date = new Date()) {
  const { start, end } = getLocalDayWindow(day);
  const startIso = start.toISOString();
  const endIso = end.toISOString();

  return queryOptions({
    queryKey: ["daily-food-reviews", startIso],
    queryFn: async (): Promise<DailyFoodReview[]> => {
      const { data, error } = await supabase
        .from("daily_food_reviews")
        .select("id, restaurant_name, dish_name, rating, note, reviewer_name, photo_url, photo_path, created_at, status, user_id")
        .eq("status", "approved")
        .gte("created_at", startIso)
        .lt("created_at", endIso)
        .order("created_at", { ascending: false })
        .limit(1000);

      if (error) throw new Error(error.message);
      return (data ?? []).filter((review) => isReviewFromLocalDay(review.created_at, day));
    },
  });
}

export const restaurantsQueryOptions = queryOptions({
  queryKey: ["restaurants"],
  queryFn: async (): Promise<Restaurant[]> => {
    const { data, error } = await supabase
      .from("restaurants")
      .select("id, name, created_at")
      .order("name", { ascending: true });
    if (error) throw new Error(error.message);
    return data ?? [];
  },
});
