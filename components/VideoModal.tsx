"use client";

import Link from "next/link";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowUpRight, X } from "lucide-react";
import type { Video } from "@/lib/products";
import VideoPlayer from "./VideoPlayer";
import VideoThumb from "./VideoThumb";

type Open = { video: Video; productName?: string; productId?: string };
const Ctx = createContext<(o: Open) => void>(() => {});

/**
 * Pop-up player, mounted once in the root layout. Anything can open a video with useVideoModal().
 * <dialog>.showModal() gives Escape-to-close, a focus trap and focus restore; closing unmounts the
 * <video>, which stops playback. The page keeps its scroll position.
 */
export function VideoModalProvider({ children }: { children: ReactNode }) {
  const [current, setCurrent] = useState<Open | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const scrollY = useRef(0);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (current && !d.open) {
      scrollY.current = window.scrollY;
      d.showModal();
      document.documentElement.style.overflow = "hidden";
    }
    if (!current) document.documentElement.style.overflow = "";
  }, [current]);

  // Closing returns focus to the thumbnail; keep the page exactly where it was.
  const onClose = () => {
    setCurrent(null);
    const y = scrollY.current;
    requestAnimationFrame(() => window.scrollTo({ top: y, behavior: "instant" as ScrollBehavior }));
  };

  const close = () => dialog.current?.close();

  return (
    <Ctx.Provider value={setCurrent}>
      {children}
      <dialog
        ref={dialog}
        aria-label={current ? `Video: ${current.video.title}` : "Video"}
        onClose={onClose}
        onClick={(e) => e.target === dialog.current && close()}
        className="m-auto w-[calc(100%-1.5rem)] max-w-6xl bg-transparent p-0 backdrop:bg-[#050a14]/90 backdrop:backdrop-blur-sm"
      >
        {current && (
          <div>
            <div className="mb-3 flex items-end justify-between gap-4 text-white">
              <div className="min-w-0">
                {current.productName && (
                  <div className="text-[13px] font-medium uppercase tracking-wider text-white/55">{current.productName}</div>
                )}
                <div className="truncate font-display text-lg font-semibold">{current.video.title}</div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {current.productId && (
                  <Link
                    href={`/products/${current.productId}`}
                    onClick={close}
                    className="hidden items-center gap-1 rounded-md border border-white/20 px-3 py-1.5 text-sm hover:bg-white/10 sm:inline-flex"
                  >
                    {current.productName} <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                )}
                <button
                  type="button"
                  onClick={close}
                  aria-label="Close video"
                  autoFocus
                  className="grid h-9 w-9 place-items-center rounded-md border border-white/20 hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <VideoPlayer video={current.video} autoPlay sizes="(min-width: 1152px) 1152px, 100vw" />
            {current.video.description && (
              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-white/60">{current.video.description}</p>
            )}
          </div>
        )}
      </dialog>
    </Ctx.Provider>
  );
}

export const useVideoModal = () => useContext(Ctx);

/** A thumbnail that plays its video in the pop-up player. */
export function VideoThumbButton({
  video,
  productName,
  productId,
  extra,
  sizes,
  className = "",
}: Open & { extra?: string; sizes?: string; className?: string }) {
  const open = useVideoModal();
  return (
    <button
      type="button"
      onClick={() => open({ video, productName, productId })}
      aria-label={`Play video: ${video.title} (${video.duration})`}
      className={`group block w-full overflow-hidden text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt ${className}`}
    >
      <VideoThumb v={video} extra={extra} sizes={sizes} />
    </button>
  );
}

/** A text button that opens a video in the pop-up player. */
export function WatchButton({
  video,
  productName,
  productId,
  children,
  className = "",
}: Open & { children: ReactNode; className?: string }) {
  const open = useVideoModal();
  return (
    <button type="button" onClick={() => open({ video, productName, productId })} className={className}>
      {children}
    </button>
  );
}
