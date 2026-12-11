"use client";

import { useEffect, useRef } from "react";
import { Clock, Subtitles } from "lucide-react";
import { trailer } from "@/lib/products";
import VideoPlayer, { type VideoPlayerHandle } from "./VideoPlayer";
import { PLAY_OVERVIEW } from "./WatchOverviewButton";

const mmss = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;

export default function Overview() {
  const player = useRef<VideoPlayerHandle>(null);

  useEffect(() => {
    const play = () => player.current?.play();
    window.addEventListener(PLAY_OVERVIEW, play);
    return () => window.removeEventListener(PLAY_OVERVIEW, play);
  }, []);

  return (
    <section id="overview" aria-labelledby="overview-title" className="section scroll-mt-16 border-b border-line bg-paper">
      <div className="page">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-x-12 lg:gap-y-0">
          <div className="lg:col-span-4 lg:row-start-1">
            <p className="label">Overview video</p>
            <h2 id="overview-title" className="h2 mt-4">
              {trailer.title}
            </h2>
            <p className="lead mt-5">
              What the studio is, the problem each tool solves, and how they work safely on the systems
              that run your business.
            </p>
            <div className="mt-5 flex items-center gap-4 text-[13.5px] text-muted">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4" aria-hidden /> {trailer.duration}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Subtitles className="h-4 w-4" aria-hidden /> Captions
              </span>
            </div>
          </div>

          <div className="lg:col-span-8 lg:col-start-5 lg:row-span-2 lg:row-start-1">
            <div className="lg:sticky lg:top-24">
              <VideoPlayer ref={player} video={trailer} className="shadow-window ring-1 ring-ink/10" />
              <p className="mt-3 text-[13.5px] text-muted">
                Recorded product footage, with animated diagrams where a tool has no recording yet.
              </p>
            </div>
          </div>
          <div className="lg:col-span-4 lg:row-start-2">
            <div className="border-t border-line lg:mt-8">
              <h3 className="pt-5 text-[12px] font-semibold uppercase tracking-[0.08em] text-muted">Chapters</h3>
              <ol className="mt-2">
                {trailer.chapters.map((c) => (
                  <li key={c.t}>
                    <button
                      type="button"
                      onClick={() => player.current?.play(c.t)}
                      className="group flex w-full items-baseline gap-3 rounded-md px-2 py-1.5 text-left text-[14.5px] hover:bg-surface focus-visible:bg-surface"
                    >
                      <span className="w-9 shrink-0 font-mono text-[12.5px] text-muted group-hover:text-cobalt">{mmss(c.t)}</span>
                      <span className="text-ink group-hover:text-cobalt">{c.title}</span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
