import { QueryClient } from "@tanstack/react-query";
import {
  createMemoryHistory,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { routeTree } from "@/routeTree.gen";

async function renderAt(path: string) {
  const history = createMemoryHistory({ initialEntries: [path] });
  const router = createRouter({
    routeTree,
    history,
    context: { queryClient: new QueryClient() },
  });
  render(<RouterProvider router={router} />);
  return router;
}

const pages = ["/admin", "/login", "/privacy", "/terms", "/guidelines", "/contact"];

describe("Back button navigation", () => {
  for (const path of pages) {
    it(`shows the back button on ${path} and goes home when opened directly`, async () => {
      const router = await renderAt(path);

      const button = await screen.findByRole("button", { name: "Back to Home" });
      expect(button).toBeVisible();

      await userEvent.click(button);

      await waitFor(() => {
        expect(router.state.location.pathname).toBe("/");
      });
    });
  }

  it("uses browser history when the user navigated from inside the app", async () => {
    const history = createMemoryHistory({ initialEntries: ["/"] });
    const router = createRouter({
      routeTree,
      history,
      context: { queryClient: new QueryClient() },
    });
    render(<RouterProvider router={router} />);

    const backSpy = vi.spyOn(router.history, "back").mockImplementation(() => {});

    await router.navigate({ to: "/login" });
    const button = await screen.findByRole("button", { name: "Back to Home" });
    await userEvent.click(button);

    expect(backSpy).toHaveBeenCalled();
    backSpy.mockRestore();
  });
});
