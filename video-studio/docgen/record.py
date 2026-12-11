"""Record a real psaistudio.py session: drive its prompts and timestamp every byte it prints.

    python record.py OUT.json "answer-spec" ...

Each answer spec is  PROMPT_SUBSTRING=>ANSWER : when the text printed since the last answer
contains PROMPT_SUBSTRING, ANSWER is typed (an empty ANSWER is a bare Enter). The recording is a list of
{"t": seconds, "out": text} and {"t": seconds, "in": text} events, replayed by compose.py.
"""
import json, os, subprocess, sys, threading, time

STUDIO = r"C:/Velu/2026/1Peopelsoft-AI-Reverse-Engineer/Peoplesoft-Ai-Studio"
PY = r"C:/Users/arumu/AppData/Local/Programs/Python/Python311/python.exe"


def main():
    out_path, specs = sys.argv[1], [s.split("=>", 1) for s in sys.argv[2:]]
    env = dict(os.environ, PYTHONIOENCODING="utf-8", PYTHONUNBUFFERED="1")
    p = subprocess.Popen([PY, "-u", "psaistudio.py"], cwd=STUDIO, env=env,
                         stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
    t0, events, lock, buf = time.time(), [], threading.Lock(), [""]

    def reader():
        dec = __import__("codecs").getincrementaldecoder("utf-8")("replace")
        while True:
            b = p.stdout.read1(4096) if hasattr(p.stdout, "read1") else p.stdout.read(1)
            if not b:
                break
            s = dec.decode(b).replace("\r\n", "\n")
            if s:
                with lock:
                    events.append({"t": round(time.time() - t0, 3), "out": s})
                    buf[0] += s
                sys.stdout.write(s); sys.stdout.flush()

    th = threading.Thread(target=reader, daemon=True); th.start()
    for prompt, answer in specs:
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
        sys.stdout.write(answer + "\n"); sys.stdout.flush()
        p.stdin.write((answer + "\n").encode()); p.stdin.flush()
    p.wait(); th.join(5)
    json.dump(events, open(out_path, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    print(f"\n[recorded {len(events)} events, {events[-1]['t']:.1f}s] -> {out_path}")


if __name__ == "__main__":
    main()
