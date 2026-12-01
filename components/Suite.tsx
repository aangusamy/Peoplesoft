"use client";

import { ArrowUpRight } from "lucide-react";
import { lanes, products } from "@/lib/products";
import { Reveal, SectionHeader, selectProduct } from "./ui";

export default function Suite() {
  return (
    <section id="suite" className="mx-auto max-w-page px-4 py-24 sm:px-6">
      <SectionHeader
        index="01"
        eyebrow="The suite"
        title={<>One suite for the whole <em>PeopleSoft lifecycle.</em></>}
        intro="Six tools that share the same rules: read-only by default, upgrade-safe, and transparent about every AI call."
      />
      <div className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line lg:grid-cols-3">
        {lanes.map((lane, li) => (
          <div key={lane.id} className="flex flex-col bg-paper p-6 sm:p-8">
            <Reveal delay={li * 0.08}>
              <div className="font-mono text-xs uppercase tracking-[0.14em] text-accent">
                {String(li + 1).padStart(2, "0")} — {lane.label}
              </div>
              <p className="mt-3 min-h-[3rem] text-[15px] leading-relaxed text-muted">{lane.blurb}</p>
            </Reveal>
            <div className="mt-6 flex flex-1 flex-col gap-3">
              {products
                .filter((p) => p.lane === lane.id)
                .map((p, pi) => (
                  <Reveal key={p.id} delay={li * 0.08 + pi * 0.05}>
                    <button
                      onClick={() => selectProduct(p.id)}
                      className="group w-full rounded-xl border border-line bg-surface p-5 text-left transition-all hover:-translate-y-0.5 hover:border-ink/30"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-lg font-semibold tracking-tight">{p.name}</span>
                            <span className="rounded-full border border-line px-2 py-0.5 font-mono text-[10px] text-muted">{p.status}</span>
                          </div>
                          <div className="mt-1 font-serif text-xl italic leading-snug">{p.tagline}</div>
                        </div>
                        <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-muted transition-colors group-hover:text-accent" />
                      </div>
                      <div className="mt-3 font-mono text-[11px] text-muted">For {p.audience.toLowerCase()}</div>
                    </button>
                  </Reveal>
                ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
