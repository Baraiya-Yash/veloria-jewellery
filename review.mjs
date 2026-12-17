import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
const url = "http://localhost:4180/veloria-jewellery/";
const errors = [];
try {
  for (const [w, h] of [
    [1440, 900],
    [390, 844],
    [360, 740],
    [768, 1024],
    [1024, 768],
    [1280, 720],
    [1920, 1080],
  ]) {
    const p = await b.newPage({
      viewport: { width: w, height: h },
      deviceScaleFactor: w > 900 ? 0.42 : 0.8,
      hasTouch: w < 900,
      reducedMotion: w === 768 ? "reduce" : "no-preference",
    });
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => {
      if (["warning", "error"].includes(m.type())) errors.push(m.text());
    });
    p.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    await p.goto(url);
    await p.waitForSelector(".tile");
    await p.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(
        [...document.images].map((i) => {
          i.loading = "eager";
          return i.decode();
        }),
      );
    });
    await p.keyboard.press("Tab");
    const shot = async (n) => {
      await p.waitForTimeout(200);
      await p.screenshot({ path: "qa/v" + w + n + ".jpg" });
    };
    if (w === 1440 || w === 390) await shot("hero");
    const dims = await p.evaluate(() => [
      document.documentElement.scrollWidth,
      ...[...document.querySelectorAll(".journey>div")]
        .filter((e) => e.scrollWidth > innerWidth + 2)
        .map((e) => e.className),
    ]);
    console.log(w, dims);
    assert.equal(dims[0], w);
    for (const [sel, f] of [
      [".ch1", 0],
      [".universe", 0.71],
      [".showroom", 0.34],
      ["#shop", 0],
      ["#studio", 0],
      [".process", 0],
      [".campaign", 0.93],
      [".look", 0],
      [".stones", 0],
      [".finale", 1],
      [".base", 0],
    ]) {
      await p.evaluate(
        ([sel, f]) => {
          const el = document.querySelector(sel);
          window.scrollTo(
            0,
            scrollY +
              el.getBoundingClientRect().top +
              f * (el.offsetHeight - innerHeight),
          );
        },
        [sel, f],
      );
      if ([1440, 390].includes(w)) await shot(sel.slice(1));
      else await p.waitForTimeout(65);
    }
    await p.locator('[aria-label="Shopping Bag"]').click();
    await p.keyboard.press("Escape");
    await p.locator(".tile .title").first().click();
    await p.waitForTimeout(550);
    if ([1440, 390, 360, 768].includes(w)) await shot("detail");
    await p.locator(".drawer .cta").first().click();
    await p.getByText("Demo checkout", { exact: true }).waitFor();
    await p.close();
  }
} finally {
  console.log(errors);
  await b.close();
}
assert.equal(errors.length, 0);
