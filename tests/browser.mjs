// Optional Playwright check against the synthetic production server.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ baseURL: "http://127.0.0.1:4321" });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.setDefaultTimeout(6500);
  for (const width of [320, 390, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    for (const path of [
      "/",
      "/projects",
      "/projects/queue",
      "/blog",
      "/blog/retries",
      "/resume",
    ]) {
      const response = await page.goto(path);
      assert.equal(response.status(), 200, path);
      await page.locator("main h1").waitFor();
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        width + " " + path,
      );
      const bounds = await page
        .locator("nav a")
        .evaluateAll((links) =>
          links.map((a) => a.getBoundingClientRect().right),
        );
      assert.equal(bounds.length, 4);
      assert.ok(bounds.every((right) => right <= width));
    }
    console.log("Layout passed at", width);
  }
  await page.emulateMedia({ media: "print" });
  assert.equal(await page.locator("nav").isVisible(), false);
  await page.emulateMedia({ media: "screen" });
  await page.locator("nav").getByRole("link", { name: "Projects" }).click();
  await page.getByLabel("Search projects").fill("offline");
  await page.getByLabel("Category").selectOption("Backend");
  await page.getByRole("button", { name: "Filter" }).click();
  await page.waitForURL(/search=offline/);
  assert.equal(await page.locator("article").count(), 1);
  await page.getByText("Orchard Queue").click();
  await page.getByText("Recovery after interruption").waitFor();
  await page.waitForSelector("nav astro-island:not([ssr])", {
    state: "attached",
  });
  await page.getByRole("button", { name: "Toggle theme" }).click();
  await page.waitForSelector("html.dark");
  assert.deepEqual(errors, []);
  console.log("Print, navigation, filtering and theme passed");
} finally {
  await browser.close();
}
