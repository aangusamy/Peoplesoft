import { Check, ChevronRight, Clock, Search, X } from "lucide-react";
import type { MockId } from "@/lib/products";
import { WindowFrame } from "../Frames";

/* ---------- shared bits ---------- */

const code = "font-mono text-[11.5px] leading-[1.75]";

function Ln({ n, children, cls = "" }: { n: number; children?: React.ReactNode; cls?: string }) {
  return (
    <div className={`flex ${cls}`}>
      <span className="w-8 shrink-0 select-none pr-3 text-right text-[#9ca3af]">{n}</span>
      <span className="whitespace-pre">{children}</span>
    </div>
  );
}

const K = ({ children }: { children: React.ReactNode }) => <span className="text-[#1d4ed8]">{children}</span>;
const Str = ({ children }: { children: React.ReactNode }) => <span className="text-[#b45309]">{children}</span>;

function PsiqButtons({ active }: { active: string }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {["Explain", "Review", "Change", "Fix error", "Where used"].map((b) => (
        <span key={b} className={`rounded-md border px-2.5 py-1 text-[12px] ${b === active ? "border-brand bg-brand/15 text-brand-soft" : "border-edge text-dim"}`}>
          {b}
        </span>
      ))}
    </div>
  );
}

/* ---------- PSiQ ---------- */

function AppDesignerEditor({ marks = true }: { marks?: boolean }) {
  return (
    <div className="flex h-full flex-col bg-[#f3f4f6] text-[#111827]">
      <div className="flex items-center gap-2 border-b border-[#d1d5db] bg-[#e5e7eb] px-3 py-1.5 text-[11px] text-[#374151]">
        <span className="font-semibold">Application Designer</span>
        <span className="text-[#6b7280]">— ZZ_JOB_DATA.GBL.SavePreChange (Component Record PeopleCode)</span>
      </div>
      <div className={`${code} flex-1 overflow-hidden bg-white px-2 py-2`}>
        <Ln n={18}><K>Local</K> Rowset &amp;rsJob = GetLevel0()(1).GetRowset(Scroll.JOB);</Ln>
        <Ln n={19}><K>Local</K> string &amp;descr;</Ln>
        <Ln n={20}><K>For</K> &amp;i = 1 <K>To</K> &amp;rsJob.ActiveRowCount</Ln>
        <Ln n={21}>   <span className={marks ? "underline decoration-[#dc2626] decoration-wavy underline-offset-4" : ""}>SQLExec(<Str>&quot;SELECT DESCR FROM PS_DEPT_TBL WHERE DEPTID=:1&quot;</Str>,</span></Ln>
        {marks && (
          <div className="my-1 ml-8 mr-2 rounded border border-[#fca5a5] bg-[#fef2f2] px-2.5 py-1.5 font-sans text-[11.5px] leading-snug text-[#7f1d1d]">
            <b>PSiQ:</b> SQLExec runs once per row and ignores SETID and EFFDT. Use the prompt table&apos;s current row, or read the departments once before the loop.
          </div>
        )}
        <Ln n={22}>      &amp;rsJob(&amp;i).JOB.DEPTID.Value, &amp;descr);</Ln>
        <Ln n={23}>   <span className={marks ? "underline decoration-[#d97706] decoration-wavy underline-offset-4" : ""}>&amp;rsJob(&amp;i).JOB.ACTION_REASON.Value = <Str>&quot;&quot;</Str>;</span></Ln>
        <Ln n={24}><K>End-For</K>;</Ln>
      </div>
    </div>
  );
}

function PsiqReview() {
  return (
    <div className="grid gap-3 md:grid-cols-[1.35fr_1fr]">
      <div className="min-h-[300px] overflow-hidden rounded-xl border border-edge shadow-2xl shadow-black/60">
        <AppDesignerEditor />
      </div>
      <WindowFrame title="PSiQ — AI Assistant for PeopleSoft">
        <div className="space-y-3 p-3">
          <PsiqButtons active="Review" />
          <div className="rounded-lg border border-edge bg-bg p-3 text-[12.5px] leading-relaxed">
            <div className="mb-2 font-mono text-[10.5px] uppercase tracking-wider text-faint">Review · 2 findings</div>
            <div className="flex gap-2">
              <span className="mt-0.5 rounded bg-bad/15 px-1.5 font-mono text-[10px] text-bad">HIGH</span>
              <span><b>Line 21</b> — SQLExec in a loop, missing SETID / EFFDT logic. DEPT_TBL is effective-dated.</span>
            </div>
            <div className="mt-2 flex gap-2">
              <span className="mt-0.5 rounded bg-warn/15 px-1.5 font-mono text-[10px] text-warn">MED</span>
              <span><b>Line 23</b> — clears ACTION_REASON on every row, including rows the user didn&apos;t change.</span>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-edge bg-bg px-3 py-2 text-[12px] text-faint">
            Ask a follow-up… <span className="ml-auto font-mono text-[10px]">Ctrl+Enter</span>
          </div>
          <div className="font-mono text-[10.5px] text-faint">Used 9,842 in · 612 out · $0.06 · context: 4 records, 1 FUNCLIB</div>
        </div>
      </WindowFrame>
    </div>
  );
}

