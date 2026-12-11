"""Record a real Upgrade Analyzer run on the demo project, with every byte it prints timestamped (as docgen/record.py).

    python record.py rec/run.json

The analyzer runs unchanged, through tty_launch.py: the recorder feeds stdin through a pipe, and the launcher lets the
analyzer treat it as a terminal so it asks "Send to the LLM? [y/N]" as it does for a person. The answer recorded is N:
nothing is sent. The Anthropic key is a placeholder in this process's environment only (the analyzer's .env has none),
which is enough for it to build the manifest; no request is made.
"""
import codecs
import json
import os
import subprocess
import sys
import threading
import time

ANALYZER = r"C:/Velu/2026/2Peopelsoft-AI-Upgrade-Analyzer"
PY = r"C:/Users/arumu/AppData/Local/Programs/Python/Python311/python.exe"
D = os.path.dirname(os.path.abspath(__file__))
ARGS = ["upgrade_impact_analyzer.py", "--delivered", r"source_code\demo_project\delivered",
        "--source", r"source_code\demo_project\source", "--llm", "anthropic", "--no-impact"]
ANSWERS = [("Send to the LLM? [y/N]: ", "n")]


def main():
    out_path = sys.argv[1]
    env = dict(os.environ, PYTHONIOENCODING="utf-8", PYTHONUNBUFFERED="1", ANTHROPIC_API_KEY="not-used-no-call-is-made")
    p = subprocess.Popen([PY, "-u", os.path.join(D, "tty_launch.py"), *ARGS], cwd=ANALYZER, env=env,
                         stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
    t0, events, lock, buf = time.time(), [], threading.Lock(), [""]

    def reader():
        dec = codecs.getincrementaldecoder("utf-8")("replace")
        while True:
            b = p.stdout.read1(4096)
            if not b:
                break
            s = dec.decode(b).replace("\r\n", "\n")
            if s:
                with lock:
                    events.append({"t": round(time.time() - t0, 3), "out": s})
                    buf[0] += s
                sys.stdout.write(s)
                sys.stdout.flush()

    th = threading.Thread(target=reader, daemon=True)
    th.start()
    for prompt, answer in ANSWERS:
        while True:
            with lock:
                if prompt in buf[0]:
                    buf[0] = ""
                    break
            if p.poll() is not None:
                raise SystemExit(f"\nprocess ended before prompt {prompt!r}")
            time.sleep(0.05)
        time.sleep(0.4)
        with lock:
            events.append({"t": round(time.time() - t0, 3), "in": answer})
        p.stdin.write((answer + "\n").encode())
        p.stdin.flush()
    p.wait()
    th.join(5)
    json.dump(events, open(out_path, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    print(f"\n[recorded {len(events)} events, {events[-1]['t']:.1f}s] -> {out_path}")


if __name__ == "__main__":
    main()
