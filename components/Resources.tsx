import Link from "next/link";
import { ArrowRight, FileText } from "lucide-react";
import { papers } from "@/lib/products";
import { papersHref } from "@/lib/site";

export default function Resources() {
  return (
    <section id="resources" aria-labelledby="resources-title" className="section scroll-mt-16 border-t border-line">
      <div className="page">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="label">Resources</p>
            <h2 id="resources-title" className="h2 mt-4">
              Technical papers.
            </h2>
          </div>
          <p className="text-[16.5px] leading-relaxed lg:col-span-5">
            In-depth papers for architects and technical teams. Red papers are published here as they&apos;re finished; the
            rest are shared on request.
          </p>
        </div>

        <ul className="mt-12 grid gap-6 md:grid-cols-3">
          {papers.map((p) => (
            <li key={p.id} className={`flex flex-col rounded-lg border bg-surface p-6 shadow-hair ${p.html ? "border-[#e06c6c]/40 bg-gradient-to-b from-[#2a1016] to-surface" : "border-line"}`}>
              <div className="flex items-center justify-between">
                <span className="grid h-10 w-10 place-items-center rounded-md border border-line bg-paper text-ink">
                  <FileText className="h-5 w-5" strokeWidth={1.6} aria-hidden />
                </span>
                <span className="text-[12px] font-semibold uppercase tracking-[0.08em] text-muted">{p.product}</span>
              </div>
              <h3 className="h3 mt-6">{p.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed">{p.body}</p>
              <div className="mt-auto pt-6">
                {p.html ? (
                  <Link href={`/papers/${p.id}`} className="inline-flex items-center gap-1 text-[14.5px] font-semibold text-[#f3b0b0] hover:underline">
                    Read online <ArrowRight className="h-4 w-4" aria-hidden />
                  </Link>
                ) : (
                  <Link href={`/contact?topic=papers&paper=${p.id}`} className="link inline-flex items-center gap-1 text-[14.5px]">
                    Request this paper <ArrowRight className="h-4 w-4" aria-hidden />
                  </Link>
                )}
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-[14px] text-muted">
          Want the papers that aren&apos;t online yet?{" "}
          <Link href={papersHref()} className="link">
            Request the technical papers
          </Link>
          .
        </p>
      </div>
    </section>
  );
}
