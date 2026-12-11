// Full-page screenshot of the analyzer's HTML report (the video scrolls over it), plus where each card sits.
//   node snap_report.mjs <report.html> <out.png> <boxes.json>
import { chromium } from "file:///C:/Velu/2026/10AiStudio-Site/Peoplesoft/video-studio/node_modules/playwright-core/index.mjs";
import { writeFileSync } from "node:fs";
const [report, out, boxes] = process.argv.slice(2);
const b = await chromium.launch({ channel: "msedge" });
const p = await b.newPage({ viewport: { width: 1480, height: 900 }, deviceScaleFactor: 2 });
await p.goto("file:///" + report.replace(/\\/g, "/"), { waitUntil: "load" });
await p.waitForTimeout(500);
// open every collapsed details block so the diffs show
await p.evaluate(() => document.querySelectorAll("details").forEach((d) => (d.open = true)));
await p.waitForTimeout(300);
await p.screenshot({ path: out, fullPage: true });
const info = await p.evaluate(() => {
  const r = (e) => { const x = e.getBoundingClientRect(); return { x: x.left + scrollX, y: x.top + scrollY, w: x.width, h: x.height }; };
  return {
    height: document.documentElement.scrollHeight,
    headings: [...document.querySelectorAll("h1,h2,h3,h4")].map((e) => ({ tag: e.tagName, text: e.innerText.slice(0, 120), ...r(e) })),
    // every leaf-ish element with short text: object names, labels, reasons
    texts: [...document.querySelectorAll("body *")].filter((e) => (e.children.length === 0 || e.tagName === "TD") && e.innerText && e.innerText.trim().length < 140)
      .map((e) => ({ text: e.innerText.trim(), ...r(e) })).filter((t) => t.h > 0),
  };
});
writeFileSync(boxes, JSON.stringify(info, null, 1));
await b.close();
