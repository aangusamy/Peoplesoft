import { chromium } from "../video-studio/node_modules/playwright-core/index.mjs";
const out = process.argv[2];
const b = await chromium.launch({ channel: "msedge" });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto("http://localhost:3000/", { waitUntil: "networkidle" });
await p.waitForTimeout(2500);
await p.screenshot({ path: `${out}/orbit-1-landing.png` });
await p.waitForTimeout(4000);
await p.screenshot({ path: `${out}/orbit-2-later.png` });
const box = await p.evaluate(() => {
  const f = document.querySelector('.orbit-card[data-front="1"] .orbit-face').getBoundingClientRect();
  return { x: f.left + f.width / 2, y: f.top + f.height / 2 };
});
await p.mouse.move(box.x, box.y);
await p.waitForTimeout(1200);
await p.screenshot({ path: `${out}/orbit-3-hover.png` });
await b.close();
