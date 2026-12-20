import { chromium } from "playwright-core";
import Excel from "exceljs";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
});
try {
  const p = await browser.newPage({ offline: true });
  p.setDefaultTimeout(3000);
  p.on("pageerror", console.error);
  p.on("dialog", (d) => d.accept());
  await p.route("http://127.0.0.1:3000/", (r) =>
    r.fulfill({ path: process.env.TEST_HTML || "dist/index.html" }),
  );
  await p.goto("http://127.0.0.1:3000/");
  const click = (a) =>
    p
      .locator('[data-do="' + a + '"]')
      .first()
      .click();
  await p.waitForSelector("article");
  const back = () => p.evaluate(() => window.yourCABack());
  assert.equal(await back(), false);
  await click("page1");
  await click("page2");
  await click("cat");
  assert.equal(await back(), true);
  assert.equal(await p.locator("dialog").isVisible(), false);
  await back();
  assert.equal(await p.textContent("main h1"), "Transactions");
  await click("add");
  await p.fill("[name=amount]", "85");
  await p.locator("summary").first().click();
  await back();
  assert.equal(await p.locator("details[open]").count(), 0);
  await click("custom");
  await back();
  assert.equal(await p.inputValue("[name=amount]"), "85");
  await back();
  await back();
  await click("export");
  await back();
  assert.equal(await p.textContent("main h1 >> nth=0"), "Dashboard");
  assert.equal(await back(), false);
  for (const width of [1280, 390, 320]) {
    await p.setViewportSize({ width, height: 844 });
    assert(await p.evaluate(() => document.body.scrollWidth <= innerWidth));
    await p.screenshot({ path: "/tmp/view" + width + ".png" });
  }
  assert.equal(await p.textContent("article h1"), "₹0");
  assert.equal(await p.locator(".row").count(), 0);
  await click("page2");
  await click("categorytab3");
  await click("account");
  await p.fill("[name=titleText]", "Axis Bank");
  await click("save");
  await click("page0");
  for (let i = 0; i < 3; i++) {
    await click("add");
    await click("type" + i);
    await p.fill("[name=amount]", String([1000, 120, 300][i]));
    if (i === 1) {
      await p.locator("summary").last().click();
      await p.locator(".options button").getByText("Axis Bank").click();
    }
    if (i === 2)
      assert.equal(
        await p
          .locator(".options")
          .first()
          .getByText("Provident Fund (PF)")
          .count(),
        1,
      );
    await click("custom");
    assert.equal(await p.locator(".choices svg").count(), [12, 28, 13][i]);
    if (i === 2) {
      await p.locator('.choices label[title="Provident Fund (PF)"]').click();
      await p.screenshot({ path: "/tmp/pf.png" });
    }
    await p.fill("[name=titleText]", "Test" + i);
    await p.click("form .primary");
    await p.click("form .primary");
  }
  await p.reload();
  assert.equal(await p.textContent("article h1"), "₹580");
  await click("mode1");
  assert.equal(await p.textContent("article h1"), "₹580");
  await click("prev");
  assert.equal(await p.textContent("article h1"), "₹0");
  await click("next");
  await click("export");
  const [file] = await Promise.all([
    p.waitForEvent("download"),
    click("download"),
  ]);
  const book = new Excel.Workbook();
  await book.xlsx.readFile(await file.path());
  assert.equal(book.worksheets[0].rowCount, 4);
  assert.equal(book.worksheets[0].getCell("D2").value, 300);
  assert.equal(book.worksheets[0].getCell("F3").value, "Axis Bank");
  await click("page0");
  await p.locator(".row").first().click();
  await p.fill("[name=amount]", "200");
  await p.click("form .primary");
  assert.equal(await p.textContent("article h1"), "₹680");
  await p.locator(".row").first().click();
  await click("delete");
  await p.click("[data-confirm]");
  assert.equal(await p.textContent("article h1"), "₹880");
  await p.setViewportSize({ width: 390, height: 844 });
  await click("add");
  await p.fill("[name=amount]", "42.50");
  await p.locator("summary").first().click();
  await p.screenshot({ path: "/tmp/picker.png" });
  await click("pick7");
  await p.locator("summary").last().click();
  await click("pick2");
  await p.fill("[name=date]", "2020-03-04");
  await click("save");
  await p.reload();
  await click("export");
  await click("scope0");
  await p.selectOption("#year", "2020");
  await p.selectOption("#month", "2");
  const [monthly] = await Promise.all([
    p.waitForEvent("download"),
    click("download"),
  ]);
  const m = new Excel.Workbook();
  await m.xlsx.readFile(await monthly.path());
  assert.equal(m.worksheets[0].rowCount, 2);
  assert.equal(m.worksheets[0].getCell("F2").value, "UPI");
  assert.equal(m.worksheets[0].getCell("D2").value, 42.5);
  await p.evaluate(() => {
    window.YourCA = {
      saveExcel: (name, data) => {
        window.saved = { name, data };
      },
    };
  });
  await click("download");
  await p.waitForFunction(() => window.saved);
  const saved = await p.evaluate(() => window.saved);
  assert.equal(saved.name, "My-CA-2020-03.xlsx");
  const nativeBook = new Excel.Workbook();
  await nativeBook.xlsx.load(Buffer.from(saved.data, "base64"));
  assert.equal(nativeBook.worksheets[0].getCell("F2").value, "UPI");
  await p.addInitScript(() =>
    Object.defineProperty(window, "localStorage", {
      get() {
        throw Error("blocked");
      },
    }),
  );
  await p.reload();
  await click("add");
  await p.fill("[name=amount]", "55");
  await click("save");
  assert(await p.locator(".warning").isVisible());
  assert.match(await p.locator(".row").first().innerText(), /55/);
  console.log("Offline checks passed");
} finally {
  await browser.close();
}
