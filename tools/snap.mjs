// Screenshots of site pages with Edge. Usage: node tools/snap.mjs outDir path1 path2 ...
import { chromium } from "../video-studio/node_modules/playwright-core/index.mjs";
const [outDir, ...paths] = process.argv.slice(2);
const browser = await chromium.launch({ channel: "msedge" });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
for (const p of paths) {
  const url = "http://localhost:3000/" + (p === "home" ? "" : p); await page.goto(url, { waitUntil: "networkidle", timeout: 120000 });
  // reveal scroll-triggered content
  await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 120)); } window.scrollTo(0, 0); });
  await page.waitForTimeout(1200);
  const name = p.replace(/\//g, "_");
  await page.screenshot({ path: `${outDir}/${name}-top.png` });
  await page.screenshot({ path: `${outDir}/${name}-full.png`, fullPage: true });
  console.log("saved", name);
}
await browser.close();
