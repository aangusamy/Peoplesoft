"use client";

import { ArrowRight } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

const facts = [
  { value: "6", label: "tools, one suite" },
  { value: "0", label: "delivered objects rewritten" },
  { value: "0 / 6,000", label: "checker false positives on delivered PeopleCode" },
  { value: "4", label: "AI providers — bring your own" },
];

function EditorMock() {
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-surface shadow-[0_30px_60px_-30px_rgb(0_0_0/0.35)]">
      <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-line" />
          <span className="h-2.5 w-2.5 rounded-full bg-line" />
          <span className="h-2.5 w-2.5 rounded-full bg-line" />
        </div>
        <span className="font-mono text-[11px] text-muted">JOB_DATA.GBL · SavePreChange</span>
        <span className="rounded bg-accent/10 px-1.5 py-0.5 font-mono text-[10px] font-medium text-accent">Review</span>
      </div>
      <pre className="overflow-x-auto px-4 py-4 font-mono text-[12px] leading-6 sm:text-[12.5px]">
        <code>
          <span className="text-muted">1 </span> <span className="text-accent">Local</span> Rowset &amp;rs = GetLevel0()(1).GetRowset(Scroll.JOB);{"\n"}
          <span className="text-muted">2 </span> <span className="text-accent">For</span> &amp;i = 1 <span className="text-accent">To</span> &amp;rs.ActiveRowCount{"\n"}
          <span className="text-muted">3 </span>    <span className="squiggle">SQLExec(&quot;SELECT DESCR FROM PS_DEPT_TBL ...&quot;,</span>{"\n"}
          <span className="text-muted">4 </span>       &amp;rs(&amp;i).JOB.DEPTID.Value, &amp;descr);{"\n"}
          <span className="text-muted">5 </span> <span className="text-accent">End-For</span>;
        </code>
      </pre>
      <div className="mx-4 mb-4 rounded-lg border border-accent/30 bg-accent/[0.06] p-3">
        <div className="mb-1 font-mono text-[10px] uppercase tracking-[0.14em] text-accent">PSiQ · line 3</div>
        <p className="text-[13px] leading-relaxed">
          SQLExec inside the loop runs once per row. Read the departments once before the loop, or join
          the prompt table.
        </p>
        <div className="mt-2.5 flex gap-2 font-mono text-[11px]">
          <span className="rounded bg-ink px-2 py-1 text-paper">Change → diff</span>
          <span className="rounded border border-line px-2 py-1 text-muted">Ask why</span>
        </div>
      </div>
    </div>
  );
}

export default function Hero() {
  const reduce = useReducedMotion();
  const anim = (d: number) =>
    reduce ? {} : { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.6, delay: d } };

  return (
    <section id="top" className="relative overflow-hidden">
      <div aria-hidden className="grid-bg pointer-events-none absolute inset-0" />
      <div className="relative mx-auto grid max-w-page gap-14 px-4 pb-20 pt-16 sm:px-6 lg:grid-cols-12 lg:pt-24">
        <div className="min-w-0 lg:col-span-7">
          <motion.div {...anim(0)} className="mb-6 inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" /> AI-native tools for PeopleSoft
          </motion.div>
          <motion.h1 {...anim(0.05)} className="font-serif text-[clamp(3rem,8vw,6.2rem)] leading-[0.95] tracking-tight">
            The modern toolchain for <em className="text-accent">PeopleSoft.</em>
          </motion.h1>
          <motion.p {...anim(0.12)} className="mt-7 max-w-xl text-lg leading-relaxed text-muted">
            Build in the browser. Review PeopleCode with AI inside App Designer. Retrofit Oracle updates three
            ways. Diagnose a slow system like a doctor. Give every user a modern PeopleSoft — all without
            rewriting a single delivered object.
          </motion.p>
          <motion.div {...anim(0.18)} className="mt-9 flex flex-wrap gap-3">
            <a href="#suite" className="group inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-medium text-accent-ink transition-opacity hover:opacity-90">
              Explore the suite <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </a>
            <a href="#principles" className="inline-flex items-center rounded-full border border-line bg-surface px-6 py-3 font-medium transition-colors hover:border-ink/40">
              How we keep it safe
            </a>
          </motion.div>
        </div>
        <motion.div {...anim(0.25)} className="min-w-0 lg:col-span-5 lg:pt-6">
          <EditorMock />
        </motion.div>
      </div>
      <div className="relative border-y border-line">
        <dl className="mx-auto grid max-w-page grid-cols-2 gap-px bg-line lg:grid-cols-4">
          {facts.map((f) => (
            <div key={f.label} className="bg-surface px-4 py-6 sm:px-6">
              <dt className="sr-only">{f.label}</dt>
              <dd>
                <div className="font-serif text-3xl tracking-tight sm:text-4xl">{f.value}</div>
                <div className="mt-1 text-sm text-muted">{f.label}</div>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
