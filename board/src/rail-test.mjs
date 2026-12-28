// The bar of specs under the mine: all of them, standing at the one being built.
// BOARD_BROWSER is the path of a Chromium, where Edge is not installed.
import { chromium } from "playwright-core";
import { pathToFileURL } from "node:url";
import { copyFileSync, mkdirSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
mkdirSync("shots/rail", { recursive: true });
copyFileSync("../index.html", "shots/rail/index.html");
const TOTAL = 22;
const id = (n) => "SP-" + String(n).padStart(3, "0");
function write(accepted, spec) {
  const specs = Array.from({ length: TOTAL }, (_, i) => ({
    id: id(i + 1),
    title: "Spec number " + (i + 1),
    order: i + 1,
    status: i < accepted ? "accepted" : "pending",
  }));
  const state = {
    project: "Rail",
    spec,
    team: "po,dev-backend,qa",
    agents: { "dev-backend": { status: "working", doing: "x" } },
    cost: {
      limitSpec: 1000,
      limitTotal: 1000000,
      entries: [{ agent: "dev-backend", ref: id(accepted + 1), tokens: 2000 }],
    },
    specs,
  };
  writeFileSync(
    "shots/rail/state.js",
    "window.DEVELOP_STATE = " + JSON.stringify(state) + ";",
  );
}
const browser = await chromium.launch({
  ...(process.env.BOARD_BROWSER
    ? { executablePath: process.env.BOARD_BROWSER }
    : { channel: "msedge" }),
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const url = pathToFileURL("shots/rail/index.html").href;
  const errors = [];
  const visible = (page) =>
    page.evaluate(() => {
      const box = document
        .querySelector("#specRail .track")
        .getBoundingClientRect();
      return [...document.querySelectorAll("#specRail [data-id]")]
        .filter((b) => {
          const r = b.getBoundingClientRect();
          return r.left >= box.left - 1 && r.right <= box.right + 1;
        })
        .map((b) => b.dataset.id);
    });
  const until = async (page, wanted, what) => {
    let seen;
    for (let i = 0; i < 60; i++) {
      seen = await visible(page);
      if (wanted(seen)) return;
      await page.waitForTimeout(200);
    }
    assert.fail(what + ": sees " + seen);
  };
  for (const width of [1280, 390]) {
    const page = await browser.newPage({
      viewport: { width, height: 844 },
      reducedMotion: "reduce",
    });
    page.on("pageerror", (e) => errors.push(e.message));
    // Several at once, written as people write it.
    write(9, "SP-010, SP-011 and SP-012 (the second release)");
    await page.goto(url);
    await until(page, (s) => s.includes(id(10)), "stands at the current one");
    assert.equal(await page.locator("#specRail [data-id]").count(), TOTAL);
    assert.equal(
      await page.locator('#specRail [data-state="active"]').count(),
      3,
    );
    assert.match(
      await page
        .locator("[data-role=dev-backend]")
        .first()
        .getAttribute("aria-label"),
      /tired/,
      "the energy counts what these specs spent",
    );
    // To both ends with the buttons.
    const press = async (name) => {
      const b = page.getByRole("button", { name, exact: true });
      for (let i = 0; i < 40 && (await b.isEnabled()); i++) {
        await b.click();
        await page.waitForTimeout(60);
      }
      assert(await b.isDisabled());
    };
    await press("Earlier specs");
    await until(page, (s) => s.includes(id(1)), "goes to the first");
    // She is reading: the same spec goes on, and the bar stays.
    write(9, "SP-010 and SP-011");
    await page.waitForFunction(
      () =>
        document.querySelectorAll('#specRail [data-state="active"]').length ===
        2,
    );
    await until(page, (s) => s.includes(id(1)), "stays where she left it");
    await press("Later specs");
    await until(page, (s) => s.includes(id(TOTAL)), "goes to the last");
    // The team goes on to another one: the bar follows.
    write(14, "SP-015");
    await until(page, (s) => s.includes(id(15)), "follows the team");
    await page.locator('[data-id="' + id(15) + '"]').click();
    await page.locator("#drawer").waitFor();
    await page.keyboard.press("Escape");
    assert.equal(await page.evaluate(() => document.body.scrollWidth), width);
    // Finished, and the field says a sentence with no spec.
    write(TOTAL, "none: the product is finished");
    await until(page, (s) => s.includes(id(TOTAL)), "ends at the last");
    assert.equal(
      await page.locator('#specRail [data-state="done"]').count(),
      TOTAL,
    );
    await page.screenshot({ path: "shots/rail/end-" + width + ".png" });
    await page.close();
  }
  assert.deepEqual(errors, []);
  console.log("The bar of specs passed");
} finally {
  await browser.close();
}
