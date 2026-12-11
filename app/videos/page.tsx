import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { products, trailer } from "@/lib/products";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProductIcon from "@/components/ProductIcon";
import VideoGallery from "@/components/VideoGallery";
import VideoPlayer from "@/components/VideoPlayer";

export const metadata: Metadata = {
  title: "Video library",
  description: "Every PeopleSoft AI Studio video: the suite overview, recorded product demos and animated explainers.",
};

export default function VideosPage() {
  const count = products.reduce((n, p) => n + (p.videos?.length ?? 0), 1);
  return (
    <>
      <Navbar />
      <main id="main">
        <section className="border-b border-line bg-paper">
          <div className="page grid gap-10 py-14 lg:grid-cols-12 lg:items-center lg:py-20">
            <div className="lg:col-span-5">
              <p className="label">Video library</p>
              <h1 className="h1 mt-4 text-[2.4rem] sm:text-[3rem] lg:text-[3.2rem]">Every video, in one place.</h1>
              <p className="lead mt-5">
                {count} videos: the suite overview, recorded demos on real PeopleSoft systems, and short animated explainers.
              </p>
            </div>
            <div className="lg:col-span-7">
              <VideoPlayer video={trailer} priority className="shadow-window ring-1 ring-ink/10" sizes="(min-width: 1024px) 700px, 100vw" />
              <p className="mt-3 text-[14px] text-muted">Start here: {trailer.description}</p>
            </div>
          </div>
        </section>

        {products.map((p) =>
          p.videos?.length ? (
            <section key={p.id} aria-labelledby={`v-${p.id}`} className="border-b border-line py-14 lg:py-16">
              <div className="page">
                <div className="flex flex-wrap items-center gap-4">
                  <ProductIcon id={p.id} size="sm" />
                  <h2 id={`v-${p.id}`} className="font-display text-2xl font-semibold tracking-[-0.02em] text-ink">
                    {p.name}
                  </h2>
                  <span className="text-[15px] text-muted">{p.tagline}</span>
                  <Link href={`/products/${p.id}`} className="link ml-auto inline-flex items-center gap-1 text-[14.5px]">
                    View product <ArrowRight className="h-4 w-4" aria-hidden />
                  </Link>
                </div>
                <div className="mt-8">
                  <VideoGallery videos={p.videos.map((v) => ({ ...v, productId: p.id, productName: p.name }))} columns={3} />
                </div>
              </div>
            </section>
          ) : null,
        )}
      </main>
      <Footer />
    </>
  );
}
