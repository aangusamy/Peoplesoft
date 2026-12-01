export type Visual =
  | { kind: "shot"; src: string; alt: string; caption: string }
  | { kind: "terminal"; id: TerminalId; caption: string }
  | { kind: "mock"; id: MockId; caption: string };

export type TerminalId = "doctor-trace" | "doctor-chart" | "studio-dossier" | "upgrade-run";
export type MockId =
  | "psiq-review"
  | "psiq-fix"
  | "psiq-cost"
  | "upgrade-report"
  | "upgrade-diff"
  | "psx-home"
  | "psx-palette"
  | "studio-graph";

export type Section = {
  eyebrow: string;
  title: string;
  body: string;
  bullets?: string[];
  visual: Visual;
};

export type Product = {
  slug: string;
  name: string;
  category: "Build" | "Understand" | "Upgrade" | "Operate" | "Experience";
  status: string;
  tagline: string;
  oneLiner: string;
  problem: string;
  hero: Visual;
  architecture: { label: string; detail: string }[];
  sections: Section[];
  safety: string[];
  specs: [string, string][];
};

export const products: Product[] = [
  {
    slug: "pscode",
    name: "PScode",
    category: "Build",
    status: "v0.1",
    tagline: "Application Designer, in the browser.",
    oneLiner:
      "A self-hosted web workspace for PeopleSoft developers: definitions, PeopleCode, App Engine, SQR, a SQL Worksheet and an AI assistant.",
    problem:
      "PeopleSoft development still means a Windows thick client, a remote desktop session per developer, and no real editor tooling — no completion, no live checks, no diff. PScode moves the whole workspace into the browser without changing how PeopleSoft stores or validates anything.",
    hero: {
      kind: "shot",
      src: "/screens/pscode-compare.webp",
      alt: "PScode comparing an edited SavePreChange program with the database version",
      caption: "Compare with DB: the workspace draft on the right, the database version on the left.",
    },
    architecture: [
      { label: "Browser", detail: "React + Monaco editor" },
      { label: "PScode server", detail: "Node.js on your Windows host" },
      { label: "Read-only DB", detail: "Oracle / SQL Server, SELECT only" },
      { label: "pside.exe", detail: "All writes: Copy from File, Build" },
    ],
    sections: [
      {
        eyebrow: "Definitions",
        title: "Every definition type opens in a tab.",
        body: "Records, fields, pages with a design-time layout preview, components, menus, Application Engine, App Packages, Component Interfaces, messages and services, file layouts and projects. Links in grids and trees open the related definition — the largest delivered App Engine, 4,060 steps, opens in about two seconds.",
        bullets: [
          "Record field grid with key, search, list, alt-key, required and defaults",
          "Insert, reorder and remove fields and subrecords",
          "Indexes, translate values and Find Definition References",
        ],
        visual: {
          kind: "shot",
          src: "/screens/pscode-record.webp",
          alt: "PScode record editor showing the fields of DM_EMPL_JOB",
          caption: "Record editor — field grid with key and search flags, defaults and long names.",
        },
      },
      {
        eyebrow: "PeopleCode",
        title: "An editor that knows PeopleCode.",
        body: "Monaco with PeopleCode highlighting, snippets and completion for keywords, built-ins, %System variables, &variables and REC.FIELD. A structural checker runs as you type — If / For / While / Evaluate / try balance, unterminated strings and comments. Run against 6,000 delivered programs, it reports zero false positives.",
        bullets: [
          "Event matrix per field, one click to open any program",
          "Validate before you save; errors point at the line",
          "Ctrl+S compiles and saves in about three seconds",
        ],
        visual: {
          kind: "shot",
          src: "/screens/pscode-validate.webp",
          alt: "PScode Validate panel reporting a missing End-If on line 14",
          caption: "Validate catches a missing End-If before anything reaches PeopleSoft.",
        },
      },
      {
        eyebrow: "Build",
        title: "See the DDL before you build.",
        body: "Build preview generates the CREATE TABLE for Oracle or SQL Server, including subrecord expansion and key and alternate-key indexes. Number, long and nullability rules were derived from the catalog and checked against real columns — zero mismatches across 12 tables and about 620 columns. The real build still runs through pside.",
        visual: {
          kind: "shot",
          src: "/screens/pscode-build-sql.webp",
          alt: "PScode Build SQL tab showing generated Oracle DDL",
          caption: "Build SQL tab — Oracle DDL for the record, generated in the browser.",
        },
      },
      {
        eyebrow: "Workflow",
        title: "Keyboard first, like a modern IDE.",
        body: "A command palette, Ctrl+O to open, F7 to insert into a project, Save All, and an agent job queue for Pull, Push and Build with live logs. Every pside command is logged with the password masked. Edits live in your own workspace — nothing reaches PeopleSoft until you Push.",
        visual: {
          kind: "shot",
          src: "/screens/pscode-palette.webp",
          alt: "PScode command palette filtered to build commands",
          caption: "Command palette — search definitions or run any command.",
        },
      },
    ],
    safety: [
      "Never writes to PeopleTools tables — every write goes through Oracle's pside.exe",
      "Reads use a read-only account limited to SELECT on catalog tables",
      "Sign-in is checked by PeopleSoft's own PIA sign-on; passwords are never stored or logged",
      "Push is gated: the program's current database text must compile byte-identically to the stored binary",
    ],
    specs: [
      ["Runs on", "Windows Server 2016+ or Windows 10/11, Node.js 20.19+"],
      ["Databases", "Oracle (thin driver, no client needed) · SQL Server"],
      ["PeopleTools", "Verified on 8.61.11; 8.58 verification next"],
      ["Clients", "Any modern browser — nothing loaded from a CDN"],
      ["AI", "Optional assistant + MCP endpoint"],
    ],
  },
  {
    slug: "psiq",
    name: "PSiQ",
    category: "Build",
    status: "v1",
    tagline: "An AI pair-programmer next to App Designer.",
    oneLiner:
      "Explain, review, change and fix PeopleCode from a companion window — with live database context and a cost check before every call.",
    problem:
      "Generic AI assistants don't know your records, prompt tables or function libraries, and pasting code into a chat window loses the context that matters. PSiQ sits beside App Designer, reads the definitions your program actually uses from the database, and writes back into the editor as a single undo step.",
    hero: {
      kind: "mock",
      id: "psiq-review",
      caption: "Review marks appear as wavy underlines inside App Designer's own editor.",
    },
    architecture: [
      { label: "App Designer", detail: "PeopleCode editor (unchanged)" },
      { label: "PSiQ window", detail: "Standard Windows messages, no injection" },
      { label: "Database context", detail: "Records, functions, classes, SQL" },
      { label: "Your AI provider", detail: "Claude, OpenAI, Azure or Gemini" },
    ],
    sections: [
      {
        eyebrow: "Review",
        title: "Code review where the code lives.",
        body: "Review reads the whole program and marks each problem line inside App Designer's editor with a wavy underline and a note box. The marks never change the code. Ask a follow-up — \"why is line 42 a problem?\" — and the AI keeps the whole conversation, program and database context.",
        bullets: ["Explain a selection or the whole program", "Follow-up questions keep context", "Clear marks with one click"],
        visual: { kind: "mock", id: "psiq-review", caption: "Illustration of a Review result." },
      },
      {
        eyebrow: "Fix error",
        title: "From a failed Save to a fix in one step.",
        body: "When Save fails, PSiQ captures the error from App Designer's message box — even after you close it — explains the cause in one sentence and proposes the smallest fix as a diff. Accept writes it into the editor as one undo step; then you Save in App Designer, which compiles and validates as usual.",
        visual: { kind: "mock", id: "psiq-fix", caption: "Illustration of Fix error with a proposed diff." },
      },
      {
        eyebrow: "Cost control",
        title: "You see the bill before you send.",
        body: "Explain, Review, Change and Fix error show the exact input tokens (counted by the provider's tokenizer), the expected output and the cost — and send only after you confirm. Project reviews and document generators show one estimate for the whole job.",
        visual: { kind: "mock", id: "psiq-cost", caption: "Illustration of the confirmation shown before an AI call." },
      },
    ],
    safety: [
      "No Oracle files modified and nothing injected into pside.exe",
      "Every AI call shows tokens and cost and waits for confirmation",
      "Evidence files show — and let you edit — exactly what will be sent",
      "Passwords live in Windows Credential Manager, never in files",
    ],
    specs: [
      ["Runs on", "Windows, next to App Designer (tested on PeopleTools 8.61)"],
      ["Actions", "Explain · Review · Change · Fix error · Where used · Ask"],
      ["Projects", "Project review (HTML + CSV), Word tech specs, component docs"],
      ["Modernize", "Classic to Fluid plan and build"],
      ["AI providers", "Anthropic Claude, OpenAI, Azure OpenAI, Google Gemini"],
    ],
  },
  {
    slug: "ai-studio",
    name: "AI Studio",
    category: "Understand",
    status: "v2.1",
    tagline: "Understand any PeopleSoft system.",
    oneLiner:
      "Offline-first analysis of PeopleCode, SQR, COBOL, PL/SQL and security — with documentation that cites its sources.",
    problem:
      "Most PeopleSoft estates carry decades of customizations that nobody fully understands. AI Studio parses everything once into searchable indexes, builds a dependency dossier for any component or program, and lets AI write documentation only from cited evidence.",
    hero: {
      kind: "terminal",
      id: "studio-dossier",
      caption: "Statistics from a real dossier for a 27-program SQR report, formatted for display.",
    },
    architecture: [
      { label: "Exports & source", detail: "App Designer XML, SQR, COBOL, PL/SQL" },
      { label: "Parse & index", detail: "Local, pickled for fast reloads" },
      { label: "Dossier", detail: "Every dependency, with a reason" },
      { label: "AI writer", detail: "Cited sections, verification pass" },
    ],
    sections: [
      {
        eyebrow: "Coverage",
        title: "Five layers, one index.",
        body: "Online metadata (PeopleCode, components, records), SQR reports, COBOL batch programs, Oracle PL/SQL and the user / role / permission security matrix are parsed into one cross-referenced index. Parse once; later sessions load in seconds.",
        visual: { kind: "mock", id: "studio-graph", caption: "Illustration of a component's dependency graph." },
      },
      {
        eyebrow: "Dossiers",
        title: "Know exactly what goes to the model.",
        body: "Before any AI call, AI Studio builds a dossier: every object a component or program really uses, its relationship level and why it was included, plus token counts by object type and whether it fits each model's context window. The evidence file is what gets sent — edit it first if you want.",
        bullets: ["dossier.json with relationship edges", "evidence.txt — exactly what is sent", "statistics.json — counts and token budget"],
        visual: { kind: "terminal", id: "studio-dossier", caption: "Statistics from a real dossier, formatted for display." },
      },
    ],
    safety: [
      "All parsing happens on your machine — no source is uploaded to build the index",
      "Only cherry-picked, relevant evidence is sent, never the full index",
      "Every generated statement carries a source citation, with a citation check",
    ],
    specs: [
      ["Inputs", "App Designer XML exports, SQR/SQC, COBOL, PL/SQL, security"],
      ["Outputs", "Dossiers, technical docs, module guides, business requirements"],
      ["Formats", "Word and Markdown, with and without citations"],
      ["AI providers", "Anthropic Claude, OpenAI, Azure OpenAI, Google Gemini"],
    ],
  },
  {
    slug: "upgrade-analyzer",
    name: "Upgrade Analyzer",
    category: "Upgrade",
    status: "Available",
    tagline: "Retrofit PUM updates with confidence.",
    oneLiner:
      "A 3-way compare of Oracle's delivered project, your customized code and the vanilla demo — with a verdict and a reason for every object.",
    problem:
      "Every PUM image, tax update or bundle means comparing hundreds of delivered objects against your customizations. A 2-way compare can't tell your changes from Oracle's earlier ones, so teams investigate everything. The Upgrade Analyzer compares three ways and tells you where to look.",
    hero: { kind: "mock", id: "upgrade-report", caption: "Illustration of the impact report summary." },
    architecture: [
      { label: "Oracle delivered", detail: "PUM project, tax update, bundle" },
      { label: "Your source", detail: "Customized export" },
      { label: "Vanilla demo", detail: "The base you customized" },
      { label: "Verdict", detail: "No retrofit · Simple · Investigate" },
    ],
    sections: [
      {
        eyebrow: "Triage",
        title: "Three outcomes, every object.",
        body: "No retrofit (not customized, or identical — migrate as delivered), simple retrofit with a confidence level, or investigate with the reason spelled out: overlapping changes, not in the demo export, Oracle deletes a customized object, or your changed lines use an object Oracle changed.",
        visual: { kind: "mock", id: "upgrade-report", caption: "Illustration of the summary and worklist." },
      },
      {
        eyebrow: "Merge",
        title: "Merged PeopleCode, ready to paste.",
        body: "When your change and Oracle's don't overlap, you get the merged program. For real conflicts the AI is optional: it sees only the changed parts, and its merge is used only if it keeps every non-conflicting change on both sides. A 2,800-line program costs about 5,000 tokens instead of 150,000.",
        visual: { kind: "mock", id: "upgrade-diff", caption: "Illustration of a 3-way merge for one program." },
      },
      {
        eyebrow: "Scale",
        title: "Built for full HCM exports.",
        body: "Exports of 50 MB or more are indexed once; the first run reads the whole file (a few minutes for 11 GB), later runs read only the objects in Oracle's project. Replies are cached so a re-run isn't billed again.",
        visual: { kind: "terminal", id: "upgrade-run", caption: "Illustration of a run with the confirmation manifest." },
      },
    ],
    safety: [
      "Runs fully without AI (--llm none)",
      "A manifest lists exactly what will be sent, with token estimates, before you confirm",
      "Only PeopleCode programs with conflicts are ever sent",
      "Never writes project XML — you stay in control of imports",
    ],
    specs: [
      ["Inputs", "Delivered project, customized source, vanilla demo (XML exports)"],
      ["Outputs", "HTML report with side-by-side diffs, CSV worklist, merged .pcode"],
      ["Object types", "PeopleCode, SQL, records, fields, pages, components, AE"],
      ["AI providers", "Anthropic Claude (default), OpenAI, Azure OpenAI, Gemini, or none"],
    ],
  },
  {
    slug: "psadmin-doctor",
    name: "psadmin Doctor",
    category: "Operate",
    status: "Available",
    tagline: "When PeopleSoft is slow, get a diagnosis.",
    oneLiner:
      "A local CLI that reads traces and examines the domain like a doctor: interview, examination, differential diagnosis, prescription.",
    problem:
      "\"PeopleSoft is slow\" lands on an admin with a dozen possible causes across Tuxedo, the app server host and the database. psadmin Doctor gathers the evidence systematically, scores every cause with reasons, and prescribes relief, a root-cause fix and prevention.",
    hero: { kind: "terminal", id: "doctor-chart", caption: "Real output: a scripted consultation on a sample Tuxedo snapshot." },
    architecture: [
      { label: "Interview", detail: "Symptoms set the prior" },
      { label: "Examination", detail: "Domain, Tuxedo, host, Oracle" },
      { label: "Differential", detail: "Every cause scored with evidence" },
      { label: "Prescription", detail: "Relief, root cause, prevention" },
    ],
    sections: [
      {
        eyebrow: "Trace analysis",
        title: "From a trace file to an action plan.",
        body: "Online (PSAPPSRV) and App Engine traces are parsed for slow SQL, N+1 loops, duplicate queries, over-fetch and security chatter. Each finding gets a root cause, an impact level and an estimated saving, ranked for a DB-bound or PeopleCode-bound profile.",
        visual: { kind: "terminal", id: "doctor-trace", caption: "Real output from psadmin analyze on a sample trace." },
      },
      {
        eyebrow: "Doctor mode",
        title: "Evidence before conclusions.",
        body: "History alone can only make a cause suspected; probable needs an abnormal finding. The doctor samples Tuxedo queues three times to spot sustained backlog and stuck servers, reads psappsrv.cfg and the logs, checks host vitals, and queries Oracle's wait profile and blocking chains — read-only, no Diagnostics Pack.",
        visual: { kind: "terminal", id: "doctor-chart", caption: "Real output: differential diagnosis and prescription." },
      },
    ],
    safety: [
      "Runs locally — works offline on a copied domain directory",
      "Database checks use read-only v$ views; no Diagnostics Pack needed",
      "The AI second opinion is optional and shows the case file it reads",
    ],
    specs: [
      ["Runs on", "Python 3.10+, Windows or Linux"],
      ["Traces", "Online .tracesql, App Engine .trc + .aet"],
      ["Examines", "psappsrv.cfg, domain logs, Tuxedo pq/psr/pclt, host, Oracle"],
      ["AI", "Optional Claude second opinion"],
    ],
  },
  {
    slug: "psx",
    name: "PSX",
    category: "Experience",
    status: "Available",
    tagline: "A modern layer over PeopleSoft.",
    oneLiner:
      "A new homepage, navigation, Ctrl+K search and productivity features for Fluid and classic pages — touching one delivered object.",
    problem:
      "Users judge PeopleSoft by its navigation. PSX gives them a fast homepage, keyboard search and helpful features on every page — delivered as a client-side layer that loads from a single stub, with a kill switch at every level.",
    hero: { kind: "mock", id: "psx-palette", caption: "Illustration of Ctrl+K search over the PSX homepage." },
    architecture: [
      { label: "PTNUI_MENU_JS", detail: "One small stub appended" },
      { label: "PSX_LIVE_JS", detail: "The engine — one object per release" },
      { label: "PSX_CONFIG_JS", detail: "Site settings and kill switch" },
      { label: "WEBLIB_PSX", detail: "Menu and optional data iScripts" },
    ],
    sections: [
      {
        eyebrow: "Navigation",
        title: "A homepage people actually use.",
        body: "A clean start page and Navigator across Fluid and classic, with Ctrl+K to search pages, records and actions from anywhere. Themes and a theme builder match your brand.",
        visual: { kind: "mock", id: "psx-home", caption: "Illustration of the PSX homepage." },
      },
      {
        eyebrow: "Productivity",
        title: "Small features, every page.",
        body: "Process Monitor at a glance, hover cards for people, fill a form from pasted text, plain-language error explanations, a record's history as a timeline, a right-hand panel, personal workspaces, guided page tours and usage analytics for admins.",
        visual: { kind: "mock", id: "psx-palette", caption: "Illustration of Ctrl+K search." },
      },
    ],
    safety: [
      "Only a small stub at the end of PTNUI_MENU_JS — no other delivered object changes",
      "Kill switch for everyone (config), one tab (?psx=off) or one user (account menu)",
      "Each release replaces a single HTML object; rollback is restoring it",
    ],
    specs: [
      ["Works with", "Fluid homepage and classic pages"],
      ["Delivery", "HTML objects + one weblib, loaded through Branding System Options"],
      ["Features", "15+, each switchable"],
      ["Build", "Node.js build script produces one engine file"],
    ],
  },
];

