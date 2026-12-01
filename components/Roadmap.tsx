import { roadmap } from "@/lib/products";
import { Reveal, SectionHeader } from "./ui";

export default function Roadmap() {
  return (
    <section id="roadmap" className="border-t border-line bg-surface/60">
      <div className="mx-auto max-w-page px-4 py-24 sm:px-6">
        <SectionHeader
          index="04"
          eyebrow="Roadmap"
          title={<>What&apos;s shipped, and <em>what&apos;s next.</em></>}
        />
        <div className="grid gap-6 lg:grid-cols-3">
          {roadmap.map((col, ci) => (
            <Reveal key={col.phase} delay={ci * 0.08} className="rounded-2xl border border-line bg-paper p-6">
              <div className="flex items-center gap-2">
                <span className={`h-2 w-2 rounded-full ${ci === 0 ? "bg-accent" : ci === 1 ? "bg-ink" : "border border-muted"}`} />
                <span className="font-mono text-xs uppercase tracking-[0.14em]">{col.phase}</span>
              </div>
              <ul className="mt-5 divide-y divide-line">
                {col.items.map((it) => {
                  const [head, ...rest] = it.split(/ — |: /);
                  return (
                    <li key={it} className="py-3 text-[15px] leading-snug">
                      <span className="font-medium">{head}</span>
                      {rest.length > 0 && <span className="text-muted"> — {rest.join(": ")}</span>}
                    </li>
                  );
                })}
              </ul>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
