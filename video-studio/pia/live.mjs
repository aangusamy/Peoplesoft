// The Pia take: one signed-in browser, driven one command at a time (c.py), so each move can react to Pia's real answer.
// Recording is switched on per section: CDP screencast frames + an event log (mouse, clicks, keys, marks). The cursor,
// the browser chrome, zooms and labels are drawn later (frames.py, compose.py).
//
//   node live.mjs            then: python c.py <op> '<json>'
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium, routeVM, signIn, HOME } from "./pslib.mjs";

export const VW = 1640, VH = 812, DSF = 1.5;
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"));
const sleep = (ms) => new Promise((r) => setTimeout(r, Math.max(0, ms)));
const now = () => Date.now() / 1000;
const ease = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);

const b = await chromium.launch({ channel: "msedge", headless: true });
const ctx = await b.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: DSF, acceptDownloads: true });
const netlog = [];
await routeVM(ctx, (m) => netlog.push(m));
const page = await ctx.newPage();
page.setDefaultTimeout(60000);
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("dialog", (d) => { errors.push("dialog: " + d.message()); d.dismiss().catch(() => {}); });
await signIn(page);
await page.waitForTimeout(2500);
const cdp = await ctx.newCDPSession(page);

// ------------------------------------------------------------------ recording
let rec = null; // { dir, events, framesLog, writes, seq }
let mx = VW / 2, my = VH / 2;
let slow = 0, lastSaved = 0, pending = null, timer = null;
const log = (o) => rec && rec.events.write(JSON.stringify({ t: now(), ...o }) + "\n");
const save = (f) => {
  lastSaved = Date.now();
  const i = ++rec.seq;
  const file = `${String(i).padStart(6, "0")}.jpg`;
  rec.writes.push(fs.promises.writeFile(path.join(rec.dir, "frames", file), Buffer.from(f.data, "base64")));
  rec.framesLog.write(JSON.stringify({ i, file, ts: f.metadata.timestamp, t: now() }) + "\n");
};
const flush = () => { clearTimeout(timer); timer = null; if (pending && rec) save(pending); pending = null; };
cdp.on("Page.screencastFrame", (f) => {
  cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => {});
  if (!rec) return;
  if (slow && Date.now() - lastSaved < slow) {
    pending = f;
    timer ??= setTimeout(flush, slow - (Date.now() - lastSaved));
    return;
  }
  pending = null;
  save(f);
});

async function recStart(name) {
  const dir = path.join(D, "rec", name);
  if (fs.existsSync(dir)) fs.renameSync(dir, `${dir}-old-${Date.now()}`); // a live take is never overwritten
  fs.mkdirSync(path.join(dir, "frames"), { recursive: true });
  fs.writeFileSync(path.join(dir, "meta.json"), JSON.stringify({ vw: VW, vh: VH, dsf: DSF, url: page.url() }));
  rec = { dir, seq: 0, writes: [], events: fs.createWriteStream(path.join(dir, "events.jsonl")), framesLog: fs.createWriteStream(path.join(dir, "frames.jsonl")) };
  await cdp.send("Page.startScreencast", { format: "jpeg", quality: 90, maxWidth: VW * DSF, maxHeight: VH * DSF, everyNthFrame: 1 });
  log({ type: "start", url: page.url() });
  log({ type: "mouse", x: mx, y: my });
  await page.evaluate(() => document.body.style.setProperty("--rec-nudge", String(Math.random())));
  await sleep(300);
  return { dir };
}

async function recStop() {
  if (!rec) return { stopped: false };
  log({ type: "end" });
  await sleep(500);
  flush();
  await cdp.send("Page.stopScreencast").catch(() => {});
  const r = rec;
  rec = null;
  await Promise.all(r.writes);
  await new Promise((ok) => r.events.end(ok));
  await new Promise((ok) => r.framesLog.end(ok));
  return { frames: r.seq, dir: r.dir };
}

// ------------------------------------------------------------------ the pointer
async function glide(x, y, ms = 650) {
  const x0 = mx, y0 = my;
  const dist = Math.hypot(x - x0, y - y0);
  if (dist < 2) return;
  ms = Math.min(ms, 300 + dist * 0.9);
  const n = Math.max(6, Math.round(ms / 16));
  const t0 = Date.now();
  for (let i = 1; i <= n; i++) {
    const p = ease(i / n);
    mx = x0 + (x - x0) * p;
    my = y0 + (y - y0) * p;
    await page.mouse.move(mx, my);
    log({ type: "mouse", x: mx, y: my });
    await sleep(t0 + (ms * i) / n - Date.now());
  }
}

function loc(a) {
  // a target: {sel} (CSS, optional nth), {text} (exact-ish text, optional within), {role,name}
  let l;
  if (a.sel) l = page.locator(a.sel);
  else if (a.text) l = (a.within ? page.locator(a.within) : page).getByText(a.text, { exact: !!a.exact });
  else if (a.role) l = page.getByRole(a.role, { name: a.name });
  if (!l) throw new Error("no target");
  return a.nth === -1 ? l.last() : l.nth(a.nth ?? 0);
}

async function boxOf(a) {
  if (a.x !== undefined) return { x: a.x, y: a.y, width: 0, height: 0 };
  const l = loc(a);
  await l.waitFor({ state: "visible", timeout: a.timeout ?? 60000 });
  if (!a.noscroll) await l.scrollIntoViewIfNeeded().catch(() => {});
  return await l.boundingBox();
}

async function click(a) {
  const bx = await boxOf(a);
  await glide(bx.x + bx.width * (a.dx ?? 0.5), bx.y + bx.height * (a.dy ?? 0.5), a.ms);
  await sleep(a.pause ?? 180);
  log({ type: "click", x: mx, y: my });
  await page.mouse.down();
  await sleep(70);
  await page.mouse.up();
  await sleep(a.after ?? 300);
  return { x: mx, y: my };
}

