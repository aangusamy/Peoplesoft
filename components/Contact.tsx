import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { papersHref, site } from "@/lib/site";
import ContactDetails from "./ContactDetails";
import SetupNotice from "./SetupNotice";

export default function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-title" className="scroll-mt-16 bg-navy text-white">
      <div className="page grid gap-12 py-20 lg:grid-cols-12 lg:py-24">
        <div className="lg:col-span-7">
          <p className="text-[12px] font-semibold uppercase tracking-[0.09em] text-cobalt-light">Contact</p>
          <h2 id="contact-title" className="mt-4 font-display text-[2rem] font-semibold leading-[1.1] tracking-[-0.02em] sm:text-[2.6rem]">
            See PeopleSoft AI Studio in action.
          </h2>
          <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-white/70">
            Tell us which tools fit your team — developers, upgrade leads or administrators — and we&apos;ll arrange a
            walkthrough.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href="/contact" className="btn h-11 bg-ink px-5 text-page hover:bg-ink/90">
              Request a Demo <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <Link href={papersHref()} className="btn h-11 border border-white/25 px-5 text-white hover:bg-white/10">
              Request Technical Papers
            </Link>
          </div>
        </div>
        <div className="lg:col-span-5 lg:border-l lg:border-navy-line lg:pl-12">
          <div className="text-[12px] font-semibold uppercase tracking-[0.09em] text-white/50">Get in touch</div>
          <div className="mt-4 font-display text-lg font-semibold">{site.owner}</div>
          <div className="text-[14.5px] text-white/60">{site.ownerRole}</div>
          <ContactDetails inverted className="mt-6" />
          <Link href="/contact" className="mt-6 inline-flex items-center gap-1 text-[15px] font-medium text-cobalt-light hover:underline">
            Send a message <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
          <SetupNotice className="mt-6" />
        </div>
      </div>
    </section>
  );
}
