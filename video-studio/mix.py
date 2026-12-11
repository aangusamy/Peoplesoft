"""Sound and captions for one video: voice-over + background music (ducked under the voice) -> out/<id>/mix.wav,
captions -> out/<id>/captions.vtt. Reads out/<id>/timeline.json written by render.mjs.

usage: python mix.py <video-id>

The music is the same generated soft-pad + pluck bed used in the PScode and PSX videos (compose_p2.py), so the
whole series sounds alike: original, synthesized here, no licence questions.
"""
import json
import os
import re
import sys

import numpy as np
import soundfile as sf

D = os.path.dirname(os.path.abspath(__file__))
SR = 24000  # Kokoro's rate


def music(total: float) -> np.ndarray:
    """From compose_p2.py (PSX Part 2): Cadd9 - Am7 - Fmaj7 - G6 pads with a soft pluck on top."""
    sr, n = SR, int(total * SR)
    L, Rr = np.zeros(n, np.float32), np.zeros(n, np.float32)
    hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)
    chords = [[48, 55, 60, 64, 67, 74], [45, 52, 57, 60, 64, 71], [41, 53, 57, 60, 64, 69], [43, 50, 55, 59, 62, 69]]
    cl, k, pos = 8.0, 0, 0.0
    while pos < total:
        ch = chords[k % len(chords)]
        s0, dur = int(pos * sr), cl + 3.0
        s1 = min(n, int((pos + dur) * sr))
        tt = np.arange(s1 - s0) / sr
        env = np.minimum(1, tt / 2.6) * np.minimum(1, np.maximum(0, (dur - tt) / 3.0))
        for j, m in enumerate(ch):
            f, amp = hz(m), (0.5 if j == 0 else 0.32) / len(ch)
            for side, det in ((L, 0.9985), (Rr, 1.0015)):
                ph = 2 * np.pi * f * det * tt + j
                v = (np.sin(ph) + 0.22 * np.sin(2 * ph) + 0.06 * np.sin(3 * ph)) * (1 + 0.08 * np.sin(2 * np.pi * (0.13 + 0.03 * j) * tt))
                side[s0:s1] += (amp * env * v).astype(np.float32)
        bt = 60 / 76
        for q in range(int(cl / bt)):
            if (q + k) % 3 == 2:
                continue
            m = ch[2 + (q * 2 + k) % 4] + 12
            st, ln = s0 + int(q * bt * sr), int(2.2 * sr)
            if st + ln >= n:
                continue
            tp = np.arange(ln) / sr
            v = np.sin(2 * np.pi * hz(m) * tp) * np.exp(-tp * 2.6) * np.minimum(1, tp / 0.01) * 0.035
            pan = 0.35 + 0.3 * ((q * 7 + k) % 5) / 4
            L[st:st + ln] += (v * (1 - pan)).astype(np.float32)
            Rr[st:st + ln] += (v * pan).astype(np.float32)
        pos += cl
        k += 1
    m = np.stack([L, Rr], 1)
    return m / (np.max(np.abs(m)) + 1e-9)


def ts(x: float) -> str:
    ms = int(round(x * 1000))
    return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d}.{ms % 1000:03d}"


def main(vid: str) -> None:
    out_dir = f"{D}/out/{vid}"
    tl = json.load(open(f"{out_dir}/timeline.json", encoding="utf8"))
    total = tl["total"]
    n = int(total * SR) + SR
    voice, active = np.zeros(n, np.float32), np.zeros(n, np.float32)
    cues = []
    for s in tl["scenes"]:
        a, sr = sf.read(s["wav"], dtype="float32")
        assert sr == SR, sr
        if a.ndim > 1:
            a = a.mean(axis=1)
        i = int(s["voStart"] * SR)
        voice[i:i + len(a)] += a[: n - i]
        active[i:i + len(a)] = 1
        # captions: sentence-ish chunks, timed by their share of the characters
        parts = [p for p in re.split(r"(?<=[.,:;?!])\s+", s["vo"]) if p]
        lines, cur = [], ""
        for p in parts:
            if cur and len(cur) + len(p) > 70:
                lines.append(cur)
                cur = p
            else:
                cur = f"{cur} {p}".strip()
        if cur:
            lines.append(cur)
        tot, t = sum(len(x) for x in lines), s["voStart"]
        for x in lines:
            d = s["voDur"] * len(x) / tot
            cues.append((t, t + d, x))
            t += d

    rms = np.sqrt(np.mean(voice[active > 0] ** 2))
    voice *= 0.115 / max(rms, 1e-6)
    k = int(0.4 * SR)
    act_s = np.clip(np.convolve(active, np.ones(k, np.float32) / k, "same") * 1.5, 0, 1)
    db = -17 - 11 * act_s                     # music: -17 dB alone, -28 dB under the voice
    gain = (10 ** (db / 20)).astype(np.float32)
    mus = music(n / SR)[:n]
    fade = np.ones(n, np.float32)
    fi, end, fo = int(1.2 * SR), int(total * SR), int(3.0 * SR)
    fade[:fi] = np.linspace(0, 1, fi)
    fade[end - fo:end] = np.linspace(1, 0, fo)
    fade[end:] = 0
    out = mus * (gain * fade)[:, None] + voice[:, None]
    peak = np.max(np.abs(out))
    if peak > 0.97:
        out *= 0.97 / peak
    sf.write(f"{out_dir}/mix.wav", out[: int(total * SR)], SR, subtype="PCM_16")

    with open(f"{out_dir}/captions.vtt", "w", encoding="utf8") as f:
        f.write("WEBVTT\n\n")
        for i, (a, b, x) in enumerate(cues, 1):
            f.write(f"{i}\n{ts(a)} --> {ts(b)}\n{x}\n\n")
    print(f"mix.wav {total:.1f} s, {len(cues)} captions")


if __name__ == "__main__":
    main(sys.argv[1])
