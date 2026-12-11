import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Download, FileText } from "lucide-react";
import { getPaper, getProduct, papers } from "@/lib/products";
import { site } from "@/lib/site";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PaperFrame from "@/components/PaperFrame";
import { RedPaperCover } from "@/components/RedPaper";

export const dynamicParams = false;

export function generateStaticParams() {
  return papers.filter((p) => p.html).map((p) => ({ id: p.id }));
}

export function generateMetadata({ params }: { params: { id: string } }): Metadata {
  const d = getPaper(params.id);
  return d ? { title: d.title, description: d.body } : {};
}

export default function PaperPage({ params }: { params: { id: string } }) {
  const d = getPaper(params.id);
  if (!d?.html) notFound();
  const product = d.productId ? getProduct(d.productId) : undefined;

  return (
    <>
      <Navbar />
      <main id="main" className="relative isolate">
        <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-[640px] overflow-hidden">
          <div className="aurora left-[10%] top-[-30%] h-[480px] w-[560px] bg-[#a30d0d] opacity-25" />
          <div className="bg-grid absolute inset-0" />
        </div>

        <header className="page grid items-end gap-10 pb-14 pt-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            {product && (
              <Link href={`/products/${product.id}`} className="inline-flex items-center gap-1.5 text-[14px] text-muted hover:text-ink">
                <ArrowLeft className="h-4 w-4" aria-hidden /> {product.name}
              </Link>
            )}
            <p className="mt-8 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#f08a8a]">Technical red paper</p>
            <h1 className="mt-3 font-display text-[2.4rem] font-semibold leading-[1.05] tracking-[-0.03em] text-ink sm:text-[3.2rem]">{d.title}</h1>
            {d.subtitle && <p className="mt-4 font-display text-xl text-ink/80">{d.subtitle}</p>}
            <p className="mt-5 max-w-2xl text-[16.5px] leading-relaxed">{d.body}</p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              {d.pdf && (
                <a href={d.pdf} download className="btn h-11 bg-[#c22121] px-5 font-semibold text-white hover:bg-[#a30d0d]">
                  <Download className="h-4 w-4" aria-hidden /> Download PDF
                </a>
              )}
              <a href={d.html} target="_blank" rel="noopener noreferrer" className="btn-secondary h-11 px-5">
                <FileText className="h-4 w-4" aria-hidden /> Open full page
              </a>
              <span className="text-[13.5px] text-muted">
                {d.version} · {site.owner}
              </span>
            </div>
          </div>
          <div className="hidden lg:col-span-3 lg:col-start-10 lg:block">
            <div className="[perspective:1200px]">
              <div className="[transform:rotateY(-14deg)_rotateX(4deg)]">
                <RedPaperCover paper={d} />
              </div>
            </div>
          </div>
        </header>

        <div className="page pb-24">
          <div className="mx-auto max-w-[900px] overflow-hidden rounded-md shadow-[0_40px_120px_-40px_rgba(0,0,0,.9)] ring-1 ring-white/10">
            <PaperFrame src={d.html} title={d.title} />
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