function PsiqFix() {
  return (
    <WindowFrame title="PSiQ — Fix error">
      <div className="space-y-3 p-4">
        <PsiqButtons active="Fix error" />
        <div className="rounded-lg border border-bad/30 bg-bad/5 p-3 font-mono text-[11.5px] text-bad">
          Captured from App Designer: Syntax error on line 31. Expecting statement. (2,4) ZZ_JOB_DATA.GBL.SavePreChange
        </div>
        <p className="text-[13px] leading-relaxed text-fg">
          <b>Cause:</b> the <code className="font-mono text-brand-soft">If</code> on line 26 is closed with <code className="font-mono">End-For</code> instead of <code className="font-mono">End-If</code>.
        </p>
        <div className={`${code} overflow-hidden rounded-lg border border-edge bg-bg`}>
          <div className="flex bg-[#0f1a12]"><span className="w-8 pr-3 text-right text-faint">30</span><span className="whitespace-pre text-[#d4d4d8]">      &amp;rsJob(&amp;i).JOB.ACTION_REASON.Value = &quot;&quot;;</span></div>
          <div className="flex bg-bad/10"><span className="w-8 pr-3 text-right text-bad">-</span><span className="whitespace-pre text-bad">   End-For;</span></div>
          <div className="flex bg-ok/10"><span className="w-8 pr-3 text-right text-ok">+</span><span className="whitespace-pre text-ok">   End-If;</span></div>
          <div className="flex"><span className="w-8 pr-3 text-right text-faint">32</span><span className="whitespace-pre text-[#d4d4d8]">End-For;</span></div>
        </div>
        <div className="flex gap-2">
          <span className="rounded-md bg-brand px-3 py-1.5 text-[12px] font-medium text-white">Accept</span>
          <span className="rounded-md border border-edge px-3 py-1.5 text-[12px] text-dim">Reject</span>
          <span className="ml-auto self-center text-[11px] text-faint">Applies as one undo step · then Save in App Designer</span>
        </div>
      </div>
    </WindowFrame>
  );
}

