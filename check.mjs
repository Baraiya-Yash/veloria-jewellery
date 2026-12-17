import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
try {
  for (const reducedMotion of ["reduce", "no-preference"]) {
    const p = await b.newPage({
      reducedMotion,
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
    });
    p.on("pageerror", console.error);
    await p.goto("http://localhost:4180/veloria-jewellery/");
    await p.waitForTimeout(450);
    await p.keyboard.press("Tab");
    for (const [width, height] of [
      [390, 844],
      [844, 390],
      [1440, 900],
      [360, 740],
    ]) {
      await p.setViewportSize({ width, height });
      await p.waitForTimeout(450);
      for (const f of [0.5, 1, 0]) {
        await p.evaluate(
          (f) =>
            scrollTo(
              0,
              (document.querySelector("main").offsetHeight - document.querySelector(".stage").offsetHeight) * f,
            ),
          f,
        );
        await p.waitForTimeout(300);
        if (f === 0.5 && reducedMotion === "no-preference")
          await p.screenshot({ path: "qa/gold" + width + ".jpg" });
        if (f === 0.5) continue;
        const result = await p.evaluate((f) => {
          const a = document.querySelector(
            f ? ".detail article" : ".opening article",
          );
          const r = a.getBoundingClientRect();
          return [
            getComputedStyle(a).opacity,
            r.top,
            r.bottom,
            document.documentElement.scrollWidth,
          ];
        }, f);
        console.log(reducedMotion, width, f, result);
        assert.equal(result[0], "1");
        assert.ok(result[1] > 0 && result[2] < height && result[3] <= width);
      }
    }
    await p.tap(".hamb");
    await p.tap(".drawer .sheet > .close");
    await p.keyboard.press("Escape");
    if (reducedMotion === "no-preference") await p.tap(".play");
    await p.tap("footer .scroll");
    await p.waitForTimeout(300);
    assert.ok(await p.locator(".detail:not([inert])").count());
    await p.close();
  }
} finally {
  await b.close();
}


