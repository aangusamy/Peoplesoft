import { chromium } from "../video-studio/node_modules/playwright-core/index.mjs";
const out = process.argv[2];
const b = await chromium.launch({ channel: "msedge" });
const p = await b.newPage({ viewport: { width: 1440, height: 1300 } });
await p.goto("http://localhost:3000/", { waitUntil: "networkidle" });
await p.waitForTimeout(2200);
await p.screenshot({ path: out });
console.log(await p.evaluate(() => { const s = document.querySelector(".orbit-stage").getBoundingClientRect(); return [s.top, s.height, s.width]; }));
await b.close();
