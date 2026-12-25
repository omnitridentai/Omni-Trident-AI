// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// Never set ssr.external or resolve.external: the Worker has no runtime module resolution, so
// the build fails. Never add compression (compressPublicAssets, vite-plugin-compression):
// hosting already compresses at the edge.
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { solutions, notes, sectors } from "./src/lib/company-content";
import { projects } from "./src/lib/projects";
import { navigationLinks } from "./src/lib/navigation";

const githubPages = process.env["GITHUB_PAGES"] === "true";

export default defineConfig({
  ...(githubPages ? { vite: { base: "/Omni-Trident-AI/" }, nitro: false } : {}),
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
    ...(githubPages
      ? {
          prerender: {
            enabled: true,
            crawlLinks: false,
            autoSubfolderIndex: true,
            failOnError: true,
            concurrency: 4,
          },
          pages: [
            { path: "/" },
            { path: "/contact" },
            ...navigationLinks.map(({ href }) => ({ path: href })),
            ...solutions.map(({ slug }) => ({ path: `/solutions/${slug}` })),
            ...notes.map(({ slug }) => ({ path: `/perspectives/${slug}` })),
            ...projects.map(({ slug }) => ({ path: `/projects/${slug}` })),
            ...projects.map(({ slug }) => ({ path: `/work/${slug}` })),
            ...sectors.map(({ slug }) => ({ path: `/sectors/${slug}` })),
          ],
        }
      : {}),
  },
});
