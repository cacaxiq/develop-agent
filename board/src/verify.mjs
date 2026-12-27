import { chromium } from "playwright-core";
import { pathToFileURL } from "node:url";
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from "node:fs";
import assert from "node:assert/strict";
mkdirSync("shots/runtime", { recursive: true });
copyFileSync("../index.html", "shots/runtime/index.html");
const url = pathToFileURL("shots/runtime/index.html").href;
const file = "shots/runtime/state.js";
const sample = readFileSync("../sample/state.js", "utf8");
function state(n) {
  const roles =
    "po,architect,infra,dev-backend,reviewer,qa,deploy,security,dev-frontend,dev-ux,dev-mobile,dev-desktop,dev-database"
      .split(",")
      .slice(0, n);
  writeFileSync(
    file,
    sample + '\nwindow.DEVELOP_STATE.team="' + roles.join(",") + '";',
  );
}
state(7);
const browser = await chromium.launch({
  channel: "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({
    offline: true,
    viewport: { width: 1440, height: 940 },
    colorScheme: "dark",
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(11000);
  await p.goto(url);
  await p.waitForFunction(
    () => document.querySelectorAll(".person").length === 7,
  );
  await p.waitForTimeout(500);
  await p.locator("#stage").screenshot({ path: "shots/Seven.png" });
  state(13);
  await p.waitForFunction(
    () => document.querySelectorAll(".person").length === 13,
  );
  await p.locator("#stage").screenshot({ path: "shots/Thirteen.png" });
  console.log(
    await p.evaluate(async () => {
      const start = performance.now();
      let n = 0;
      while (performance.now() - start < 2100) {
        await new Promise(requestAnimationFrame);
        n++;
      }
      return {
        fps: (n * 1000) / (performance.now() - start),
        renderer: document
          .querySelector("canvas")
          .getContext("webgl2")
          .getParameter(0x9246),
      };
    }),
  );
  await p.locator("[data-role=dev-backend]").press("Enter");
  await p.waitForTimeout(1100);
  await p.screenshot({ path: "shots/Focus.png" });
  await p.keyboard.press("Escape");
  await p.waitForTimeout(550);
  await p.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (t, ...a) {
      return t.startsWith("webgl") ? null : original.call(this, t, ...a);
    };
  });
  await p.reload();
  assert(await p.locator("#scene").isVisible());
  await p.screenshot({ path: "shots/Fallback.png" });
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
