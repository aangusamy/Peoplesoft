import Link from "next/link";
import { products } from "@/lib/products";
import Logo from "./Logo";

export default function Footer() {
  return (
    <footer className="border-t border-edge">
      <div className="mx-auto grid max-w-page gap-10 px-4 py-14 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo />
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-dim">
            Modern tooling for PeopleSoft developers, upgrade teams and administrators.
          </p>
          <div className="mt-6 space-y-1.5 text-sm text-dim">
            <p><span className="text-fg">Velu Angusamy</span> — Technical Architect, PeopleSoft HCM &amp; AI</p>
            <p><span className="text-fg">Dhaksith Abhimanyu</span> — Contributor · Founder, Abhimanyu Intelligence</p>
          </div>
        </div>
        <div>
          <div className="mb-3 font-mono text-[11px] uppercase tracking-wider text-faint">Products</div>
          <ul className="space-y-2 text-sm">
            {products.map((p) => (
              <li key={p.slug}><Link href={`/products/${p.slug}`} className="text-dim hover:text-fg">{p.name}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <div className="mb-3 font-mono text-[11px] uppercase tracking-wider text-faint">More</div>
          <ul className="space-y-2 text-sm">
            <li><Link href="/#safety" className="text-dim hover:text-fg">Safety model</Link></li>
            <li><Link href="/#changelog" className="text-dim hover:text-fg">Changelog</Link></li>
            <li><Link href="/#contact" className="text-dim hover:text-fg">Book a demo</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-edge">
        <div className="mx-auto flex max-w-page flex-col gap-1 px-4 py-5 text-xs text-faint sm:flex-row sm:justify-between sm:px-6">
          <span>© {new Date().getFullYear()} PeopleSoft AI Studio</span>
          <span>PeopleSoft is a registered trademark of Oracle. Not affiliated with or endorsed by Oracle.</span>
        </div>
      </div>
    </footer>
  );
}
