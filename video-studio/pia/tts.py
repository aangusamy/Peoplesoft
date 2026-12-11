"""Pia demo voice-over: one WAV per beat in script.json (Kokoro, voice af_heart, like PSiQ, PSX Mobile and Upgrade Analyzer).

usage: python tts.py            (a beat is re-spoken only when its text changed)
A beat's "say" (if any) is spoken instead of its "text" (the caption), e.g. USERMAINT -> "User Maint".
Pronunciation comes from ../tts.py; "AI" is left as it is, which the voice says "ay-eye".
"""
import json
import os
import sys

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

D = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(D))
from tts import MODELS, spoken  # noqa: E402


def beats(script):
    for part in ("intro", "outro"):
        yield from script[part]["beats"]
    for s in script["sections"]:
        yield from s["beats"]


def main() -> None:
    script = json.load(open(f"{D}/script.json", encoding="utf8"))
    k = Kokoro(f"{MODELS}/kokoro-v1.0.onnx", f"{MODELS}/voices-v1.0.bin")
    os.makedirs(f"{D}/audio", exist_ok=True)
    meta_path = f"{D}/audio/durations.json"
    meta = json.load(open(meta_path)) if os.path.exists(meta_path) else {}
    for b in beats(script):
        text = spoken(b.get("say", b["text"]))
        wav = f"{D}/audio/{b['id']}.wav"
        if meta.get(b["id"], {}).get("text") == text and os.path.exists(wav):
            continue
        samples, sr = k.create(text, voice=script["voice"], speed=script["speed"], lang="en-us")
        a = np.abs(samples)
        idx = np.where(a > 0.01)[0]
        if len(idx):
            samples = samples[max(0, idx[0] - int(0.06 * sr)): idx[-1] + int(0.15 * sr)]
        sf.write(wav, samples, sr)
        meta[b["id"]] = {"text": text, "dur": round(len(samples) / sr, 3), "sr": sr}
        print(f"{b['id']:4s} {meta[b['id']]['dur']:6.2f} s  {text}", flush=True)
    json.dump(meta, open(meta_path, "w"), indent=1)
    print("voice total", round(sum(v["dur"] for v in meta.values()), 1), "s")


if __name__ == "__main__":
    main()
