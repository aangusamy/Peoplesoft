import type { Visual } from "@/lib/products";
import { BrowserFrame, Terminal } from "./Frames";
import Mock from "./mocks";

const label = (v: Visual) =>
  v.kind === "shot" ? "Screenshot · demo mode" : v.kind === "terminal" && v.id === "studio-dossier" ? "Real data" : v.kind === "terminal" && v.id !== "upgrade-run" ? "Real output" : "Illustration";

export default function VisualBlock({ v, priority = false }: { v: Visual; priority?: boolean }) {
  return (
    <figure className="min-w-0">
      {v.kind === "shot" && <BrowserFrame src={v.src} alt={v.alt} priority={priority} />}
      {v.kind === "terminal" && <Terminal id={v.id} />}
      {v.kind === "mock" && <Mock id={v.id} />}
      <figcaption className="mt-3 flex items-start gap-2 text-[13px] text-faint">
        <span className="shrink-0 rounded border border-edge px-1.5 py-px font-mono text-[10px] uppercase tracking-wider">{label(v)}</span>
        <span>{v.caption}</span>
      </figcaption>
    </figure>
  );
}
