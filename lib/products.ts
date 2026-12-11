export type LaneId = "build" | "understand" | "run";

/**
 * A demo recording. Files live in /public/videos and are served from /videos/...
 * posterAt = the second used as the still frame before playback starts.
 */
export type Video = {
  id: string;
  title: string;
  description: string;
  src: string;
  duration: string;
  posterAt?: number;
  /** "demo" = a real recording of the tool; "explainer" = an animated overview */
  kind: "demo" | "explainer";
  /** WebVTT captions file, if there is one */
  captions?: string;
};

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
  videos?: Video[];
  /** filled in from `details` below */
  problem?: string;
  highlights?: string[];
  environment?: string[];
  screenshots?: Screenshot[];
  papers?: string[];
};

/** A still taken from one of the product's own recordings (video-studio/make_images.py). */
export type Screenshot = { src: string; alt: string; caption: string };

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
    blurb: "Put an assistant on every page, diagnose slow systems like a doctor, and give every user a modern PeopleSoft.",
  },
];

export const products: Product[] = [
  {
    id: "pia",
    name: "Pia",
    lane: "run",
    status: "Available",
    tagline: "The PeopleSoft Intelligent Assistant: it does the work, on screen.",
    summary:
      "Pia lives inside PeopleSoft, on every page. Tell it what you need in plain words and it does the work on screen, in your own session, checking with you before anything is saved. It reads forms, runs your runbooks, troubleshoots failed processes and security access, and answers questions from your data.",
    audience: "PeopleSoft users, administrators & support teams",
    features: [
      {
        title: "Tasks, done on screen",
        body: "Pia collects the values and asks only for what's missing. A card shows exactly what will be entered; after you confirm, it does the steps in a PeopleSoft workspace you can watch.",
      },
      {
        title: "Reads documents",
        body: "Attach a PDF or an image, such as an access request form. Everyone on it lands in one review table, and handwritten or unclear values are flagged for you to check.",
      },
      {
        title: "Runbooks from your checklists",
        body: "Read-only checks, tasks, processes followed in Process Monitor, and sign-offs, run in order. The run stops at the first problem, and every run is logged.",
      },
      {
        title: "Troubleshoots failed processes",
        body: "Ask why a process failed. Pia reads the logs, the message log, earlier runs and the PeopleCode, read-only, and gives a diagnosis with evidence and the fix.",
      },
      {
        title: "Security access",
        body: "Walks the security chain from the PeopleTools tables and proposes the smallest fix. Apply makes exactly that change, and stops for your approval before Save.",
      },
      {
        title: "Ask the data",
        body: "Answers come only from PS Queries your team writes for Pia in Query Manager, with a chart and the full result in Excel.",
      },
      {
        title: "Learns and keeps watch",
        body: "Teach a new task by doing it once. Live mode works out pages it was never taught, and watchdogs keep an eye on jobs overnight.",
      },
      {
        title: "Audit dashboard",
        body: "Every action and every Claude call is logged with its cost: by day, feature and user, with a monthly budget and alerts.",
      },
    ],
    flow: [
      "Click Ask Pia on any PeopleSoft page",
      "Say what you need, or attach a document",
      "Check the card and confirm",
      "Watch it work on screen, and approve the save",
    ],
    safety: [
      "Nothing is saved, submitted or deleted without your approval, enforced by the service, not the model",
      "Runs in your own session: only what your roles allow, and the audit trail shows you",
      "Passwords are typed on the card and never reach the service or Claude",
      "Investigations are read-only; documents are read and discarded, never stored",
    ],
    facts: [
      { value: "0", label: "saves without your approval" },
      { value: "1 click", label: "to open it, on any page" },
      { value: "Every", label: "action and AI call audited" },
    ],
    videos: [
      {
        id: "pia-demo",
        kind: "demo",
        title: "Pia, live in PeopleSoft",
        description:
          "A task on screen, a form read into PeopleSoft, a runbook, a failed process and a security access problem diagnosed, questions answered from the data, and the audit dashboard. Recorded live on a PeopleSoft HCM demo system, narrated.",
        src: "/videos/pia-demo.mp4",
        captions: "/videos/pia-demo.vtt",
        duration: "7:04",
        posterAt: 64,
      },
    ],
  },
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
      { value: "113,277", label: "delivered PeopleCode programs checked, zero false alarms" },
      { value: "~1 s", label: "to search 250 million characters of code" },
      { value: "20", label: "definition types generated byte-identical to Oracle's export" },
      { value: "0", label: "direct writes to PeopleTools tables" },
    ],
    videos: [
      {
        id: "pscode-product-tour",
        kind: "demo",
        title: "PScode product tour",
        description:
          "App Designer in the browser: records, the PeopleCode editor, pages and projects, then the SQR editor, the SQL developer and the AI assistant.",
        src: "/videos/pscode-product-tour.mp4",
        captions: "/videos/pscode-product-tour.vtt",
        duration: "6:15",
        posterAt: 15,
      },
      {
        id: "pscode-ai-agents-and-tools",
        kind: "demo",
        title: "PScode part 2: AI agents and the Tools menu",
        description:
          "Claude Code and Codex connected through MCP, writing PeopleSoft through PScode's checks — then impact analysis, code search, security, build and compare.",
        src: "/videos/pscode-ai-agents-and-tools.mp4",
        captions: "/videos/pscode-ai-agents-and-tools.vtt",
        duration: "12:44",
        posterAt: 4,
      },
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
    videos: [
      {
        id: "psiq-demo",
        kind: "demo",
        title: "PSiQ in App Designer",
        description:
          "Change and fix errors, explain and review, Classic to Fluid, diagnose and security — working beside Application Designer, narrated.",
        src: "/videos/psiq-demo.mp4",
        captions: "/videos/psiq-demo.vtt",
        duration: "5:08",
        posterAt: 26,
      },
    ],
  },
  {
    id: "docgen",
    name: "PS Document Generator",
    lane: "understand",
    status: "v2.1",
    tagline: "Understand and document any PeopleSoft system.",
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
    videos: [
      {
        id: "docgen-demo",
        kind: "demo",
        title: "PS Document Generator on User Profiles",
        description:
          "A real run on USERMAINT: build the dossier locally, see the cost, write nine cited sections, then read the 41-page Word document, narrated.",
        src: "/videos/docgen-demo.mp4",
        captions: "/videos/docgen-demo.vtt",
        duration: "4:51",
        posterAt: 168.2,
      },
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
    videos: [
      {
        id: "upgrade-demo",
        kind: "demo",
        title: "PS Upgrade Analyzer on a demo project",
        description:
          "A real run on a demo project built from HCM 9.2 demo objects: the three-way compare, the report, a real conflict, merged retrofits, and the files a developer works from, narrated.",
        src: "/videos/upgrade-demo.mp4",
        captions: "/videos/upgrade-demo.vtt",
        duration: "5:02",
        posterAt: 140,
      },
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
    videos: [
      {
        id: "psx-overview",
        kind: "demo",
        title: "PSX overview",
        description: "The new homepage, Navigator, Ctrl+K search, Process Monitor and themes, on a live PeopleSoft system.",
        src: "/videos/psx-overview.mp4",
        captions: "/videos/psx-overview.vtt",
        duration: "1:43",
        posterAt: 11,
      },
      {
        id: "psx-mobile",
        kind: "demo",
        title: "PSX Mobile: classic pages, made for mobile",
        description:
          "Classic PeopleSoft pages on a phone with no conversion to Fluid: sign-in, homepage, Navigator, editing and saving, and scheduling a process.",
        src: "/videos/psx-mobile.mp4",
        captions: "/videos/psx-mobile.vtt",
        duration: "4:57",
        posterAt: 134,
      },
    ],
  },
  {
    id: "pulse",
    name: "PS Pulse",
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
    videos: [
      {
        id: "psadmin-doctor-explainer",
        kind: "explainer",
        title: "PS Pulse in one minute",
        description: "The consultation: interview, examination, differential diagnosis and prescription.",
        src: "/videos/psadmin-doctor-explainer.mp4",
        captions: "/videos/psadmin-doctor-explainer.vtt",
        duration: "1:09",
        posterAt: 50,
      },
    ],
  },
];

/**
 * Extra detail for the product pages. Sources: the product data above, the recordings' narration, and for PScode
 * the PScode Technical White Paper (2026-11-28). Nothing here goes beyond those.
 */
const details: Record<string, Partial<Product>> = {
  pia: {
    problem:
      "Everyday PeopleSoft work is a trail of pages, search keys and process runs. When something fails, the answer sits in log files, PeopleCode and security tables that only a few people know how to read.",
    highlights: [
      "Does tasks on screen, in your own session, after you confirm",
      "Reads forms, and runs your checklists as runbooks",
      "Diagnoses failed processes and security access, read-only",
    ],
    environment: [
      "A chat panel inside PeopleSoft, on Classic and Fluid pages",
      "A Python service on your own server, powered by Claude",
      "Signs on with a short-lived PeopleSoft token: no separate login",
      "Tested on PeopleTools 8.61 and HCM 9.2 (Oracle)",
    ],
    screenshots: [
      { src: "/images/screens/pia-task.jpg", alt: "Pia's confirm card for a new emergency contact", caption: "A task: the card shows exactly what will be entered, and nothing runs until you confirm" },
      { src: "/images/screens/pia-document.jpg", alt: "Pia's review table from an access request form", caption: "A form read into one review table, with the handwritten role flagged for checking" },
      { src: "/images/screens/pia-troubleshoot.jpg", alt: "Pia's diagnosis of a failed Application Engine process", caption: "A failed process diagnosed: category, confidence, the exact place, root cause and evidence" },
      { src: "/images/screens/pia-access.jpg", alt: "Pia waiting for approval before saving a security change", caption: "Security access: the smallest fix, made on screen, waiting for your approval before Save" },
    ],
    papers: ["suite-red-paper"],
  },
  pscode: {
    problem:
      "PeopleSoft development has been tied to Application Designer: a Windows thick client on every developer's machine, with PeopleCode saved straight into the database — no history, no diff and no review of what changed.",
    highlights: [
      "Every App Designer definition type, viewed and edited in the browser",
      "PeopleCode editor with live syntax and reference checks",
      "AI assistant, plus an MCP endpoint for Claude Code and other agents",
    ],
    environment: [
      "Installed on your own Windows server (Windows Server 2016+ or Windows 10 / 11, 64-bit), in an interactive session",
      "A PeopleTools client matching each tools release served",
      "Oracle database (verified); SQL Server implemented, not yet verified",
      "Verified on PeopleTools 8.61.11 (HCM 9.2); other releases on the roadmap",
      "Developers need only a current Edge, Chrome or Firefox — nothing installed on their PCs",
    ],
    screenshots: [
      { src: "/images/screens/pscode-workspace.jpg", alt: "PScode start page in the browser", caption: "The workspace: open or create any definition, SQR and SQL" },
      { src: "/images/screens/pscode-record.jpg", alt: "The JOB record in PScode", caption: "A record read live from the database: fields, keys, edits and defaults" },
      { src: "/images/screens/pscode-editor.jpg", alt: "PeopleCode editor in PScode", caption: "The PeopleCode editor with the function list (Ctrl+Shift+O)" },
      { src: "/images/screens/pscode-page-designer.jpg", alt: "Page designer in PScode", caption: "Pages drawn the way App Designer draws them, with control properties" },
      { src: "/images/screens/pscode-assistant.jpg", alt: "SQL worksheet and AI assistant in PScode", caption: "The assistant writes SQL into your worksheet — you review and run it" },
    ],
    papers: ["pscode-red-paper", "pscode-whitepaper", "suite-red-paper"],
  },
  psiq: {
    problem:
      "Understanding or changing a PeopleCode program means reading it line by line and looking up every record, field, function and class it touches. App Designer shows the code, but not what it means or what it affects.",
    highlights: [
      "Explain, review, change and fix PeopleCode inside App Designer",
      "Where-used across PeopleCode, App Engine, menus and portal entries",
      "Project reviews, technical specifications and Classic-to-Fluid plans",
    ],
    environment: [
      "Runs on Windows, as its own window beside Application Designer",
      "Reads definitions from the PeopleSoft database (SELECT only)",
      "AI providers: Claude, OpenAI, Azure OpenAI or Gemini",
      "Passwords kept in Windows Credential Manager, never in files",
    ],
    screenshots: [
      { src: "/images/screens/psiq-explain.jpg", alt: "PSiQ explaining a PeopleCode program", caption: "Explain: what a program does, with the definitions it uses read from the database" },
      { src: "/images/screens/psiq-review.jpg", alt: "PSiQ review marks in App Designer", caption: "Review: findings marked inside App Designer's own editor" },
      { src: "/images/screens/psiq-security.jpg", alt: "PSiQ security report", caption: "Security: who can open a component, through which roles and permission lists" },
    ],
    papers: ["suite-red-paper"],
  },
  docgen: {
    problem:
      "Every PeopleSoft system carries years of customizations. The people who built them move on, documentation falls out of date, and every change starts with days of digging.",
    highlights: [
      "Indexes PeopleCode, SQR, COBOL, PL/SQL and the security matrix locally",
      "Dependency dossiers and impact analysis",
      "Documentation where every statement is cited",
    ],
    environment: [
      "Runs on your own machine; parsing and indexing happen locally",
      "Inputs: App Designer exports, SQR, COBOL and PL/SQL source folders, and the security matrix",
      "AI providers: Claude, OpenAI, Azure OpenAI or Gemini",
    ],
    screenshots: [
      { src: "/images/screens/docgen-dossier.jpg", alt: "A component dossier for USERMAINT", caption: "The dossier: every object the component uses, and why, counted before any AI" },
      { src: "/images/screens/docgen-generate.jpg", alt: "Generating the USERMAINT documentation", caption: "Nine sections, the cost of each shown as it lands" },
      { src: "/images/screens/docgen-cited.jpg", alt: "Cited statements in the generated Word document", caption: "In Word, every statement cited to the object it came from" },
    ],
    papers: ["suite-red-paper"],
  },
  upgrade: {
    problem:
      "Every PUM image, tax update or bundle touches objects you've customized. Working out which changes are yours, which are Oracle's and what to do with each one means long side-by-side compares.",
    highlights: [
      "Three-way compare: delivered, customized and vanilla",
      "No retrofit, simple retrofit or investigate — with the reason",
      "Merged PeopleCode, ready to paste, when changes don't overlap",
    ],
    environment: [
      "Inputs: Oracle's delivered project (PUM image, tax update or bundle), your customized source and the vanilla demo, as exports",
      "AI is optional — the analysis runs fully without it",
      "Outputs: a searchable HTML worklist with side-by-side diffs, and CSV for Excel",
    ],
    screenshots: [
      { src: "/images/screens/upgrade-run.jpg", alt: "An Upgrade Analyzer run in PowerShell", caption: "A run on a demo project: 42 of 47 objects need no investigation, and each of the other five has its reason" },
      { src: "/images/screens/upgrade-conflict.jpg", alt: "A conflict in the impact report", caption: "A real conflict: yours, the base and Oracle's, lined up for a developer" },
      { src: "/images/screens/upgrade-merged.jpg", alt: "A merged retrofit in the impact report", caption: "A simple retrofit: the merged PeopleCode, ready to paste" },
      { src: "/images/screens/upgrade-handoff.jpg", alt: "The run's CSV filtered in PowerShell", caption: "The CSV as a work list: the five to investigate, each with its reason" },
    ],
    papers: ["suite-red-paper"],
  },
  psx: {
    problem:
      "Classic and Fluid pages look and navigate differently, and modernizing the experience normally means converting pages to Fluid one by one — new pages, new PeopleCode and a full round of testing.",
    highlights: [
      "New homepage and Navigator across Fluid and classic pages",
      "Ctrl+K search, a process dashboard and an error explainer",
      "One delivered object touched, with a three-level kill switch",
    ],
    environment: [
      "Loaded into PeopleSoft as PSX objects; one small stub on the homepage loads the engine",
      "Works on the Fluid homepage and on classic pages",
      "The demos run on PeopleTools 8.61 with HCM 9.2",
      "Rollback: restore the one delivered object",
    ],
    screenshots: [
      { src: "/images/screens/psx-homepage.jpg", alt: "PSX homepage", caption: "The PSX homepage: workspaces, counts, tiles and quick actions" },
      { src: "/images/screens/psx-navigator.jpg", alt: "PSX Navigator", caption: "Navigator: the whole menu, a level at a time" },
      { src: "/images/screens/psx-process-monitor.jpg", alt: "Process Monitor in PSX", caption: "Process Monitor, in the same design" },
      { src: "/images/screens/psx-theme.jpg", alt: "PSX with a dark theme", caption: "Themes, chosen by the site or by each user" },
      { src: "/images/screens/psx-mobile-homepage.jpg", alt: "PSX Mobile homepage on a phone", caption: "PSX Mobile: the homepage and classic pages on a phone" },
    ],
    papers: ["suite-red-paper"],
  },
  pulse: {
    problem:
      "“PeopleSoft is slow” is one of the hardest tickets an administrator gets. The cause could be the SQL, the app server, Tuxedo, the host or the database — and everyone is waiting for an answer.",
    highlights: [
      "Online and App Engine trace analysis, ranked by impact",
      "Examines the app server, Tuxedo, the host and the Oracle database",
      "A differential diagnosis and a prescription",
    ],
    environment: [
      "Runs locally — offline on copied domain files, or live on the app server",
      "Reads online and App Engine traces",
      "Oracle database checks are read-only; no Oracle Diagnostics Pack needed",
      "Optional second opinion from Claude",
    ],
    papers: ["suite-red-paper"],
  },
};
for (const p of products) Object.assign(p, details[p.id]);

export type Paper = {
  id: string;
  title: string;
  product: string;
  productId?: string;
  body: string;
  /** set when the paper can be read on the site: the paper's own HTML and its PDF, in /public/papers */
  html?: string;
  pdf?: string;
  subtitle?: string;
  version?: string;
  pages?: number;
  sections?: string[];
  stats?: { value: string; label: string }[];
};

/** Technical papers. Those with `html` are published on the site (/papers/<id>); the rest are shared on request. */
export const papers: Paper[] = [
  {
    id: "pscode-red-paper",
    title: "PScode Technical Red Paper",
    product: "PScode",
    productId: "pscode",
    subtitle: "PeopleSoft development in the browser, written only through Oracle's own tools",
    body: "How PScode reads freely but writes only through Oracle's own tools: the architecture, the byte-identical generators, App Designer as a hidden compiler, the push pipeline, the AI harness, and the proof that it works.",
    html: "/papers/pscode-red-paper.html",
    pdf: "/papers/pscode-red-paper.pdf",
    version: "Version 1.0 · November 2026",
    pages: 20,
    stats: [
      { value: "0", label: "direct writes to PeopleTools tables" },
      { value: "113,277", label: "programs checked, zero false alarms" },
      { value: "~1 s", label: "search over 250 M characters" },
      { value: "20", label: "definition types byte-identical" },
    ],
    sections: [
      "Executive summary",
      "The problem: developing PeopleSoft today",
      "The big idea: read freely, write only through Oracle's tools",
      "Architecture at a glance",
      "Sign-in, identity and permissions",
      "Drafts and projects",
      "Generated project files, byte-identical with Oracle's",
      "App Designer as the PeopleCode compiler",
      "The push pipeline: backup, write, verify, restore",
      "Find In: searching all code in about a second",
      "Language intelligence for PeopleCode",
      "SQR editor and SQL Worksheet",
      "The AI assistant: how it thinks and what it may do",
      "End to end: one ticket from request to PeopleSoft",
      "Security and safety model",
      "Proof: how we know it works",
      "Head to head with Application Designer",
      "Technical specifications",
      "Limitations and roadmap",
      "Glossary",
    ],
  },
  {
    id: "pscode-whitepaper",
    title: "PScode Technical Whitepaper",
    product: "PScode",
    productId: "pscode",
    body: "Architecture, specifications, platform requirements, verified features and comparison with Application Designer.",
  },
  {
    id: "suite-red-paper",
    title: "PeopleSoft AI Studio Red Paper",
    product: "Suite",
    body: "A technical paper on the PeopleSoft AI Studio suite.",
  },
];

/**
 * The principles, each with the products it actually applies to (checked against each product's safety model).
 * `icon` names an icon in components/Trust.tsx.
 */
export const principles = [
  {
    icon: "shield",
    title: "Read-only by default",
    body: "Database access is read-only. Changes are made only through PeopleSoft's own supported paths — App Designer's jobs and Save, or PeopleSoft's own pages — or not at all.",
    applies: ["pscode", "psiq", "pia", "pulse"],
  },
  {
    icon: "layers",
    title: "No delivered objects rewritten",
    body: "Nothing is injected into Oracle binaries and no delivered definition is rewritten. PSX and Pia are the exceptions: each adds a small loader to a delivered object, and restoring that object removes it.",
    applies: ["pscode", "psiq", "docgen", "upgrade", "psx", "pia", "pulse"],
  },
  {
    icon: "receipt",
    title: "Cost shown before AI calls",
    body: "The token count and cost are shown, and confirmed, before an AI call is made.",
    applies: ["psiq", "upgrade"],
  },
  {
    icon: "eye",
    title: "You see what is sent",
    body: "A manifest or preview lists exactly what will leave your machine. Edit it, or don't send it.",
    applies: ["psiq", "upgrade"],
  },
  {
    icon: "drive",
    title: "Local and offline processing",
    body: "Parsing, indexing and analysis run on your machine. AI is an option on top, not a dependency.",
    applies: ["docgen", "upgrade", "pulse"],
  },
  {
    icon: "cpu",
    title: "Your choice of AI provider",
    body: "Claude, OpenAI, Azure OpenAI or Gemini — use the provider your organization already trusts.",
    applies: ["psiq", "docgen"],
  },
];

export type RoadmapStatus = "released" | "development" | "planned";

/**
 * PScode statuses follow the PScode Technical White Paper (2026-11-28): "Done" items are released,
 * its roadmap items are planned. "In development" keeps what the original roadmap listed as next.
 */
export const roadmap: { status: RoadmapStatus; label: string; items: { product: string; text: string }[] }[] = [
  {
    status: "released",
    label: "Released",
    items: [
      { product: "PSiQ", text: "v1 — AI assistant beside App Designer" },
      { product: "PScode", text: "v0.1 — every definition type viewed and edited in the browser, saved through Oracle's own tools" },
      { product: "PScode", text: "SQR editor, SQL Worksheet, AI assistant and MCP" },
      { product: "PScode", text: "Version history and blame, Git export, peer review and environment compare" },
      { product: "PSX", text: "Modern homepage, Ctrl+K and productivity features" },
      { product: "Upgrade Analyzer", text: "Three-way retrofit analysis" },
      { product: "PS Pulse", text: "Trace analysis and diagnosis" },
      { product: "PS Document Generator", text: "v2.1 — five-layer analysis" },
      { product: "Pia", text: "Tasks on screen, documents, runbooks, process and security troubleshooting, and an audit dashboard" },
    ],
  },
  {
    status: "development",
    label: "In development",
    items: [
      { product: "PScode", text: "Verification on more PeopleTools releases (8.58–8.62) and a full SQL Server pass" },
      { product: "PScode", text: "Create projects in PeopleSoft from the browser (Copy Project to Database)" },
    ],
  },
  {
    status: "planned",
    label: "Planned",
    items: [
      { product: "PScode", text: "Own PeopleCode compiler as a fast save path, behind a byte-identical safety gate (App Designer compiles today)" },
      { product: "PScode", text: "LDAP / SSO sign-in" },
      { product: "PScode", text: "PeopleCode debugger, rename with references, validate and merge projects" },
    ],
  },
];

/** The suite overview shown right after the hero. Chapters = scene starts in video-studio/out/trailer/timeline.json */
export const trailer: Video & { chapters: { t: number; title: string }[] } = {
  id: "trailer",
  kind: "explainer",
  title: "PeopleSoft AI Studio in three minutes",
  description: "What the studio is, what each tool does, what's coming next, and how they stay safe on the systems that run your business.",
  src: "/videos/peoplesoft-ai-studio-trailer.mp4",
  captions: "/videos/peoplesoft-ai-studio-trailer.vtt",
  duration: "3:09",
  posterAt: 4,
  chapters: [
    { t: 0, title: "Introduction" },
    { t: 9.6, title: "Why PeopleSoft needs new tools" },
    { t: 28.3, title: "One suite for the whole lifecycle" },
    { t: 39.9, title: "PSX — a modern PeopleSoft" },
    { t: 53.5, title: "PSX Mobile — classic pages, made for mobile" },
    { t: 66.8, title: "PScode — development in the browser" },
    { t: 80.6, title: "PSiQ — AI beside App Designer" },
    { t: 93.5, title: "Pia — PeopleSoft iNtelligent Assistant" },
    { t: 109.1, title: "PS Document Generator — understand any system" },
    { t: 125.0, title: "PS Upgrade Analyzer — three-way retrofit" },
    { t: 139.3, title: "PS Pulse — diagnose slowness" },
    { t: 151.7, title: "More on the way — PSAccelerate next" },
    { t: 163.4, title: "Built for systems that can't break" },
  ],
};

export const faqs = [
  {
    q: "Do the tools change delivered PeopleSoft objects?",
    a: "No delivered definition is rewritten and nothing is injected into Oracle binaries. Database access is read-only by default, and changes go only through PeopleSoft's own supported paths. The exceptions are PSX and Pia, which each add a small loader to a delivered object; restoring that object removes it.",
  },
  {
    q: "Which AI providers can we use?",
    a: "PSiQ and PS Document Generator work with Claude, OpenAI, Azure OpenAI or Gemini. PScode's assistant is powered by Claude, and its tools are also available to MCP clients such as Claude Code. Pia is powered by Claude. Upgrade Analyzer and PS Pulse run fully without AI; PS Pulse can ask Claude for an optional second opinion.",
  },
  {
    q: "What data leaves our network?",
    a: "Only what you approve. PSiQ and Upgrade Analyzer show the token count, the cost and exactly what will be sent before any AI call, and you can edit it or not send it. PS Document Generator sends only the relevant snippets, never the full index. Parsing and analysis run locally. Pia sends Claude what it needs to answer your request, never passwords, and every call is in its audit log.",
  },
  {
    q: "Where do the tools run?",
    a: "On your own infrastructure. PScode is installed on your own Windows server; PSiQ, PS Document Generator and PS Pulse run on your own machine; PSX is loaded into PeopleSoft itself; Pia's service runs on your own server, with its chat panel inside PeopleSoft.",
  },
  {
    q: "Which PeopleTools releases and databases are supported?",
    a: "PScode is verified on PeopleTools 8.61.11 with Oracle; SQL Server is implemented but not yet verified, and more tools releases are on the roadmap. The PSX demos run on PeopleTools 8.61. Tell us your release and database and we'll confirm what applies.",
  },
  {
    q: "Can we try it on our own system?",
    a: "Yes. We can walk through the tools on a demo environment or on yours. Use the contact page to tell us which tools you're interested in.",
  },
];

export const posterOf = (v: Video) => `/images/posters/${v.id}.jpg`;

export const allVideos = products.flatMap((p) =>
  (p.videos ?? []).map((v) => ({ ...v, productId: p.id, productName: p.name })),
);

export const getProduct = (id: string) => products.find((p) => p.id === id);
export const getPaper = (id: string) => papers.find((p) => p.id === id);
/** The product's own red paper, when it is published on the site */
export const redPaperOf = (productId: string) => papers.find((d) => d.productId === productId && d.html && /red-paper/.test(d.id));

