export type LaneId = "build" | "understand" | "run";

export type Product = {
  id: string;
  name: string;
  lane: LaneId;
  status: string;
  tagline: string;
  summary: string;
  audience: string;
  features: { title: string; body: string }[];
  flow: string[];
  safety: string[];
  facts: { value: string; label: string }[];
};

export const lanes: { id: LaneId; label: string; blurb: string }[] = [
  {
    id: "build",
    label: "Build",
    blurb: "Write, review and ship PeopleCode faster, with AI that understands your database.",
  },
  {
    id: "understand",
    label: "Understand & Upgrade",
    blurb: "Map what you have, document it with citations, and retrofit Oracle updates with confidence.",
  },
  {
    id: "run",
    label: "Run & Experience",
    blurb: "Diagnose slow systems like a doctor and give every user a modern PeopleSoft.",
  },
];

export const products: Product[] = [
  {
    id: "pscode",
    name: "PScode",
    lane: "build",
    status: "v0.1",
    tagline: "Build PeopleSoft from anywhere.",
    summary:
      "A browser workspace for PeopleSoft developers, installed on your own servers. App Designer definitions and PeopleCode, Application Engine, SQR, a SQL Worksheet with a schema browser, and an AI assistant with an MCP endpoint — no thick client required.",
    audience: "Developers",
    features: [
      {
        title: "Every definition, in the browser",
        body: "Records, fields, pages with a design-time layout preview, components, menus, Application Engine, App Packages, Component Interfaces, messages and services, file layouts, projects.",
      },
      {
        title: "A real PeopleCode editor",
        body: "Syntax highlighting, completion for built-ins, %System variables and REC.FIELD, snippets, live structural checks and Compare with Database.",
      },
      {
        title: "Build preview",
        body: "DDL for Oracle and SQL Server, including subrecord expansion and key and alternate-key indexes, before anything runs.",
      },
      {
        title: "Projects and jobs",
        body: "Multiple projects with new / modified badges, and a serial queue for Pull, Push and Build with live logs.",
      },
      {
        title: "SQL Worksheet",
        body: "Query with a schema browser alongside your definitions.",
      },
      {
        title: "AI assistant + MCP",
        body: "Ask about definitions and code in context, or connect your own agents through the MCP endpoint.",
      },
    ],
    flow: [
      "Sign in with your PeopleSoft credentials — PeopleSoft checks them",
      "Browse and edit in a local workspace",
      "Preview the build and compare with the database",
      "Push through App Designer's own command-line jobs",
    ],
    safety: [
      "Never writes to PeopleTools tables",
      "Reads use a read-only database account",
      "Every change is staged in a workspace until you Push",
      "Passwords are never stored or logged",
    ],
    facts: [
      { value: "~2 s", label: "to open a 4,060-step delivered App Engine" },
      { value: "0 / 6,000", label: "false positives from the PeopleCode checker on delivered code" },
      { value: "Byte-identical", label: "compiler output, proven end to end" },
    ],
  },
  {
    id: "psiq",
    name: "PSiQ",
    lane: "build",
    status: "v1",
    tagline: "An AI pair-programmer beside App Designer.",
    summary:
      "PSiQ runs as its own window next to Application Designer and works on whichever PeopleCode editor is active. It explains, reviews, changes and fixes code with live database context — and documents and modernizes whole projects.",
    audience: "Developers & technical leads",
    features: [
      {
        title: "Explain, Review, Change",
        body: "Review marks appear as wavy underlines inside App Designer's own editor. Changes arrive as a diff and apply as a single undo step.",
      },
      {
        title: "Fix error",
        body: "After a failed Save, PSiQ captures the error, explains the cause in one sentence and proposes the smallest fix.",
      },
      {
        title: "Where used",
        body: "Records, fields, functions, app classes, pages, components and SQL — across PeopleCode, App Engine, menus and portal entries.",
      },
      {
        title: "Project review",
        body: "Reviews every program in a project and writes an HTML report and a CSV for Excel or Jira, with an executive summary.",
      },
      {
        title: "Documentation",
        body: "Word technical specifications for projects, and component documentation built from a dependency dossier with source citations.",
      },
      {
        title: "Classic to Fluid",
        body: "Plans how to rebuild a classic component as Fluid, then builds the Fluid component and pages as an import project.",
      },
      {
        title: "Diagnose & tune",
        body: "Diagnose batch and online errors, find out why a page is slow from a trace, and view security — straight from the database.",
      },
    ],
    flow: [
      "Open any PeopleCode in App Designer",
      "PSiQ reads the definitions it uses from the database",
      "See the exact token count and cost, then confirm",
      "Accept the diff, then Save in App Designer as usual",
    ],
    safety: [
      "No Oracle files modified, nothing injected into App Designer",
      "Cost shown and confirmed before every AI call",
      "You can see — and edit — exactly what is sent",
      "Passwords kept in Windows Credential Manager, never in files",
    ],
    facts: [
      { value: "7", label: "AI actions inside the editor" },
      { value: "4", label: "AI providers supported" },
      { value: "1 undo", label: "to revert any accepted change" },
    ],
  },
  {
    id: "ai-studio",
    name: "AI Studio",
    lane: "understand",
    status: "v2.1",
    tagline: "Understand any PeopleSoft system.",
    summary:
      "An offline-first analysis platform. It parses App Designer exports, SQR, COBOL, PL/SQL and the security matrix into searchable indexes, then uses AI on top of them to answer questions, trace dependencies and write documentation.",
    audience: "Architects, analysts & support teams",
    features: [
      {
        title: "Five layers of coverage",
        body: "Online metadata (PeopleCode, components, records), SQR, COBOL, Oracle PL/SQL and the user / role / permission security matrix.",
      },
      {
        title: "Dependency dossiers",
        body: "Every object a component really uses, with why it was included and how it connects.",
      },
      {
        title: "Documentation with citations",
        body: "Technical documents, module guides and business requirements, each claim linked back to source.",
      },
      {
        title: "Impact analysis",
        body: "See what a change to a record, field or program touches before you make it.",
      },
      {
        title: "Parse once, query many",
        body: "Indexes load from cache in seconds for every later session.",
      },
    ],
    flow: [
      "Export from App Designer and your source folders",
      "Parse and index locally",
      "Ask questions or generate a dossier",
      "AI writes from cited evidence only",
    ],
    safety: [
      "All parsing happens on your machine",
      "Only the relevant snippets are sent to the AI — never the full index",
      "Bring your own provider: Claude, OpenAI, Azure OpenAI or Gemini",
    ],
    facts: [
      { value: "5", label: "source layers indexed" },
      { value: "Seconds", label: "to reload a parsed system" },
      { value: "Cited", label: "every generated statement" },
    ],
  },
  {
    id: "upgrade",
    name: "Upgrade Analyzer",
    lane: "understand",
    status: "Available",
    tagline: "Retrofit Oracle updates with confidence.",
    summary:
      "Compares Oracle's delivered project (PUM image, tax update or bundle) three ways with your customized source and the vanilla demo, and tells you for every delivered object whether it needs no retrofit, a simple retrofit, or a developer's attention — and why.",
    audience: "Upgrade & maintenance teams",
    features: [
      {
        title: "True 3-way compare",
        body: "Knows which differing lines are yours and which are Oracle's, not just that they differ.",
      },
      {
        title: "Three clear outcomes",
        body: "No retrofit, simple retrofit with a confidence level, or investigate with the reason spelled out.",
      },
      {
        title: "Merged PeopleCode",
        body: "When your change and Oracle's don't overlap, you get the merged program ready to paste.",
      },
      {
        title: "AI for real conflicts",
        body: "Overlapping changes are resolved only if every non-conflicting change on both sides is kept; logical conflicts are flagged.",
      },
      {
        title: "Ripple effects",
        body: "Lists custom objects elsewhere that use a record, field, SQL, page or class Oracle changed.",
      },
      {
        title: "Reports teams can use",
        body: "Searchable HTML worklist with side-by-side diffs, plus CSV for Excel.",
      },
    ],
    flow: [
      "Drop the delivered, customized and vanilla exports",
      "Every object is compared three ways",
      "Optionally let AI resolve or check conflicts",
      "Work the report: start with what needs investigating",
    ],
    safety: [
      "AI is optional — runs fully without it",
      "A manifest lists exactly what will be sent, with token estimates, before you confirm",
      "Only changed parts of long programs are sent",
      "Replies are cached, so re-runs aren't billed again",
    ],
    facts: [
      { value: "~5k vs 150k", label: "tokens for a 2,800-line program" },
      { value: "11 GB", label: "full exports indexed once, then read selectively" },
      { value: "3", label: "outcomes for every delivered object" },
    ],
  },
  {
    id: "psx",
    name: "PSX",
    lane: "run",
    status: "Available",
    tagline: "A modern layer for PeopleSoft.",
    summary:
      "PSX gives PeopleSoft — the Fluid homepage and classic pages alike — a new homepage, navigation, Ctrl+K search and a set of productivity features, without changing delivered objects beyond one small stub.",
    audience: "Every PeopleSoft user",
    features: [
      { title: "New homepage & Navigator", body: "A fast, clean start page and navigation across Fluid and classic." },
      { title: "Ctrl+K everywhere", body: "Search pages, records and actions from the keyboard." },
      { title: "Process dashboard", body: "Process Monitor at a glance, without leaving the page you're on." },
      { title: "Hover cards & timeline", body: "Person cards on hover and a record's history as a timeline." },
      { title: "Fill from text", body: "Paste a block of text and fill the form fields from it." },
      { title: "Error explainer", body: "Plain-language explanations for PeopleSoft error messages." },
      { title: "Workspaces & tours", body: "Personal workspaces, a right-hand panel and guided page tours." },
      { title: "Themes & usage", body: "A theme builder for your brand and usage analytics for admins." },
    ],
    flow: [
      "Load the PSX objects into PeopleSoft",
      "One small stub loads the engine on the homepage",
      "Configure site settings and features",
      "Each release replaces a single object",
    ],
    safety: [
      "Only a small stub added to one delivered object",
      "Kill switch for everyone, one browser tab, or one user",
      "Simple rollback: restore one object",
    ],
    facts: [
      { value: "1", label: "delivered object touched" },
      { value: "15+", label: "productivity features" },
      { value: "3-level", label: "kill switch" },
    ],
  },
  {
    id: "doctor",
    name: "psadmin Doctor",
    lane: "run",
    status: "Available",
    tagline: "When PeopleSoft is slow, get a diagnosis.",
    summary:
      "A local tool that reads PeopleSoft traces and runs a consultation the way a doctor would: interview, examination, differential diagnosis and a prescription — with an optional AI second opinion.",
    audience: "PeopleSoft administrators",
    features: [
      {
        title: "Trace analysis",
        body: "Online and App Engine traces: slow SQL, N+1 loops, duplicate queries, over-fetch and security chatter, ranked by impact.",
      },
      {
        title: "Interview",
        body: "What is slow, for whom, since when, and what changed — the answers set the prior for each cause.",
      },
      {
        title: "Examination",
        body: "App server config and logs, Tuxedo queues and stuck servers, host vitals, and the Oracle wait profile and blocking chains.",
      },
      {
        title: "Differential diagnosis",
        body: "Every cause is scored with reasons; history alone can only make a cause suspected, evidence makes it probable.",
      },
      {
        title: "Prescription",
        body: "Immediate relief, root-cause fix and prevention — plus the tests to order for anything not examined.",
      },
      {
        title: "Second opinion",
        body: "Optionally, Claude reads the case file, asks up to three questions and gives its own diagnosis.",
      },
    ],
    flow: [
      "Describe the symptoms",
      "Examine the domain, Tuxedo, host and database",
      "Answer targeted follow-up questions",
      "Get a diagnosis and prescription",
    ],
    safety: [
      "Runs locally; works offline on copied domain files",
      "Database checks are read-only",
      "No Oracle Diagnostics Pack needed",
    ],
    facts: [
      { value: "4", label: "systems examined" },
      { value: "Offline", label: "or live on the app server" },
      { value: "Evidence-based", label: "scoring for every cause" },
    ],
  },
];

