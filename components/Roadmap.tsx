import { roadmap, type RoadmapStatus } from "@/lib/products";

const dot: Record<RoadmapStatus, string> = {
  released: "bg-emerald-600 ring-emerald-600/20",
  development: "bg-cobalt ring-cobalt/25",
  planned: "bg-page ring-line-strong border border-muted",
};

export default function Roadmap() {
  return (
    <section id="roadmap" aria-labelledby="roadmap-title" className="section scroll-mt-16">
      <div className="page">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="label">Roadmap</p>
            <h2 id="roadmap-title" className="h2 mt-4">
              What&apos;s shipped, and what&apos;s next.
            </h2>
          </div>
          <p className="text-[16.5px] leading-relaxed lg:col-span-5">
            Released means available today. Work in development and planned work has no committed dates.
          </p>
        </div>

        <ol className="relative mt-14 grid gap-10 lg:grid-cols-3 lg:gap-8">
          <span aria-hidden className="absolute left-0 right-0 top-[7px] hidden h-px bg-line lg:block" />
          {roadmap.map((col) => (
            <li key={col.status} className="relative">
              <div className="flex items-center gap-3">
                <span className={`relative h-3.5 w-3.5 rounded-full ring-4 ${dot[col.status]}`} aria-hidden />
                <h3 className="font-display text-lg font-semibold text-ink">{col.label}</h3>
                <span className="font-mono text-[12.5px] text-muted">{col.items.length}</span>
              </div>
              <ul className="mt-6 space-y-px overflow-hidden rounded-lg border border-line bg-line">
                {col.items.map((it) => (
                  <li key={it.text} className="bg-surface px-5 py-4">
                    <div className="text-[12px] font-semibold uppercase tracking-[0.07em] text-cobalt">{it.product}</div>
                    <p className="mt-1 text-[14.5px] leading-snug text-ink">{it.text}</p>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
