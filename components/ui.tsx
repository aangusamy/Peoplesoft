"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.5, delay, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}

export function SectionHeader({ index, eyebrow, title, intro }: { index: string; eyebrow: string; title: ReactNode; intro?: string }) {
  return (
    <Reveal className="mb-12 grid gap-6 border-t border-line pt-6 md:grid-cols-12">
      <div className="font-mono text-xs uppercase tracking-[0.14em] text-muted md:col-span-3">
        <span className="text-accent">{index}</span> / {eyebrow}
      </div>
      <div className="md:col-span-9">
        <h2 className="font-serif text-4xl leading-[1.05] tracking-tight sm:text-5xl">{title}</h2>
        {intro && <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">{intro}</p>}
      </div>
    </Reveal>
  );
}

export function selectProduct(id: string) {
  if (typeof window === "undefined") return;
  history.replaceState(null, "", `#p-${id}`);
  window.dispatchEvent(new CustomEvent("select-product", { detail: id }));
  document.getElementById("products")?.scrollIntoView({ behavior: "smooth" });
}
