import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight, ShieldCheck } from "lucide-react";
import { getProduct, products } from "@/lib/products";
import VisualBlock from "@/components/VisualBlock";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const p = getProduct(params.slug);
  return p ? { title: `${p.name} — ${p.tagline}`, description: p.oneLiner } : {};
}

export default function ProductPage({ params }: { params: { slug: string } }) {
  const p = getProduct(params.slug);
  if (!p) notFound();
  const i = products.indexOf(p);
  const next = products[(i + 1) % products.length];

  return (
    <article>
      {/* Hero */}
      <header className="relative overflow-hidden border-b border-edge">
        <div aria-hidden className="dot-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
        <div className="relative mx-auto max-w-page px-4 pb-16 pt-10 sm:px-6">
          <Link href="/#products" className="inline-flex items-center gap-1.5 text-sm text-faint hover:text-fg">
            <ArrowLeft className="h-3.5 w-3.5" /> All tools
          </Link>
          <div className="mt-8 grid items-end gap-6 lg:grid-cols-[1.2fr_1fr]">
            <div>
              <div className="flex items-center gap-2 font-mono text-[12px] uppercase tracking-wider">
                <span className="text-brand-soft">{p.category}</span>
                <span className="rounded border border-edge px-1.5 py-px text-faint">{p.status}</span>
              </div>
              <h1 className="mt-3 text-4xl font-semibold tracking-[-0.03em] sm:text-6xl">{p.name}</h1>
              <p className="mt-3 text-xl text-fg sm:text-2xl">{p.tagline}</p>
            </div>
            <p className="text-[16px] leading-relaxed text-dim">{p.problem}</p>
          </div>
          <div className="mt-12">
            <VisualBlock v={p.hero} priority />
          </div>
        </div>
      </header>

      {/* Architecture */}
      <section className="border-b border-edge">
        <div className="mx-auto max-w-page px-4 py-16 sm:px-6">
          <div className="mb-6 font-mono text-[12px] uppercase tracking-wider text-faint">How it fits together</div>
          <ol className="grid gap-3 md:grid-cols-4">
            {p.architecture.map((a, idx) => (
              <li key={a.label} className="relative rounded-xl border border-edge bg-panel p-4">
                <div className="font-mono text-[11px] text-brand-soft">{String(idx + 1).padStart(2, "0")}</div>
                <div className="mt-2 font-medium">{a.label}</div>
                <div className="mt-0.5 text-sm text-dim">{a.detail}</div>
                {idx < p.architecture.length - 1 && (
                  <ArrowRight aria-hidden className="absolute -right-[18px] top-1/2 z-10 hidden h-4 w-4 -translate-y-1/2 text-faint md:block" />
                )}
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Deep dive */}
      <section className="mx-auto max-w-page space-y-24 px-4 py-24 sm:px-6">
        {p.sections.map((s, idx) => {
          const key = (v: typeof s.visual) => (v.kind === "shot" ? v.src : v.id);
          if (key(s.visual) === key(p.hero))
            return (
              <div key={s.title} className="grid gap-6 border-l-2 border-brand pl-6 lg:grid-cols-12">
                <div className="lg:col-span-4">
                  <div className="font-mono text-[12px] uppercase tracking-wider text-brand-soft">{s.eyebrow}</div>
                  <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">{s.title}</h2>
                </div>
                <div className="lg:col-span-8">
                  <p className="leading-relaxed text-dim">{s.body}</p>
                  {s.bullets && (
                    <ul className="mt-5 grid gap-2 text-sm text-dim sm:grid-cols-3">
                      {s.bullets.map((b) => (
                        <li key={b} className="rounded-lg border border-edge bg-panel px-3 py-2">{b}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            );
          return (
          <div key={s.title} className="grid items-center gap-10 lg:grid-cols-12">
            <div className={`lg:col-span-4 ${idx % 2 ? "lg:order-2" : ""}`}>
              <div className="font-mono text-[12px] uppercase tracking-wider text-brand-soft">{s.eyebrow}</div>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">{s.title}</h2>
              <p className="mt-4 leading-relaxed text-dim">{s.body}</p>
              {s.bullets && (
                <ul className="mt-5 space-y-2 text-sm text-dim">
                  {s.bullets.map((b) => (
                    <li key={b} className="flex gap-2.5"><span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-brand" />{b}</li>
                  ))}
                </ul>
              )}
            </div>
            <div className={`lg:col-span-8 ${idx % 2 ? "lg:order-1" : ""}`}>
              <VisualBlock v={s.visual} />
            </div>
          </div>
          );
        })}
      </section>

      {/* Safety + specs */}
      <section className="border-t border-edge bg-panel/40">
        <div className="mx-auto grid max-w-page gap-10 px-4 py-20 sm:px-6 lg:grid-cols-2">
          <div>
            <h2 className="flex items-center gap-2 text-xl font-semibold"><ShieldCheck className="h-5 w-5 text-ok" /> Safety model</h2>
            <ul className="mt-6 space-y-3">
              {p.safety.map((s) => (
                <li key={s} className="rounded-lg border border-edge bg-bg px-4 py-3 text-[15px] text-dim">{s}</li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-xl font-semibold">Specs</h2>
            <dl className="mt-6 divide-y divide-edge rounded-xl border border-edge bg-bg">
              {p.specs.map(([k, v]) => (
                <div key={k} className="grid gap-1 px-4 py-3 sm:grid-cols-[9rem_1fr]">
                  <dt className="font-mono text-[12px] uppercase tracking-wider text-faint">{k}</dt>
                  <dd className="text-[15px] text-dim">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* Next */}
      <section className="border-t border-edge">
        <div className="mx-auto flex max-w-page flex-col gap-6 px-4 py-14 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <Link href={`/products/${next.slug}`} className="group">
            <div className="font-mono text-[12px] uppercase tracking-wider text-faint">Next tool</div>
            <div className="mt-1 flex items-center gap-2 text-2xl font-semibold tracking-tight">
              {next.name} <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </div>
            <div className="text-dim">{next.tagline}</div>
          </Link>
          <Link href="/#contact" className="w-fit rounded-lg bg-fg px-5 py-2.5 text-sm font-medium text-bg hover:bg-white">Book a demo</Link>
        </div>
      </section>
    </article>
  );
}
