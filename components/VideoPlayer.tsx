"use client";

import Image from "next/image";
import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import { Play } from "lucide-react";
import { posterOf, type Video } from "@/lib/products";

export type VideoPlayerHandle = { play: (at?: number) => void };

type Props = {
  video: Video;
  /** start playing as soon as it mounts (used in the pop-up player) */
  autoPlay?: boolean;
  /** load the poster eagerly (above the fold) */
  priority?: boolean;
  /** show the title and duration on the poster */
  showMeta?: boolean;
  sizes?: string;
  className?: string;
};

/**
 * Shows a poster image until the visitor presses play: no video bytes are downloaded before that.
 * Then a native <video> with controls (play/pause, volume, progress, captions, fullscreen).
 */
const VideoPlayer = forwardRef<VideoPlayerHandle, Props>(function VideoPlayer(
  { video, autoPlay = false, priority = false, showMeta = true, sizes = "(min-width: 1024px) 66vw, 100vw", className = "" },
  ref,
) {
  const [started, setStarted] = useState(autoPlay);
  const el = useRef<HTMLVideoElement>(null);
  const pendingSeek = useRef<number | null>(null);

  const play = useCallback((at?: number) => {
    const v = el.current;
    if (v) {
      if (at !== undefined) v.currentTime = at;
      void v.play().catch(() => {});
    } else {
      pendingSeek.current = at ?? null;
      setStarted(true);
    }
  }, []);

  useImperativeHandle(ref, () => ({ play }), [play]);

  // A different video in the same player: back to the poster.
  useEffect(() => {
    setStarted(autoPlay);
  }, [video.src, autoPlay]);

  useEffect(() => {
    const v = el.current;
    if (!started || !v) return;
    const seek = pendingSeek.current;
    pendingSeek.current = null;
    const go = () => {
      if (seek) v.currentTime = seek;
      void v.play().catch(() => {});
    };
    if (seek && v.readyState < 1) v.addEventListener("loadedmetadata", go, { once: true });
    else go();
  }, [started]);

  return (
    <div className={`relative aspect-video w-full overflow-hidden rounded-lg bg-navy ${className}`}>
      {started ? (
        <video
          key={video.src}
          ref={el}
          src={video.src}
          controls
          playsInline
          preload="metadata"
          poster={posterOf(video)}
          className="absolute inset-0 h-full w-full bg-black"
          aria-label={video.title}
        >
          {video.captions && <track kind="captions" src={video.captions} srcLang="en" label="English" default />}
        </video>
      ) : (
        <button
          type="button"
          onClick={() => play()}
          aria-label={`Play video: ${video.title} (${video.duration})`}
          className="group absolute inset-0 block h-full w-full text-left focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-cobalt"
        >
          <Image src={posterOf(video)} alt="" fill sizes={sizes} priority={priority} className="object-cover" />
          <span className="absolute inset-0 bg-gradient-to-t from-navy/70 via-transparent to-transparent" />
          <span className="absolute inset-0 grid place-items-center">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-white/95 text-cobalt-dark shadow-lift ring-1 ring-black/5 transition-transform duration-200 group-hover:scale-105 sm:h-20 sm:w-20">
              <Play className="ml-1 h-7 w-7 fill-current sm:h-8 sm:w-8" aria-hidden />
            </span>
          </span>
          {showMeta && (
            <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-4 sm:p-5">
              <span className="font-display text-[15px] font-semibold text-white sm:text-lg">{video.title}</span>
              <span className="shrink-0 rounded bg-black/60 px-2 py-0.5 font-mono text-xs text-white">{video.duration}</span>
            </span>
          )}
        </button>
      )}
    </div>
  );
});

export default VideoPlayer;
