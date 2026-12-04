import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { Loader2, ShieldCheck, Utensils } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { BackButton } from "@/components/BackButton";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/use-auth";
import {
  adminBlockedUsersQueryOptions,
  adminReportsQueryOptions,
  adminReviewsQueryOptions,
  isAdminEmail,
} from "@/lib/admin";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin | Today's Taste" }] }),
  component: AdminPage,
  errorComponent: AdminErrorPage,
});

function AdminErrorPage() {
  const router = useRouter();
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col px-4 py-6 text-center sm:px-6">
      <div className="self-start">
        <BackButton label="Back to Home" />
      </div>
      <div className="mx-auto mt-8 flex flex-col items-center">
        <h1 className="text-2xl font-semibold">Admin dashboard couldn&apos;t load</h1>
        <p className="mt-2 text-sm text-muted-foreground">Please try again in a moment.</p>
        <Button type="button" onClick={() => void router.invalidate()} className="mt-5">
          Try again
        </Button>
      </div>
    </main>
  );
}

function AdminPage() {
  const { session, user, isAdmin, loading } = useAuth();

  if (loading) {
    return (
      <main className="grid min-h-screen place-items-center px-4">
        <Loader2 aria-hidden="true" className="size-6 animate-spin text-muted-foreground" />
      </main>
    );
  }

  if (!session || !user) {
    return <AdminLogin />;
  }

  if (!isAdmin) {
    return (
      <main className="mx-auto flex min-h-screen max-w-md flex-col px-4 py-6 sm:px-6">
        <div className="self-start">
          <BackButton label="Back to Home" />
        </div>
        <div className="mx-auto mt-8 flex flex-col items-center text-center">
        <span className="grid size-12 place-items-center rounded-md bg-destructive/10 text-destructive">
          <ShieldCheck aria-hidden="true" className="size-6" />
        </span>
        <h1 className="mt-4 text-2xl font-semibold">Admin access only</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          This account doesn&apos;t have permission to view the admin dashboard.
        </p>
        <Button asChild variant="outline" className="mt-5">
          <a href="/">Back to reviews</a>
        </Button>
        </div>
      </main>
    );
  }

  return <AdminDashboard />;
}

function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const { error: err } = await supabase.auth.signInWithPassword({ email, password });
      if (err) throw err;
    } catch {
      setError("Sign in failed. Check the email and password.");
      setBusy(false);
    }
  };

  return (
    <main className="mx-auto w-full max-w-md px-4 py-6 sm:px-6">
      <div className="self-start">
        <BackButton label="Back to Home" />
      </div>
      <div className="mt-4 mb-8 flex flex-col items-center text-center">
        <span className="grid size-12 place-items-center rounded-md bg-primary text-primary-foreground">
          <Utensils aria-hidden="true" className="size-6" />
        </span>
        <h1 className="mt-4 text-2xl font-semibold">Admin sign in</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Email and password only. No signup, no Google.
        </p>
      </div>
      <form onSubmit={submit} className="space-y-4 rounded-md border border-border bg-card p-5 sm:p-6">
        <div className="space-y-2">
          <Label htmlFor="admin-email">Email</Label>
          <Input
            id="admin-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="admin@example.com"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="admin-password">Password</Label>
          <Input
            id="admin-password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Your password"
          />
        </div>
        {error && <p role="alert" className="text-sm font-medium text-destructive">{error}</p>}
        <Button type="submit" className="w-full" disabled={busy}>
          {busy ? "Signing in…" : "Sign in"}
        </Button>
      </form>
    </main>
  );
}

