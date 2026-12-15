import assert from "node:assert/strict";
import { chromium } from "playwright-core";

const origin = "http://127.0.0.1:" + (process.env.PORT || 4321);
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
try {
  for (const width of [390, 768, 1366]) {
    const page = await browser.newPage({
      viewport: { width, height: 850 },
      permissions: ["clipboard-read", "clipboard-write"],
    });
    page.setDefaultTimeout(15000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.route("**/*", (route) =>
      route
        .request()
        .url()
        .startsWith(origin + "/")
        ? route.continue()
        : route.abort(),
    );
    const button = (name) =>
      page.getByRole("button", { name, exact: true }).last();
    const input = page.getByLabel("Message Migi");
    await page.goto(origin + "/projects/queue");
    await button("Open Migi").focus();
    await page.keyboard.press("Enter");
    await input.waitFor();
    const panel = page.locator("#migi");
    const box = await panel.boundingBox();
    assert(width >= 960 ? box.x > 800 : box.y > 100);
    await page.keyboard.press("Escape");
    await button("Open Migi").waitFor();
    assert(
      await button("Open Migi").evaluate((b) => b === document.activeElement),
    );
    await button("Open Migi").click();
    await button("What engineering decisions shaped Orchard Queue?").click();
    await panel.getByText(/You’re/).waitFor();
    await button("Stop").click();
    await panel.getByText("Stopped", { exact: true }).waitFor();
    await button("Retry").click();
    await panel.getByText(/trade-offs/).waitFor();
    await button("Show me a code example").click();
    await panel.locator("pre .token").first().waitFor();
    await button("Copy code").click();
    await button("Copied").waitFor();
    await button("Show me a code example").waitFor();
    await button("Copy reply").click();
    await page.getByRole("link", { name: "Articles", exact: true }).click();
    await page.locator('a[href="/blog/retries"]').first().click();
    await page.waitForURL(origin + "/blog/retries");
    await panel.locator("pre").waitFor();
    await panel.getByText(/key ideas in/).waitFor();
    await input.fill("/error");
    await input.press("Enter");
    await panel.getByText(/Unable to finish/).waitFor();
    await button("Retry").click();
    await panel.getByText(/main argument/).waitFor();
    await button("Show me a code example").waitFor();
    const messages = panel.getByRole("region", { name: "Messages" });
    await input.fill("Scroll check ".repeat(80));
    await input.press("Enter");
    await button("Stop").waitFor();
    await messages.evaluate((el) => (el.scrollTop = 0));
    await page.waitForTimeout(400);
    assert.equal(await messages.evaluate((el) => el.scrollTop), 0);
    await button("Stop").click();
    await button("New conversation").click();
    await panel.locator("pre").waitFor({ state: "detached" });
    await page.getByLabel("Conversation", { exact: true }).selectOption("0");
    await panel.locator("pre").waitFor();
    await button("Clear history").click();
    await page.goBack();
    await input.waitFor();
    assert.equal(await panel.locator("pre").count(), 0);
    await page.reload();
    await input.waitFor();
    assert.equal(await panel.locator("pre").count(), 0);
    await page.context().setOffline(true);
    await panel.getByText(/Offline/).waitFor();
    assert(await input.isDisabled());
    await page.context().setOffline(false);
    await button("Close Migi").click();
    await button("Toggle theme").click();
    await page.locator("html.dark").waitFor();
    await button("Open Migi").click();
    await page.emulateMedia({ media: "print" });
    assert(!(await panel.isVisible()));
    assert.deepEqual(errors, []);
    console.log(width, "passed");
    await page.close();
  }
} finally {
  await browser.close();
}
