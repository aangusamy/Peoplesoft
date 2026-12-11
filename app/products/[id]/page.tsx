import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpen, Check, ChevronRight, FileText, ShieldCheck } from "lucide-react";
import { getProduct, lanes, papers, principles, products, redPaperOf } from "@/lib/products";
import { laneColor } from "@/lib/lanes";
import { RedPaperFeature } from "@/components/RedPaper";
import { papersHref } from "@/lib/site";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Contact from "@/components/Contact";
import ProductIcon from "@/components/ProductIcon";
import VideoPlayer from "@/components/VideoPlayer";
import VideoGallery from "@/components/VideoGallery";
import { ProductLink } from "@/components/ProductCard";

export const dynamicParams = false;

const hexRgb = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
};

export function generateStaticParams() {
  return products.map((p) => ({ id: p.id }));
}

export function generateMetadata({ params }: { params: { id: string } }): Metadata {
  const p = getProduct(params.id);
  return p ? { title: `${p.name} — ${p.tagline.replace(/\.$/, "")}`, description: p.summary } : {};
}

function SectionHead({ label, title, id }: { label: string; title: string; id: string }) {
  return (
    <div className="max-w-3xl">
      <p className="label">{label}</p>
      <h2 id={id} className="h2 mt-3 text-[1.7rem] sm:text-[2rem]">
        {title}
      </h2>
    </div>
  );
}

