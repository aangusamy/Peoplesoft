"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check } from "lucide-react";
import { lanes, products } from "@/lib/products";
import { SectionHeader } from "./ui";

export default function ProductExplorer() {
  const [active, setActive] = useState(products[0].id);
  const reduce = useReducedMotion();

  useEffect(() => {
    const fromHash = () => {
      const id = window.location.hash.replace("#p-", "");
      if (products.some((p) => p.id === id)) setActive(id);
    };
    const onSelect = (e: Event) => setActive((e as CustomEvent<string>).detail);
    fromHash();
    if (window.location.hash.startsWith("#p-")) document.getElementById("products")?.scrollIntoView();
    window.addEventListener("select-product", onSelect);
    window.addEventListener("hashchange", fromHash);
    return () => {
      window.removeEventListener("select-product", onSelect);
      window.removeEventListener("hashchange", fromHash);
    };
  }, []);

  const p = products.find((x) => x.id === active)!;
  const lane = lanes.find((l) => l.id === p.lane)!;

  return (
    <section id="products" className="border-y border-line bg-surface/60">
      <div className="mx-auto max-w-page px-4 py-24 sm:px-6">
        <SectionHeader
          index="02"
          eyebrow="Products"
          title={<>What each tool <em>actually does.</em></>}
          intro="Pick a product to see its features, how it works and the safety rules it follows."
        />

        <div role="tablist" aria-label="Products" className="-mx-4 mb-10 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
          {products.map((x) => (
            <button
              key={x.id}
              role="tab"
              aria-selected={x.id === active}
              onClick={() => {
                setActive(x.id);
                history.replaceState(null, "", `#p-${x.id}`);
              }}
              className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                x.id === active ? "border-ink bg-ink text-paper" : "border-line bg-paper text-muted hover:text-ink"
              }`}
            >
              {x.name}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={p.id}
            role="tabpanel"
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.25 }}
            className="grid gap-10 lg:grid-cols-12"
          >
            <div className="min-w-0 lg:col-span-5">
              <div className="font-mono text-xs uppercase tracking-[0.14em] text-accent">
                {lane.label} · {p.status}
              </div>
              <h3 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">{p.name}</h3>
              <p className="mt-3 font-serif text-2xl italic leading-snug sm:text-3xl">{p.tagline}</p>
              <p className="mt-5 text-[16px] leading-relaxed text-muted">{p.summary}</p>

              <dl className="mt-8 grid gap-px overflow-hidden rounded-xl border border-line bg-line">
                {p.facts.map((f) => (
                  <div key={f.label} className="flex items-baseline gap-4 bg-paper px-5 py-4">
                    <dt className="sr-only">{f.label}</dt>
                    <dd className="flex w-full items-baseline gap-4">
                      <span className="min-w-[7.5rem] font-serif text-2xl tracking-tight">{f.value}</span>
                      <span className="text-sm text-muted">{f.label}</span>
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="mt-8 rounded-xl border border-line bg-paper p-5">
                <div className="mb-3 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">Safety model</div>
                <ul className="space-y-2.5">
                  {p.safety.map((s) => (
                    <li key={s} className="flex gap-2.5 text-[15px] leading-snug">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="min-w-0 lg:col-span-7">
              <div className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2">
                {p.features.map((f, i) => (
                  <div key={f.title} className={`bg-paper p-5 ${p.features.length % 2 && i === p.features.length - 1 ? "sm:col-span-2" : ""}`}>
                    <div className="font-semibold tracking-tight">{f.title}</div>
                    <p className="mt-1.5 text-[14.5px] leading-relaxed text-muted">{f.body}</p>
                  </div>
                ))}
              </div>

              <div className="mt-8">
                <div className="mb-4 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">How it works</div>
                <ol className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                  {p.flow.map((step, i) => (
                    <li key={step} className="relative rounded-xl border border-line bg-paper p-4">
                      <span className="font-mono text-xs text-accent">{String(i + 1).padStart(2, "0")}</span>
                      <p className="mt-2 text-[14px] leading-snug">{step}</p>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
