import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";
import { navigationLinks } from "@/lib/navigation";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it.each([
    ...navigationLinks.map((link) => link.href),
    "/contact",
    "/work/qjmotor",
    "/sectors/healthcare",
    "/sectors/enterprise",
    "/sectors/mobility-spaces",
    "/sectors/public-sector",
  ])("resolves %s to its own page", (path) => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    const matchedRoute = router.matchRoutes(path).at(-1);
    expect(matchedRoute).toBeDefined();
    expect(matchedRoute?.routeId).not.toBe(rootRouteId);
    expect(matchedRoute?.routeId).not.toBe("/");
  });

  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });
});