function AdminDashboard() {
  const queryClient = useQueryClient();
  const reviewsQuery = useQuery(adminReviewsQueryOptions);
  const blockedQuery = useQuery(adminBlockedUsersQueryOptions);
  const reportsQuery = useQuery(adminReportsQueryOptions);
  const [tab, setTab] = useState<"pending" | "all" | "reports" | "restaurants" | "blocked">("pending");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  if (reviewsQuery.isLoading || blockedQuery.isLoading || reportsQuery.isLoading) {
    return (
      <main className="grid min-h-screen place-items-center px-4">
        <Loader2 aria-hidden="true" className="size-6 animate-spin text-muted-foreground" />
      </main>
    );
  }

  if (reviewsQuery.isError || blockedQuery.isError || reportsQuery.isError) {
    return <AdminErrorPage />;
  }

  const reviews = reviewsQuery.data ?? [];
  const blocked = blockedQuery.data ?? [];
  const reports = reportsQuery.data ?? [];

  const invalidateAll = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["admin-reviews"] }),
      queryClient.invalidateQueries({ queryKey: ["admin-blocked-users"] }),
      queryClient.invalidateQueries({ queryKey: ["admin-reports"] }),
      queryClient.invalidateQueries({ queryKey: ["daily-food-reviews"] }),
    ]);
  };

  const setReviewStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase.rpc("admin_set_review_status", {
        target_review_id: id,
        new_status: status,
      });
      if (error) throw error;
    },
    onSuccess: invalidateAll,
    onError: () => toast.error("Couldn't update that review."),
  });

  const deleteReview = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("daily_food_reviews").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: invalidateAll,
    onError: () => toast.error("Couldn't delete that review."),
  });

  const totalUsers = useQuery({
    queryKey: ["admin-user-count"],
    queryFn: async (): Promise<number> => {
      const { data, error } = await supabase.rpc("admin_count_users");
      if (error) throw new Error(error.message);
      return typeof data === "number" ? data : 0;
    },
  });

  const bulkApprove = useMutation({
    mutationFn: async (ids: string[]) => {
      if (ids.length === 0) return 0;
      const { data, error } = await supabase.rpc("admin_approve_reviews", {
        review_ids: ids,
      });
      if (error) throw error;
      return typeof data === "number" ? data : 0;
    },
    onSuccess: (count) => {
      setSelectedIds(new Set());
      void invalidateAll();
      toast.success(count === 1 ? "1 review approved." : `${count} reviews approved.`);
    },
    onError: () => toast.error("Couldn't approve the selected reviews."),
  });

  const pending = reviews.filter((review) => review.status === "pending");
  const visible = tab === "pending" ? pending : reviews;
  const approvedAuto = reviews.filter(
    (review) => review.status === "approved" && review.moderation_source !== "flagged",
  ).length;
  const flagged = reviews.filter((review) => review.moderation_source === "flagged").length;
  const pendingTableActive = tab === "pending" || tab === "all";
  const allVisibleSelected = visible.length > 0 && visible.every((review) => selectedIds.has(review.id));

  const toggleSelected = (id: string, checked: boolean) => {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  };

  const toggleAllVisible = (checked: boolean) => {
    setSelectedIds((current) => {
      const next = new Set(current);
      for (const review of visible) {
        if (checked) next.add(review.id);
        else next.delete(review.id);
      }
      return next;
    });
  };

  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-16 pt-6 sm:px-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <BackButton label="Back to Home" />
          <div>
            <h1 className="text-2xl font-semibold sm:text-3xl">Admin dashboard</h1>
            <p className="mt-1 text-sm text-muted-foreground">Moderate reviews, restaurants, and users.</p>
          </div>
        </div>
        <Button asChild variant="outline" size="sm">
          <a href="/">Back to reviews</a>
        </Button>
      </div>

      <section className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <StatCard label="Total reviews" value={reviews.length} />
        <StatCard label="Total users" value={totalUsers.data ?? 0} />
        <StatCard label="Pending reviews" value={pending.length} />
        <StatCard label="Reports" value={reports.length} />
        <StatCard label="Auto-approved" value={approvedAuto} />
        <StatCard label="Manually flagged" value={flagged} />
      </section>

      <Tabs value={tab} onValueChange={(value) => setTab(value as typeof tab)} className="mt-8">
        <TabsList className="flex-wrap">
          <TabsTrigger value="pending">Pending</TabsTrigger>
          <TabsTrigger value="all">All reviews</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
          <TabsTrigger value="restaurants">Restaurants</TabsTrigger>
          <TabsTrigger value="blocked">Blocked users</TabsTrigger>
        </TabsList>
      </Tabs>

      <section className="mt-5">
        {pendingTableActive && (
          <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">
              {selectedIds.size} selected
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={visible.length === 0}
                onClick={() => toggleAllVisible(!allVisibleSelected)}
              >
                {allVisibleSelected ? "Unselect all" : "Select all"}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={selectedIds.size === 0 || bulkApprove.isPending}
                onClick={() => bulkApprove.mutate(Array.from(selectedIds))}
              >
                {bulkApprove.isPending ? "Approving…" : `Bulk approve (${selectedIds.size})`}
              </Button>
              <Button
                type="button"
                size="sm"
                disabled={pending.length === 0 || bulkApprove.isPending}
                onClick={() => {
                  setSelectedIds(new Set(pending.map((review) => review.id)));
                  bulkApprove.mutate(pending.map((review) => review.id));
                }}
              >
                {bulkApprove.isPending ? "Approving…" : "Approve all pending"}
              </Button>
            </div>
          </div>
        )}
        {(tab === "pending" || tab === "all") && (
          <div className="overflow-x-auto rounded-md border border-border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-10">
                    <Checkbox
                      aria-label="Select all visible reviews"
                      checked={visible.length > 0 && allVisibleSelected}
                      onCheckedChange={(checked) => toggleAllVisible(checked === true)}
                      disabled={visible.length === 0}
                    />
                  </TableHead>
                  <TableHead>Review</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visible.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="py-8 text-center text-sm text-muted-foreground">
                      {tab === "pending" ? "Nothing waiting for review." : "No reviews yet."}
                    </TableCell>
                  </TableRow>
                ) : (
                  visible.map((review) => (
                    <TableRow key={review.id}>
                      <TableCell>
                        <Checkbox
                          aria-label={`Select review for ${review.dish_name}`}
                          checked={selectedIds.has(review.id)}
                          onCheckedChange={(checked) => toggleSelected(review.id, checked === true)}
                        />
                      </TableCell>
                      <TableCell>
                        <p className="font-medium">
                          {review.dish_name}
                          <span className="text-muted-foreground"> · {review.restaurant_name}</span>
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {review.rating}/5 · {review.reviewer_name ?? "Anonymous"} ·{" "}
                          {new Date(review.created_at).toLocaleString("en-US", {
                            month: "short",
                            day: "numeric",
                            hour: "numeric",
                            minute: "2-digit",
                          })}
                        </p>
                        {review.note && <p className="mt-1 text-xs">{review.note}</p>}
                      </TableCell>
                      <TableCell>
                        <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                          {review.status}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex flex-wrap justify-end gap-2">
                          {review.status !== "approved" && (
                            <Button
                              type="button"
                              size="sm"
                              disabled={setReviewStatus.isPending}
                              onClick={() =>
                                setReviewStatus.mutate({ id: review.id, status: "approved" })
                              }
                            >
                              Approve
                            </Button>
                          )}
                          {review.status !== "rejected" && (
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              disabled={setReviewStatus.isPending}
                              onClick={() =>
                                setReviewStatus.mutate({ id: review.id, status: "rejected" })
                              }
                            >
                              Reject
                            </Button>
                          )}
                          <Button
                            type="button"
                            size="sm"
                            variant="destructive"
                            disabled={deleteReview.isPending}
                            onClick={() => deleteReview.mutate(review.id)}
                          >
                            Delete
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        )}

        {tab === "reports" && <ReportsTab onDone={invalidateAll} />}
        {tab === "restaurants" && <RestaurantsTab />}
        {tab === "blocked" && <BlockedTab onDone={invalidateAll} />}
      </section>
    </main>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-md border border-border bg-card px-4 py-4">
      <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-semibold tabular-nums">{value}</p>
    </div>
  );
}

