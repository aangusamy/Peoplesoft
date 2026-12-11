import Link from "next/link";
import { products } from "@/lib/products";
import { papersHref, site } from "@/lib/site";
import Logo from "./Logo";
import ContactDetails from "./ContactDetails";

const explore = [
  { href: "/?reel=1", label: "Overview video" },
  { href: "/videos", label: "Video library" },
  { href: "/#approach", label: "Approach" },
  { href: "/#roadmap", label: "Roadmap" },
  { href: "/#faq", label: "FAQ" },
];
const company = [
  { href: "/#about", label: "About" },
  { href: "/#resources", label: "Technical papers" },
  { href: papersHref(), label: "Request papers" },
  { href: "/contact", label: "Contact" },
];

function Col({ title, items }: { title: string; items: { href: string; label: string }[] }) {
  return (
    <div>
      <div className="text-[13px] font-semibold text-white">{title}</div>
      <ul className="mt-4 space-y-2.5 text-[14px]">
        {items.map((i) => (
          <li key={i.label}>
            <Link href={i.href} className="hover:text-white">
              {i.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Footer() {
  return (
    <footer className="border-t border-navy-line bg-navy text-white/65">
      <div className="page py-14">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Logo inverted />
            <p className="mt-4 max-w-xs text-[14px] leading-relaxed text-white/55">
              PeopleSoft, re-engineered for the AI era.
            </p>
            <Link href="/contact" className="btn mt-6 bg-cobalt text-white hover:bg-cobalt-dark">
              Request a Demo
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:col-span-8">
            <Col title="Products" items={products.map((p) => ({ href: `/products/${p.id}`, label: p.name }))} />
            <Col title="Explore" items={explore} />
            <Col title="Company" items={company} />
            <div>
              <div className="text-[13px] font-semibold text-white">Contact</div>
              <div className="mt-4 text-[14px] text-white/80">{site.owner}</div>
              <ContactDetails inverted className="mt-3 [&_li]:text-[14px]" />
            </div>
          </div>
        </div>
        <div className="mt-14 flex flex-col gap-3 border-t border-navy-line pt-6 text-[12.5px] text-white/45 md:flex-row md:justify-between">
          <span>© {new Date().getFullYear()} PeopleSoft AI Studio. All rights reserved.</span>
          <span className="max-w-xl md:text-right">
            Oracle and PeopleSoft are registered trademarks of Oracle and/or its affiliates. PeopleSoft AI Studio is not
            affiliated with, endorsed by or sponsored by Oracle.
          </span>
        </div>
      </div>
    </footer>
  );
}
