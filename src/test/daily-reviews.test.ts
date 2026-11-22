import { describe, expect, it } from "vitest";

import { getLocalDayWindow, isReviewFromLocalDay } from "@/lib/reviews";

describe("daily food reviews", () => {
  it("includes reviews from the selected day and excludes the next day", () => {
    const selectedDay = new Date(2026, 10, 22, 12, 0, 0);
    const { start, end } = getLocalDayWindow(selectedDay);

    expect(start.getTime()).toBe(new Date(2026, 10, 22, 0, 0, 0).getTime());
    expect(end.getTime()).toBe(new Date(2026, 10, 23, 0, 0, 0).getTime());
    expect(isReviewFromLocalDay(new Date(2026, 10, 22, 23, 59, 59), selectedDay)).toBe(true);
    expect(isReviewFromLocalDay(end, selectedDay)).toBe(false);
  });
});