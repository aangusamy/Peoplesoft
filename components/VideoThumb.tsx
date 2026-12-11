import Image from "next/image";
import { Play } from "lucide-react";
import { posterOf, type Video } from "@/lib/products";

/** Poster image with play button and duration. Purely visual: wrap it in a button or link. */
export default function VideoThumb({
  v,
  sizes = "(min-width: 1024px) 40vw, (min-width: 640px) 50vw, 100vw",
  extra,
}: {
  v: Video;
  sizes?: string;
  /** e.g. "+1 more video" */
  extra?: string;
}) {
  return (
    <span className="relative block aspect-video w-full overflow-hidden bg-navy">
      <Image
        src={posterOf(v)}
        alt=""
        fill
        sizes={sizes}
        className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
      />
      <span className="absolute inset-0 bg-gradient-to-t from-navy/50 via-transparent to-transparent" />
      <span className="absolute inset-0 grid place-items-center">
        <span className="grid h-12 w-12 place-items-center rounded-full bg-white/95 text-cobalt-dark shadow-lift ring-1 ring-black/5 transition-transform duration-200 group-hover:scale-110">
          <Play className="ml-0.5 h-5 w-5 fill-current" aria-hidden />
        </span>
      </span>
      <span className="absolute bottom-2.5 left-2.5 flex gap-1.5">
        <span className="rounded bg-black/65 px-1.5 py-0.5 text-[11px] font-medium uppercase tracking-wide text-white">
          {v.kind === "demo" ? "Demo" : "Explainer"}
        </span>
        {extra && <span className="rounded bg-black/65 px-1.5 py-0.5 text-[11px] font-medium text-white">{extra}</span>}
      </span>
      <span className="absolute bottom-2.5 right-2.5 rounded bg-black/65 px-1.5 py-0.5 font-mono text-[11px] text-white">
        {v.duration}
      </span>
    </span>
  );
}
