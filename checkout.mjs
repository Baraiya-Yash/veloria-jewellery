import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
try {
  for (const width of [1280, 360]) {
    const p = await b.newPage({
      viewport: { width, height: 800 },
      hasTouch: width === 360,
      reducedMotion: width === 360 ? "reduce" : "no-preference",
    });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    p.setDefaultTimeout(6000);
    const $ = (s) => p.locator(s),
      click = (s) => $(s).first().click(),
      escape = () => p.keyboard.press("Escape"),
      btn = (sel, n) =>
        $(sel).getByRole("button", { name: n, exact: true }).click();
    await p.goto("http://localhost:4180/veloria-jewellery/");
    await click(".actions .cta");
    await p.waitForTimeout(1700);
    console.log(width, "scroll", await p.evaluate(() => scrollY));
    await btn("#shop", "Rings");
    assert.equal(await $(".tile").count(), 3);
    await btn("#shop", "Diamond");
    await $(".filters select").last().selectOption("low");
    assert.match(await $(".title").first().innerText(), /Infinity/);
    await $(".filters select").first().selectOption("White Gold");
    assert.equal(await $(".tile").count(), 1);
    await $(".filters input").last().fill("500");
    assert.equal(await $(".tile").count(), 0);
    await btn("#shop", "Clear all filters");
    await $(".filters input").first().fill("aurora");
    await click(".tile .wish");
    await click(".tile .line");
    await btn(".drawer", "View Details");
    await btn(".drawer", "Side");
    await click(".drawer .lens");
    await click(".drawer .zoomView");
    await escape();
    await btn(".drawer", "Rose Gold");
    await btn(".drawer", "Ruby");
    await btn(".drawer", "7");
    await btn(".drawer", "Increase quantity");
    await btn(".drawer", "Add to Bag");
    assert.match(await $(".drawer").innerText(), /7,800/);
    await p.reload();
    await click(".tools button:last-child");
    assert.match(await $(".drawer").innerText(), /Rose Gold · Ruby · Size 7/);
    await escape();
    if (width === 360) {
      await click(".hamb");
      await click(".menu button:last-child");
    } else await click(".tools button:nth-child(2)");
    await click(".entry .line");
    await btn(".drawer", "Add to Bag");
    assert.match(await $(".drawer").innerText(), /11,000/);
    assert.equal(await $(".entry").count(), 2);
    await click(".entry .quantity button");
    assert.match(await $(".drawer").innerText(), /7,100/);
    await click(".remove");
    await btn(".drawer", "Demo checkout");
    await btn(".drawer", "Confirm demo order");
    assert.ok(await $(".drawer input:invalid").count());
    for (const i of await $(".drawer input").all())
      await i.fill(
        (await i.getAttribute("type")) === "email"
          ? "test@example.com"
          : "Demo",
      );
    await btn(".drawer", "Confirm demo order");
    await p.waitForSelector('.drawer h2:text("Confirmation")');
    assert.ok(
      !(await p.evaluate(() => JSON.stringify(localStorage))).includes(
        "test@example",
      ),
    );
    await escape();
    await click(".tools button");
    await $(".drawer input").fill("pearl");
    assert.equal(await $(".entry").count(), 1);
    await escape();
    await click(".spot");
    await escape();
    await btn(".stones", "Sapphire");
    await click(".stones .itemLink");
    assert.match(await $(".drawer").innerText(), /White Gold/);
    await escape();
    await btn("#studio", "Sapphire");
    await btn("#studio", "White Gold");
    await btn("#studio", "Add to Bag");
    assert.match(await $(".drawer").innerText(), /3,900/);
    console.log("purchase passed", width, errors);
    assert.equal(errors.length, 0);
    await p.close();
  }
} finally {
  await b.close();
}