function ReportsTab({ onDone }: { onDone: () => Promise<void> }) {
  const { data: reports } = useQuery(adminReportsQueryOptions);

  return (
    <div className="overflow-x-auto rounded-md border border-border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Reason</TableHead>
            <TableHead>Review</TableHead>
            <TableHead>Filed</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {reports.length === 0 ? (
            <TableRow>
              <TableCell colSpan={3} className="py-8 text-center text-sm text-muted-foreground">
                No reports yet.
              </TableCell>
            </TableRow>
          ) : (
            reports.map((report) => (
              <TableRow key={report.id}>
                <TableCell className="max-w-72 break-words">{report.reason}</TableCell>
                <TableCell>
                  <code className="text-xs">{report.review_id.slice(0, 8)}</code>
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">
                  {new Date(report.created_at).toLocaleDateString()}
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}

function RestaurantsTab() {
  const queryClient = useQueryClient();
  const restaurantsQuery = useQuery({
    queryKey: ["restaurants"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("restaurants")
        .select("id, name, created_at")
        .order("name");
      if (error) throw new Error(error.message);
      return data ?? [];
    },
  });

  if (restaurantsQuery.isLoading) {
    return <p className="px-4 py-6 text-sm text-muted-foreground">Loading restaurants…</p>;
  }
  if (restaurantsQuery.isError) {
    return <p className="px-4 py-6 text-sm text-destructive">Couldn't load restaurants.</p>;
  }
  const restaurants = restaurantsQuery.data ?? [];
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const addRestaurant = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const { error: err } = await supabase.from("restaurants").insert({ name: name.trim() });
      if (err) throw err;
      setName("");
      await queryClient.invalidateQueries({ queryKey: ["restaurants"] });
      toast.success("Restaurant added.");
    } catch {
      setError("Couldn't add that restaurant — it may already exist.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <form
        onSubmit={addRestaurant}
        className="flex flex-col gap-3 rounded-md border border-border bg-card p-4 sm:flex-row sm:items-end"
      >
        <div className="flex-1 space-y-2">
          <Label htmlFor="restaurant-name-input">Add a restaurant</Label>
          <Input
            id="restaurant-name-input"
            value={name}
            maxLength={120}
            required
            onChange={(event) => setName(event.target.value)}
            placeholder="Restaurant name"
          />
        </div>
        <Button type="submit" disabled={busy} className="shrink-0">
          {busy ? "Adding…" : "Add restaurant"}
        </Button>
      </form>
      {error && <p role="alert" className="text-sm font-medium text-destructive">{error}</p>}
      <ul className="divide-y divide-border rounded-md border border-border bg-card">
        {restaurants.map((restaurant) => (
          <li key={restaurant.id} className="px-4 py-3 text-sm font-medium">
            {restaurant.name}
          </li>
        ))}
      </ul>
    </div>
  );
}

function BlockedTab({ onDone }: { onDone: () => Promise<void> }) {
  const blockedQuery = useQuery(adminBlockedUsersQueryOptions);
  const reviewsQuery = useQuery(adminReviewsQueryOptions);
  const [userId, setUserId] = useState("");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);

  if (blockedQuery.isLoading || reviewsQuery.isLoading) {
    return <p className="px-4 py-6 text-sm text-muted-foreground">Loading…</p>;
  }
  const blocked = blockedQuery.data ?? [];
  const reviews = reviewsQuery.data ?? [];

  const reviewerOptions = Array.from(
    new Map(
      reviews
        .filter((review) => review.user_id)
        .map((review) => [review.user_id, review.reviewer_name ?? review.user_id!.slice(0, 8)]),
    ).entries(),
  );

  const blockUser = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    try {
      const { error } = await supabase.rpc("admin_block_user", {
        target_user_id: userId,
        block_reason: reason,
      });
      if (error) throw error;
      setUserId("");
      setReason("");
      await onDone();
      toast.success("User blocked.");
    } catch {
      toast.error("Couldn't block that user.");
    } finally {
      setBusy(false);
    }
  };

  const unblockUser = async (id: string) => {
    try {
      const { error } = await supabase.rpc("admin_unblock_user", { target_user_id: id });
      if (error) throw error;
      await onDone();
      toast.success("User unblocked.");
    } catch {
      toast.error("Couldn't unblock that user.");
    }
  };

  return (
    <div className="space-y-5">
      <form onSubmit={blockUser} className="space-y-4 rounded-md border border-border bg-card p-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="block-user-id">User to block</Label>
            <select
              id="block-user-id"
              value={userId}
              onChange={(event) => setUserId(event.target.value)}
              required
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              <option value="">Choose a user…</option>
              {reviewerOptions.map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="block-reason">Reason (optional)</Label>
            <Textarea
              id="block-reason"
              value={reason}
              maxLength={500}
              rows={2}
              onChange={(event) => setReason(event.target.value)}
              placeholder="Why is this user being blocked?"
            />
          </div>
        </div>
        <Button type="submit" disabled={busy || !userId} variant="destructive">
          {busy ? "Blocking…" : "Block user"}
        </Button>
      </form>

      <ul className="divide-y divide-border rounded-md border border-border bg-card">
        {blocked.length === 0 ? (
          <li className="px-4 py-6 text-center text-sm text-muted-foreground">
            No blocked users.
          </li>
        ) : (
          blocked.map((row) => (
            <li key={row.user_id} className="flex items-center justify-between gap-3 px-4 py-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{row.user_id.slice(0, 8)}…</p>
                {row.reason && (
                  <p className="truncate text-xs text-muted-foreground">{row.reason}</p>
                )}
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => void unblockUser(row.user_id)}
              >
                Unblock
              </Button>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
