"use client";

import type { Video } from "@/lib/products";
import { useVideoModal } from "./VideoModal";
import VideoThumb from "./VideoThumb";

export type GalleryVideo = Video & { productId?: string; productName?: string };

/**
 * Reusable grid of videos. Each card shows the poster, play button, duration, title and description,
 * and plays in the pop-up player. Posters load lazily; no video is downloaded until played.
 */
export default function VideoGallery({
  videos,
  columns = 2,
  showProduct = false,
}: {
  videos: GalleryVideo[];
  columns?: 2 | 3;
  showProduct?: boolean;
}) {
  const open = useVideoModal();
  const grid = columns === 3 ? "sm:grid-cols-2 lg:grid-cols-3" : "sm:grid-cols-2";
  const sizes = columns === 3 ? "(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw" : "(min-width: 1024px) 580px, (min-width: 640px) 50vw, 100vw";

  return (
    <ul className={`grid gap-6 ${grid}`}>
      {videos.map((v) => (
        <li key={v.id}>
          <button
            type="button"
            onClick={() => open({ video: v, productName: v.productName, productId: v.productId })}
            aria-label={`Play video: ${v.title} (${v.duration})`}
            className="group flex h-full w-full flex-col overflow-hidden rounded-lg border border-line bg-surface text-left shadow-hair transition-shadow hover:shadow-lift focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt"
          >
            <VideoThumb v={v} sizes={sizes} />
            <span className="flex flex-1 flex-col p-5">
              {showProduct && v.productName && (
                <span className="text-[12px] font-semibold uppercase tracking-[0.08em] text-cobalt">{v.productName}</span>
              )}
              <span className="mt-1 font-display text-[17px] font-semibold leading-snug text-ink group-hover:text-cobalt">{v.title}</span>
              <span className="mt-2 text-[14.5px] leading-relaxed text-muted">{v.description}</span>
              <span className="mt-auto flex items-center gap-2 pt-4 text-[13px] text-muted">
                <span className="font-mono">{v.duration}</span>
                <span aria-hidden>·</span>
                <span>{v.kind === "demo" ? "Recorded demo" : "Animated explainer"}</span>
                {v.captions && (
                  <>
                    <span aria-hidden>·</span>
                    <span>Captions</span>
                  </>
                )}
              </span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
