"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronDown, Menu, X } from "lucide-react";
import { products } from "@/lib/products";
import Logo from "./Logo";

export default function Nav() {
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-edge/80 bg-bg/80 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-page items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-8">
          <Logo />
          <nav className="hidden items-center gap-1 md:flex">
            <div className="relative" onMouseEnter={() => setMenu(true)} onMouseLeave={() => setMenu(false)}>
              <button
                className="flex items-center gap-1 rounded-md px-3 py-1.5 text-sm text-dim hover:text-fg"
                aria-expanded={menu}
                onClick={() => setMenu(!menu)}
              >
                Products <ChevronDown className="h-3.5 w-3.5" />
              </button>
              {menu && (
                <div className="absolute left-0 top-full pt-2">
                  <div className="grid w-[520px] grid-cols-2 gap-1 rounded-xl border border-edge bg-panel p-2 shadow-2xl shadow-black/50">
                    {products.map((p) => (
                      <Link key={p.slug} href={`/products/${p.slug}`} onClick={() => setMenu(false)} className="rounded-lg p-3 hover:bg-raised">
                        <div className="flex items-center gap-2 text-sm font-medium">
                          {p.name}
                          <span className="font-mono text-[10px] text-faint">{p.category}</span>
                        </div>
                        <div className="mt-0.5 text-[13px] leading-snug text-dim">{p.tagline}</div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <Link href="/#safety" className="rounded-md px-3 py-1.5 text-sm text-dim hover:text-fg">Safety</Link>
            <Link href="/#changelog" className="rounded-md px-3 py-1.5 text-sm text-dim hover:text-fg">Changelog</Link>
          </nav>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/#contact" className="hidden rounded-md bg-fg px-3.5 py-1.5 text-sm font-medium text-bg hover:bg-white sm:block">
            Book a demo
          </Link>
          <button className="grid h-9 w-9 place-items-center rounded-md border border-edge md:hidden" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="border-t border-edge bg-bg px-4 py-3 md:hidden">
          <div className="pb-1 font-mono text-[11px] uppercase tracking-wider text-faint">Products</div>
          {products.map((p) => (
            <Link key={p.slug} href={`/products/${p.slug}`} onClick={() => setOpen(false)} className="block py-2">
              {p.name} <span className="text-sm text-dim">— {p.tagline}</span>
            </Link>
          ))}
          <div className="mt-2 border-t border-edge pt-2">
            {[["Safety", "/#safety"], ["Changelog", "/#changelog"], ["Book a demo", "/#contact"]].map(([l, h]) => (
              <Link key={h} href={h} onClick={() => setOpen(false)} className="block py-2">{l}</Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
