import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
});
try {
  const p = await browser.newPage({
    offline: true,
    viewport: { width: 390, height: 844 },
  });
  p.setDefaultTimeout(5000);
  p.on("pageerror", console.error);
  await p.route("http://127.0.0.1/", (r) =>
    r.fulfill({ path: process.env.TEST_HTML || "dist/index.html" }),
  );
  await p.addInitScript(() => {
    window.YourCA = {
      systemSplash: () => true,
      deviceKey: (x) => "test-device" + x,
    };
  });
  await p.goto("http://127.0.0.1/");
  const go = (a) => p.click('[data-do="' + a + '"]');
  const hit = (a) => p.click('[data-v="' + a + '"]');
  const pin = async (n) => {
    for (const d of n) await hit(d);
  };
  const balance = async (value) => {
    await p.waitForSelector(".worth");
    await p.waitForFunction(
      (expected) =>
        document.querySelector(".worth article h1")?.textContent === expected,
      value,
    );
  };
  await go("page3");
  assert.equal(await p.isVisible(".launch"), false);
  for (const [width, height] of [
    [320, 568],
    [430, 932],
    [844, 390],
    [390, 844],
  ]) {
    await p.setViewportSize({ width, height });
    const box = await p.locator(".pinpanel").boundingBox();
    assert.equal(box.x, 0);
    assert.equal(box.y, 0);
    assert.equal(box.width, width);
    assert(box.height >= height);
    await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    assert(
      await p.evaluate(
        () =>
          document.querySelector(".pad").getBoundingClientRect().bottom <=
          document.querySelector("nav").getBoundingClientRect().top,
      ),
    );
    await p.evaluate(() => window.scrollTo(0, 0));
  }
  await p.screenshot({ path: "/tmp/setup.png" });
  await pin("0234");
  await pin("0244");
  await p.waitForSelector(".wrong");
  await pin("0234");
  await balance("₹0");
  for (const [index, value] of [
    250000, 95000, 120000, 40000, 35000,
  ].entries()) {
    await hit("edit" + index);
    await p.fill("[name=amount]", String(value));
    await go("save");
    await p.waitForSelector("dialog", { state: "hidden" });
  }
  await hit("debts");
  await hit("new");
  await p.fill("[name=titleText]", "Car loan");
  await p.fill("[name=amount]", "20000");
  await go("save");
  await balance("₹5,20,000");
  await hit("assets");
  await p.screenshot({ path: "/tmp/worth.png" });
  assert(
    !(await p.evaluate(() => JSON.stringify(localStorage))).includes(
      "Car loan",
    ),
  );
  await p.evaluate(() => window.lockVault());
  await p.waitForSelector(".pinpanel");
  await pin("4444");
  await p.waitForSelector(".wrong");
  await p.reload();
  await go("page3");
  await pin("0234");
  await balance("₹5,20,000");
  await hit("debts");
  await hit("edit5");
  await hit("remove");
  await p.click("[data-cancel]");
  await hit("remove");
  await p.click("[data-confirm]");
  await balance("₹5,40,000");
  await go("page2");
  await go("page3");
  await balance("₹5,40,000");
  await p.evaluate(() => window.yourCABack());
  await go("page3");
  await balance("₹5,40,000");
  await hit("lock");
  assert(await p.isVisible(".pinpanel"));
  assert.equal(
    await p
      .locator(".seal")
      .evaluate(
        (el) => getComputedStyle(el, "::after").animationIterationCount,
      ),
    "infinite",
  );
  await pin("0234");
  await balance("₹5,40,000");
  await go("page0");
  await go("add");
  await p.evaluate(() => window.lockVault());
  assert(await p.isVisible("dialog"));
  await go("close");
  await go("page3");
  assert(await p.isVisible(".pinpanel"));
  await pin("0234");
  await balance("₹5,40,000");
  await p.reload();
  await go("page3");
  assert(await p.isVisible(".pinpanel"));
  console.log("Vault checks passed");
} finally {
  await browser.close();
}
