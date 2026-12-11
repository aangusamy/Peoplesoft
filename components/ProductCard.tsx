import Link from "next/link";
import { ArrowRight, Check, Play } from "lucide-react";
import type { Product } from "@/lib/products";
import ProductIcon from "./ProductIcon";
import { VideoThumbButton, WatchButton } from "./VideoModal";

/** Product card: 16:9 video thumbnail, name, description, three capabilities, Watch + View links. */
export default function ProductCard({ p }: { p: Product }) {
  const videos = p.videos ?? [];
  const first = videos[0];
  const more = videos.length - 1;
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-lg border border-line bg-surface shadow-hair transition-shadow hover:shadow-lift">
      {first && (
        <VideoThumbButton
          video={first}
          productName={p.name}
          productId={p.id}
          extra={more > 0 ? `+${more} more` : undefined}
          className="border-b border-line"
          sizes="(min-width: 1024px) 580px, (min-width: 640px) 50vw, 100vw"
        />
      )}
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center gap-3">
          <ProductIcon id={p.id} size="sm" />
          <h3 className="h3 text-[19px]">
            <Link href={`/products/${p.id}`} className="hover:text-cobalt">
              {p.name}
            </Link>
          </h3>
          <span className="ml-auto rounded border border-line px-1.5 py-0.5 font-mono text-[11.5px] text-muted">{p.status}</span>
        </div>
        <p className="mt-4 font-medium text-ink">{p.tagline}</p>
        <p className="mt-2 text-[15px] leading-relaxed text-body">{p.summary}</p>
        {p.highlights && (
          <ul className="mt-5 space-y-2 border-t border-line pt-5">
            {p.highlights.map((h) => (
              <li key={h} className="flex gap-2.5 text-[14.5px] leading-snug text-ink">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-cobalt" strokeWidth={2.25} aria-hidden />
                {h}
              </li>
            ))}
          </ul>
        )}
        <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-3 pt-6">
          {first && (
            <WatchButton
              video={first}
              productName={p.name}
              productId={p.id}
              className="inline-flex items-center gap-1.5 text-[14.5px] font-medium text-ink hover:text-cobalt"
            >
              <Play className="h-3.5 w-3.5 fill-current text-cobalt" aria-hidden />
              {first.kind === "demo" ? "Watch demo" : "Watch explainer"}
              <span className="font-mono text-[12px] text-muted">{first.duration}</span>
            </WatchButton>
          )}
          <Link href={`/products/${p.id}`} className="inline-flex items-center gap-1 text-[14.5px] font-medium text-cobalt hover:underline">
            View product <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </div>
    </article>
  );
}

/** Compact link card used for "other products". */
export function ProductLink({ p }: { p: Product }) {
  return (
    <Link
      href={`/products/${p.id}`}
      className="group flex h-full items-start gap-4 rounded-lg border border-line bg-surface p-5 transition-colors hover:border-cobalt/40"
    >
      <ProductIcon id={p.id} size="sm" />
      <span className="min-w-0">
        <span className="flex items-center gap-1.5 font-semibold text-ink group-hover:text-cobalt">
          {p.name}
          <ArrowRight className="h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-100" aria-hidden />
        </span>
        <span className="mt-0.5 block text-[14px] leading-snug text-muted">{p.tagline}</span>
      </span>
    </Link>
  );
}