// ------------------------------------------------------------------ reading the page
function domDump(sel, depth = 9) {
  return page.evaluate(({ sel, depth }) => {
    const root = document.querySelector(sel);
    if (!root) return "none: " + sel;
    const out = [];
    const walk = (n, d) => {
      if (d > depth) return;
      for (const c of n.children) {
        const st = getComputedStyle(c);
        if (st.display === "none" || st.visibility === "hidden") continue;
        const own = [...c.childNodes].filter((x) => x.nodeType === 3).map((x) => x.nodeValue.trim()).join(" ").trim();
        const cls = typeof c.className === "string" && c.className ? "." + c.className.trim().split(/\s+/).join(".") : "";
        const extra = c.tagName === "INPUT" || c.tagName === "TEXTAREA" || c.tagName === "SELECT" ? ` [${c.type || ""} value=${JSON.stringify(c.value).slice(0, 40)} ph=${c.placeholder || ""}]` : "";
        if (!["svg", "path", "i"].includes(c.tagName.toLowerCase()))
          out.push(`${"  ".repeat(d)}<${c.tagName.toLowerCase()}${c.id ? "#" + c.id : ""}${cls}>${extra} ${own.slice(0, 140)}`);
        walk(c, d + 1);
      }
    };
    walk(root, 0);
    return out.join("\n");
  }, { sel, depth });
}

const status = () => page.evaluate(() => document.querySelector("#psa-status")?.innerText || "");

// ------------------------------------------------------------------ commands
const ops = {
  async shot({ name = "s", full = false }) {
    const f = path.join(D, "shots", `${name}.png`);
    fs.mkdirSync(path.dirname(f), { recursive: true });
    await page.screenshot({ path: f, scale: "css", fullPage: full });
    return { f };
  },
  async eval({ js }) { return await page.evaluate(js); },
  async dom({ sel = "#psa-log", depth }) { return await domDump(sel, depth); },
  async text({ sel = "#psa-log" }) { return await page.locator(sel).first().innerText(); },
  status: async () => ({ status: await status(), url: page.url() }),
  rec_start: async ({ name }) => await recStart(name),
  rec_stop: recStop,
  async mark({ id, ...extra }) { log({ type: "mark", id, ...extra }); return { ok: true, t: now() }; },
  ff: async ({ on }) => { slow = on ? 300 : 0; if (!on) flush(); log({ type: "ff", on }); return { ok: true }; },
  hover: async (a) => { const bx = await boxOf(a); await glide(bx.x + bx.width * (a.dx ?? 0.5), bx.y + bx.height * (a.dy ?? 0.5), a.ms); return { x: mx, y: my }; },
  move: async ({ x, y, ms }) => { await glide(x, y, ms); return { x: mx, y: my }; },
  click,
  async type({ text, delay = 45, ...a }) {
    if (a.sel || a.text) await click(a);
    log({ type: "typing", text });
    await page.keyboard.type(text, { delay });
    return { ok: true };
  },
  async press({ key, label }) { log({ type: "keys", label: label ?? key }); await page.keyboard.press(key); return { ok: true }; },
  async fill({ sel, value }) { await page.locator(sel).first().fill(value); return { ok: true }; },
  async upload({ sel = "#psa-file", files }) { await page.setInputFiles(sel, files); log({ type: "upload", files }); return { ok: true }; },
  async wait({ ms }) { await sleep(ms); return { ok: true }; },
  async waitfor({ js, timeout = 300000, step = 300 }) {
    const end = Date.now() + timeout;
    while (Date.now() < end) {
      const v = await page.evaluate(js).catch(() => false);
      if (v) return { ok: true, v };
      await sleep(step);
    }
    return { ok: false, status: await status() };
  },
  async ready({ timeout = 300000, settle = 800 }) {
    // until Pia is Ready again (after it was busy)
    const end = Date.now() + timeout;
    await sleep(600);
    while (Date.now() < end) {
      if (/^ready/i.test((await status()).trim())) { await sleep(settle); return { ok: true, status: await status() }; }
      await sleep(300);
    }
    return { ok: false, status: await status() };
  },
  async scroll({ sel = "#psa-log", by = 300, to }) {
    await page.evaluate(({ sel, by, to }) => {
      const el = document.querySelector(sel);
      if (!el) return;
      el.scrollTo({ top: to === "end" ? el.scrollHeight : to ?? el.scrollTop + by, behavior: "smooth" });
    }, { sel, by, to });
    log({ type: "scroll", sel });
    await sleep(700);
    return { ok: true };
  },
  async goto({ url = HOME }) { await page.goto(url, { waitUntil: "domcontentloaded" }); await page.waitForTimeout(1500); return { url: page.url() }; },
  async errors() { return { errors: errors.slice(-20), net: netlog.slice(-20) }; },
  async quit() { await recStop(); setTimeout(() => process.exit(0), 300); await b.close(); return { bye: true }; },
};

http.createServer(async (req, res) => {
  let body = "";
  for await (const c of req) body += c;
  let out;
  try {
    const { op, ...a } = JSON.parse(body || "{}");
    if (!ops[op]) throw new Error("unknown op " + op);
    out = { ok: true, r: await ops[op](a) };
  } catch (e) {
    out = { ok: false, error: e.message.split("\n").slice(0, 6).join("\n") };
  }
  res.setHeader("content-type", "application/json");
  res.end(JSON.stringify(out));
}).listen(3913, "127.0.0.1", () => console.log("live: signed in, listening on 127.0.0.1:3913"));
