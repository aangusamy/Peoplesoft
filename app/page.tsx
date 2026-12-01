import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { changelog, nextUp, products } from "@/lib/products";
import { BrowserFrame, Terminal } from "@/components/Frames";
import Mock from "@/components/mocks";

const stack = ["PeopleTools 8.58 – 8.61", "Oracle", "SQL Server", "Tuxedo / WebLogic", "Fluid & Classic", "Claude", "OpenAI", "Azure OpenAI", "Gemini"];

const safety = [
  ["read_only", "true", "Catalog reads use a SELECT-only account."],
  ["writes_via", '"pside.exe"', "Definitions change only through Oracle's own tools."],
  ["delivered_objects_modified", "0", "PSX appends one stub; nothing else is touched."],
  ["ai.confirm_cost", "true", "Tokens and cost are shown before every call."],
  ["ai.evidence_visible", "true", "You can read — and edit — what will be sent."],
  ["ai.provider", '"yours"', "Claude, OpenAI, Azure OpenAI or Gemini. Or none."],
];

function ProductCard({ slug, wide = false, children }: { slug: string; wide?: boolean; children: React.ReactNode }) {
  const p = products.find((x) => x.slug === slug)!;
  return (
    <Link
      href={`/products/${slug}`}
      className={`group relative flex flex-col overflow-hidden rounded-2xl border border-edge bg-panel transition-colors hover:border-[#34343c] ${wide ? "lg:col-span-2" : ""}`}
    >
      <div className="p-6">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[11px] uppercase tracking-wider text-brand-soft">{p.category}</span>
          <span className="font-mono text-[11px] text-faint">· {p.status}</span>
          <ArrowUpRight className="ml-auto h-4 w-4 text-faint transition-colors group-hover:text-fg" />
        </div>
        <h3 className="mt-2 text-xl font-semibold tracking-tight">{p.name}</h3>
        <p className="mt-1 text-[15px] leading-relaxed text-dim">{p.oneLiner}</p>
      </div>
      <div className="pointer-events-none mt-auto max-h-[300px] overflow-hidden px-6 fade-b">{children}</div>
    </Link>
  );
}

