// Look around (no Claude calls unless MSG is set): sign in, open Pia, screenshot, dump the panel.
//   node explore.mjs [outdir]          MSG="..." sends one chat message and waits for the answer
import fs from "node:fs";
import { chromium, routeVM, signIn } from "./pslib.mjs";

const out = process.argv[2] || "explore";
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ channel: "msedge" });
const ctx = await b.newContext({ viewport: { width: 1440, height: 810 } });
const logs = [];
await routeVM(ctx, (m) => logs.push(m));
const p = await ctx.newPage();
p.on("pageerror", (e) => logs.push("[pageerror] " + e.message));
await signIn(p);
await p.waitForTimeout(3000);
await p.screenshot({ path: `${out}/1-home.png` });
const fab = p.locator("text=Ask Pia").first();
if (await fab.count()) await fab.click();
else await p.evaluate(() => window.PSAgent.open && window.PSAgent.open());
await p.waitForTimeout(2500);
await p.screenshot({ path: `${out}/2-panel.png` });
fs.writeFileSync(`${out}/panel.txt`, await p.evaluate(() => {
  const el = document.querySelector("#psa-panel");
  if (!el) return "no panel";
  const walk = (n, d) => {
    if (d > 7) return "";
    let s = "";
    for (const c of n.children) {
      const t = (c.childElementCount ? "" : (c.innerText || "").trim().slice(0, 80)).replace(/\n/g, " ");
      s += `${"  ".repeat(d)}<${c.tagName.toLowerCase()}${c.id ? "#" + c.id : ""}${c.className && typeof c.className === "string" ? "." + c.className.split(/\s+/).join(".") : ""}> ${t}\n`;
      s += walk(c, d + 1);
    }
    return s;
  };
  const r = el.getBoundingClientRect();
  return `panel ${JSON.stringify(r)}\n` + walk(el, 0);
}));
console.log("api", await p.evaluate(() => Object.keys(window.PSAgent).join(" ")));
if (process.env.MSG) {
  await p.fill("#psa-input", process.env.MSG);
  await p.click("#psa-send");
  const t0 = Date.now();
  await p.waitForFunction(() => /ready/i.test(document.querySelector("#psa-status")?.innerText || ""), null, { timeout: 300000 }).catch(() => {});
  console.log("answered in", ((Date.now() - t0) / 1000).toFixed(1), "s");
  await p.waitForTimeout(1500);
  await p.screenshot({ path: `${out}/3-answer.png` });
  fs.writeFileSync(`${out}/answer.txt`, await p.locator("#psa-log").innerText());
}
await p.click("#psa-feat").catch(() => {});
await p.waitForTimeout(1000);
await p.screenshot({ path: `${out}/4-features.png` });
console.log(logs.filter((l) => !/origin-keyed|unload/.test(l)).slice(0, 20).join("\n"));
await b.close();
