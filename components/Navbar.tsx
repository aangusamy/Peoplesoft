"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronDown, Menu, PlayCircle, X } from "lucide-react";
import { lanes, products } from "@/lib/products";
import Logo from "./Logo";
import ProductIcon from "./ProductIcon";

const links = [
  { href: "/?reel=1", label: "Reel" },
  { href: "/#resources", label: "Red papers" },
  { href: "/#approach", label: "Approach" },
  { href: "/#roadmap", label: "Roadmap" },
  { href: "/#about", label: "About" },
  { href: "/contact", label: "Contact" },
];

const linkCls = "rounded-md px-3 py-2 text-[14.5px] font-medium text-body transition-colors hover:bg-paper hover:text-ink";

export default function Navbar() {
  const pathname = usePathname();
  const [productsOpen, setProductsOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  // Close menus when the route changes.
  useEffect(() => {
    setProductsOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  // Products menu: close on Escape or a click outside.
  useEffect(() => {
    if (!productsOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setProductsOpen(false);
        triggerRef.current?.focus();
      }
    };
    const onClick = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setProductsOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [productsOpen]);

  // Mobile menu: Escape closes it, and the page behind doesn't scroll.
  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMobileOpen(false);
    document.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [mobileOpen]);

  const closeAll = () => {
    setProductsOpen(false);
    setMobileOpen(false);
  };

  return (
    <>
    <header className="sticky top-0 z-40 border-b border-line bg-page/90 backdrop-blur-md supports-[backdrop-filter]:bg-page/75">
      <div className="page flex h-16 items-center justify-between gap-6">
        <Logo />

        <nav aria-label="Main" className="hidden items-center gap-0.5 lg:flex">
          <Link href={links[0].href} scroll={false} className={linkCls}>
            {links[0].label}
          </Link>

          <div ref={menuRef} className="relative">
            <button
              ref={triggerRef}
              type="button"
              aria-expanded={productsOpen}
              aria-controls="products-menu"
              onClick={() => setProductsOpen((o) => !o)}
              className={`${linkCls} inline-flex items-center gap-1 ${productsOpen ? "bg-paper text-ink" : ""}`}
            >
              Tools
              <ChevronDown className={`h-4 w-4 transition-transform ${productsOpen ? "rotate-180" : ""}`} aria-hidden />
            </button>

            {productsOpen && (
              <div
                id="products-menu"
                className="absolute left-1/2 top-full mt-2 w-[min(46rem,calc(100vw-3rem))] -translate-x-1/2 overflow-hidden rounded-lg border border-line bg-surface shadow-window"
              >
                <div className="grid grid-cols-3 divide-x divide-line">
                  {lanes.map((lane) => (
                    <div key={lane.id} className="p-3">
                      <div className="px-2 pb-2 pt-1 text-[11.5px] font-semibold uppercase tracking-[0.09em] text-muted">
                        {lane.label}
                      </div>
                      <ul>
                        {products
                          .filter((p) => p.lane === lane.id)
                          .map((p) => (
                            <li key={p.id}>
                              <Link
                                href={`/products/${p.id}`}
                                onClick={closeAll}
                                className="flex gap-3 rounded-md p-2 hover:bg-paper focus-visible:bg-paper"
                              >
                                <ProductIcon id={p.id} size="sm" />
                                <span className="min-w-0">
                                  <span className="block text-[14.5px] font-semibold text-ink">{p.name}</span>
                                  <span className="block text-[13px] leading-snug text-muted">{p.tagline}</span>
                                </span>
                              </Link>
                            </li>
                          ))}
                      </ul>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between border-t border-line bg-paper px-5 py-3 text-[14px]">
                  <Link href="/#products" onClick={closeAll} className="font-medium text-ink hover:text-cobalt">
                    All products
                  </Link>
                  <Link href="/videos" onClick={closeAll} className="inline-flex items-center gap-1.5 font-medium text-cobalt hover:underline">
                    <PlayCircle className="h-4 w-4" aria-hidden /> Video library
                  </Link>
                </div>
              </div>
            )}
          </div>

          {links.slice(1).map((l) => (
            <a key={l.href} href={l.href} className={linkCls} aria-current={pathname === l.href ? "page" : undefined}>
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/contact" className="btn-primary hidden sm:inline-flex">
            Request a Demo
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className="grid h-10 w-10 place-items-center rounded-md border border-line text-ink lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

    </header>
      {mobileOpen && (
        <div id="mobile-menu" className="fixed inset-x-0 bottom-0 top-16 z-40 overflow-y-auto border-t border-line bg-surface lg:hidden">
          <nav aria-label="Mobile" className="page py-5">
            <div className="text-[11.5px] font-semibold uppercase tracking-[0.09em] text-muted">Products</div>
            <ul className="mt-2 grid gap-1 sm:grid-cols-2">
              {products.map((p) => (
                <li key={p.id}>
                  <Link href={`/products/${p.id}`} onClick={closeAll} className="flex items-center gap-3 rounded-md p-2 hover:bg-paper">
                    <ProductIcon id={p.id} size="sm" />
                    <span>
                      <span className="block text-[15px] font-semibold text-ink">{p.name}</span>
                      <span className="block text-[13px] text-muted">{p.tagline}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <ul className="mt-5 border-t border-line pt-3">
              {[...links, { href: "/videos", label: "Video library" }].map((l) => (
                <li key={l.href}>
                  <Link href={l.href} scroll={l.href.includes("reel") ? false : undefined} onClick={closeAll} className="block rounded-md px-2 py-3 text-[16px] font-medium text-ink hover:bg-paper">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/contact" onClick={closeAll} className="btn-primary mt-5 w-full">
              Request a Demo <ArrowRight className="h-4 w-4" />
            </Link>
          </nav>
        </div>
      )}
    </>
  );
}
