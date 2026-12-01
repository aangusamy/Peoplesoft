import { ArrowRight, FileText, Mail } from "lucide-react";
import { products } from "@/lib/products";
import { Wordmark } from "./Navbar";

const papers = ["PScode Technical Red Paper", "PScode Technical Whitepaper", "PeopleSoft AI Studio Red Paper"];

export default function Footer() {
  return (
    <footer
      id="contact"
      className="bg-ink text-paper"
      // Footer stays dark in both themes.
      style={{ ["--ink" as string]: "14 15 18", ["--paper" as string]: "236 233 226", ["--accent" as string]: "255 112 72", ["--accent-ink" as string]: "20 22 26" }}
    >
      <div className="mx-auto max-w-page px-4 py-20 sm:px-6">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="font-serif text-5xl leading-[1.02] tracking-tight sm:text-6xl">
              See it on <em className="text-accent">your</em> PeopleSoft.
            </h2>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-paper/65">
              We&apos;ll walk through the tools that fit your team — developers, upgrade leads or admins — on a
              demo environment or your own.
            </p>
            <a
              href="mailto:contact@example.com?subject=PeopleSoft%20AI%20Studio%20demo"
              className="group mt-8 inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-medium text-accent-ink transition-opacity hover:opacity-90"
            >
              <Mail className="h-4 w-4" /> Request a demo
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </a>
          </div>
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-paper/15 p-6">
              <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-paper/55">Technical papers · on request</div>
              <ul className="mt-4 space-y-3">
                {papers.map((t) => (
                  <li key={t} className="flex items-center gap-3 text-[15px]">
                    <FileText className="h-4 w-4 shrink-0 text-accent" /> {t}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-16 grid gap-10 border-t border-paper/15 pt-10 sm:grid-cols-3">
          <div>
            <Wordmark inverted />
            <p className="mt-3 text-sm leading-relaxed text-paper/55">The modern toolchain for PeopleSoft.</p>
          </div>
          <div>
            <div className="mb-3 font-mono text-[11px] uppercase tracking-[0.14em] text-paper/55">Products</div>
            <ul className="grid grid-cols-2 gap-2 text-sm">
              {products.map((p) => (
                <li key={p.id}>
                  <a href={`#p-${p.id}`} className="text-paper/75 hover:text-paper">{p.name}</a>
                </li>
              ))}
            </ul>
          </div>
          <div className="text-sm leading-relaxed text-paper/65">
            <div className="mb-3 font-mono text-[11px] uppercase tracking-[0.14em] text-paper/55">People</div>
            <p><span className="font-medium text-paper">Velu Angusamy</span> — Technical Architect, PeopleSoft HCM &amp; AI</p>
            <p className="mt-2"><span className="font-medium text-paper">Dhaksith Abhimanyu</span> — Contributor · Founder, Abhimanyu Intelligence</p>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-paper/15 pt-6 text-xs text-paper/45 sm:flex-row sm:justify-between">
          <span>© {new Date().getFullYear()} PeopleSoft AI Studio</span>
          <span>PeopleSoft is a trademark of Oracle. Not affiliated with or endorsed by Oracle.</span>
        </div>
      </div>
    </footer>
  );
}
