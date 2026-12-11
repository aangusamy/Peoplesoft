"use client";

import { useId, useState } from "react";
import { Plus } from "lucide-react";
import { faqs } from "@/lib/products";

export default function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  const base = useId();
  return (
    <section id="faq" aria-labelledby="faq-title" className="section scroll-mt-16">
      <div className="page grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="label">FAQ</p>
          <h2 id="faq-title" className="h2 mt-4">
            Common questions.
          </h2>
          <p className="mt-4 text-[16px] leading-relaxed">
            Something not covered here?{" "}
            <a href="/contact" className="link">
              Ask us
            </a>
            .
          </p>
        </div>
        <div className="lg:col-span-8">
          <ul className="border-t border-line">
            {faqs.map((f, i) => {
              const isOpen = open === i;
              const btn = `${base}-q${i}`;
              const panel = `${base}-a${i}`;
              return (
                <li key={f.q} className="border-b border-line">
                  <h3>
                    <button
                      id={btn}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panel}
                      onClick={() => setOpen(isOpen ? null : i)}
                      className="flex w-full items-center justify-between gap-6 py-5 text-left font-display text-[17px] font-semibold text-ink hover:text-cobalt focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt"
                    >
                      {f.q}
                      <Plus
                        className={`h-5 w-5 shrink-0 text-muted transition-transform duration-200 ${isOpen ? "rotate-45" : ""}`}
                        aria-hidden
                      />
                    </button>
                  </h3>
                  <div
                    id={panel}
                    role="region"
                    aria-labelledby={btn}
                    className={`grid transition-[grid-template-rows] duration-300 ease-out ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
                  >
                    <div className="overflow-hidden" aria-hidden={!isOpen}>
                      <p className="max-w-2xl pb-6 text-[15.5px] leading-relaxed">{f.a}</p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
