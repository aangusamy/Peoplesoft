"use client";

import { useEffect, useState } from "react";
import { Menu, Moon, Sun, X } from "lucide-react";

const links = [
  { label: "Suite", href: "#suite" },
  { label: "Products", href: "#products" },
  { label: "Principles", href: "#principles" },
  { label: "Roadmap", href: "#roadmap" },
];

function useTheme() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem("theme");
    } catch {}
    if (saved === "light" || saved === "dark") document.documentElement.dataset.theme = saved;
    const isDark =
      saved === "dark" || (saved !== "light" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    setDark(isDark);
  }, []);
  const toggle = () => {
    const next = dark ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {}
    setDark(!dark);
  };
  return { dark, toggle };
}

export function Wordmark({ inverted = false }: { inverted?: boolean }) {
  return (
    <a href="#top" className="flex items-center gap-2.5">
      <span aria-hidden className={`grid h-7 w-7 place-items-center rounded-[6px] font-mono text-[11px] font-bold ${inverted ? "bg-paper text-ink" : "bg-ink text-paper"}`}>
        PS
      </span>
      <span className={`text-[15px] font-semibold tracking-tight ${inverted ? "text-paper" : ""}`}>
        PeopleSoft <span className="font-serif text-[18px] font-normal italic text-accent">AI Studio</span>
      </span>
    </a>
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { dark, toggle } = useTheme();

  return (
    <header className="sticky top-0 z-50 border-b border-line/70 bg-paper/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-page items-center justify-between px-4 sm:px-6">
        <Wordmark />
        <nav className="hidden items-center gap-8 md:flex">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="text-sm text-muted transition-colors hover:text-ink">
              {l.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <button
            onClick={toggle}
            aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
            className="grid h-9 w-9 place-items-center rounded-full border border-line text-muted transition-colors hover:text-ink"
          >
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <a
            href="#contact"
            className="hidden rounded-full bg-ink px-4 py-2 text-sm font-medium text-paper transition-opacity hover:opacity-85 sm:inline-block"
          >
            Request a demo
          </a>
          <button
            onClick={() => setOpen(!open)}
            aria-label="Menu"
            aria-expanded={open}
            className="grid h-9 w-9 place-items-center rounded-full border border-line md:hidden"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="border-t border-line bg-paper px-4 py-3 md:hidden">
          {[...links, { label: "Request a demo", href: "#contact" }].map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="block py-2.5 text-base">
              {l.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
