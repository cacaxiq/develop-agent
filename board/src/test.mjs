import { chromium } from "playwright-core";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
    offline: true,
  });
  page.setDefaultTimeout(30000);
  page.on("pageerror", (e) => console.error(e.message));
  page.on("console", (m) => {
    if (m.type() !== "log") console.log(m.text().slice(0, 200));
  });
  const url = pathToFileURL("../index.html").href;
  const shot = async (n) =>
    page.locator("#stage").screenshot({ path: "shots/" + n + ".png" });
  await page.goto(url);
  await page.waitForTimeout(500);
  assert.equal(await page.locator(".person").count(), 11);
  await shot("Live");
  await page.locator("[data-role=dev-backend]").click();
  await page.waitForSelector("#drawer");
  await page.keyboard.press("Escape");
  await page.locator("button.gem").first().click();
  await page.waitForSelector("#drawer");
  await page.keyboard.press("Escape");
  await page.click("#tab-prefs");
  await page.waitForSelector("#view-prefs");
  await page.goto(url + "?preview#demo");
  for (const [n, i] of [
    ["Plan", 0],
    ["Working", 5],
    ["Team", 10],
    ["Foundation", 2],
    ["Blocked", 12],
    ["Tired", 13],
    ["Check", 18],
    ["Delivery", 23],
    ["Done", 24],
  ]) {
    await page.evaluate((i) => {
      window.seek(i);
      window.advance(i * 2 + 2);
    }, i);
    await shot(n);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: "shots/Mobile.png" });
  assert.equal(await page.evaluate(() => document.body.scrollWidth), 390);
} finally {
  await browser.close();
}
