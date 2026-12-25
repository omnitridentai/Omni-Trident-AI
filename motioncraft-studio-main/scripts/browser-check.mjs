import { createRequire } from "node:module";
import { mkdir, readFile } from "node:fs/promises";
import assert from "node:assert/strict";
const require = createRequire(import.meta.url);
let playwright;
try {
  playwright = require("playwright");
} catch {
  playwright = require("C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1123-915-0_26.1123.915.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright");
}
const base = process.env.TEST_URL || "http://127.0.0.1:3000";
const homePath = new URL(base).pathname.replace(/\/$/, "") + "/";
const browser = await playwright.chromium.launch({ channel: "msedge", headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const errors = [];
const failures = [];
let checks = 0;
page.on("pageerror", (e) => errors.push(e.message));
page.on("response", (r) => {
  if (
    r.status() >= 400 &&
    r.url().startsWith(base) &&
    !r.url().includes("not-a-page") &&
    !r.url().includes("not-a-solution")
  )
    failures.push(`${r.status()} ${r.url()}`);
});
const check = (x, label) => {
  assert.ok(x, label);
  checks++;
};
await mkdir("test-results", { recursive: true });
try {
  await page.goto(base, { waitUntil: "networkidle" });
  await page
    .getByRole("status", { name: "Loading OmniTridentAi" })
    .waitFor({ state: "detached", timeout: 15000 });
  await page.waitForTimeout(2300);
  check((await page.locator("h1").count()) === 1, "One home headline");
  check(
    await page.locator(".ota-scene-dark").evaluate((el) => el.complete && el.naturalWidth > 1000),
    "Blue hero art loaded",
  );
  await page.screenshot({ path: "test-results/hero-desktop.png" });
  check(
    await page
      .locator(".ota-hero-scene")
      .evaluate((el) => Math.abs(el.getBoundingClientRect().width - innerWidth) < 2),
    "Seamless full-width hero",
  );
  for (const id of [
    "positioning",
    "architecture",
    "work",
    "sectors",
    "approach",
    "contact",
    "perspectives",
  ])
    check((await page.locator(`#${id}`).count()) === 1, `Original or new section ${id}`);
  check(
    (await page.locator("#sectors .sticky").count()) === 1,
    "Original horizontal sectors retained",
  );
  check(
    (await page.locator("#architecture .sticky").count()) === 1,
    "Original pinned architecture retained",
  );
  check((await page.locator(".marquee-track").count()) === 1, "Original marquee retained");
  check(
    (await page.locator("#work .ota-project-rail > article").count()) === 5,
    "All five source projects are available",
  );
  check(
    (await page.locator(".ota-capability-links a").count()) === 3,
    "Three new capability destinations",
  );
  const workMenu = page.getByRole("button", { name: "Open Work menu", exact: true });
  await workMenu.hover();
  await page.waitForTimeout(300);
  check(await page.locator(".ota-dropdown").isVisible(), "Work dropdown opens");
  await page.mouse.move(650, 240);
  await page.waitForTimeout(250);
  check(await page.locator(".ota-dropdown").isVisible(), "Pointer enters dropdown");
  await page.screenshot({ path: "test-results/navigation-desktop.png" });
  await page.keyboard.press("Escape");
  check((await page.locator(".ota-dropdown").count()) === 0, "Escape closes dropdown");
  await workMenu.focus();
  await workMenu.press("ArrowDown");
  await page.waitForTimeout(100);
  check(
    await page
      .locator(".ota-dropdown-links a")
      .first()
      .evaluate((el) => el === document.activeElement),
    "Keyboard enters dropdown",
  );
  await page.keyboard.press("Escape");
  check((await page.locator(".ota-theme-toggle").count()) === 0, "Theme switch removed");
  check(
    await page
      .locator(".ota-project-stage .ota-project-card")
      .first()
      .evaluate(
        (el) =>
          getComputedStyle(el).backgroundColor !==
          getComputedStyle(el.closest("#work")).backgroundColor,
      ),
    "Project cards contrast with the navy gallery",
  );
  check((await page.locator("html").getAttribute("data-hero-theme")) === "dark", "Hero stays navy");
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.waitForTimeout(100);
    const result = await page.evaluate(() => ({
      view: innerWidth,
      doc: document.documentElement.scrollWidth,
    }));
    check(result.doc <= result.view, `No overflow at ${width}: ${JSON.stringify(result)}`);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(base, { waitUntil: "networkidle" });
  await page
    .getByRole("status", { name: "Loading OmniTridentAi" })
    .waitFor({ state: "detached", timeout: 15000 });
  await page.waitForTimeout(2300);
  await page.screenshot({ path: "test-results/hero-mobile.png" });
  await page.getByRole("button", { name: "Open menu", exact: true }).click();
  check(
    await page.getByRole("navigation", { name: "Mobile", exact: true }).isVisible(),
    "Original mobile menu opens",
  );
  await page.keyboard.press("Escape");
  check(
    (await page
      .getByRole("button", { name: "Open menu", exact: true })
      .getAttribute("aria-expanded")) === "false",
    "Mobile Escape closes",
  );
  await page.goto(`${base}/contact?interest=Healthcare`, { waitUntil: "networkidle" });
  check((await page.locator("select").inputValue()) === "Healthcare", "Interest preselection");
  await page.getByRole("button", { name: "Prepare enquiry" }).click();
  check((await page.locator(".ota-form-draft").count()) === 0, "Invalid form blocked");
  await page.getByLabel("Your name").fill("Test person");
  await page.getByLabel("Work email").fill("qa@example.com");
  await page.getByLabel("Organization").fill("Test organization");
  await page
    .getByLabel("Your business challenge")
    .fill("We need a clearer view of our operational data.");
  await page.getByRole("button", { name: "Prepare enquiry" }).click();
  check(await page.locator(".ota-form-draft").isVisible(), "Valid draft prepared");
  const href = await page.getByRole("link", { name: "Open email draft" }).getAttribute("href");
  check(
    href.startsWith("mailto:omnitridentai@gmail.com?") &&
      decodeURIComponent(href).includes("Test organization"),
    "Draft contains input and correct recipient",
  );
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Save enquiry" }).click();
  await (await downloadPromise).saveAs("test-results/enquiry.txt");
  check(
    (await readFile("test-results/enquiry.txt", "utf8")).includes("qa@example.com"),
    "Download contains enquiry",
  );
  await page.getByLabel("Your name").fill("New name");
  check((await page.locator(".ota-form-draft").count()) === 0, "Edited draft invalidated");
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const route of [
    "/architecture",
    "/work",
    "/sectors",
    "/approach",
    "/perspectives",
    "/work/hams-group",
    "/work/hams-motors",
    "/work/qjmotor",
    "/work/om-surgical-concern",
    "/work/bhandari-surgical-house",
    "/sectors/healthcare",
    "/sectors/enterprise",
    "/sectors/mobility-spaces",
    "/sectors/public-sector",
    "/projects/hams-group",
    "/projects/hams-motors",
    "/projects/qjmotor",
    "/projects/om-surgical-concern",
    "/projects/bhandari-surgical-house",
    "/solutions/enterprise-ai",
    "/solutions/cloud-platforms",
    "/solutions/domain-intelligence",
    "/perspectives/from-pilot-to-production",
    "/perspectives/human-centered-intelligence",
    "/perspectives/one-group-many-perspectives",
    "/contact",
  ]) {
    const response = await page.goto(base + route, { waitUntil: "networkidle" });
    check(response.status() === 200, `Route ${route}`);
    check((await page.locator("main").count()) === 1, `Page content ${route}`);
    check(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      `Mobile detail fits ${route}`,
    );
    check(
      (await page.locator(`footer a[href="${homePath}work"]`).count()) === 1,
      `Detail navigation returns home ${route}`,
    );
  }
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(`${base}/solutions/enterprise-ai`, { waitUntil: "networkidle" });
  await page.screenshot({ path: "test-results/solution-desktop.png" });
  const missing = await page.goto(`${base}/solutions/not-a-solution`, { waitUntil: "networkidle" });
  check(missing.status() === 404, "Missing solution is 404");
  await page.goto(base, { waitUntil: "networkidle" });
  await page
    .getByRole("status", { name: "Loading OmniTridentAi" })
    .waitFor({ state: "detached", timeout: 15000 });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: "test-results/merged-full.png", fullPage: true });
  check(await page.locator(".ota-hero-title").isVisible(), "Reduced-motion hero readable");
  check(errors.length === 0, `No browser errors: ${errors.join(";")}`);
  check(failures.length === 0, `No failed local assets: ${failures.join(";")}`);
  console.log(`PASS: ${checks} browser checks. No email sent.`);
} finally {
  await browser.close();
}
