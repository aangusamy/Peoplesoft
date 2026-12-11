import { chromium } from "../video-studio/node_modules/playwright-core/index.mjs";
const [out, w = "1920", h = "940"] = process.argv.slice(2);
const b = await chromium.launch({ channel: "msedge" });
const p = await b.newPage({ viewport: { width: +w, height: +h } });
await p.goto("http://localhost:3000/", { waitUntil: "networkidle" });
await p.waitForTimeout(2000);
await p.screenshot({ path: out });
await b.close();
