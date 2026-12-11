import { chromium } from "../video-studio/node_modules/playwright-core/index.mjs";
const out = process.argv[2];
const b = await chromium.launch({ channel: "msedge" });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto("http://localhost:3000/", { waitUntil: "networkidle" });
await p.waitForTimeout(2500);
await p.screenshot({ path: `${out}/globe-1-landing.png` });
// hover the front-most tool
const pt = await p.evaluate(() => {
  const bs = [...document.querySelectorAll('[aria-label$=": show preview"]')];
  const best = bs.sort((a, b) => +b.style.zIndex - +a.style.zIndex)[0];
  const r = best.firstElementChild.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, name: best.getAttribute("aria-label") };
});
console.log(pt.name);
await p.mouse.move(pt.x, pt.y);
await p.waitForTimeout(2200);
await p.screenshot({ path: `${out}/globe-2-hover.png` });
await b.close();
