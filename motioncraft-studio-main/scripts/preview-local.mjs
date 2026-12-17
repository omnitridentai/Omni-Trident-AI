import { spawn, spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

// Keep the normal Lovable/Cloudflare build unchanged. Local Node previews use
// Nitro's existing Node preset and need neither Wrangler nor a cloud account.
const root = fileURLToPath(new URL("../", import.meta.url));
const portFlag = process.argv.indexOf("--port");
const port = portFlag >= 0 ? process.argv[portFlag + 1] : "3000";
if (!port || !/^\d+$/.test(port) || Number(port) < 1 || Number(port) > 65535) {
  throw new Error("Provide a valid local port between 1 and 65535.");
}
try {
  process.loadEnvFile(join(root, ".env"));
} catch {
  /* The app can run without a local env file. */
}
let preset;
try {
  preset = JSON.parse(readFileSync(join(root, ".output/nitro.json"), "utf8")).preset;
} catch {
  /* Build below. */
}
if (preset !== "node-server") {
  const result = spawnSync(
    process.execPath,
    [join(root, "node_modules/vite/bin/vite.js"), "build"],
    {
      cwd: root,
      env: { ...process.env, NITRO_PRESET: "node-server" },
      stdio: "inherit",
    },
  );
  if (result.status !== 0) process.exit(result.status ?? 1);
}
const child = spawn(process.execPath, [join(root, ".output/server/index.mjs")], {
  cwd: root,
  env: { ...process.env, HOST: "127.0.0.1", PORT: port },
  stdio: "inherit",
});
child.on("error", (error) => {
  console.error(error.message);
  process.exit(1);
});
child.on("exit", (code) => process.exit(code ?? 0));
process.on("SIGINT", () => child.kill("SIGINT"));
process.on("SIGTERM", () => child.kill("SIGTERM"));
