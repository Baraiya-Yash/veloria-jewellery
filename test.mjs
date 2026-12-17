import { chromium } from "playwright";
const b = await chromium.launch({ channel: "chrome" });
const p = await b.newPage();
p.on("pageerror", console.error);
p.on("console", (m) => {
  if (["warning", "error"].includes(m.type())) console.log(m.text());
});
p.on("response", (r) => {
  if (r.status() >= 400) console.error(r.url());
});
await p.goto("http://localhost:4180/veloria-jewellery/");
await p.waitForTimeout(600);
const shot = (name) =>
  p.screenshot({ path: "qa/" + name + ".jpg", quality: 85 });
await shot("intro");
await p.waitForTimeout(2200);
for (const [width, height] of [
  [1920, 1080],
  [1440, 900],
  [1280, 720],
  [1024, 768],
  [768, 1024],
  [390, 844],
  [360, 740],
]) {
  await p.setViewportSize({ width, height });
  await p.waitForTimeout(330);
  console.log(
    width,
    await p.evaluate(() => [
      document.documentElement.scrollWidth,
      ...[".camera", ".actions", "footer"].map((sel) => {
        const r = document.querySelector(sel).getBoundingClientRect();
        return [r.top, r.bottom].map(Math.round);
      }),
    ]),
  );
  await shot(width);
}
await p.click(".hamb");
await p.click(".drawer .sheet > .close");
await p.keyboard.press("Escape");
await p.click("footer .scroll");
await p.waitForTimeout(700);
await shot("mid");
await p.waitForTimeout(1600);
await shot("end");
await p.click(".logo");
await p.waitForTimeout(1900);
await p.setViewportSize({ width: 1440, height: 900 });
await p.mouse.move(1030, 470);
await p.waitForTimeout(600);
await shot("cursor");
await p.click('[aria-label="Search"]');
await p.fill(".drawer input", "diamond");
await shot("search");
await p.keyboard.press("Escape");
await p.click("footer .scroll");
await p.waitForTimeout(2200);
await shot("detail");
await b.close();


