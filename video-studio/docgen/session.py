"""The option 5 session (Generate Documentation), rebuilt as a timed event stream from the September 20 run.

The API key was not available for a fresh run, so the screen replays that run: its nine sections, their real durations,
token counts and costs (dossiers/USERMAINT/generation_log.json), printed in psaistudio.py's own formats. The estimate is
the tool's dry run for the same model (claude-sonnet-5), and the exact request size is the September run's.

    python session.py        -> rec/generate.json (same shape as record.py's recordings)
"""
import json
import os

D = os.path.dirname(os.path.abspath(__file__))
STUDIO = r"C:\Velu\2026\1Peopelsoft-AI-Reverse-Engineer\Peoplesoft-Ai-Studio"
LOG = os.path.join(STUDIO, "dossiers", "USERMAINT", "generation_log.json")

MENU = ("\n" + "=" * 70 + "\n"
        "  1. Build Component Dossier (complete context, no AI)\n"
        "  2. Build SQR Dossier (source + includes + tables, no AI)\n"
        "  3. Build COBOL Dossier (source + stored SQL + called programs + copybooks, no AI)\n"
        "  4. Build App Engine Dossier (sections + steps + step SQL/PeopleCode + records, no AI)\n"
        "  5. Generate Documentation (technical and/or business requirements, uses AI)\n"
        "  6. Generate Module Docs (module technical doc and/or module BRD, from developer-reviewed Word docs, uses AI)\n"
        "  7. Exit\n" + "=" * 70 + "\n\nSelect option (1-7): ")


def main():
    log = json.load(open(LOG, encoding="utf-8"))
    ev, t = [], 0.0

    def out(dt, s):
        nonlocal t
        t += dt
        ev.append({"t": round(t, 3), "out": s})

    def inp(dt, s):
        nonlocal t
        t += dt
        ev.append({"t": round(t, 3), "in": s})

    first = log["sections"][0]["usage"]
    exact = first["input_tokens"] + first["cache_creation_input_tokens"]
    out(0.0, MENU)
    inp(1.4, "5")
    out(0.1, "\n" + "-" * 70 + "\n  GENERATE DOCUMENTATION\n" + "-" * 70 +
        "\n\nEnter component, SQR, COBOL or Application Engine name (its dossier must exist, see options 1-4): ")
    inp(1.6, "USERMAINT")
    out(0.05, f"Model [{log['model']}]: ")
    inp(1.5, "")
    out(0.05, "Document type: 1 Technical, then offer the Business Requirements Doc; "
              "2 Business Requirements only (needs the technical doc) [1]: ")
    inp(1.7, "1")
    out(2.4, f"\n  Evidence: 75,141 tokens (tiktoken o200k_base); exact count per request (anthropic): {exact:,}\n"
             f"  Model: {log['model']}   Sections: 9   Estimated cost: $1.19 with caching ($3.28 without)\n"
             f"  Prompt preview saved: {STUDIO}\\dossiers\\USERMAINT\\prompt_preview.txt\n"
             "\nSections to generate (e.g. 1,5 or Enter for all, 'n' to cancel): ")
    inp(3.2, "")
    out(0.05, "Run verification pass afterwards? (slow, several minutes) [y/N]: ")
    inp(1.5, "")
    for s in log["sections"]:
        start = t
        for k in range(15, int(s["seconds"]), 15):
            ev.append({"t": round(start + k, 3), "out": f"    ... section {s['section']}: still working ({k}s elapsed)\n"})
        t = start + s["seconds"]
        u = s["usage"]
        ev.append({"t": round(t, 3), "out": f"  [{s['section']}] {s['title']}: {u['output_tokens']:,} out, "
                                             f"cache read {u['cache_read_input_tokens']:,}, ${s['cost_usd']:.3f}, {s['seconds']}s\n"})
        t += 0.1
    out(1.4, f"\n  Done. Total cost: ${log['total_cost_usd']}\n  Document: {STUDIO}\\Docs\\USERMAINT_documentation.docx\n")
    os.makedirs(f"{D}/rec", exist_ok=True)
    json.dump(ev, open(f"{D}/rec/generate.json", "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    for e in ev:
        if "in" in e or "Done" in e.get("out", "") or e.get("out", "").startswith("  ["):
            print(f"{e['t']:7.1f}  {e.get('in', e.get('out')).strip()!r}")
    print(f"{len(ev)} events, {t:.1f} s")


if __name__ == "__main__":
    main()
