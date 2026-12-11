import { chromium } from "../pslib.mjs";
// the form as an image for the video (A4 width at 2x)
const b = await chromium.launch({ channel: "msedge" });
const p = await b.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 2 });
await p.goto("file:///" + process.argv[2].replace(/\\/g, "/"));
await p.screenshot({ path: process.argv[3], fullPage: false });
await b.close();