export const getProduct = (slug: string) => products.find((p) => p.slug === slug);

export const changelog = [
  { date: "2026-11-24", product: "PScode", text: "v0.1 — browser workspace with a read-only catalog for every definition type." },
  { date: "2026-11-22", product: "PSX", text: "Modern homepage, Ctrl+K search and 15 productivity features." },
  { date: "2026-11-20", product: "PScode", text: "PeopleCode compiler proven end to end: PSPCMPROG held the exact binary produced." },
  { date: "2026-11-09", product: "PSiQ", text: "v1 — Review marks inside App Designer, Fix error, follow-up questions." },
  { date: "2026-10-26", product: "psadmin Doctor", text: "Doctor mode: interview, examination, differential diagnosis, prescription." },
  { date: "2026-10-05", product: "Upgrade Analyzer", text: "3-way compare with AI merges that send only changed parts." },
  { date: "2026-03-07", product: "AI Studio", text: "v2.1 — five-layer analysis with cited documentation." },
];

export const nextUp = [
  "PScode: wire the compiler into Push behind the byte-identical safety gate",
  "PScode: create projects in PeopleSoft from the browser",
  "PScode: verify on PeopleTools 8.58",
  "PScode: edit pages, components, App Packages and App Engine",
  "PScode: LDAP / SSO sign-in, roles, audit trail and Git history of every push",
];
