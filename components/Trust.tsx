import Link from "next/link";
import { Cpu, Eye, HardDrive, Layers, ReceiptText, ShieldCheck, type LucideIcon } from "lucide-react";
import { getProduct, principles, products } from "@/lib/products";

const icons: Record<string, LucideIcon> = {
  shield: ShieldCheck,
  layers: Layers,
  receipt: ReceiptText,
  eye: Eye,
  drive: HardDrive,
  cpu: Cpu,
};

export default function Trust() {
  return (
    <section id="approach" aria-labelledby="approach-title" className="section scroll-mt-16 border-y border-line bg-paper">
      <div className="page">
        <div className="max-w-3xl">
          <p className="label">Approach</p>
          <h2 id="approach-title" className="h2 mt-4">
            Built for systems that can&apos;t break.
          </h2>
          <p className="lead mt-5">
            PeopleSoft runs payroll, benefits and finance. These are the principles the tools follow — and exactly which
            tools each one applies to.
          </p>
        </div>

        <ul className="mt-14 grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {principles.map((pr) => {
            const Icon = icons[pr.icon] ?? ShieldCheck;
            return (
              <li key={pr.title} className="flex flex-col bg-surface p-7">
                <Icon className="h-6 w-6 text-cobalt" strokeWidth={1.6} aria-hidden />
                <h3 className="h3 mt-5">{pr.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed">{pr.body}</p>
                <div className="mt-auto pt-6">
                  <div className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-muted">
                    {pr.applies.length === products.length ? "Applies to every tool" : "Applies to"}
                  </div>
                  {pr.applies.length < 6 && (
                    <ul className="mt-2 flex flex-wrap gap-1.5">
                      {pr.applies.map((id) => (
                        <li key={id}>
                          <Link
                            href={`/products/${id}`}
                            className="inline-block rounded border border-line bg-paper px-2 py-0.5 text-[12.5px] font-medium text-ink hover:border-cobalt/40 hover:text-cobalt"
                          >
                            {getProduct(id)?.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
