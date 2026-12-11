// PeopleSoft on the demo VM, for the recordings.
//
// The VM's web profile and the Pia service are set up for the owner's public (ngrok) addresses, and those tunnels are
// off. Nothing on the VM is changed for the video: the recording browser asks for the public addresses as usual, and
// these routes answer them from the VM (PeopleSoft on :8000, the Pia service on :8080). So the pages, the widget and
// the service run exactly as configured, origin checks included.
import { createRequire } from "node:module";

export const PUB = "https://donte-nongerminal-viscously.ngrok-free.dev";
export const AGENT = "https://oversight-maritime-saturday.ngrok-free.dev";
export const VM = "http://192.168.56.103:8000";
export const SVC = "http://192.168.56.103:8080";
export const HOME = PUB + "/psc/ps/EMPLOYEE/HRMS/c/NUI_FRAMEWORK.PT_LANDINGPAGE.GBL";

const require = createRequire(import.meta.url);
export const { chromium } = require("../node_modules/playwright-core");

export async function routeVM(ctx, log = () => {}) {
  await ctx.route(PUB + "/**", async (route) => {
    const req = route.request();
    const u = new URL(req.url());
    const target = VM + u.pathname + u.search;
    try {
      const r = await route.fetch({ url: target, maxRedirects: 0 });
      const h = r.headers();
      if (h.location && r.status() >= 300 && r.status() < 400) {
        if (req.isNavigationRequest()) {
          // a redirect the browser follows itself is not routed: navigate by script instead
          const loc = new URL(h.location.replace(VM, PUB), PUB).href;
          const hd = { "content-type": "text/html" };
          if (h["set-cookie"]) hd["set-cookie"] = h["set-cookie"];
          await route.fulfill({ status: 200, headers: hd, body: `<script>location.replace(${JSON.stringify(loc)})</script>` });
          return;
        }
        // a sub-resource: follow the redirect here, on the VM
        let rr = r;
        for (let hops = 0; hops < 6 && rr.status() >= 300 && rr.status() < 400 && rr.headers().location; hops++) {
          rr = await route.fetch({ url: new URL(rr.headers().location.replace(PUB, VM), VM).href, method: "GET", maxRedirects: 0 });
        }
        await route.fulfill({ response: rr });
        return;
      }
      await route.fulfill({ response: r });
    } catch (e) {
      log(`[route-fail] ${target} ${e.message}`);
      await route.abort().catch(() => {});
    }
  });
  await ctx.route(AGENT + "/**", async (route) => {
    const u = new URL(route.request().url());
    try {
      const r = await route.fetch({ url: SVC + u.pathname + u.search, timeout: 600000 });
      await route.fulfill({ response: r });
    } catch (e) {
      log(`[agent-fail] ${u.pathname} ${e.message}`);
      await route.abort().catch(() => {});
    }
  });
}

export async function signIn(page, user = process.env.PSU || "PS", pw = process.env.PSP || "PS") {
  await page.goto(PUB + "/psp/ps/EMPLOYEE/HRMS/?cmd=login", { waitUntil: "domcontentloaded" });
  await page.waitForSelector("#userid", { timeout: 60000 });
  await page.fill("#userid", user);
  await page.fill("#pwd", pw);
  await page.click("#go");
  await page.waitForURL(/PT_LANDINGPAGE/, { timeout: 120000 });
  await page.waitForFunction(() => window.PSAgent && window.PSAgent.version, null, { timeout: 120000 });
}
