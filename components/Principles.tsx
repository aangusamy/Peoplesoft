import { principles } from "@/lib/products";
import { Reveal, SectionHeader } from "./ui";

export default function Principles() {
  return (
    <section id="principles" className="mx-auto max-w-page px-4 py-24 sm:px-6">
      <SectionHeader
        index="03"
        eyebrow="Principles"
        title={<>Built for systems that <em>can&apos;t break.</em></>}
        intro="PeopleSoft runs payroll, benefits and finance. Every tool in the suite follows the same six rules."
      />
      <div className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {principles.map((pr, i) => (
          <Reveal key={pr.title} delay={(i % 3) * 0.06} className="border-t border-ink pt-5">
            <div className="font-mono text-xs text-accent">{String(i + 1).padStart(2, "0")}</div>
            <h3 className="mt-3 font-serif text-3xl leading-tight">{pr.title}</h3>
            <p className="mt-3 text-[15px] leading-relaxed text-muted">{pr.body}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
