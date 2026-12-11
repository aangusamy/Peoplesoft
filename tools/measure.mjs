import { chromium } from "../video-studio/node_modules/playwright-core/index.mjs";
const b = await chromium.launch({ channel: "msedge" });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto("http://localhost:3000/", { waitUntil: "networkidle" });
console.log(await p.evaluate(() => [...document.querySelectorAll("section:first-of-type .glow-frame")].map(e => { const r = e.getBoundingClientRect(); return [Math.round(r.top), Math.round(r.height), Math.round(r.width), getComputedStyle(e).top]; }).concat([(() => { const c = document.querySelector("section:first-of-type [class*='aspect-[1.25]']"); const r = c.getBoundingClientRect(); return ["box", r.top, r.height, r.width]; })()])));
await b.close();
