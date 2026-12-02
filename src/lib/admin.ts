import { queryOptions } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";
import { ADMIN_EMAIL } from "@/lib/reviews";

export type AdminReview = {
  id: string;
  restaurant_name: string;
  dish_name: string;
  rating: number;
  note: string | null;
  reviewer_name: string | null;
  user_id: string | null;
  status: string;
  moderation_source: string | null;
  created_at: string;
};

export type RestaurantRow = {
  id: string;
  name: string;
  created_at: string;
};

export type BlockedUserRow = {
  user_id: string;
  reason: string | null;
  blocked_at: string;
};

export type ReportRow = {
  id: string;
  review_id: string;
  reason: string;
  reported_by: string | null;
  created_at: string;
};

export const isAdminEmail = (email: string | null | undefined) =>
  email?.trim().toLocaleLowerCase() === ADMIN_EMAIL;

export const adminReviewsQueryOptions = queryOptions({
  queryKey: ["admin-reviews"],
  queryFn: async (): Promise<AdminReview[]> => {
    const { data, error } = await supabase
      .from("daily_food_reviews")
      .select(
        "id, restaurant_name, dish_name, rating, note, reviewer_name, user_id, status, moderation_source, created_at",
      )
      .order("created_at", { ascending: false })
      .limit(500);
    if (error) throw new Error(error.message);
    return data ?? [];
  },
});

export const adminBlockedUsersQueryOptions = queryOptions({
  queryKey: ["admin-blocked-users"],
  queryFn: async (): Promise<BlockedUserRow[]> => {
    const { data, error } = await supabase
      .from("blocked_users")
      .select("user_id, reason, blocked_at")
      .order("blocked_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data ?? [];
  },
});

export const adminReportsQueryOptions = queryOptions({
  queryKey: ["admin-reports"],
  queryFn: async (): Promise<ReportRow[]> => {
    const { data, error } = await supabase
      .from("review_reports")
      .select("id, review_id, reason, reported_by, created_at")
      .order("created_at", { ascending: false })
      .limit(500);
    if (error) throw new Error(error.message);
    return data ?? [];
  },
});
