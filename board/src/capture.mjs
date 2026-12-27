import { chromium } from "playwright-core";
import { pathToFileURL } from "node:url";
import { mkdirSync } from "node:fs";
mkdirSync("shots/frames", { recursive: true });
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
  page.on("pageerror", console.error);
  await page.goto(pathToFileURL("../index.html").href + "?preview#demo");
  const stage = page.locator("#stage");
  const clip = await stage.boundingBox();
  for (let i = 0; i < 576; i++) {
    await page.evaluate((i) => {
      if (i % 23 === 0) window.seek(Math.min(24, i / 23));
      window.advance(i / 24);
    }, i);
    await page.screenshot({
      clip,
      path: "shots/frames/" + i + ".jpg",
      quality: 94,
    });
  }
} finally {
  await browser.close();
}
