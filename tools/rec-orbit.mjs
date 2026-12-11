// Records the landing orbit through the browser's screencast: frames + timestamps -> frames.txt (ffmpeg concat list).
import fs from "node:fs";
import { chromium } from "../video-studio/node_modules/playwright-core/index.mjs";
const dir = process.argv[2];
const b = await chromium.launch({ channel: "msedge" });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto("http://localhost:3000/", { waitUntil: "networkidle" });
await p.waitForTimeout(1500);
const cdp = await p.context().newCDPSession(p);
const frames = [];
cdp.on("Page.screencastFrame", async (f) => {
  const name = `f${String(frames.length).padStart(5, "0")}.jpg`;
  fs.writeFileSync(`${dir}/${name}`, Buffer.from(f.data, "base64"));
  frames.push({ name, t: f.metadata.timestamp });
  await cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => {});
});
await cdp.send("Page.startScreencast", { format: "jpeg", quality: 88, everyNthFrame: 1 });
// let the guided tour run: spin, turn a tool to the front, hint, spin again
await p.waitForTimeout(17000);
const front = () => p.evaluate(() => {
  const el = document.querySelector('.globe-node[data-hint="1"]') ?? [...document.querySelectorAll(".globe-node")].sort((a, b) => +b.style.zIndex - +a.style.zIndex)[0];
  const r = el.firstElementChild.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
});
await p.waitForFunction(() => document.querySelector('.globe-node[data-hint="1"]'), null, { timeout: 20000 });
const f = await front();
await p.mouse.move(f.x, f.y, { steps: 20 });
await p.waitForTimeout(5500);
await p.mouse.move(300, 820, { steps: 15 });
await p.waitForTimeout(3000);
await cdp.send("Page.stopScreencast");
await b.close();
fs.writeFileSync(`${dir}/frames.json`, JSON.stringify(frames));
console.log(frames.length, "frames");
