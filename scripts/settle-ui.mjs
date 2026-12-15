import assert from "node:assert/strict";
import { chromium } from "playwright";

const file = new URL("../dist-v2/index.html", import.meta.url);
const browser = await chromium.launch();
try {
  for (const width of [1440, 1280, 1024, 768, 390, 320]) {
    const page = await browser.newPage({
      viewport: { width, height: width < 768 ? 844 : 960 },
      reducedMotion: "reduce",
      colorScheme: width === 390 ? "dark" : "light",
      offline: true,
    });
    page.setDefaultTimeout(8000);
    const errors = [];
    page.on("pageerror", err => errors.push(err.message));
    await page.goto(file.href);
    await page.locator("#main .overview").waitFor();
    await page.evaluate(() => document.fonts.ready.then(() => true));
    assert.ok(page.url().endsWith("#/sgt/2026-09/overview"));
    assert.match(await page.locator("#main").innerText(), /74,151.82/);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    await page.locator('[data-a="bridge"]').click();
    const dialog = page.locator("dialog[open]");
    await dialog.waitFor();
    assert.match(await dialog.innerText(), /6,075/);
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "hidden" });
    await page.goto(file.href + "#/sgt/2026-09/review/AMOUNT_MISMATCH-inv-13");
    await page.locator("#main.reviewPage").waitFor();
    assert.match(await page.locator("#main").textContent(), /BPG-238/);
    await page.goto(file.href + "#/sgt/2026-09/approve");
    await page.locator("#main .notice").filter({hasText: "6 blockers"}).waitFor();
    await page.goto(file.href + "#/patil/2026-09/overview");
    await page.locator("#main .overview").waitFor();
    assert.match(await page.locator("header.utility").textContent(), /Patil/i);
    await page.goto(file.href + "#/");
    await page.waitForURL("**/#/patil/2026-09/overview");
    const headings = {
      overview: "Overview", review: "Review", matched: "Matched bills", bank: "Bank",
      vendors: "Vendors", "follow-ups": "Follow-ups", approve: "Approval", reports: "Reports",
      activity: "Activity", sources: "Source records", match: "Matching",
      clients: "All clients", help: "Help", settings: "Settings",
    };
    let origin;
    for (const [route, title] of Object.entries(headings)) {
      const prefix = ["clients", "help", "settings"].includes(route) ? "#/" : "#/sgt/2026-09/";
      await page.goto(file.href + prefix + route);
      const heading = page.getByRole("heading", { level: 1, name: title, exact: true });
      await heading.waitFor();
      const { x, y } = await heading.boundingBox();
      origin ??= [x, y];
      assert.deepEqual([x, y], origin, route + " title moved at " + width);
    }
    assert.deepEqual(errors, []);
    await page.close();
    console.log("Dashboard, reconciliation and navigation passed at", width);
  }
} finally {
  await browser.close();
}