export default function Home() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-edge">
        <div aria-hidden className="dot-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
        <div aria-hidden className="absolute left-1/2 top-[-200px] h-[500px] w-[900px] -translate-x-1/2 rounded-full bg-brand/20 blur-[120px]" />
        <div className="relative mx-auto max-w-page px-4 pt-16 sm:px-6 sm:pt-24">
          <Link href="/products/pscode" className="mx-auto flex w-fit items-center gap-2 rounded-full border border-edge bg-panel/80 px-3 py-1 text-[13px] text-dim hover:text-fg">
            <span className="rounded-full bg-brand/20 px-2 py-px font-mono text-[11px] text-brand-soft">New</span>
            PScode v0.1 — Application Designer in the browser
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <h1 className="mx-auto mt-6 max-w-3xl text-center text-[clamp(2.4rem,6vw,4.25rem)] font-semibold leading-[1.04] tracking-[-0.035em]">
            PeopleSoft development, <span className="bg-gradient-to-r from-brand-soft to-[#a5b4fc] bg-clip-text text-transparent">finally modern.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-center text-lg leading-relaxed text-dim">
            A browser IDE for PeopleCode, an AI reviewer beside App Designer, 3-way upgrade analysis, a diagnostic
            doctor for slow domains and a modern UI layer — built by PeopleSoft engineers, safe for production.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="#contact" className="rounded-lg bg-fg px-5 py-2.5 text-sm font-medium text-bg hover:bg-white">Book a demo</Link>
            <Link href="#products" className="rounded-lg border border-edge bg-panel px-5 py-2.5 text-sm font-medium hover:border-[#34343c]">Explore the tools</Link>
          </div>
          <div className="relative mx-auto mt-14 max-w-5xl">
            <div aria-hidden className="absolute -inset-x-10 -top-6 bottom-10 rounded-[2rem] bg-gradient-to-b from-brand/20 to-transparent blur-2xl" />
            <div className="relative">
              <BrowserFrame src="/screens/pscode-validate.webp" alt="PScode PeopleCode editor flagging a missing End-If" priority />
            </div>
          </div>
        </div>
      </section>

      {/* Stack strip */}
      <section className="border-b border-edge">
        <div className="mx-auto flex max-w-page flex-wrap items-center justify-center gap-x-8 gap-y-3 px-4 py-6 sm:px-6">
          <span className="font-mono text-[11px] uppercase tracking-wider text-faint">Works with</span>
          {stack.map((s) => (
            <span key={s} className="text-sm text-dim">{s}</span>
          ))}
        </div>
      </section>

      {/* Numbers */}
      <section className="mx-auto max-w-page px-4 py-20 sm:px-6">
        <div className="grid gap-px overflow-hidden rounded-2xl border border-edge bg-edge sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["0 / 6,000", "false positives from the PeopleCode checker on delivered programs"],
            ["~2 s", "to open a 4,060-step delivered App Engine in PScode"],
            ["5k vs 150k", "tokens to merge a 2,800-line program in the Upgrade Analyzer"],
            ["1", "delivered object touched by PSX — and it has a kill switch"],
          ].map(([n, l]) => (
            <div key={n} className="bg-bg p-6">
              <div className="font-mono text-2xl font-medium tracking-tight">{n}</div>
              <div className="mt-2 text-sm leading-relaxed text-dim">{l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Products bento */}
      <section id="products" className="mx-auto max-w-page px-4 pb-24 sm:px-6">
        <div className="mb-10 max-w-2xl">
          <div className="font-mono text-[12px] uppercase tracking-wider text-brand-soft">The tools</div>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">One toolkit, from first line of code to production.</h2>
          <p className="mt-3 text-dim">Each tool stands alone. Together they cover building, understanding, upgrading, operating and using PeopleSoft.</p>
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          <ProductCard slug="pscode" wide>
            <BrowserFrame src="/screens/pscode-record.webp" alt="PScode record editor" />
          </ProductCard>
          <ProductCard slug="psiq"><Mock id="psiq-cost" /></ProductCard>
          <ProductCard slug="upgrade-analyzer"><Mock id="upgrade-report" /></ProductCard>
          <ProductCard slug="psadmin-doctor" wide><Terminal id="doctor-chart" maxH="max-h-[260px]" /></ProductCard>
          <ProductCard slug="ai-studio" wide><Mock id="studio-graph" /></ProductCard>
          <ProductCard slug="psx"><Mock id="psx-palette" /></ProductCard>
        </div>
      </section>

      {/* Safety */}
      <section id="safety" className="border-y border-edge bg-panel/40">
        <div className="mx-auto grid max-w-page gap-12 px-4 py-24 sm:px-6 lg:grid-cols-2">
          <div>
            <div className="font-mono text-[12px] uppercase tracking-wider text-brand-soft">Safety model</div>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Designed for systems that run payroll.</h2>
            <p className="mt-4 text-dim">
              PeopleSoft holds pay, benefits and finance data, and every upgrade has to stay clean. So every tool follows
              the same rules — and none of them depend on trusting the AI.
            </p>
            <ul className="mt-8 space-y-4">
              {[
                ["Read-only by default", "Catalog and database reads use read-only accounts and views."],
                ["Upgrade-safe", "No delivered objects rewritten, nothing injected into Oracle binaries."],
                ["Offline-first", "Parsing, indexing and analysis run locally. AI is an option on top."],
              ].map(([t, d]) => (
                <li key={t} className="flex gap-3">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-ok" />
                  <div><div className="font-medium">{t}</div><div className="text-sm text-dim">{d}</div></div>
                </li>
              ))}
            </ul>
          </div>
          <div className="overflow-hidden rounded-xl border border-edge bg-[#0b0b0e]">
            <div className="border-b border-edge px-4 py-2 font-mono text-[11px] text-faint">defaults.toml</div>
            <pre className="overflow-x-auto p-5 font-mono text-[12.5px] leading-[1.9]">
              {safety.map(([k, v, c]) => (
                <div key={k}>
                  <div className="text-faint"># {c}</div>
                  <div><span className="text-brand-soft">{k}</span> <span className="text-faint">=</span> <span className="text-ok">{v}</span></div>
                </div>
              ))}
            </pre>
          </div>
        </div>
      </section>

      {/* Changelog */}
      <section id="changelog" className="mx-auto grid max-w-page gap-12 px-4 py-24 sm:px-6 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <div className="font-mono text-[12px] uppercase tracking-wider text-brand-soft">Changelog</div>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Shipping every week.</h2>
          <div className="mt-8 rounded-xl border border-edge bg-panel p-5">
            <div className="mb-3 font-mono text-[11px] uppercase tracking-wider text-faint">Up next</div>
            <ul className="space-y-2.5 text-sm text-dim">
              {nextUp.map((n) => (
                <li key={n} className="flex gap-2.5"><span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-brand" />{n}</li>
              ))}
            </ul>
          </div>
        </div>
        <ol className="relative border-l border-edge">
          {changelog.map((c) => (
            <li key={c.date + c.text} className="mb-8 ml-6 last:mb-0">
              <span className="absolute -left-[5px] mt-1.5 h-2.5 w-2.5 rounded-full border-2 border-bg bg-brand" />
              <div className="flex flex-wrap items-baseline gap-x-3">
                <time className="font-mono text-[12px] text-faint">{c.date}</time>
                <span className="text-sm font-medium">{c.product}</span>
              </div>
              <p className="mt-1 text-[15px] text-dim">{c.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* CTA */}
      <section id="contact" className="border-t border-edge">
        <div className="relative mx-auto max-w-page overflow-hidden px-4 py-24 text-center sm:px-6">
          <div aria-hidden className="absolute inset-x-0 bottom-[-250px] mx-auto h-[400px] w-[700px] rounded-full bg-brand/20 blur-[120px]" />
          <h2 className="relative text-3xl font-semibold tracking-tight sm:text-5xl">See it on your PeopleSoft.</h2>
          <p className="relative mx-auto mt-4 max-w-xl text-dim">
            A 30-minute walkthrough on a demo environment — or yours. Technical papers for PScode and AI Studio are
            available on request.
          </p>
          <div className="relative mt-8 flex flex-wrap justify-center gap-3">
            <a href="mailto:contact@example.com?subject=PeopleSoft%20AI%20Studio%20demo" className="rounded-lg bg-fg px-5 py-2.5 text-sm font-medium text-bg hover:bg-white">Book a demo</a>
            <a href="mailto:contact@example.com?subject=Technical%20papers" className="rounded-lg border border-edge bg-panel px-5 py-2.5 text-sm font-medium hover:border-[#34343c]">Request the technical papers</a>
          </div>
        </div>
      </section>
    </>
  );
}
