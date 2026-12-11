import { MousePointer2 } from "lucide-react";
import { trailer } from "@/lib/products";
import ToolGlobe from "./ToolGlobe";
import VideoPlayer from "./VideoPlayer";

export default function Hero() {
  return (
    <section className="grain relative isolate overflow-hidden border-b border-line">
      {/* background */}
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="aurora left-[-10%] top-[-25%] h-[520px] w-[620px] bg-[#2F5BEA]" />
        <div className="aurora right-[-8%] top-[-10%] h-[460px] w-[520px] bg-[#1f8f7f] opacity-40" />
        <div className="aurora bottom-[-25%] left-[30%] h-[420px] w-[620px] bg-[#b7791f] opacity-20" />
        <div className="bg-grid absolute inset-0" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-page" />
      </div>

      <div className="page grid items-center gap-y-6 pb-16 pt-10 lg:grid-cols-12 lg:gap-x-4 lg:gap-y-0 lg:pb-20 lg:pt-12">
        {/* DOM order = mobile order: text, globe, video. On desktop the globe spans both rows on the right. */}
        <div className="lg:col-span-6 lg:col-start-1 lg:row-start-1 lg:self-end">
          <p className="rise inline-flex items-center gap-2 rounded-full border border-cobalt/25 bg-cobalt-soft/60 px-3 py-1 text-[12.5px] font-medium text-cobalt-light">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#5FD3C0] opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#5FD3C0]" />
            </span>
            Built and proven on live PeopleSoft
          </p>
          <h1
            className="rise mt-6 font-display text-[2.7rem] font-semibold leading-[1.03] tracking-[-0.035em] text-ink sm:text-[3.6rem] xl:text-[4rem] 2xl:text-[4.4rem]"
            style={{ animationDelay: ".08s" }}
          >
            <span className="text-gradient-soft">PeopleSoft,</span>
            <br />
            <span className="text-gradient-soft">re-engineered</span>
            <br />
            <span className="whitespace-nowrap">
              <span className="text-gradient-soft">for the </span>
              <span className="text-gradient">AI era.</span>
            </span>
          </h1>
          <p className="rise mt-6 max-w-2xl text-[17.5px] 2xl:max-w-3xl leading-relaxed text-body 2xl:text-[18.5px]" style={{ animationDelay: ".16s" }}>
            AI-powered and independent tools for the people who build, upgrade and run PeopleSoft. Every tool is a working
            product with demo videos and a technical red paper.
          </p>
        </div>

        <div
          className="rise relative lg:col-span-6 lg:col-start-7 lg:row-span-2 lg:row-start-1 lg:self-center"
          style={{ animationDelay: ".2s" }}
        >
          <ToolGlobe />
          <p className="-mt-4 flex items-center justify-center gap-1.5 text-[12.5px] text-muted">
            <MousePointer2 className="h-3.5 w-3.5" aria-hidden /> Point at a tool to see it in action
          </p>
        </div>

        <div
          className="rise max-w-[700px] lg:col-span-6 lg:col-start-1 lg:row-start-2 lg:mt-8 lg:self-start"
          style={{ animationDelay: ".24s" }}
        >
          <div className="glow-frame" style={{ ["--glow" as string]: "122 157 255" }}>
            <div className="inner">
              <VideoPlayer video={trailer} priority sizes="(min-width: 1024px) 700px, 100vw" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