export default function ProductPage({ params }: { params: { id: string } }) {
  const p = getProduct(params.id);
  if (!p) notFound();
  const lane = lanes.find((l) => l.id === p.lane)!;
  const videos = p.videos ?? [];
  const primary = videos[0];
  const idx = products.findIndex((x) => x.id === p.id);
  const prev = products[(idx - 1 + products.length) % products.length];
  const next = products[(idx + 1) % products.length];
  const applies = principles.filter((pr) => pr.applies.includes(p.id));
  const redPaper = redPaperOf(p.id);
  const docs = papers.filter((d) => p.papers?.includes(d.id) && d.id !== redPaper?.id);
  const accent = laneColor[p.lane].hex;
  const others = products.filter((x) => x.id !== p.id);

  return (
    <>
      <Navbar />
      <main id="main">
        {/* Intro */}
        <section className="grain relative isolate overflow-hidden border-b border-line">
          <div aria-hidden className="absolute inset-0 -z-10">
            <div className="aurora left-[-8%] top-[-30%] h-[520px] w-[620px]" style={{ background: accent, opacity: 0.35 }} />
            <div className="aurora bottom-[-40%] right-[0%] h-[420px] w-[520px] bg-[#2F5BEA] opacity-25" />
            <div className="bg-grid absolute inset-0" />
          </div>
          <div className="page pb-16 pt-8 lg:pb-24">
            <nav aria-label="Breadcrumb">
              <ol className="flex flex-wrap items-center gap-1.5 text-[13.5px] text-muted">
                <li>
                  <Link href="/#products" className="hover:text-ink">
                    Products
                  </Link>
                </li>
                <li aria-hidden>
                  <ChevronRight className="h-3.5 w-3.5" />
                </li>
                <li>{lane.label}</li>
                <li aria-hidden>
                  <ChevronRight className="h-3.5 w-3.5" />
                </li>
                <li className="text-ink" aria-current="page">
                  {p.name}
                </li>
              </ol>
            </nav>

            <div className="mt-10 grid gap-12 lg:grid-cols-12 lg:gap-10">
              <div className="lg:col-span-5">
                <div className="flex flex-wrap items-center gap-3">
                  <ProductIcon id={p.id} />
                  <span className="rounded border border-line px-1.5 py-0.5 font-mono text-[12px] text-muted">{p.status}</span>
                  <span className="text-[13.5px] text-muted">For {/^[A-Z][a-z]/.test(p.audience) && !p.audience.startsWith("PeopleSoft") ? p.audience.charAt(0).toLowerCase() + p.audience.slice(1) : p.audience}</span>
                </div>
                <h1 className="text-gradient-soft mt-6 font-display text-[3rem] font-semibold leading-[1] tracking-[-0.035em] sm:text-[4rem]">
                  {p.name}
                </h1>
                <p className="mt-3 font-display text-xl font-medium text-ink/80 sm:text-[1.4rem]">{p.tagline}</p>
                <p className="mt-6 text-[17px] leading-relaxed">{p.summary}</p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link href={`/contact?product=${p.id}`} className="btn-primary h-11 px-5">
                    Request a Demo <ArrowRight className="h-4 w-4" aria-hidden />
                  </Link>
                  {redPaper && (
                    <Link href={`/papers/${redPaper.id}`} className="btn-secondary h-11 border-[#e06c6c]/40 px-5">
                      <BookOpen className="h-4 w-4 text-[#f08a8a]" aria-hidden /> Red paper
                    </Link>
                  )}
                  {videos.length > 1 && (
                    <a href="#videos" className="btn-secondary h-11 px-5">
                      All {videos.length} videos
                    </a>
                  )}
                </div>
              </div>
              {primary && (
                <div className="lg:col-span-7">
                  <div className="glow-frame" style={{ ["--glow" as string]: hexRgb(accent) }}>
                    <div className="inner">
                      <VideoPlayer video={primary} priority sizes="(min-width: 1024px) 680px, 100vw" />
                    </div>
                  </div>
                  <p className="mt-3 text-[14px] leading-relaxed text-muted">{primary.description}</p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Problem */}
        {p.problem && (
          <section aria-labelledby="problem" className="border-b border-line bg-paper">
            <div className="page grid gap-6 py-16 lg:grid-cols-12 lg:py-20">
              <div className="lg:col-span-4">
                <h2 id="problem" className="label">
                  The problem
                </h2>
              </div>
              <p className="font-display text-[1.35rem] font-medium leading-[1.45] tracking-[-0.01em] text-ink sm:text-[1.6rem] lg:col-span-8">
                {p.problem}
              </p>
            </div>
          </section>
        )}

        {redPaper && <RedPaperFeature paper={redPaper} />}

        {/* Videos */}
        {videos.length > 0 && (
          <section id="videos" aria-labelledby="videos-title" className="section scroll-mt-16 border-b border-line">
            <div className="page">
              <SectionHead label="Videos" title={videos.length > 1 ? `All ${p.name} videos` : `${p.name} video`} id="videos-title" />
              <div className="mt-10">
                <VideoGallery videos={videos.map((v) => ({ ...v, productId: p.id, productName: p.name }))} />
              </div>
            </div>
          </section>
        )}

        {/* Screenshots */}
        {p.screenshots && p.screenshots.length > 0 && (
          <section aria-labelledby="screens-title" className="section border-b border-line bg-paper">
            <div className="page">
              <SectionHead label="Screenshots" title={`${p.name} on a real PeopleSoft system`} id="screens-title" />
              <p className="mt-3 text-[14.5px] text-muted">Stills from the {p.name} recordings. Select one to open it full size.</p>
              <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {p.screenshots.map((s) => (
                  <li key={s.src}>
                    <figure>
                      <a
                        href={s.src}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group block overflow-hidden rounded-lg border border-line bg-surface shadow-hair"
                      >
                        <span className="relative block aspect-video">
                          <Image
                            src={s.src}
                            alt={s.alt}
                            fill
                            sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
                            className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                          />
                        </span>
                      </a>
                      <figcaption className="mt-3 text-[14px] leading-snug text-body">{s.caption}</figcaption>
                    </figure>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {/* Capabilities */}
        <section aria-labelledby="caps-title" className="section border-b border-line">
          <div className="page">
            <SectionHead label="Capabilities" title={`What ${p.name} does`} id="caps-title" />
            <ul className="mt-10 grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
              {p.features.map((f) => (
                <li key={f.title} className="bg-surface p-6">
                  <h3 className="h3 text-[16.5px]">{f.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed">{f.body}</p>
                </li>
              ))}
            </ul>

            {p.facts.length > 0 && (
              <dl className={`mt-10 grid gap-6 border-t border-line pt-8 sm:grid-cols-2 ${p.facts.length > 3 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
                {p.facts.map((f) => (
                  <div key={f.label} className="flex flex-col-reverse">
                    <dt className="mt-1 text-[14px] leading-snug text-muted">{f.label}</dt>
                    <dd className="font-display text-[2rem] font-semibold tracking-[-0.03em] text-ink">{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </section>

        {/* How it works + safety */}
        <section aria-labelledby="how-title" className="section border-b border-line bg-paper">
          <div className="page grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <SectionHead label="How it works" title="From start to result" id="how-title" />
              <ol className="mt-8 space-y-px overflow-hidden rounded-lg border border-line bg-line">
                {p.flow.map((step, i) => (
                  <li key={step} className="flex items-start gap-4 bg-surface px-5 py-4">
                    <span className="mt-px font-mono text-[13px] text-cobalt">0{i + 1}</span>
                    <span className="text-[15.5px] text-ink">{step}</span>
                  </li>
                ))}
              </ol>
            </div>
            <div className="lg:col-span-5">
              <div className="rounded-lg border border-line bg-surface p-6">
                <h3 className="flex items-center gap-2 font-display font-semibold text-ink">
                  <ShieldCheck className="h-5 w-5 text-cobalt" strokeWidth={1.75} aria-hidden /> Safety model
                </h3>
                <ul className="mt-4 space-y-3">
                  {p.safety.map((s) => (
                    <li key={s} className="flex gap-2.5 text-[15px] leading-snug text-ink">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-cobalt" strokeWidth={2.25} aria-hidden />
                      {s}
                    </li>
                  ))}
                </ul>
                {applies.length > 0 && (
                  <div className="mt-6 border-t border-line pt-5">
                    <div className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-muted">Suite principles that apply</div>
                    <ul className="mt-2 flex flex-wrap gap-1.5">
                      {applies.map((pr) => (
                        <li key={pr.title}>
                          <Link
                            href="/#approach"
                            className="inline-block rounded border border-line bg-paper px-2 py-0.5 text-[12.5px] font-medium text-ink hover:text-cobalt"
                          >
                            {pr.title}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Environment + documentation */}
        {(p.environment?.length || docs.length > 0) && (
          <section aria-labelledby="env-title" className="section border-b border-line">
            <div className="page grid gap-12 lg:grid-cols-12">
              {p.environment && p.environment.length > 0 && (
                <div className="lg:col-span-7">
                  <SectionHead label="Environment" title="Where it runs and what it needs" id="env-title" />
                  <ul className="mt-8 divide-y divide-line border-y border-line">
                    {p.environment.map((e) => (
                      <li key={e} className="py-3.5 text-[15.5px] text-ink">
                        {e}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-4 text-[14px] text-muted">
                    Running a different release or database?{" "}
                    <Link href={`/contact?product=${p.id}`} className="link">
                      Ask us
                    </Link>{" "}
                    what applies.
                  </p>
                </div>
              )}
              {docs.length > 0 && (
                <div className="lg:col-span-5">
                  <p className="label">Documentation</p>
                  <h2 className="h3 mt-3 text-xl">{redPaper ? "More papers, on request" : "Technical papers, on request"}</h2>
                  <ul className="mt-6 space-y-3">
                    {docs.map((d) => (
                      <li key={d.id} className="rounded-lg border border-line bg-surface p-5">
                        <div className="flex gap-3">
                          <FileText className="mt-0.5 h-5 w-5 shrink-0 text-ink" strokeWidth={1.6} aria-hidden />
                          <div>
                            <div className="font-semibold text-ink">{d.title}</div>
                            <p className="mt-1 text-[14px] leading-relaxed text-muted">{d.body}</p>
                            <Link href={papersHref(d.id)} className="link mt-2 inline-flex items-center gap-1 text-[14px]">
                              Request this paper <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                            </Link>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Other products */}
        <section aria-labelledby="others-title" className="section">
          <div className="page">
            <SectionHead label="The suite" title="Other PeopleSoft AI Studio tools" id="others-title" />
            <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {others.map((o) => (
                <li key={o.id}>
                  <ProductLink p={o} />
                </li>
              ))}
            </ul>
            <nav aria-label="Previous and next product" className="mt-12 flex items-center justify-between border-t border-line pt-6 text-[15px]">
              <Link href={`/products/${prev.id}`} className="inline-flex items-center gap-2 font-medium text-ink hover:text-cobalt">
                <ArrowLeft className="h-4 w-4" aria-hidden /> {prev.name}
              </Link>
              <Link href={`/products/${next.id}`} className="inline-flex items-center gap-2 font-medium text-ink hover:text-cobalt">
                {next.name} <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </nav>
          </div>
        </section>

        <Contact />
      </main>
      <Footer />
    </>
  );
}