export const principles = [
  {
    title: "Read-only by default",
    body: "Tools read through read-only accounts. Changes go through PeopleSoft's own supported paths, or not at all.",
  },
  {
    title: "Upgrade-safe",
    body: "No delivered objects rewritten, nothing injected into Oracle binaries. Remove a tool and PeopleSoft is unchanged.",
  },
  {
    title: "You see the cost first",
    body: "Token counts and cost are shown, and confirmed, before any AI call is made.",
  },
  {
    title: "You see what is sent",
    body: "Evidence and manifests list exactly what leaves your machine. Edit it, or don't send it.",
  },
  {
    title: "Offline-first",
    body: "Parsing, indexing and analysis run locally. AI is an option on top, not a dependency.",
  },
  {
    title: "Your choice of model",
    body: "Claude, OpenAI, Azure OpenAI or Gemini — use the provider your organization already trusts.",
  },
];

export const roadmap = [
  {
    phase: "Shipped",
    items: [
      "PSiQ v1 — AI assistant beside App Designer",
      "PScode v0.1 — browser workspace, read-only catalog for every definition type",
      "PSX — modern homepage, Ctrl+K and productivity features",
      "Upgrade Analyzer — 3-way retrofit analysis",
      "psadmin Doctor — trace analysis and diagnosis",
      "AI Studio v2.1 — five-layer analysis",
    ],
  },
  {
    phase: "Next",
    items: [
      "PScode: PeopleCode compiler wired into Push, behind a byte-identical safety gate",
      "PScode: create projects in PeopleSoft from the browser",
      "PScode: verification on PeopleTools 8.58",
    ],
  },
  {
    phase: "Later",
    items: [
      "PScode: editing pages, components, App Packages and App Engine",
      "PScode: Compare and Upgrade reports",
      "PScode: LDAP / SSO sign-in, roles, audit trail and Git history of every push",
    ],
  },
];
