"""Voice-over: one WAV per scene with Kokoro (local, voice from script.json), plus audio/durations.json.

usage: python tts.py [video-id ...]      (default: every video; a scene is regenerated only if its text changed)
Uses the Kokoro model files from the PSX video project (MODELS below).
"""
import json
import os
import re
import sys

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

D = os.path.dirname(os.path.abspath(__file__))
MODELS = r"C:\Velu\2026\7PSMOdernize\psx-navigation\videos\source-p2\models"

# how product names and acronyms should be spoken (order matters: longer first)
SAY = [
    (r"PL/SQL", "P L S Q L"), (r"PScode", "P S code"), (r"PSiQ", "P S I Q"), (r"PSX", "P S X"),
    (r"psadmin", "P S admin"), (r"SQR", "S Q R"), (r"SQL", "S Q L"),
    # "AI" is left alone: the voice says it as "ay-eye". Spelled "A I" it came out as "uh eye".
    (r"PSAccelerate", "P S Accelerate"), (r"\bPS\b", "P S"),
    (r"Ctrl\+K", "control K"), (r"\bCSV\b", "C S V"), (r"\bMCP\b", "M C P"), (r"\bPUM\b", "P U M"),
]


def spoken(text: str) -> str:
    for a, b in SAY:
        text = re.sub(a, b, text)
    return text


def main() -> None:
    script = json.load(open(f"{D}/script.json", encoding="utf8"))
    only = set(sys.argv[1:])
    k = Kokoro(f"{MODELS}/kokoro-v1.0.onnx", f"{MODELS}/voices-v1.0.bin")
    os.makedirs(f"{D}/audio", exist_ok=True)
    meta_path = f"{D}/audio/durations.json"
    meta = json.load(open(meta_path)) if os.path.exists(meta_path) else {}
    for v in script["videos"]:
        if only and v["id"] not in only:
            continue
        for s in v["scenes"]:
            key = f"{v['id']}-{s['id']}"
            text = spoken(s["vo"])
            wav = f"{D}/audio/{key}.wav"
            if meta.get(key, {}).get("text") == text and os.path.exists(wav):
                continue
            samples, sr = k.create(text, voice=script["voice"], speed=script["speed"], lang="en-us")
            a = np.abs(samples)
            idx = np.where(a > 0.01)[0]
            if len(idx):  # trim silence, keep a little air
                samples = samples[max(0, idx[0] - int(0.06 * sr)): idx[-1] + int(0.15 * sr)]
            sf.write(wav, samples, sr)
            meta[key] = {"text": text, "dur": round(len(samples) / sr, 3), "sr": sr}
            print(f"{key:24s} {meta[key]['dur']:6.2f} s", flush=True)
    json.dump(meta, open(meta_path, "w"), indent=1)
    for v in script["videos"]:
        tot = sum(meta.get(f"{v['id']}-{s['id']}", {}).get("dur", 0) for s in v["scenes"])
        print(f"{v['id']:12s} voice total {tot:6.1f} s")


if __name__ == "__main__":
    main()