function PsiqCost() {
  const rows: [string, string][] = [
    ["Action", "Review · ZZ_JOB_DATA.GBL.SavePreChange"],
    ["Program", "186 lines"],
    ["Database context", "6 records · 2 FUNCLIB functions · 1 app class · 3 messages"],
    ["Input tokens", "14,212 (counted by provider)"],
    ["Expected output", "≈ 1,800 tokens"],
    ["Estimated cost", "$0.12"],
  ];
  return (
    <WindowFrame title="PSiQ — Confirm request">
      <div className="p-4">
        <dl className="divide-y divide-edge rounded-lg border border-edge bg-bg text-[12.5px]">
          {rows.map(([k, v]) => (
            <div key={k} className="grid grid-cols-[9rem_1fr] gap-3 px-3 py-2">
              <dt className="text-faint">{k}</dt>
              <dd className={k === "Estimated cost" ? "font-semibold text-fg" : "text-dim"}>{v}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-3 flex items-center gap-2">
          <span className="rounded-md bg-brand px-3 py-1.5 text-[12px] font-medium text-white">Send</span>
          <span className="rounded-md border border-edge px-3 py-1.5 text-[12px] text-dim">Cancel</span>
          <span className="ml-auto text-[11px] text-faint">View evidence.txt</span>
        </div>
      </div>
    </WindowFrame>
  );
}

/* ---------- Upgrade Analyzer ---------- */

function UpgradeReport() {
  const rows = [
    ["PeopleCode", "JOB.EMPLID.SavePreChange", "investigate", "Overlapping changes — LLM not confident"],
    ["Record", "ZZ_JOB_EXT", "investigate", "Your changed lines use JOB.ACTION_REASON (changed)"],
    ["PeopleCode", "HR_FUNCLIB.FieldFormula", "simple", "Merged — high confidence"],
    ["SQL", "HR_JOB_CURRENT_SEL", "simple", "Oracle did not change it — keep yours"],
    ["Page", "JOB_DATA1", "none", "Not customized — migrate as delivered"],
  ];
  const badge = (v: string) =>
    v === "investigate" ? "bg-bad/15 text-bad" : v === "simple" ? "bg-warn/15 text-warn" : "bg-ok/15 text-ok";
  return (
    <WindowFrame title="impact_report.html — PRJ_HR_UPDATE">
      <div className="space-y-4 bg-bg p-4">
        <div>
          <div className="text-[15px] font-semibold">375 of 412 objects need no investigation</div>
          <div className="mt-2 flex h-2 overflow-hidden rounded-full">
            <div className="bg-ok" style={{ width: "73%" }} />
            <div className="bg-warn" style={{ width: "18%" }} />
            <div className="bg-bad" style={{ width: "9%" }} />
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 text-[12px]">
            {[["No retrofit", "301", "text-ok"], ["Simple retrofit", "74", "text-warn"], ["Investigate", "37", "text-bad"]].map(([l, n, c]) => (
              <div key={l} className="rounded-lg border border-edge bg-panel p-2.5">
                <div className={`font-mono text-lg ${c}`}>{n}</div>
                <div className="text-faint">{l}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="overflow-hidden rounded-lg border border-edge">
          <div className="flex items-center gap-2 border-b border-edge bg-panel px-3 py-2 text-[11.5px] text-faint">
            <Search className="h-3.5 w-3.5" /> Filter objects… <span className="ml-auto">CSV · Diffs</span>
          </div>
          <table className="w-full text-left text-[11.5px]">
            <tbody>
              {rows.map(([t, n, v, r]) => (
                <tr key={n} className="border-b border-edge last:border-0">
                  <td className="hidden px-3 py-2 text-faint sm:table-cell">{t}</td>
                  <td className="px-3 py-2 font-mono text-fg">{n}</td>
                  <td className="px-3 py-2"><span className={`rounded px-1.5 py-0.5 font-mono text-[10px] ${badge(v)}`}>{v}</span></td>
                  <td className="hidden px-3 py-2 text-dim md:table-cell">{r}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </WindowFrame>
  );
}

function UpgradeDiff() {
  const col = (title: string, lines: [string, string?][]) => (
    <div className="min-w-0 overflow-hidden rounded-lg border border-edge bg-bg">
      <div className="border-b border-edge px-3 py-1.5 font-mono text-[10.5px] uppercase tracking-wider text-faint">{title}</div>
      <div className={`${code} p-2`}>
        {lines.map(([l, c], i) => (
          <div key={i} className={`truncate whitespace-pre px-1 ${c === "you" ? "bg-brand/15 text-brand-soft" : c === "ora" ? "bg-warn/10 text-warn" : "text-[#d4d4d8]"}`}>{l}</div>
        ))}
      </div>
    </div>
  );
  return (
    <WindowFrame title="merged/PCM/JOB.EMPLID.SavePreChange.pcode">
      <div className="grid gap-2 bg-panel p-3 sm:grid-cols-3">
        {col("Base (demo)", [["If %Mode = \"A\" Then"], ["   &rate = GetRate();"], ["End-If;"]])}
        {col("Yours", [["If %Mode = \"A\" Then"], ["   &rate = GetRate();"], ["   ZZ_Audit(&rate);", "you"], ["End-If;"]])}
        {col("Delivered", [["If %Mode = \"A\" Or", "ora"], ["   %Mode = \"U\" Then", "ora"], ["   &rate = GetRate();"], ["End-If;"]])}
      </div>
      <div className="border-t border-edge bg-bg p-3">
        <div className="mb-1 flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-wider text-ok"><Check className="h-3.5 w-3.5" /> Merged · no overlap · high confidence</div>
        <div className={`${code} text-[#d4d4d8]`}>
          <div className="whitespace-pre text-warn">If %Mode = &quot;A&quot; Or %Mode = &quot;U&quot; Then</div>
          <div className="whitespace-pre">   &amp;rate = GetRate();</div>
          <div className="whitespace-pre text-brand-soft">   ZZ_Audit(&amp;rate);</div>
          <div className="whitespace-pre">End-If;</div>
        </div>
      </div>
    </WindowFrame>
  );
}

/* ---------- PSX ---------- */

function PsxShell({ children }: { children?: React.ReactNode }) {
  const tiles = [
    { t: "Job Data", s: "Workforce Administration" },
    { t: "Add a Person", s: "Personal Information" },
    { t: "Absence Requests", s: "3 pending approval" },
    { t: "Payroll Calendar", s: "Next run: Dec 12" },
  ];
  return (
    <div className="relative bg-[#f8fafc] text-[#0f172a]">
      <div className="flex items-center gap-3 border-b border-[#e2e8f0] bg-white px-4 py-2.5">
        <span className="grid h-6 w-6 place-items-center rounded bg-[#0f172a] font-mono text-[10px] font-bold text-white">PS</span>
        <span className="text-[13px] font-semibold">HR Self Service</span>
        <div className="ml-auto flex w-full max-w-[280px] items-center gap-2 rounded-md border border-[#e2e8f0] bg-[#f1f5f9] px-2.5 py-1.5 text-[12px] text-[#64748b]">
          <Search className="h-3.5 w-3.5" /> Search pages, people, records
          <span className="ml-auto rounded border border-[#cbd5e1] bg-white px-1 font-mono text-[10px]">Ctrl K</span>
        </div>
      </div>
      <div className="p-4">
        <div className="text-[18px] font-semibold tracking-tight">Good morning, Jordan</div>
        <div className="mt-0.5 text-[12px] text-[#64748b]">2 approvals waiting · 1 process failed overnight</div>
        <div className="mt-4 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
          {tiles.map((x) => (
            <div key={x.t} className="rounded-lg border border-[#e2e8f0] bg-white p-3">
              <div className="text-[13px] font-medium">{x.t}</div>
              <div className="mt-0.5 text-[11.5px] text-[#64748b]">{x.s}</div>
            </div>
          ))}
        </div>
        <div className="mt-2.5 grid gap-2.5 md:grid-cols-[1.4fr_1fr]">
          <div className="rounded-lg border border-[#e2e8f0] bg-white p-3">
            <div className="mb-2 flex items-center gap-1.5 text-[12px] font-medium"><Clock className="h-3.5 w-3.5" /> Process Monitor</div>
            {[["PAYCALC_ZZ", "Success", "text-[#15803d] bg-[#dcfce7]"], ["HR_AUDIT_SQR", "Error", "text-[#b91c1c] bg-[#fee2e2]"], ["BEN_ENROLL", "Processing", "text-[#1d4ed8] bg-[#dbeafe]"]].map(([n, s, c]) => (
              <div key={n} className="flex items-center justify-between border-t border-[#f1f5f9] py-1.5 font-mono text-[11px]">
                {n}<span className={`rounded px-1.5 py-0.5 font-sans text-[10.5px] ${c}`}>{s}</span>
              </div>
            ))}
          </div>
          <div className="rounded-lg border border-[#e2e8f0] bg-white p-3">
            <div className="mb-2 text-[12px] font-medium">Recent</div>
            {["Job Data — KU0042", "Position Data — 00012345", "Department Tbl — 10200"].map((r) => (
              <div key={r} className="flex items-center justify-between border-t border-[#f1f5f9] py-1.5 text-[11.5px] text-[#334155]">{r}<ChevronRight className="h-3.5 w-3.5 text-[#94a3b8]" /></div>
            ))}
          </div>
        </div>
      </div>
      {children}
    </div>
  );
}

function PsxHome() {
  return (
    <WindowFrame title="hr.example.com/psc/ps/EMPLOYEE/HRMS/c/NUI_FRAMEWORK.PT_LANDINGPAGE.GBL">
      <PsxShell />
    </WindowFrame>
  );
}

function PsxPalette() {
  const groups: [string, [string, string][]][] = [
    ["Pages", [["Job Data", "Workforce Administration › Job Information"], ["Job Code Table", "Set Up HCM › Foundation Tables"]]],
    ["People", [["Jordan Lee (KU0042)", "HR Analyst · Dept 10200"]]],
    ["Actions", [["Open Process Monitor", "Process Scheduler"]]],
  ];
  return (
    <WindowFrame title="hr.example.com/psc/ps/EMPLOYEE/HRMS/c/NUI_FRAMEWORK.PT_LANDINGPAGE.GBL">
      <PsxShell>
        <div className="absolute inset-0 bg-[#0f172a]/40" />
        <div className="absolute left-1/2 top-6 w-[92%] max-w-md -translate-x-1/2 overflow-hidden rounded-xl border border-[#e2e8f0] bg-white shadow-2xl">
          <div className="flex items-center gap-2 border-b border-[#e2e8f0] px-3 py-2.5 text-[13px]">
            <Search className="h-4 w-4 text-[#64748b]" /> job<span className="h-4 w-px animate-pulse bg-[#0f172a]" />
            <X className="ml-auto h-3.5 w-3.5 text-[#94a3b8]" />
          </div>
          <div className="p-1.5">
            {groups.map(([g, items]) => (
              <div key={g} className="mb-1">
                <div className="px-2 py-1 text-[10.5px] font-medium uppercase tracking-wider text-[#94a3b8]">{g}</div>
                {items.map(([t, s], i) => (
                  <div key={t} className={`flex items-center justify-between rounded-md px-2 py-1.5 ${g === "Pages" && i === 0 ? "bg-[#eff6ff]" : ""}`}>
                    <div>
                      <div className="text-[12.5px] font-medium">{t}</div>
                      <div className="text-[11px] text-[#64748b]">{s}</div>
                    </div>
                    {g === "Pages" && i === 0 && <span className="font-mono text-[10px] text-[#64748b]">↵</span>}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </PsxShell>
    </WindowFrame>
  );
}

/* ---------- AI Studio ---------- */

function StudioGraph() {
  const nodes = [
    { x: 300, y: 150, l: "JOB_DATA", t: "Component", lvl: 0 },
    { x: 120, y: 60, l: "JOB_DATA1", t: "Page", lvl: 1 },
    { x: 480, y: 60, l: "JOB", t: "Record", lvl: 1 },
    { x: 90, y: 200, l: "SavePreChange", t: "PeopleCode", lvl: 1 },
    { x: 510, y: 210, l: "HR_FUNCLIB", t: "FUNCLIB", lvl: 2 },
    { x: 300, y: 270, l: "HR_JOB_CURRENT", t: "SQL", lvl: 2 },
    { x: 120, y: 300, l: "ZZ_JOB_SYNC", t: "App Engine", lvl: 3 },
    { x: 480, y: 310, l: "DEPT_TBL", t: "Record", lvl: 3 },
  ];
  const color = ["#3b82f6", "#60a5fa", "#a78bfa", "#6b6b75"];
  return (
    <WindowFrame title="dossier.json — JOB_DATA (GBL)">
      <svg viewBox="0 0 600 350" className="block w-full bg-bg" role="img" aria-label="Dependency graph around the JOB_DATA component">
        {nodes.slice(1).map((n, i) => (
          <line key={i} x1={300} y1={150} x2={n.x} y2={n.y} stroke="#2a2a31" strokeWidth={1.5} strokeDasharray={n.lvl > 1 ? "4 4" : undefined} />
        ))}
        {nodes.map((n) => (
          <g key={n.l} transform={`translate(${n.x},${n.y})`}>
            <rect x={-62} y={-20} width={124} height={40} rx={8} fill="#111114" stroke={color[n.lvl]} strokeWidth={n.lvl === 0 ? 2 : 1} />
            <text y={-3} textAnchor="middle" fill="#ededf0" fontSize={11.5} fontFamily="var(--font-geist-mono)">{n.l}</text>
            <text y={12} textAnchor="middle" fill="#8b8b94" fontSize={9.5} fontFamily="var(--font-geist-sans)">{n.t}{n.lvl ? ` · L${n.lvl}` : ""}</text>
          </g>
        ))}
      </svg>
    </WindowFrame>
  );
}

const registry: Record<MockId, () => JSX.Element> = {
  "psiq-review": PsiqReview,
  "psiq-fix": PsiqFix,
  "psiq-cost": PsiqCost,
  "upgrade-report": UpgradeReport,
  "upgrade-diff": UpgradeDiff,
  "psx-home": PsxHome,
  "psx-palette": PsxPalette,
  "studio-graph": StudioGraph,
};

export default function Mock({ id }: { id: MockId }) {
  const C = registry[id];
  return <C />;
}
