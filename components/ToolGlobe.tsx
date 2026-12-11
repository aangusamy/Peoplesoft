"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Clapperboard, Play } from "lucide-react";
import { frameSrc, globeTools, type GlobeTool } from "@/lib/tools";

const N = globeTools.length;
const SPIN = 0.17; // radians per second (about 37 s a turn)
const TILT = -0.38; // look down on the globe a little
const FRAME_MS = 900;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));

const fib = (n: number, squash = 0.86) =>
  Array.from({ length: n }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / n;
    const r = Math.sqrt(1 - y * y);
    const t = i * GOLDEN;
    return { x: Math.cos(t) * r, y: y * squash, z: Math.sin(t) * r };
  });

// the tools, spread evenly around the outside of the globe
const seats = fib(N);

/** Every tool's orb wears the same orange. */
const ORB = "#FF8A1F";

/** The PeopleSoft world inside the globe: the applications and the PeopleTools pieces every tool works with. */
const world = [
  "HCM",
  "Financials",
  "Campus Solutions",
  "PeopleCode",
  "App Designer",
  "Application Engine",
  "Integration Broker",
  "Process Scheduler",
  "PIA",
  "SQR",
  "Security",
];
const worldSeats = fib(world.length, 0.8);

function project(x: number, y: number, z: number, a: number) {
  const x1 = x * Math.cos(a) + z * Math.sin(a);
  const z1 = -x * Math.sin(a) + z * Math.cos(a);
  const y2 = y * Math.cos(TILT) - z1 * Math.sin(TILT);
  const z2 = y * Math.sin(TILT) + z1 * Math.cos(TILT);
  return { x: x1, y: y2, z: z2 };
}

/** The wireframe: latitude and longitude lines, split into the half facing you and the half behind. */
function gridPaths(a: number, R: number, c: number) {
  let front = "";
  let back = "";
  const line = (pts: { x: number; y: number; z: number }[]) => {
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i - 1];
      const q = pts[i];
      const seg = `M${(c + p.x * R).toFixed(1)} ${(c - p.y * R).toFixed(1)}L${(c + q.x * R).toFixed(1)} ${(c - q.y * R).toFixed(1)}`;
      if (p.z + q.z >= 0) front += seg;
      else back += seg;
    }
  };
  for (const lat of [-60, -30, 0, 30, 60]) {
    const f = (lat * Math.PI) / 180;
    const pts = [];
    for (let k = 0; k <= 48; k++) {
      const t = (k / 48) * Math.PI * 2;
      pts.push(project(Math.cos(f) * Math.cos(t), Math.sin(f), Math.cos(f) * Math.sin(t), a));
    }
    line(pts);
  }
  for (let m = 0; m < 8; m++) {
    const t = (m / 8) * Math.PI;
    const pts = [];
    for (let k = 0; k <= 48; k++) {
      const f = (k / 48) * Math.PI * 2;
      pts.push(project(Math.cos(f) * Math.cos(t), Math.sin(f), Math.cos(f) * Math.sin(t), a));
    }
    line(pts);
  }
  return { front, back };
}

