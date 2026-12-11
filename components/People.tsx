import Link from "next/link";
import { ArrowRight, Bot, FlaskConical, ShieldCheck } from "lucide-react";
import { site } from "@/lib/site";

/** How the tools are built: each point is visible in the tools and their red papers. */
const methods = [
  {
    icon: FlaskConical,
    title: "Proof, not promises",
    body: "Every claim is measured on a real PeopleSoft system: generated files compared byte for byte with Oracle's own, checkers held to zero false alarms on delivered code.",
  },
  {
    icon: ShieldCheck,
    title: "Oracle's own paths for every write",
    body: "Read freely, write only through PeopleSoft's supported tools, signed in as the user. Nothing injected, nothing reverse engineered.",
  },
  {
    icon: Bot,
    title: "AI as a colleague, not a back door",
    body: "AI works under the user's permissions, shows its cost first and produces drafts. A person decides what reaches PeopleSoft.",
  },
];

/** The engineering range behind the tools, as used in them. */
const stack = [
  "PeopleCode & PeopleTools",
  "App Designer automation · PowerShell + C# Win32",
  "TypeScript · Node.js · React",
  "Python",
  "Oracle SQL & PL/SQL",
  "SQR & COBOL analysis",
  "Claude Agent SDK & MCP",
  "Claude · OpenAI · Azure OpenAI · Gemini",
  "Parsers, indexes & code generators",
];

export default function People() {
  return (
    <section id="about" aria-labelledby="about-title" className="relative isolate scroll-mt-16 overflow-hidden border-y border-line bg-paper py-24 lg:py-32">
      <div aria-hidden className="aurora right-[-10%] top-[-20%] -z-10 h-[460px] w-[520px] bg-[#2F5BEA] opacity-20" />
      <div className="page">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="label">The engineer</p>
            <div className="mt-6 flex items-center gap-5">
              <span className="grid h-20 w-20 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-[#4C7DFF] via-[#2BB5A0] to-[#F2A93B] p-[2px]">
                <span className="grid h-full w-full place-items-center rounded-[14px] bg-page font-display text-2xl font-semibold text-ink">VA</span>
              </span>
              <div>
                <h2 id="about-title" className="font-display text-[2rem] font-semibold leading-tight tracking-[-0.02em] text-ink">
                  {site.owner}
                </h2>
                <p className="mt-1 text-[15px] font-medium text-cobalt">{site.ownerRole}</p>
              </div>
            </div>
            <p className="mt-8 font-display text-[1.45rem] font-medium leading-[1.4] tracking-[-0.01em] text-ink">
              I design and engineer every tool in this studio, from the parsers and generators to the AI agents, and prove
              each one on a live PeopleSoft system.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/contact" className="btn-primary h-11 px-5">
                Get in touch <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              {site.linkedin && (
                <a href={site.linkedin} target="_blank" rel="noopener noreferrer" className="btn-secondary h-11 px-5">
                  LinkedIn
                </a>
              )}
            </div>
          </div>

          <div className="lg:col-span-6 lg:col-start-7">
            <h3 className="text-[12px] font-semibold uppercase tracking-[0.1em] text-muted">How the tools are built</h3>
            <ul className="mt-5 space-y-4">
              {methods.map((m) => (
                <li key={m.title} className="flex gap-4 rounded-xl border border-line bg-surface/70 p-5">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-cobalt-soft text-cobalt">
                    <m.icon className="h-5 w-5" strokeWidth={1.75} aria-hidden />
                  </span>
                  <span>
                    <span className="block font-display text-[17px] font-semibold text-ink">{m.title}</span>
                    <span className="mt-1 block text-[14.5px] leading-relaxed">{m.body}</span>
                  </span>
                </li>
              ))}
            </ul>
            <h3 className="mt-10 text-[12px] font-semibold uppercase tracking-[0.1em] text-muted">Engineering range</h3>
            <ul className="mt-4 flex flex-wrap gap-2">
              {stack.map((s) => (
                <li key={s} className="rounded-full border border-line-strong bg-page/60 px-3 py-1 text-[13px] text-body">
                  {s}
                </li>
              ))}
            </ul>
            <p className="mt-10 border-t border-line pt-6 text-[14.5px] text-muted">
              <span className="font-semibold text-ink">Dhaksith Abhimanyu</span> · Contributor · Founder, Abhimanyu Intelligence
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
