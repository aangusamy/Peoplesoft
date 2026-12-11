import Link from "next/link";
import { BookOpen, Download } from "lucide-react";
import type { Paper } from "@/lib/products";
import { site } from "@/lib/site";

/** A rendering of the paper's printed cover: same title, stats and author as page 1 of the PDF. */
export function RedPaperCover({ paper, className = "" }: { paper: Paper; className?: string }) {
  return (
    <div className={`relative aspect-[210/297] w-full overflow-hidden rounded-[6px] bg-white text-[#1b1b1b] shadow-[0_50px_100px_-30px_rgba(163,13,13,.55),0_30px_60px_-30px_rgba(0,0,0,.9)] ${className}`}>
      <div className="absolute inset-y-0 left-0 w-[3.5%] bg-gradient-to-r from-black/15 to-transparent" />
      <div className="flex h-full flex-col items-center px-[9%] pt-[13%] text-center">
        <div className="text-[clamp(7px,1.1vw,11px)] font-bold tracking-[.5em] text-[#a30d0d]">TECHNICAL RED PAPER</div>
        <div className="mt-[4%] font-serif text-[clamp(30px,4.6vw,52px)] font-bold leading-none text-[#7a0707]">{paper.product}</div>
        <div className="mt-[3%] font-serif text-[clamp(9px,1.15vw,13px)] italic leading-snug text-[#444]">{paper.subtitle}</div>
        <div className="mt-[7%] w-full border-t-2 border-[#a30d0d]" />
        {paper.stats && (
          <div className="mt-[12%] grid w-full grid-cols-2 border-y border-[#a30d0d] bg-[#fdeaea]">
            {paper.stats.map((s, i) => (
              <div key={s.label} className={`px-2 py-[7%] ${i % 2 === 0 ? "border-r border-[#e3a3a3]" : ""} ${i < 2 ? "border-b border-[#e3a3a3]" : ""}`}>
                <div className="font-serif text-[clamp(14px,2vw,24px)] font-bold leading-none text-[#7a0707]">{s.value}</div>
                <div className="mt-1 text-[clamp(6.5px,.8vw,9.5px)] leading-tight text-[#444]">{s.label}</div>
              </div>
            ))}
          </div>
        )}
        <div className="mt-auto pb-[9%]">
          <div className="text-[clamp(7px,.9vw,10px)] text-[#555]">{paper.version}</div>
          <div className="mt-1 text-[clamp(8px,1vw,12px)] font-bold text-[#a30d0d]">{site.owner}</div>
        </div>
      </div>
    </div>
  );
}

/** A full-width section presenting a product's red paper: cover, contents and read / download links. */
export function RedPaperFeature({ paper }: { paper: Paper }) {
  return (
    <section id="red-paper" aria-labelledby="red-paper-title" className="relative isolate scroll-mt-16 overflow-hidden border-b border-line bg-[#0b0d18] py-24 lg:py-28">
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="aurora left-[5%] top-[10%] h-[420px] w-[420px] bg-[#a30d0d] opacity-30" />
        <div className="bg-grid absolute inset-0 opacity-60" />
      </div>
      <div className="page grid items-center gap-14 lg:grid-cols-12">
        <div className="mx-auto w-full max-w-[340px] lg:col-span-4 lg:max-w-none">
          <Link href={`/papers/${paper.id}`} className="group block [perspective:1400px]" aria-label={`Read ${paper.title}`}>
            <div className="transition-transform duration-700 [transform:rotateY(14deg)_rotateX(4deg)] group-hover:[transform:rotateY(4deg)]">
              <RedPaperCover paper={paper} />
            </div>
          </Link>
        </div>
        <div className="lg:col-span-7 lg:col-start-6">
          <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#f08a8a]">Technical red paper</p>
          <h2 id="red-paper-title" className="mt-4 font-display text-[2rem] font-semibold leading-[1.1] tracking-[-0.025em] text-ink sm:text-[2.6rem]">
            How {paper.product} works, all the way down.
          </h2>
          <p className="mt-5 max-w-2xl text-[17px] leading-relaxed">{paper.body}</p>
          {paper.sections && (
            <ol className="mt-8 grid gap-x-8 gap-y-2 text-[14px] sm:grid-cols-2">
              {paper.sections.map((s, i) => (
                <li key={s} className="flex gap-3 border-b border-white/5 pb-2 text-body">
                  <span className="w-6 shrink-0 font-mono text-[12px] text-[#f08a8a]">{String(i + 1).padStart(2, "0")}</span>
                  {s}
                </li>
              ))}
            </ol>
          )}
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href={`/papers/${paper.id}`} className="btn h-12 bg-[#c22121] px-5 text-[15px] font-semibold text-white hover:bg-[#a30d0d]">
              <BookOpen className="h-4 w-4" aria-hidden /> Read online
            </Link>
            {paper.pdf && (
              <a href={paper.pdf} download className="btn-secondary h-12 border-white/15 bg-white/5 px-5 text-[15px]">
                <Download className="h-4 w-4" aria-hidden /> Download PDF
              </a>
            )}
          </div>
          {paper.version && <p className="mt-4 text-[13px] text-muted">{paper.version} · by {site.owner}</p>}
        </div>
      </div>
    </section>
  );
}
