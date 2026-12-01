import Image from "next/image";
import type { ReactNode } from "react";
import { terminals } from "@/lib/terminals";

export function BrowserFrame({ src, alt, url = "pscode.internal/demo", priority = false }: { src: string; alt: string; url?: string; priority?: boolean }) {
  return (
    <div className="overflow-hidden rounded-xl border border-edge bg-panel shadow-2xl shadow-black/60">
      <div className="flex items-center gap-3 border-b border-edge bg-raised px-3 py-2">
        <div className="flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#3a3a42]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#3a3a42]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#3a3a42]" />
        </div>
        <div className="mx-auto w-full max-w-xs truncate rounded-md bg-bg px-3 py-1 text-center font-mono text-[11px] text-faint">{url}</div>
        <div className="w-10" />
      </div>
      <Image src={src} alt={alt} width={2160} height={1290} priority={priority} sizes="(min-width: 1152px) 1100px, 100vw" className="block h-auto w-full" />
    </div>
  );
}

export function WindowFrame({ title, children, className = "" }: { title: string; children: ReactNode; className?: string }) {
  return (
    <div className={`overflow-hidden rounded-xl border border-edge bg-panel shadow-2xl shadow-black/60 ${className}`}>
      <div className="flex items-center gap-3 border-b border-edge bg-raised px-3 py-2">
        <div className="flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#3a3a42]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#3a3a42]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#3a3a42]" />
        </div>
        <span className="truncate font-mono text-[11px] text-faint">{title}</span>
      </div>
      {children}
    </div>
  );
}

function colorize(line: string) {
  if (line.startsWith("$ ")) return <><span className="text-brand-soft">$ </span><span className="text-fg">{line.slice(2)}</span></>;
  if (/!!!|\[!! HIGH|\[HIGH|CRITICAL/.test(line)) return <span className="text-bad">{line}</span>;
  if (/^\s*!!|PROBABLE|\[MEDIUM|MED /.test(line)) return <span className="text-warn">{line}</span>;
  if (/^\s+ok\b|done|resolved|fits /.test(line)) return <span className="text-ok">{line}</span>;
  if (/^\s{2}[A-Z][A-Z &/-]{4,}$/.test(line) || /^\s*-{6,}/.test(line)) return <span className="text-faint">{line}</span>;
  if (/^\s+\+ /.test(line)) return <span className="text-dim">{line}</span>;
  if (/▶|Immediate relief|Treat the cause|Prevent/.test(line)) return <span className="text-brand-soft">{line}</span>;
  return <span className="text-[#d4d4d8]">{line}</span>;
}

export function Terminal({ id, title, maxH = "max-h-[520px]" }: { id: string; title?: string; maxH?: string }) {
  const lines = terminals[id] ?? [];
  return (
    <WindowFrame title={title ?? "bash — 120×40"}>
      <pre className={`${maxH} overflow-auto bg-[#0b0b0e] p-4 font-mono text-[11.5px] leading-[1.6] sm:text-[12px]`}>
        <code>
          {lines.map((l, i) => (
            <div key={i} className="whitespace-pre">{colorize(l) }{l === "" ? " " : null}</div>
          ))}
        </code>
      </pre>
    </WindowFrame>
  );
}
