import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ContactForm from "@/components/ContactForm";
import ContactDetails from "@/components/ContactDetails";
import SetupNotice from "@/components/SetupNotice";
import { getProduct } from "@/lib/products";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact — Request a demo",
  description: "Request a demo of PeopleSoft AI Studio, ask a question, or request the technical papers.",
};

const steps = [
  { title: "Tell us what you need", body: "The tools you're interested in, and a little about your PeopleSoft environment." },
  { title: "We reply by email", body: "With any questions about your environment and what you'd like to see." },
  { title: "See it working", body: "A walkthrough of the tools you picked, with time for your team's questions." },
];

export default function ContactPage({ searchParams }: { searchParams: { product?: string; topic?: string; paper?: string } }) {
  const papers = searchParams.topic === "papers";
  const product = searchParams.product ? getProduct(searchParams.product) : undefined;
  return (
    <>
      <Navbar />
      <main id="main" className="border-b border-line bg-paper">
        <div className="page grid gap-12 py-16 lg:grid-cols-12 lg:py-20">
          <div className="lg:col-span-5">
            <p className="label">Contact</p>
            <h1 className="mt-4 font-display text-[2.4rem] font-semibold leading-[1.08] tracking-[-0.025em] text-ink sm:text-5xl">
              {papers ? "Request the technical papers" : product ? `Request a ${product.name} demo` : "Request a demo"}
            </h1>
            <p className="lead mt-5">
              {papers
                ? "Choose the papers you'd like and tell us a little about your role and environment."
                : "Tell us which tools you're interested in and a little about your PeopleSoft environment. Questions and requests for the technical papers are welcome too."}
            </p>

            <ol className="mt-10 space-y-6 border-t border-line pt-8">
              {steps.map((s, i) => (
                <li key={s.title} className="flex gap-4">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-line-strong bg-surface font-mono text-[12px] text-ink">
                    {i + 1}
                  </span>
                  <div>
                    <div className="font-semibold text-ink">{s.title}</div>
                    <p className="mt-0.5 text-[15px] leading-relaxed text-muted">{s.body}</p>
                  </div>
                </li>
              ))}
            </ol>

            <div className="mt-10 rounded-lg border border-line bg-surface p-6">
              <div className="font-display font-semibold text-ink">{site.owner}</div>
              <div className="text-sm text-muted">{site.ownerRole}</div>
              <ContactDetails className="mt-5" />
            </div>
            <SetupNotice className="mt-6" />
          </div>
          <div className="lg:col-span-7">
            <ContactForm initialProduct={searchParams.product} topic={searchParams.topic} paper={searchParams.paper} />
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
