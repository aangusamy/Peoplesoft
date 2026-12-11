"""Record what a developer does next with a run's output: real PowerShell commands, real output, real timings.

    python record_files.py rec/files.json

Each command runs in its own PowerShell, in the analyzer folder, after the lines before it that set variables; its
output is formatted at the terminal's width (138 columns), as a console that wide shows it. Events are laid out as a
person types them: the prompt, then the command (its typing ends at the "in" event), then the output with the
time PowerShell actually took.
"""
import json
import subprocess
import sys
import time

ANALYZER = r"C:/Velu/2026/2Peopelsoft-AI-Upgrade-Analyzer"
SHELL = "PS C:\\Velu\\2026\\2Peopelsoft-AI-Upgrade-Analyzer> "
RUN = r"output\upgrade_impact\20261210_205247"
TY = 0.06
COMMANDS = [
    f"$run = '{RUN}'",
    "Get-ChildItem $run -Recurse -File -Name",
    "$csv = Import-Csv $run\\impact_analysis.csv",
    "$csv | Group-Object category -NoElement",
    "$csv | Where-Object category -eq investigate | Format-Table object, what_to_do_or_why",
    "Get-Content $run\\merged\\Record_PeopleCode\\COMPENSATION.EMPLID.SaveEdit.pcode -Head 18",
]


def main():
    events, t, setup = [], 0.3, []
    for cmd in COMMANDS:
        events.append({"t": round(t, 3), "out": SHELL})
        t += 0.6 + (len(cmd) + 1) * TY
        events.append({"t": round(t, 3), "in": cmd})
        if cmd.startswith("$") and "=" in cmd.split("|")[0] and not cmd.startswith("$csv |"):
            setup.append(cmd)
            t0 = time.time()
            subprocess.run(["powershell", "-NoLogo", "-NoProfile", "-Command", "; ".join(setup)], cwd=ANALYZER, check=True)
            t += time.time() - t0 - 0.35  # less PowerShell's own start-up, which a person's open console does not pay
            continue
        script = "; ".join(setup + [f"{cmd} | Out-String -Width 138 -Stream"])
        t0 = time.time()
        r = subprocess.run(["powershell", "-NoLogo", "-NoProfile", "-Command", script], cwd=ANALYZER,
                           capture_output=True, text=True, encoding="utf-8", errors="replace", check=True)
        el = max(0.08, time.time() - t0 - 0.35)
        out = "\n".join(line.rstrip() for line in r.stdout.replace("\r\n", "\n").split("\n")).rstrip("\n")
        if cmd.startswith("$csv |"):
            out = "\n" + out.strip("\n") + "\n"  # PowerShell sets tables off with one blank line above and below
        events.append({"t": round(t + el, 3), "out": out + "\n"})
        t += el + 0.2
        sys.stdout.write(SHELL + cmd + "\n" + out + "\n")
    events.append({"t": round(t + 0.1, 3), "out": SHELL})
    json.dump(events, open(sys.argv[1], "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    print(f"\n[recorded {len(events)} events, {t:.1f}s] -> {sys.argv[1]}")


if __name__ == "__main__":
    main()