/** A tool's preview: its video frames, one after another, with story-style progress bars. */
function Preview({ tool, origin, onEnter, onLeave }: { tool: GlobeTool; origin: string; onEnter: () => void; onLeave: () => void }) {
  const [i, setI] = useState(0);
  const frames = tool.frames;
  useEffect(() => {
    setI(0);
    if (frames.length < 2) return;
    const id = setInterval(() => setI((n) => (n + 1) % frames.length), FRAME_MS);
    return () => clearInterval(id);
  }, [tool.id, frames.length]);

  return (
    <div
      role="dialog"
      aria-label={`${tool.name} preview`}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      className="globe-preview absolute left-1/2 top-1/2 z-[400] w-[min(460px,94%)] -translate-x-1/2 -translate-y-1/2"
      style={{ transformOrigin: origin }}
    >
      <div className="glow-frame" style={{ ["--glow" as string]: hexRgb(tool.color) }}>
        <div className="inner">
          <div className="relative aspect-video overflow-hidden bg-[#0b1428]">
            {frames.length > 0 ? (
              frames.map((n, k) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={n}
                  src={frameSrc(tool.id, n)}
                  alt=""
                  className="absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-[600ms] ease-out"
                  style={{ opacity: k === i ? 1 : 0, transform: k === i ? "scale(1.06)" : "scale(1)" , transitionDuration: k === i ? "600ms, 2600ms" : "600ms, 0ms" }}
                />
              ))
            ) : (
              <div className="absolute inset-0 grid place-items-center" style={{ background: `radial-gradient(90% 80% at 30% 20%, ${tool.color}40, #0b1428 70%)` }}>
                <div className="text-center">
                  <Clapperboard className="mx-auto h-8 w-8 text-white/70" aria-hidden />
                  <p className="mt-3 font-display text-[17px] font-semibold text-white">{tool.pending}</p>
                </div>
              </div>
            )}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-black/30" />
            {frames.length > 1 && (
              <div className="absolute inset-x-3 top-2.5 flex gap-1">
                {frames.map((n, k) => (
                  <span key={n} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/25">
                    <span
                      className="block h-full rounded-full bg-white"
                      style={{ width: k < i ? "100%" : k === i ? "100%" : "0%", transition: k === i ? `width ${FRAME_MS}ms linear` : "none" }}
                    />
                  </span>
                ))}
              </div>
            )}
            {frames.length > 0 && (
              <span className="absolute bottom-2.5 left-3 inline-flex items-center gap-1.5 rounded-md bg-black/60 px-2 py-1 text-[11px] font-medium text-white backdrop-blur">
                <Play className="h-3 w-3 fill-current" aria-hidden /> From the demo
              </span>
            )}
          </div>
          <div className="border-t border-white/5 bg-[#0d1830]/95 px-5 py-4 text-left">
            <div className="flex items-baseline gap-2">
              <span className="h-2.5 w-2.5 translate-y-[-1px] rounded-full" style={{ background: tool.color, boxShadow: `0 0 12px ${tool.color}` }} />
              <span className="font-display text-[19px] font-semibold text-ink">{tool.name}</span>
              {tool.fullName && <span className="truncate text-[12.5px] text-muted">{tool.fullName}</span>}
            </div>
            <p className="mt-1.5 text-[14px] leading-snug text-body">{tool.tagline}</p>
            {tool.href ? (
              <Link href={tool.href} className="mt-3 inline-flex items-center gap-1.5 text-[14px] font-semibold text-cobalt hover:underline">
                Explore {tool.name} <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            ) : (
              <p className="mt-3 text-[13px] font-medium text-muted">Product page coming next</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function hexRgb(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
}

/** The landing globe: a PeopleSoft world inside, the tools built around it for the AI era. */
export default function ToolGlobe() {
  const box = useRef<HTMLDivElement>(null);
  const nodes = useRef<(HTMLButtonElement | null)[]>([]);
  const beams = useRef<(SVGLineElement | null)[]>([]);
  const inner = useRef<(SVGGElement | null)[]>([]);
  const frontPath = useRef<SVGPathElement>(null);
  const backPath = useRef<SVGPathElement>(null);
  const angle = useRef(0.6);
  const speed = useRef(SPIN);
  const pos = useRef<{ x: number; y: number }[]>([]);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>();
  // how much each tool is lit up as it passes the front (0..1, eased)
  const lit = useRef<number[]>(globeTools.map(() => 0));
  const [S, setS] = useState(520);
  const [open, setOpen] = useState<number | null>(null);
  const [origin, setOrigin] = useState("50% 50%");
  const openRef = useRef<number | null>(null);
  openRef.current = open;

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setS(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // warm the first frame of every tool, so the first hover is instant
  useEffect(() => {
    const id = setTimeout(() => globeTools.forEach((t) => t.frames[0] && (new Image().src = frameSrc(t.id, t.frames[0]))), 1500);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const c = S / 2;
    const R = S * 0.36;
    let raf = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.064, (now - last) / 1000);
      last = now;
      // keep turning; slow to a stop while a preview is open
      const target = openRef.current !== null || reduce ? 0 : SPIN;
      speed.current += (target - speed.current) * (1 - Math.pow(openRef.current !== null ? 0.004 : 0.05, dt));
      angle.current += speed.current * dt;

      const a = angle.current;
      const g = gridPaths(a, R, c);
      frontPath.current?.setAttribute("d", g.front);
      backPath.current?.setAttribute("d", g.back);

      // the PeopleSoft world turns the other way, slower, inside the globe
      worldSeats.forEach((w, i) => {
        const p = project(w.x * 0.62, w.y * 0.62, w.z * 0.62, -a * 0.55 + 1.2);
        const el = inner.current[i];
        if (!el) return;
        const d = (p.z / 0.62 + 1) / 2;
        el.setAttribute("transform", `translate(${(c + p.x * R).toFixed(1)} ${(c - p.y * R).toFixed(1)}) scale(${(0.8 + 0.35 * d).toFixed(3)})`);
        el.setAttribute("opacity", (0.08 + 0.42 * d ** 1.8).toFixed(3));
      });

      seats.forEach((s, i) => {
        const p = project(s.x * 1.13, s.y * 1.13, s.z * 1.13, a);
        const x = c + p.x * R;
        const y = c - p.y * R;
        pos.current[i] = { x, y };
        const d = (p.z / 1.13 + 1) / 2; // 0 back .. 1 front
        const isOpen = openRef.current === i;
        const dim = openRef.current !== null && !isOpen ? 0.3 : 1;
        const el = nodes.current[i];
        // a tool flashes as it swings through the front, inviting a click
        const atFront = openRef.current === null && !reduce && p.z > 0.5 && Math.abs(p.x) < 0.17;
        lit.current[i] += ((atFront ? 1 : 0) - lit.current[i]) * (1 - Math.pow(0.002, dt));
        const glow = lit.current[i];
        if (el) {
          if (el.dataset.flash !== (atFront ? "1" : "0")) el.dataset.flash = atFront ? "1" : "0";
          el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${((0.72 + 0.4 * d) * (isOpen ? 1.25 : 1 + 0.16 * glow)).toFixed(3)})`;
          el.style.opacity = ((0.25 + 0.75 * d ** 1.3) * dim).toFixed(3);
          el.style.zIndex = String(p.z >= 0 ? 200 + Math.round(d * 100) : Math.round(d * 90));
        }
        // a beam from the PeopleSoft core out to each tool facing you
        const b = beams.current[i];
        if (b) {
          b.setAttribute("x2", x.toFixed(1));
          b.setAttribute("y2", y.toFixed(1));
          b.setAttribute("stroke-opacity", (p.z > 0 ? Math.min(0.7, p.z * 0.75) * (isOpen ? 1.6 : 1 + 0.6 * glow) * dim : 0).toFixed(3));
        }
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [S]);

  // phone: a tap outside closes the preview
  useEffect(() => {
    if (open === null) return;
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && !box.current?.contains(e.target as Node)) setOpen(null);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const show = (i: number) => {
    clearTimeout(closeTimer.current);
    const p = pos.current[i] ?? { x: S / 2, y: S / 2 };
    const w = Math.min(460, S * 0.94);
    const h = w * 0.5625 + 120;
    setOrigin(`${(p.x - (S - w) / 2).toFixed(0)}px ${(p.y - (S - h) / 2).toFixed(0)}px`);
    setOpen(i);
    globeTools[i].frames.forEach((n) => (new Image().src = frameSrc(globeTools[i].id, n)));
  };
  const hide = () => {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpen(null), 220);
  };

  const c = S / 2;
  const R = S * 0.36;
  const fs = Math.max(8.5, S * 0.018);

  return (
    <div ref={box} className="relative mx-auto aspect-square w-[78%] max-w-[560px] select-none sm:w-full lg:max-w-[640px]">
      {/* atmosphere */}
      <div aria-hidden className="absolute inset-[14%] rounded-full bg-[#2F5BEA]/30 blur-[70px]" />
      <svg aria-hidden viewBox={`0 0 ${S} ${S}`} className="pointer-events-none absolute inset-0 z-[100] h-full w-full overflow-visible">
        <defs>
          <radialGradient id="globe-fill" cx="38%" cy="32%" r="75%">
            <stop offset="0%" stopColor="#1d3a8a" stopOpacity=".95" />
            <stop offset="55%" stopColor="#0b1838" stopOpacity=".9" />
            <stop offset="100%" stopColor="#050a18" stopOpacity=".94" />
          </radialGradient>
          <radialGradient id="globe-rim" cx="50%" cy="50%" r="50%">
            <stop offset="86%" stopColor="#7A9DFF" stopOpacity="0" />
            <stop offset="100%" stopColor="#9fb6ff" stopOpacity=".55" />
          </radialGradient>
          <radialGradient id="core" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity=".95" />
            <stop offset="22%" stopColor="#AFC3FF" stopOpacity=".75" />
            <stop offset="55%" stopColor="#4C7DFF" stopOpacity=".28" />
            <stop offset="100%" stopColor="#4C7DFF" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="ring-grad" x1="0" x2="1">
            <stop offset="0%" stopColor="#4C7DFF" stopOpacity="0" />
            <stop offset="35%" stopColor="#5FD3C0" stopOpacity=".7" />
            <stop offset="70%" stopColor="#F2A93B" stopOpacity=".6" />
            <stop offset="100%" stopColor="#4C7DFF" stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* back half of the orbit band, then the globe */}
        <g transform={`rotate(-16 ${c} ${c})`}>
          <path d={`M${c - R * 1.5} ${c}A${R * 1.5} ${R * 0.34} 0 0 1 ${c + R * 1.5} ${c}`} fill="none" stroke="url(#ring-grad)" strokeWidth="1.4" className="globe-band" />
          <path d={`M${c - R * 1.62} ${c}A${R * 1.62} ${R * 0.4} 0 0 1 ${c + R * 1.62} ${c}`} fill="none" stroke="#7A9DFF" strokeOpacity=".12" strokeWidth="1" strokeDasharray="2 9" />
        </g>
        <path ref={backPath} fill="none" stroke="#7A9DFF" strokeOpacity=".09" strokeWidth="1" />
        <circle cx={c} cy={c} r={R} fill="url(#globe-fill)" />

        {/* the PeopleSoft world inside */}
        {world.map((w, i) => (
          <g
            key={w}
            ref={(el) => {
              inner.current[i] = el;
            }}
          >
            <circle r={1.8} fill="#AFC3FF" />
            <text x={5} y={fs * 0.35} fontSize={fs} fill="#c9d6ff" fontFamily="var(--font-mono)" letterSpacing=".02em">
              {w}
            </text>
          </g>
        ))}
        <circle cx={c} cy={c} r={R * 0.42} fill="url(#core)" className="globe-core" />
        <text x={c} y={c + fs * 0.45} textAnchor="middle" fontSize={fs * 1.9} fontWeight={700} fill="#ffffff" fontFamily="var(--font-display)" letterSpacing="-.02em">
          PeopleSoft
        </text>

        {/* beams from the core to the tools */}
        {globeTools.map((t, i) => (
          <line
            key={t.id}
            ref={(el) => {
              beams.current[i] = el;
            }}
            x1={c}
            y1={c}
            x2={c}
            y2={c}
            stroke={t.color}
            strokeWidth={1.2}
            strokeOpacity={0}
            strokeDasharray="3 6"
            className="globe-beam"
          />
        ))}

        <path ref={frontPath} fill="none" stroke="#9fb6ff" strokeOpacity=".24" strokeWidth="1" />
        <circle cx={c} cy={c} r={R} fill="url(#globe-rim)" />
        {/* front half of the orbit band */}
        <g transform={`rotate(-16 ${c} ${c})`}>
          <path d={`M${c - R * 1.5} ${c}A${R * 1.5} ${R * 0.34} 0 0 0 ${c + R * 1.5} ${c}`} fill="none" stroke="url(#ring-grad)" strokeWidth="1.6" className="globe-band" />
          <path d={`M${c - R * 1.62} ${c}A${R * 1.62} ${R * 0.4} 0 0 0 ${c + R * 1.62} ${c}`} fill="none" stroke="#7A9DFF" strokeOpacity=".14" strokeWidth="1" strokeDasharray="2 9" />
        </g>
      </svg>

      {globeTools.map((t, i) => (
        <button
          key={t.id}
          ref={(el) => {
            nodes.current[i] = el;
          }}
          type="button"
          aria-label={`${t.name}: show preview`}
          aria-expanded={open === i}
          onMouseEnter={() => show(i)}
          onMouseLeave={hide}
          onFocus={() => show(i)}
          onBlur={hide}
          onClick={() => (open === i ? setOpen(null) : show(i))}
          className="globe-node absolute left-0 top-0 flex items-center gap-2 whitespace-nowrap will-change-transform focus-visible:outline-none"
          style={{ marginLeft: -11, marginTop: -11, ["--c" as string]: t.color }}
        >
          <span
            className="globe-orb relative h-[22px] w-[22px] shrink-0 rounded-full"
            style={{ background: `radial-gradient(circle at 35% 30%, #FFF4D6, ${ORB} 45%, #C2410C 100%)`, boxShadow: `0 0 18px 3px ${ORB}aa` }}
          >
            <span className="absolute inset-[-6px] animate-ping rounded-full opacity-25" style={{ background: ORB, animationDuration: "2.8s" }} />
            <span className="globe-flash-ring absolute inset-[-10px] rounded-full border-2" style={{ borderColor: ORB }} />
          </span>
          <span
            className="rounded-full border px-2.5 py-1 font-display text-[13px] font-semibold text-ink backdrop-blur-md"
            style={{ borderColor: `${t.color}66`, background: "rgb(11 20 40 / .78)" }}
          >
            {t.name}
          </span>
        </button>
      ))}

      {open !== null && (
        <Preview key={globeTools[open].id} tool={globeTools[open]} origin={origin} onEnter={() => clearTimeout(closeTimer.current)} onLeave={hide} />
      )}
    </div>
  );
}
