import Link from "next/link";
import { ArrowRight, Check, FileText, Play } from "lucide-react";
import { products, redPaperOf, type Product } from "@/lib/products";
import { laneColor } from "@/lib/lanes";
import { VideoThumbButton, WatchButton } from "./VideoModal";

const rgb = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
};

/** A row on the page. `home` is the product page it belongs to (PSX Mobile lives on the PSX page). */
type Row = Product & { home: string };

const psx = products.find((p) => p.id === "psx")!;
const psxMobileVideo = psx.videos?.find((v) => v.id === "psx-mobile");

/** PSX Mobile gets a row of its own: it is part of PSX, but it is a story by itself. Facts from its demo. */
const psxMobile: Row = {
  ...psx,
  id: "psx-mobile",
  home: "psx",
  name: "PSX Mobile",
  tagline: "Classic pages, made for mobile.",
  summary:
    "Classic PeopleSoft pages on a phone, with no conversion to Fluid. One JavaScript engine gives the same pages and the same PeopleCode an app-like design: a phone homepage, a full-screen Navigator, search from anywhere, and pages laid out as cards.",
  features: [
    { title: "An app on the phone", body: "Sign-in, a homepage with workspaces and tiles, and a tab bar for Home, Search, Navigator, Favorites and Recent." },
    { title: "Classic pages, laid out for touch", body: "Tabs become pills, sections become cards, check boxes become switches, and look-ups open as full-screen sheets." },
    { title: "PeopleSoft's own save", body: "Edit and save with the page's own PeopleCode and validation, exactly as before. Warnings come up as sheets with large buttons." },
    { title: "Run processes on the go", body: "Open a run control, tap Run and submit to Process Scheduler, and get the process instance back." },
  ],
  facts: [
    { value: "0", label: "pages converted to Fluid" },
    { value: "1", label: "JavaScript engine does the work" },
  ],
  videos: psxMobileVideo ? [psxMobileVideo] : [],
};

// Pia leads, then PSX and PSX Mobile, then the rest in catalogue order.
const pia = products.find((p) => p.id === "pia")!;
const rows: Row[] = [
  { ...pia, home: "pia" },
  { ...psx, home: "psx", videos: psx.videos?.filter((v) => v.id !== "psx-mobile") },
  psxMobile,
  ...products.filter((p) => p.id !== "psx" && p.id !== "pia").map((p) => ({ ...p, home: p.id })),
];

/** The tools, one row each: the story, what it does and the proof on the left; the video, in a glass frame, on the right. */
export default function Showcase() {
  return (
    <section id="products" aria-label="The tools" className="relative scroll-mt-16 overflow-x-clip pb-24 pt-16 lg:pb-32 lg:pt-24">
      <div className="page space-y-28 lg:space-y-36">
        {rows.map((p, i) => {
          const lane = laneColor[p.lane];
          const videos = p.videos ?? [];
          const first = videos[0];
          const paper = redPaperOf(p.home);
          return (
            <article key={p.id} id={`tool-${p.id}`} className="grid scroll-mt-24 items-center gap-10 lg:grid-cols-12 lg:gap-14">
              {/* story */}
              <div className="lg:col-span-5">
                <div className="flex items-center gap-3 text-[12.5px] font-semibold uppercase tracking-[0.12em]">
                  <span className="font-mono text-muted">{String(i + 1).padStart(2, "0")}</span>
                  <span className="h-px w-8" style={{ background: lane.hex }} />
                  <span className={lane.text}>{lane.label}</span>
                </div>
                <h2 className="mt-4 font-display text-[2.4rem] font-semibold leading-none tracking-[-0.03em] text-ink sm:text-[2.8rem]">
                  <Link href={`/products/${p.home}`} className="hover:text-cobalt-light">
                    {p.name}
                  </Link>
                </h2>
                <p className="mt-3 font-display text-[1.3rem] font-medium leading-snug text-ink/85">{p.tagline}</p>
                <p className="mt-4 text-[15.5px] leading-relaxed text-body">{p.summary}</p>

                <h3 className="mt-7 text-[12px] font-semibold uppercase tracking-[0.12em] text-muted">What it does</h3>
                <ul className="mt-3 space-y-3">
                  {p.features.slice(0, 4).map((f) => (
                    <li key={f.title} className="flex gap-3">
                      <span
                        className="mt-[3px] grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full"
                        style={{ background: `${lane.hex}26`, color: lane.hex }}
                      >
                        <Check className="h-3 w-3" strokeWidth={3} aria-hidden />
                      </span>
                      <p className="line-clamp-3 text-[14.5px] leading-snug text-body">
                        <span className="font-semibold text-ink">{f.title}.</span> {f.body}
                      </p>
                    </li>
                  ))}
                </ul>

                <dl className="mt-7 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-line pt-6">
                  {p.facts.slice(0, 2).map((f) => (
                    <div key={f.label} className="flex flex-col-reverse">
                      <dt className="mt-1 text-[13px] leading-snug text-muted">{f.label}</dt>
                      <dd className="font-display text-[1.6rem] font-semibold tracking-[-0.02em] text-ink">{f.value}</dd>
                    </div>
                  ))}
                </dl>

                <div className="mt-7 flex flex-wrap items-center gap-2">
                  {paper ? (
                    <Link
                      href={`/papers/${paper.id}`}
                      className="inline-flex items-center gap-2 rounded-full bg-gradient-to-b from-[#e25d5d] to-[#b83a3a] px-4 py-2 text-[13.5px] font-semibold text-white shadow-[0_8px_24px_-8px_rgb(226_93_93/.7)] transition-transform hover:-translate-y-px"
                    >
                      <FileText className="h-4 w-4" aria-hidden /> Read the red paper
                    </Link>
                  ) : (
                    <Link
                      href="/contact"
                      className="inline-flex items-center gap-2 rounded-full border border-[#e06c6c]/40 bg-[#3a1414]/40 px-4 py-2 text-[13.5px] font-medium text-[#f3b0b0] transition-colors hover:border-[#e06c6c]"
                    >
                      <FileText className="h-4 w-4" aria-hidden /> Red paper on request
                    </Link>
                  )}
                  {videos.map((v) => (
                    <WatchButton
                      key={v.id}
                      video={v}
                      productName={p.name}
                      productId={p.home}
                      className="inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-surface px-3 py-1.5 text-[13px] font-medium text-ink transition-colors hover:border-cobalt/60"
                    >
                      <Play className="h-3 w-3 fill-current text-cobalt" aria-hidden />
                      {v.kind === "demo" ? "Demo" : "Explainer"}
                      <span className="font-mono text-[11.5px] text-muted">{v.duration}</span>
                    </WatchButton>
                  ))}
                </div>

                <Link href={`/products/${p.home}`} className="mt-6 inline-flex items-center gap-2 text-[15px] font-semibold text-ink hover:text-cobalt">
                  Explore {p.name} <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              </div>

              {/* video, in a glass frame */}
              <div className="relative lg:col-span-7">
                <div aria-hidden className="absolute -inset-10 -z-10 rounded-full opacity-45 blur-3xl" style={{ background: `radial-gradient(closest-side, ${lane.hex}55, transparent)` }} />
                <div className="glossy" style={{ ["--glow" as string]: rgb(lane.hex) }}>
                  <div className="glossy-screen">
                    {first && (
                      <VideoThumbButton
                        video={first}
                        productName={p.name}
                        productId={p.home}
                        extra={videos.length > 1 ? `+${videos.length - 1} more` : undefined}
                        sizes="(min-width: 1024px) 760px, 100vw"
                      />
                    )}
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
