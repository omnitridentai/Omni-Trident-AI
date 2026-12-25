import { spawnSync } from "node:child_process";
import { access, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const root = fileURLToPath(new URL("../", import.meta.url));
const result = spawnSync(process.execPath, [join(root, "node_modules/vite/bin/vite.js"), "build"], {
  cwd: root,
  env: { ...process.env, GITHUB_PAGES: "true" },
  stdio: "inherit",
});
if (result.status !== 0) process.exit(result.status ?? 1);
const output = join(root, "dist/client");
await access(join(output, "index.html"));
await access(join(output, "contact/index.html"));
// Check every detail page before publishing: these routes have no runtime server.
const { solutions, notes, sectors } = await import("../src/lib/company-content.ts");
const { projects } = await import("../src/lib/projects.ts");
const { navigationLinks } = await import("../src/lib/navigation.ts");
for (const { href } of navigationLinks) await access(join(output, href.slice(1), "index.html"));
for (const [section, pages] of [
  ["solutions", solutions],
  ["perspectives", notes],
  ["projects", projects],
  ["work", projects],
  ["sectors", sectors],
]) {
  for (const page of pages) await access(join(output, section, page.slug, "index.html"));
}
await writeFile(join(output, ".nojekyll"), "");
await writeFile(
  join(output, "404.html"),
  `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Page not found | OmniTridentAi</title>
<body style="background:#082d5b;color:#f7f8fa;font:18px system-ui;display:grid;place-content:center;min-height:95vh;text-align:center">
<main><h1>404</h1><p>This page could not be found.</p><a style="color:#d4af37" href="/Omni-Trident-AI/">Return to OmniTridentAi</a></main></body></html>`,
);
