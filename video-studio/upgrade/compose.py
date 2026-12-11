"""PS Upgrade Analyzer demo video, in the look of the PSiQ / PSX Mobile videos: the blue gradient, the screen in a
floating window with a header and a label per step, long waits sped up (with a speed badge and the real elapsed time),
the Kokoro voice (af_heart) and the same generated music, ducked under the voice.

Two kinds of section:
  term  the analyzer's run replayed in a terminal: rec/run.json, recorded by record.py
  web   the HTML report it wrote, in a browser window, with the camera moving over it (report/tiles: a full-page
        screenshot at 2x, cut in tiles; report/boxes.json: where its texts are, from snap_report.mjs)

usage:
  python compose.py --plan                 timings, and any narration that runs into the next line
  python compose.py --preview 12,40,95     stills at these output times -> out/preview-<t>.jpg
  python compose.py --render               the video -> ../../public/videos/upgrade-demo.mp4 (+ .vtt)
"""
import functools
import json
import math
import os
import re
import subprocess
import sys
from multiprocessing import Pool

import numpy as np
import soundfile as sf
from PIL import Image, ImageDraw, ImageFilter, ImageFont

D = os.path.dirname(os.path.abspath(__file__))
STUDIO = os.path.dirname(D)
sys.path.insert(0, STUDIO)
from mix import music  # noqa: E402  the same music bed as the PSX / PScode / PSiQ videos

FF = r"C:\Users\arumu\AppData\Local\Programs\Python\Python311\Lib\site-packages\imageio_ffmpeg\binaries\ffmpeg-win-x86_64-v7.1.exe"
PUBLIC = os.path.join(STUDIO, "..", "public", "videos")
OUT = os.path.join(D, "out")
FPS, W, H, SR = 30, 1920, 1080, 24000
WX, WY, WW, WH = 140, 170, 1640, 886  # the floating window
FADE_IN, FADE_OUT, GAP, DOC_GAP = 0.45, 0.35, 0.35, 0.6

NAVY, DEEP, BLUE, SKY, INK, MUTED = (8, 20, 52), (14, 38, 102), (21, 87, 214), (96, 165, 250), (226, 232, 244), (160, 176, 206)
TEAL = (34, 195, 176)  # PS Upgrade Analyzer's accent (lib/tools.ts)

FONTS = "C:/Windows/Fonts/"
font = lambda n, s: ImageFont.truetype(FONTS + n, s)
F = {
    "wm": font("segoeuib.ttf", 140), "wm2": font("segoeuib.ttf", 112), "kick": font("seguisb.ttf", 40), "sub": font("segoeuisl.ttf", 50),
    "num": font("segoeuil.ttf", 64), "title": font("seguisb.ttf", 50), "chip": font("seguisb.ttf", 24), "label": font("seguisb.ttf", 34),
    "small": font("segoeui.ttf", 28), "smallb": font("seguisb.ttf", 28), "card": font("seguisb.ttf", 32), "cardn": font("segoeuil.ttf", 40),
    "check": font("seguisb.ttf", 40), "mark": font("segoeuib.ttf", 40), "ui": font("segoeui.ttf", 20), "uib": font("seguisb.ttf", 20),
    "uis": font("segoeui.ttf", 17), "tiny": font("segoeui.ttf", 22), "mono": font("consola.ttf", 21), "monob": font("consolab.ttf", 21),
}

script = json.load(open(f"{D}/script.json", encoding="utf8"))
durs = {k: v["dur"] for k, v in json.load(open(f"{D}/audio/durations.json")).items()}


def ease(p):
    p = min(1.0, max(0.0, p))
    return 4 * p * p * p if p < 0.5 else 1 - (-2 * p + 2) ** 3 / 2


def ease_out(p):
    p = min(1.0, max(0.0, p))
    return 1 - (1 - p) ** 3


# ------------------------------------------------------------------ terminal sessions
TY = 0.06  # seconds per typed character
SHELL = "PS C:\\Velu\\2026\\2Peopelsoft-AI-Upgrade-Analyzer> "


class Session:
    """a recording as timed segments (start, text, kind); typing is given time to happen before the output it causes"""

    def __init__(self, s):
        ev = json.load(open(os.path.join(D, s["rec"]), encoding="utf-8"))
        segs, shift, last = [], 0.0, 0.0
        if s.get("cmd"):
            segs.append((0.0, s.get("shell", SHELL), "out"))
            segs.append((0.7, s["cmd"] + "\n", "in"))
            shift = 0.7 + (len(s["cmd"]) + 1) * TY + 0.5
            last = shift
        for e in ev:
            t = e["t"] + shift
            if "in" in e:
                txt = e["in"] + "\n"
                start = t - len(txt) * TY
                if start < last + 0.45:
                    shift += last + 0.45 - start
                    start = last + 0.45
                segs.append((start, txt, "in"))
                last = start + len(txt) * TY
            else:
                segs.append((t, e["out"], "out"))
                last = max(last, t)
        if s.get("cut"):
            acc, keep = "", []
            for st, txt, k in segs:
                i = (acc + txt).find(s["cut"])
                if i >= 0:
                    j = (acc + txt).find("\n", i)
                    keep.append((st, txt[: (j if j >= 0 else len(acc + txt)) - len(acc) + 1], k))
                    break
                keep.append((st, txt, k))
                acc += txt
            segs = keep
        self.segs = segs
        self.last = max(st + (len(txt) * TY if k == "in" else 0) for st, txt, k in segs)

    def at(self, text):
        for st, txt, k in self.segs:
            if text in txt:
                return st
        raise KeyError(text)

    def state(self, r):
        """[(text, kind)] shown at session time r"""
        out = []
        for st, txt, k in self.segs:
            if st > r:
                break
            if k == "in":
                n = min(len(txt), int((r - st) / TY) + 1)
                out.append((txt[:n], "in"))
            else:
                out.append((txt, "out"))
        return out


# ------------------------------------------------------------------ timing
class TermSection:
    """a terminal session, with stretches played faster and the narration placed on it"""
    kind = "term"

    def __init__(self, s):
        self.s, self.ses = s, Session(s)
        res = self.resolve
        self.end = self.ses.last + s.get("hold", 2.0)
        self.pieces, r = [], 0.0
        for a, b, v in sorted((res(a), res(b), v) for a, b, v in s.get("speed", [])):
            if a > r:
                self.pieces.append((r, a, 1.0))
            self.pieces.append((a, min(b, self.end), v))
            r = min(b, self.end)
        if r < self.end:
            self.pieces.append((r, self.end, 1.0))
        self.holds = [(res(a), d) for a, d in s.get("holds", [])]
        self.beats, t, prev = [], 0.0, None
        for b in s["beats"]:
            src = res(b["at"])
            want = self.out_of(src)
            at = max(want, t + GAP if self.beats else 0)
            if at > want + 0.05 and src != prev:
                # new output: freeze the screen just before it appears, until the narration is ready for it
                self.holds.append((src - 0.001, at - want))
                want = at
            self.beats.append({**b, "o": at, "late": at - want, "dur": durs[b["id"]]})
            t = at + durs[b["id"]]
            if b.get("wait"):
                # keep the screen still at this point until this line has been spoken
                h = res(b["wait"])
                need = t + GAP - self.out_of(h + 1e-6)
                if need > 0:
                    self.holds.append((h, need))
            prev = src
        self.play = self.out_of(self.end)
        self.dur = max(self.play, t + 1.2)
        bo = {b["id"]: b["o"] for b in self.beats}
        self.stops = [(bo[f[2]] if len(f) > 2 else self.out_of(res(f[0])), f[1]) for f in s["focus"]]

    def resolve(self, x):
        if isinstance(x, str) and x.startswith("@"):
            text, _, off = x[1:].partition("|")
            return self.ses.at(text) + (float(off) if off else 0.0)
        return float(x)

    def out_of(self, r):
        o = sum(d for h, d in self.holds if h < r)
        for a, b, v in self.pieces:
            if r <= a:
                break
            o += (min(r, b) - a) / v
        return o

    def timeline(self):
        """pieces split at the holds, with the holds in between: (a, b, v) and (h, h, None, d)"""
        cuts = sorted(self.holds)
        out = []
        for a, b, v in self.pieces:
            for h, d in cuts:
                if a < h < b:
                    out.append((a, h, v))
                    a = h
                if h == a:
                    out.append((h, h, None, d))
            out.append((a, b, v))
        return out

    def src_at(self, o):
        t = 0.0
        seen = set()
        for piece in self.timeline():
            if piece[2] is None:
                if piece in seen:
                    continue
                seen.add(piece)
                if o < t + piece[3]:
                    return piece[0], 1.0
                t += piece[3]
                continue
            a, b, v = piece
            d = (b - a) / v
            if o < t + d:
                return a + (o - t) * v, v
            t += d
        return self.end, 1.0


class WebSection:
    """the HTML report: narration one line after another, the camera moving over the page"""
    kind = "web"

    def __init__(self, s):
        self.s, self.beats, t = s, [], 0.6
        for b in s["beats"]:
            self.beats.append({**b, "o": t, "late": 0.0, "dur": durs[b["id"]]})
            t += durs[b["id"]] + DOC_GAP
        self.dur = t + 0.8
        bo = {b["id"]: b["o"] for b in self.beats}
        self.stops = [(max(0.0, bo[bid] + off), v) for bid, off, v in s["focus"]]

    def src_at(self, o):
        return o, 1.0


def card_beats(part, lead=0.9):
    out, t = [], lead
    for b in script[part]["beats"]:
        out.append({**b, "o": t, "dur": durs[b["id"]]})
        t += durs[b["id"]] + 0.55
    return out, t + 1.2


SECTIONS = [(TermSection if s["kind"] == "term" else WebSection)(s) for s in script["sections"]]
INTRO_BEATS, INTRO_DUR = card_beats("intro", 1.2)
OUTRO_BEATS, OUTRO_DUR = card_beats("outro", 0.8)
OUTRO_DUR += 1.5


def parts():
    out, t = [("intro", 0, 0.0, INTRO_DUR)], INTRO_DUR
    for i, s in enumerate(SECTIONS):
        out.append(("section", i, t, s.dur))
        t += s.dur
    out.append(("outro", 0, t, OUTRO_DUR))
    return out, t + OUTRO_DUR


# ------------------------------------------------------------------ drawing helpers
def gradient_bg(t=0.0):
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    u = (xx * 0.85 + yy * 0.55) / (W * 0.85 + H * 0.55)
    c1, c2, c3 = np.array(NAVY, np.float32), np.array(DEEP, np.float32), np.array((30, 64, 175), np.float32)
    a = np.clip(u / 0.55, 0, 1)[..., None]
    b = np.clip((u - 0.55) / 0.45, 0, 1)[..., None]
    img = np.where(u[..., None] < 0.55, c1 + (c2 - c1) * a, c2 + (c3 - c2) * b)
    gx, gy = W * (0.80 - 0.05 * math.sin(t * 0.45)), H * (0.18 + 0.05 * math.cos(t * 0.35))
    g = np.exp(-(((xx - gx) / 720) ** 2 + ((yy - gy) / 420) ** 2))[..., None]
    img = img + g * np.array([70, 60, 200], np.float32) * 0.45
    g2 = np.exp(-(((xx - W * 0.12) / 900) ** 2 + ((yy - H * 1.05) / 430) ** 2))[..., None]
    img = img + g2 * np.array([30, 110, 230], np.float32) * 0.30
    return Image.fromarray(np.clip(img, 0, 255).astype(np.uint8), "RGB").convert("RGBA")


_BG = {}


def bg_at(t):
    k = round(t * 2) / 2
    if k not in _BG:
        if len(_BG) > 40:
            _BG.clear()
        _BG[k] = gradient_bg(k)
    return _BG[k].copy()


def layer(fn):
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    fn(ImageDraw.Draw(im))
    return im


def with_alpha(im, a):
    if a >= 1:
        return im
    im = im.copy()
    im.putalpha(im.getchannel("A").point(lambda v: int(v * max(0.0, a))))
    return im


def slide(base, lay, t, t0, dy=34, dur=0.6, dx=0, alpha=1.0):
    p = ease_out((t - t0) / dur)
    if p > 0:
        base.alpha_composite(with_alpha(lay, p * alpha), (int(dx * (1 - p)), int(dy * (1 - p))))


def chip(text, fnt=None, fill=(255, 255, 255, 30), fg=INK, pad=(20, 9)):
    fnt = fnt or F["chip"]
    w = int(fnt.getbbox(text)[2] + pad[0] * 2)
    h = fnt.size + pad[1] * 2 + 4
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, w - 1, h - 1), h // 2, fill=fill)
    d.text((w / 2, h / 2), text, font=fnt, fill=fg + (255,), anchor="mm")
    return im


@functools.lru_cache(maxsize=8)
def mark(size):
    """PS Upgrade Analyzer's mark: a teal rounded square with two opposed arrows (compare)"""
    s = size * 4
    im = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, s - 1, s - 1), int(s * 0.24), fill=TEAL + (255,))
    wcol, lw = (255, 255, 255, 255), int(s * 0.075)
    d.ellipse((s * 0.2, s * 0.17, s * 0.36, s * 0.33), outline=wcol, width=lw)
    d.ellipse((s * 0.64, s * 0.67, s * 0.8, s * 0.83), outline=wcol, width=lw)
    d.line((s * 0.28, s * 0.33, s * 0.28, s * 0.62, s * 0.36, s * 0.72), fill=wcol, width=lw, joint="curve")
    d.line((s * 0.72, s * 0.67, s * 0.72, s * 0.38, s * 0.64, s * 0.28), fill=wcol, width=lw, joint="curve")
    d.polygon([(s * 0.52, s * 0.72), (s * 0.36, s * 0.62), (s * 0.36, s * 0.82)], fill=wcol)
    d.polygon([(s * 0.48, s * 0.28), (s * 0.64, s * 0.18), (s * 0.64, s * 0.38)], fill=wcol)
    return im.resize((size, size), Image.LANCZOS)


def studio_logo(size):
    s = size * 4
    im = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    u = s / 26
    d.rounded_rectangle((0, 0, s - 1, s - 1), int(5 * u), fill=(35, 80, 216, 255))
    for y, w, a in ((7, 14, 255), (11.7, 9, 190), (16.4, 11.5, 128)):
        d.rounded_rectangle((6 * u, y * u, (6 + w) * u, (y + 2.6) * u), int(1.3 * u), fill=(255, 255, 255, a))
    return im.resize((size, size), Image.LANCZOS)


def speed_badge(v):
    txt = f"{v:g}\u00d7"
    im = Image.new("RGBA", (170, 64), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, 169, 63), 32, fill=(10, 18, 40, 210))
    for i in range(2):
        x = 26 + i * 22
        d.polygon([(x, 18), (x, 46), (x + 20, 32)], fill=SKY + (255,))
    d.text((112, 32), txt, font=F["smallb"], fill=(255, 255, 255, 255), anchor="mm")
    return im


def clock_chip(sec):
    """the real elapsed time of the session"""
    txt = f"{int(sec // 60)}:{int(sec % 60):02d}"
    im = Image.new("RGBA", (196, 64), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, 195, 63), 32, fill=(10, 18, 40, 210))
    d.ellipse((22, 18, 50, 46), outline=SKY + (255,), width=3)
    a = sec / 60 * 2 * math.pi
    d.line((36, 32, 36 + 9 * math.sin(a), 32 - 9 * math.cos(a)), fill=SKY + (255,), width=3)
    d.text((62, 32), "real", font=F["uis"], fill=MUTED + (255,), anchor="lm")
    d.text((176, 32), txt, font=F["smallb"], fill=(255, 255, 255, 255), anchor="rm")
    return im


def label_card(text):
    f = F["label"]
    w = int(f.getbbox(text)[2]) + 76
    im = Image.new("RGBA", (w, 84), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, w - 1, 83), 18, fill=(10, 18, 40, 226))
    d.rounded_rectangle((20, 20, 26, 63), 3, fill=TEAL + (255,))
    d.text((44, 42), text, font=f, fill=(255, 255, 255, 255), anchor="lm")
    return im


def _window_parts():
    sh = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(sh).rounded_rectangle((WX, WY + 26, WX + WW, WY + WH + 26), 22, fill=(0, 0, 20, 170))
    sh = sh.filter(ImageFilter.GaussianBlur(34))
    rim = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(rim).rounded_rectangle((WX - 1, WY - 1, WX + WW, WY + WH), 19, outline=(255, 255, 255, 60), width=2)
    mask = Image.new("L", (WW, WH), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, WW - 1, WH - 1), 18, fill=255)
    return sh, rim, mask


SHADOW, RIM, MASK = _window_parts()


@functools.lru_cache(maxsize=8)
def header(i):
    s = SECTIONS[i].s

    def draw(d):
        d.text((WX, 98), s["num"], font=F["num"], fill=SKY + (255,), anchor="ls")
        x = WX + F["num"].getbbox(s["num"])[2] + 22
        d.text((x, 96), s["title"], font=F["title"], fill=(255, 255, 255, 255), anchor="ls")
        tx = x + F["title"].getbbox(s["title"])[2] + 26
        d._image.alpha_composite(chip(s["tag"]), (int(tx), 56))
        name = "PS Upgrade Analyzer"
        d.text((WX + WW, 94), name, font=F["mark"], fill=(255, 255, 255, 235), anchor="rs")
        mx = WX + WW - F["mark"].getbbox(name)[2] - 62
        d._image.alpha_composite(mark(48), (int(mx), 54))
    return layer(draw)


# ------------------------------------------------------------------ the terminal
TB = 46                       # tab bar
BW, BH = WW, WH - TB          # body, at 1x
SS = 2                        # drawn at 2x, then the camera scales it into the window
MONO, MONOB = font("consola.ttf", 21 * SS), font("consolab.ttf", 21 * SS)
CW = MONO.getlength("M")
LH = 29 * SS
PADX, PADY = 22 * SS, 16 * SS
COLS = int((BW * SS - 2 * PADX) // CW)
ROWS = int((BH * SS - 2 * PADY) // LH)
TERM_BG = (12, 16, 27)

C_DIM, C_DIM2, C_TEAL, C_GREEN, C_AMBER, C_PROMPT, C_IN, C_SHELL = (
    (78, 92, 120), (118, 132, 158), (94, 226, 200), (134, 239, 172), (251, 191, 36), (125, 211, 252), (253, 230, 138), (190, 198, 214))
RULES = [
    (r"^\s+PeopleSoft Upgrade Impact Analyzer", C_TEAL, True),
    (r"^\s+(Objects analyzed|Your customized objects)", INK, True),
    (r"^\s+No investigation needed", C_GREEN, True),
    (r"^\s+Needs investigation", C_AMBER, True),
    (r"^\s+(no retrofit|simple retrofit)", C_GREEN, False),
    (r"^\s{4}(conflict not resolved|Oracle deletes|your change uses)", C_AMBER, False),
    (r"^\s+LLM ", C_PROMPT, False),
    (r"^\s+Not cached", C_PROMPT, False),
    (r"^\s+Send to the LLM", C_PROMPT, True),
    (r"^\s+Not sent", C_AMBER, False),
    (r"^\s+Report :", C_GREEN, False),
    (r"^\s+Read HCM", C_GREEN, False),
    (r"^\s+(Reading|Scanning|\d+ instances)", C_DIM2, False),
    (r"^\s+(Usage:|Custom objects referencing)", C_DIM2, False),
    (r"^PS C:", C_SHELL, False),
    # the hand-off: PowerShell over the run folder
    (r"^(<<<<<<<|\|{7}|={7}|>{7})", C_AMBER, True),
    (r"^(Count Name|object\s+what_to_do)", INK, True),
    (r"^\s+\d+ investigate", C_AMBER, False),
    (r"^\s+\d+ (simple|no) retrofit", C_GREEN, False),
    (r"^[A-Z_.]+\s+(conflict not resolved|Oracle deletes|your change uses)", C_AMBER, False),
    (r"^(impact_|manifest|_run)", C_GREEN, False),
]


def line_style(text):
    for rx, c, b in RULES:
        if re.match(rx, text):
            return c, b
    return INK, False


def term_lines(state):
    """the screen's lines, wrapped: each a list of (text, kind) runs"""
    lines, cur = [], []
    for txt, kind in state:
        parts = txt.split("\n")
        for j, p in enumerate(parts):
            if j:
                lines.append(cur)
                cur = []
            while p:
                used = sum(len(x) for x, _ in cur)
                room = COLS - used
                if room <= 0:
                    lines.append(cur)
                    cur = []
                    continue
                cur.append((p[:room], kind))
                p = p[room:]
    lines.append(cur)
    return lines


def find_line(lines, text):
    for i, ln in enumerate(lines):
        if text in "".join(x for x, _ in ln):
            return i
    return None


def draw_term(lines, top, cursor, hls, hl_a):
    """the body at 2x: lines from row `top` (fractional, for smooth scrolling), highlighted rows, and the cursor"""
    im = Image.new("RGB", (BW * SS, BH * SS), TERM_BG)
    d = ImageDraw.Draw(im, "RGBA")
    i0, fr = int(math.floor(top)), top - math.floor(top)
    for k in range(-1, ROWS + 2):
        i = i0 + k
        if i < 0 or i >= len(lines):
            continue
        y = PADY + (k - fr) * LH
        ln = lines[i]
        full = "".join(x for x, _ in ln)
        typed = any(k == "in" and len(x.strip()) > 3 for x, k in ln)  # a command line names files: mark only their output
        if hl_a > 0 and not typed and any(h in full for h in hls):
            d.rounded_rectangle((PADX - 12 * SS, y - 3 * SS, PADX + max(len(full), 30) * CW + 12 * SS, y + LH - 5 * SS), 6 * SS,
                                fill=TEAL + (int(52 * hl_a),), outline=TEAL + (int(200 * hl_a),), width=SS)
        style, bold = line_style(full)
        x = PADX
        for txt, kind in ln:
            c, f = (C_IN, MONOB) if kind == "in" else (style, MONOB if bold else MONO)
            d.text((x, y + 2 * SS), txt, font=f, fill=c)
            x += len(txt) * CW
        if cursor and i == len(lines) - 1:
            d.rectangle((x + 2, y + 4 * SS, x + CW - 2, y + LH - 6 * SS), fill=(226, 232, 244))
    return im


@functools.lru_cache(maxsize=2)
def term_chrome():
    im = Image.new("RGBA", (WW, TB), (30, 35, 48, 255))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((10, 8, 330, TB + 12), 9, fill=TERM_BG + (255,))
    d.rounded_rectangle((24, 15, 48, 37), 5, fill=(37, 99, 235, 255))
    d.text((36, 26), ">_", font=F["uis"], fill=(255, 255, 255, 255), anchor="mm")
    d.text((60, 26), "Windows PowerShell", font=F["ui"], fill=(235, 238, 245, 255), anchor="lm")
    d.text((308, 26), "\u00d7", font=F["ui"], fill=(150, 160, 180, 255), anchor="mm")
    d.text((356, 25), "+", font=F["title"].font_variant(size=26), fill=(150, 160, 180, 255), anchor="mm")
    for k, x in enumerate((WW - 150, WW - 95, WW - 40)):
        if k == 0:
            d.line((x - 8, 24, x + 8, 24), fill=(170, 178, 196, 255), width=2)
        elif k == 1:
            d.rectangle((x - 7, 17, x + 7, 31), outline=(170, 178, 196, 255), width=2)
        else:
            d.line((x - 7, 17, x + 7, 31), fill=(170, 178, 196, 255), width=2)
            d.line((x - 7, 31, x + 7, 17), fill=(170, 178, 196, 255), width=2)
    return im


def term_view(sec, o, lines):
    """camera state at o: (top row, cx, cy, w) in body coordinates, easing between focus stops"""
    follow = max(0, len(lines) - (ROWS - 3))  # keep the bottom rows clear of the step label

    def val(v):
        if v == "full":
            return (follow, BW / 2, BH / 2, BW)
        top = follow
        if "top" in v:
            i = find_line(lines, v["top"])
            top = follow if i is None else min(max(0, i - 1), max(0, len(lines) - 4))
        cx, cy, w = v.get("z", (BW / 2, BH / 2, BW))
        return (top, cx, cy, w)

    cur = val(sec.stops[0][1])
    for i, (t, v) in enumerate(sec.stops):
        if o < t:
            break
        prev = val(sec.stops[i - 1][1]) if i else val(v)
        p = ease((o - t) / 1.0)
        cur = tuple(a + (b - a) * p for a, b in zip(prev, val(v)))
    return cur


def term_screen(sec, o):
    r, v = sec.src_at(o)
    lines = term_lines(sec.ses.state(r))
    top, cx, cy, w = term_view(sec, o, lines)
    cur = None
    for b in sec.beats:
        if o >= b["o"]:
            cur = b
    hls, hl_a = (cur.get("hl", []), ease_out((o - cur["o"]) / 0.5)) if cur else ([], 0)
    blink = (o % 1.0) < 0.6
    body = draw_term(lines, top, blink, hls, hl_a)
    h = w * BH / BW
    x0, y0 = min(max(0, cx - w / 2), BW - w), min(max(0, cy - h / 2), BH - h)
    body = body.resize((BW, BH), Image.LANCZOS if w < BW - 1 else Image.BILINEAR,
                       box=(x0 * SS, y0 * SS, (x0 + w) * SS, (y0 + h) * SS), reducing_gap=2.0)
    scr = Image.new("RGBA", (WW, WH))
    scr.paste(term_chrome(), (0, 0))
    scr.paste(body, (0, TB))
    return scr, r, v


# ------------------------------------------------------------------ the report, in a browser
REP = os.path.join(D, "report")
TILE = 1000                              # css px per tile (tiles are 2x screenshots)
BTAB, BADDR = 40, 46
CVY = BTAB + BADDR
CVW, CVH = WW, WH - CVY
REPORT_W = 1480
BOXES = json.load(open(f"{REP}/boxes.json", encoding="utf-8")) if os.path.exists(f"{REP}/boxes.json") else {"height": 0, "texts": []}
REPORT_H = BOXES["height"]
NTILES = len([f for f in os.listdir(f"{REP}/tiles") if f.endswith(".png")]) if os.path.isdir(f"{REP}/tiles") else 0
STAMP = "20261210_205247"


@functools.lru_cache(maxsize=6)
def tile(k):
    return Image.open(f"{REP}/tiles/t{k:02d}.png").convert("RGB")


def _norm(s):
    return re.sub(r"\s+", " ", re.sub(r"[^\x20-\x7e]", " ", s)).strip()


def find_box(text, near_y):
    """the element showing `text` (exact text first, else the smallest containing it) nearest near_y"""
    want = _norm(text)
    hits = [t for t in BOXES["texts"] if _norm(t["text"]) == want] or \
           [t for t in BOXES["texts"] if want in _norm(t["text"])]
    if not hits:
        return None
    best = min(hits, key=lambda t: (abs(t["y"] - near_y) // 300, t["w"] * t["h"]))
    return (best["x"], best["y"], best["x"] + best["w"], best["y"] + best["h"])


@functools.lru_cache(maxsize=2)
def browser_chrome():
    im = Image.new("RGBA", (WW, CVY), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, WW, BTAB), fill=(222, 226, 232, 255))
    d.rounded_rectangle((12, 7, 330, BTAB + 10), 9, fill=(255, 255, 255, 255))
    d.rounded_rectangle((26, 15, 46, 33), 4, fill=TEAL + (255,))
    d.text((56, 24), "Upgrade impact analysis", font=F["uis"], fill=(40, 44, 52, 255), anchor="lm")
    d.text((310, 23), "\u00d7", font=F["ui"], fill=(110, 116, 128, 255), anchor="mm")
    for k, x in enumerate((WW - 150, WW - 95, WW - 40)):
        cc = (90, 96, 108, 255)
        if k == 0:
            d.line((x - 8, 20, x + 8, 20), fill=cc, width=2)
        elif k == 1:
            d.rectangle((x - 7, 13, x + 7, 27), outline=cc, width=2)
        else:
            d.line((x - 7, 13, x + 7, 27), fill=cc, width=2)
            d.line((x - 7, 27, x + 7, 13), fill=cc, width=2)
    d.rectangle((0, BTAB, WW, CVY), fill=(255, 255, 255, 255))
    d.line((0, CVY - 1, WW, CVY - 1), fill=(218, 222, 228, 255))
    for k, g in enumerate(("\u2190", "\u2192", "\u21bb")):
        d.text((30 + k * 40, BTAB + 23), g, font=F["ui"], fill=(110, 116, 128, 255), anchor="mm")
    d.rounded_rectangle((150, BTAB + 8, WW - 120, CVY - 8), 15, fill=(241, 243, 246, 255))
    url = f"file:///C:/Velu/2026/2Peopelsoft-AI-Upgrade-Analyzer/output/upgrade_impact/{STAMP}/impact_report.html"
    d.text((176, BTAB + 23), url, font=F["uis"], fill=(60, 64, 72, 255), anchor="lm")
    return im


def web_canvas(cx, cy, w, marks, mark_a):
    s = CVW / w
    h = CVH / s
    cv = Image.new("RGB", (CVW, CVH), (255, 255, 255))
    d = ImageDraw.Draw(cv, "RGBA")
    top = cy - h / 2
    for k in range(max(0, int(top // TILE)), NTILES):
        ty = k * TILE
        if ty > cy + h / 2:
            break
        im = tile(k)
        th = im.size[1] / 2
        X0, Y0 = (0 - cx) * s + CVW / 2, (ty - cy) * s + CVH / 2
        X1, Y1 = X0 + REPORT_W * s, Y0 + th * s
        cx0, cy0, cx1, cy1 = max(0, X0), max(0, Y0), min(CVW, X1), min(CVH, Y1)
        if cx1 - cx0 < 1 or cy1 - cy0 < 1:
            continue
        kk = 2 / s
        box = ((cx0 - X0) * kk, (cy0 - Y0) * kk, (cx1 - X0) * kk, (cy1 - Y0) * kk)
        X, Y = int(round(cx0)), int(round(cy0))
        piece = im.resize((int(round(cx1)) - X, int(round(cy1)) - Y), Image.BICUBIC, box=box, reducing_gap=2.0)
        cv.paste(piece, (X, Y))
    if mark_a > 0:
        for (x0, y0, x1, y1) in marks:
            a0, b0 = (x0 - cx) * s + CVW / 2, (y0 - cy) * s + CVH / 2
            a1, b1 = (x1 - cx) * s + CVW / 2, (y1 - cy) * s + CVH / 2
            pad = 4 * s
            d.rounded_rectangle((a0 - pad, b0 - pad, a1 + pad, b1 + pad), max(3, int(5 * s)), fill=TEAL + (int(46 * mark_a),),
                                outline=(16, 150, 132, int(235 * mark_a)), width=max(2, int(2 * s)))
    return cv


def web_val(v):
    w = v["w"]
    return (v.get("x", REPORT_W / 2), v["y"], w)


def web_screen(sec, o):
    cur = web_val(sec.stops[0][1])
    active, at = sec.stops[0], sec.stops[0][0]
    for i, (t, v) in enumerate(sec.stops):
        if o < t:
            break
        prev = web_val(sec.stops[i - 1][1]) if i else web_val(v)
        tr = v.get("tr", 1.0)
        p = ease((o - t) / tr)
        cur = tuple(a + (b - a) * p for a, b in zip(prev, web_val(v)))
        active, at = (t, v), t + tr
    cx, cy, w = cur
    v = active[1]
    marks = [b for m in v.get("mark", []) for b in [find_box(m, v["y"])] if b]
    mark_a = ease_out((o - at) / 0.5) if marks else 0
    scr = Image.new("RGBA", (WW, WH), (255, 255, 255, 255))
    scr.paste(web_canvas(cx, cy, w, marks, mark_a), (0, CVY))
    scr.alpha_composite(browser_chrome())
    # a thin scrollbar: where we are in the report
    d = ImageDraw.Draw(scr)
    h = CVH * w / CVW
    y0 = CVY + 4 + (cy - h / 2) / REPORT_H * (CVH - 8)
    y1 = CVY + 4 + (cy + h / 2) / REPORT_H * (CVH - 8)
    d.rounded_rectangle((WW - 9, max(CVY + 4, y0), WW - 4, min(WH - 4, max(y1, y0 + 24))), 3, fill=(160, 166, 178, 255))
    return scr


# ------------------------------------------------------------------ frames
def section_frame(i, o):
    sec = SECTIONS[i]
    img = bg_at(o)
    a = min(ease_out(o / FADE_IN), ease((sec.dur - o) / FADE_OUT))
    win = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    win.alpha_composite(SHADOW)
    if sec.kind == "term":
        scr, r, v = term_screen(sec, o)
    else:
        scr, r, v = web_screen(sec, o), 0, 1.0
    win.paste(scr.convert("RGB"), (WX, WY), MASK)
    win.alpha_composite(RIM)
    if sec.kind == "term":
        top = WY + TB + 22
        win.alpha_composite(clock_chip(r), (WX + WW - 196 - 28, top))
        if v >= 1.5:
            win.alpha_composite(speed_badge(v), (WX + WW - 196 - 28 - 170 - 14, top))
    cur = None
    for b in sec.beats:
        if o >= b["o"] - 0.1:
            cur = b
    if cur:
        lab = label_card(cur["label"])
        p = ease_out((o - cur["o"] + 0.1) / 0.5)
        win.alpha_composite(with_alpha(lab, p), (WX + 30 + int(-26 * (1 - p)), WY + WH - 30 - 84))
    img.alpha_composite(with_alpha(win, a), (0, int(24 * (1 - ease_out(o / 0.6)))))
    img.alpha_composite(with_alpha(header(i), a))
    return img.convert("RGB")


CAPS = [("01", "Three-way compare", "Delivered \u00b7 yours \u00b7 base"), ("02", "Three clear outcomes", "Each with its reason"),
        ("03", "AI for real conflicts", "Optional \u00b7 checked before use")]


def intro_frame(t):
    img = bg_at(t)
    b = {x["id"]: x for x in INTRO_BEATS}
    slide(img, layer(lambda d: d._image.alpha_composite(mark(130), (160, 150))), t, 0.2, dy=0, dx=-30)
    slide(img, layer(lambda d: d.text((160, 345), "Introducing", font=F["kick"], fill=SKY + (255,), anchor="ls")), t, 0.45)
    slide(img, layer(lambda d: d.text((152, 482), "PS Upgrade", font=F["wm"], fill=(255, 255, 255, 255), anchor="ls")), t, 0.6)
    slide(img, layer(lambda d: d.text((152, 620), "Analyzer", font=F["wm"], fill=(255, 255, 255, 255), anchor="ls")), t, 0.72)
    slide(img, layer(lambda d: d.text((160, 698), "Retrofit Oracle updates with confidence", font=F["sub"], fill=INK + (255,), anchor="ls")), t, 0.95)
    slide(img, layer(lambda d: d.rounded_rectangle((160, 730, 290, 736), 3, fill=TEAL + (255,))), t, 1.15, dy=0, dx=-40)

    def sketch(d):
        # three versions flowing into one verdict
        x, y = 1110, 150
        cols = [("Delivered", (96, 165, 250)), ("Yours", (251, 191, 36)), ("Base", (148, 163, 184))]
        for k, (nm, col) in enumerate(cols):
            yy = y + k * 112
            d.rounded_rectangle((x, yy, x + 300, yy + 88), 14, fill=(255, 255, 255, 242))
            d.rounded_rectangle((x, yy, x + 10, yy + 88), 5, fill=col + (255,))
            d.text((x + 30, yy + 28), nm, font=F["smallb"], fill=(30, 41, 59, 255), anchor="lm")
            for j, ww in enumerate((200, 150)):
                d.rounded_rectangle((x + 30, yy + 52 + j * 16, x + 30 + ww, yy + 60 + j * 16), 4, fill=(203, 213, 225, 255))
            d.line((x + 300, yy + 44, x + 380, y + 156), fill=(255, 255, 255, 150), width=3)
        vx, vy = x + 380, y + 40
        d.rounded_rectangle((vx, vy, vx + 300, vy + 232), 16, fill=(10, 18, 40, 230), outline=(255, 255, 255, 50), width=2)
        rows = [("No retrofit", (52, 211, 153)), ("Simple retrofit", TEAL), ("Investigate", (248, 113, 113))]
        for k, (nm, col) in enumerate(rows):
            yy = vy + 48 + k * 64
            d.ellipse((vx + 26, yy - 9, vx + 44, yy + 9), fill=col + (255,))
            d.text((vx + 58, yy), nm, font=F["card"], fill=(255, 255, 255, 255), anchor="lm")
    slide(img, layer(sketch), t, b["i2"]["o"] + 0.2, dy=40, dur=0.8)

    for i, (n, c, sub) in enumerate(CAPS):
        def card(d, i=i, n=n, c=c, sub=sub):
            x = 160 + i * 470
            d.rounded_rectangle((x, 800, x + 446, 960), 18, fill=(10, 18, 40, 190), outline=(255, 255, 255, 40), width=2)
            d.text((x + 28, 846), n, font=F["cardn"], fill=SKY + (255,), anchor="lm")
            d.text((x + 28, 896), c, font=F["card"], fill=(255, 255, 255, 255), anchor="lm")
            d.text((x + 28, 934), sub, font=F["tiny"], fill=MUTED + (255,), anchor="lm")
        at = b["i2"]["o"] + 1.2 + i * 1.6 if i < 2 else b["i2"]["o"] + 7.5
        slide(img, layer(card), t, at)
    fo = ease((INTRO_DUR - t) / 0.5)
    if fo < 1:
        img = Image.blend(bg_at(t), img, fo)
    return img.convert("RGB")


def outro_frame(t):
    img = bg_at(t + 400)
    b = {x["id"]: x for x in OUTRO_BEATS}
    slide(img, layer(lambda d: d._image.alpha_composite(mark(120), (160, 150))), t, 0.1, dy=0, dx=-30)
    slide(img, layer(lambda d: d.text((152, 420), "PS Upgrade Analyzer", font=F["wm2"], fill=(255, 255, 255, 255), anchor="ls")), t, 0.3)
    slide(img, layer(lambda d: d.text((160, 498), "Retrofit Oracle updates with confidence", font=F["sub"], fill=INK + (255,), anchor="ls")), t, 0.5)
    lines = [("A true three-way compare", 0.1), ("A clear answer for every object, with its reason", 0.28), ("AI only for real conflicts, checked", 0.6)]
    for i, (txt, f) in enumerate(lines):
        def row(d, i=i, txt=txt):
            y = 620 + i * 76
            d.ellipse((164, y - 18, 200, y + 18), fill=(52, 211, 153, 60))
            d.line((172, y, 180, y + 8, 193, y - 8), fill=(52, 211, 153, 255), width=5)
            d.text((222, y), txt, font=F["check"], fill=(255, 255, 255, 255), anchor="lm")
        slide(img, layer(row), t, b["o1"]["o"] + b["o1"]["dur"] * f, dx=-30, dy=0)

    def brd(d):
        d.rounded_rectangle((160, 846, 1000, 902), 28, fill=(255, 255, 255, 26), outline=TEAL + (200,), width=2)
        d.text((190, 874), "+  Ripple effects: custom objects elsewhere that use what Oracle changed", font=F["tiny"], fill=(255, 255, 255, 255), anchor="lm")
    slide(img, layer(brd), t, b["o2"]["o"] + 0.2)

    def studio(d):
        d._image.alpha_composite(studio_logo(46), (160, 950))
        d.text((222, 973), "Part of PeopleSoft AI Studio", font=F["smallb"], fill=INK + (255,), anchor="lm")
    slide(img, layer(studio), t, b["o2"]["o"] + b["o2"]["dur"] * 0.6)
    fo = ease((OUTRO_DUR - t) / 1.2)
    if fo < 1:
        img = Image.blend(Image.new("RGBA", (W, H), NAVY + (255,)), img, fo)
    return img.convert("RGB")


# ------------------------------------------------------------------ render
ENC = ["-c:v", "libx264", "-preset", "medium", "-crf", "19", "-pix_fmt", "yuv420p", "-r", str(FPS), "-an"]


def jobs():
    """the parts, with long sections split in chunks so the pool stays busy"""
    ps, _ = parts()
    out = []
    for kind, i, start, dur in ps:
        if kind != "section":
            out.append((kind, i, 0.0, dur, f"{kind}{i}"))
            continue
        n = int(round(dur * FPS))
        step = 20 * FPS
        for k, f0 in enumerate(range(0, n, step)):
            out.append((kind, i, f0 / FPS, min(step, n - f0) / FPS, f"section{i}_{k:02d}"))
    return out


def render_part(job):
    kind, i, o0, dur, name = job
    path = os.path.join(OUT, "parts", f"{name}.mp4")
    enc = subprocess.Popen([FF, "-hide_banner", "-loglevel", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                            "-r", str(FPS), "-i", "-", *ENC, path], stdin=subprocess.PIPE)
    n = int(round(dur * FPS))
    f0 = int(round(o0 * FPS))
    for f in range(n):
        t = (f0 + f) / FPS
        im = section_frame(i, t) if kind == "section" else (intro_frame if kind == "intro" else outro_frame)(t)
        enc.stdin.write(im.tobytes())
    enc.stdin.close()
    enc.wait()
    return path


def all_beats():
    ps, total = parts()
    out = []
    for kind, i, start, dur in ps:
        bs = INTRO_BEATS if kind == "intro" else OUTRO_BEATS if kind == "outro" else SECTIONS[i].beats
        out += [{**b, "g": start + b["o"]} for b in bs]
    return out, total


def ts(x):
    ms = int(round(x * 1000))
    return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d}.{ms % 1000:03d}"


def mix(total):
    beats, _ = all_beats()
    n = int(total * SR) + SR
    voice, active = np.zeros(n, np.float32), np.zeros(n, np.float32)
    cues = []
    for b in beats:
        a, sr = sf.read(f"{D}/audio/{b['id']}.wav", dtype="float32")
        assert sr == SR
        i = int(b["g"] * SR)
        voice[i:i + len(a)] += a[: n - i]
        active[i:i + len(a)] = 1
        parts_ = [p for p in re.split(r"(?<=[.,:;?!])\s+", b["text"]) if p]
        lines, cur = [], ""
        for p in parts_:
            if cur and len(cur) + len(p) > 70:
                lines.append(cur)
                cur = p
            else:
                cur = f"{cur} {p}".strip()
        if cur:
            lines.append(cur)
        tot, t = sum(len(x) for x in lines), b["g"]
        for x in lines:
            d = b["dur"] * len(x) / tot
            cues.append((t, t + d, x))
            t += d
    rms = np.sqrt(np.mean(voice[active > 0] ** 2))
    voice *= 0.115 / max(rms, 1e-6)
    k = int(0.4 * SR)
    act = np.clip(np.convolve(active, np.ones(k, np.float32) / k, "same") * 1.5, 0, 1)
    gain = (10 ** ((-17 - 11 * act) / 20)).astype(np.float32)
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
    sf.write(f"{OUT}/mix.wav", out[: int(total * SR)], SR, subtype="PCM_16")
    with open(f"{OUT}/captions.vtt", "w", encoding="utf8") as f:
        f.write("WEBVTT\n\n")
        for i, (a, b, x) in enumerate(cues, 1):
            f.write(f"{i}\n{ts(a)} --> {ts(b)}\n{x}\n\n")


def plan():
    ps, total = parts()
    for kind, i, start, dur in ps:
        print(f"{kind:8s} {i}  {start:7.1f}  {dur:6.1f} s")
        if kind == "section":
            sec = SECTIONS[i]
            if sec.kind == "term":
                print(f"           play {sec.play:.1f} s of {sec.end:.1f} s session; rows {ROWS} cols {COLS}")
            for b in sec.beats:
                flag = f"  LATE {b['late']:.1f}s" if b["late"] > 0.6 else ""
                print(f"           {b['id']} at {b['o']:6.1f} (g {start + b['o']:6.1f}) for {b['dur']:4.1f}  {b['label']}{flag}")
    print(f"total {total:.1f} s ({int(total // 60)}:{int(total % 60):02d})")


def preview(times):
    ps, _ = parts()
    os.makedirs(OUT, exist_ok=True)
    for t in times:
        for kind, i, start, dur in ps:
            if start <= t < start + dur:
                o = t - start
                im = section_frame(i, o) if kind == "section" else (intro_frame if kind == "intro" else outro_frame)(o)
                im.save(f"{OUT}/preview-{t:g}.jpg", quality=88)
                print("preview", t, kind, i, round(o, 2))


def render():
    _, total = parts()
    js = jobs()
    os.makedirs(os.path.join(OUT, "parts"), exist_ok=True)
    with Pool(6) as pool:
        files = pool.map(render_part, js, chunksize=1)
    with open(f"{OUT}/parts.txt", "w") as f:
        f.writelines(f"file '{p.replace(os.sep, '/')}'\n" for p in files)
    subprocess.run([FF, "-hide_banner", "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{OUT}/parts.txt",
                    "-c", "copy", f"{OUT}/silent.mp4"], check=True)
    mix(total)
    final = os.path.join(PUBLIC, f"{script['output']}.mp4")
    subprocess.run([FF, "-hide_banner", "-loglevel", "error", "-y", "-i", f"{OUT}/silent.mp4", "-i", f"{OUT}/mix.wav",
                    "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-c:a", "aac",
                    "-b:a", "160k", "-ar", "48000", "-shortest", "-movflags", "+faststart", final], check=True)
    import shutil
    shutil.copyfile(f"{OUT}/captions.vtt", os.path.join(PUBLIC, f"{script['output']}.vtt"))
    print(f"-> {final}  {total:.1f} s")


if __name__ == "__main__":
    a = sys.argv[1:]
    if "--plan" in a:
        plan()
    elif "--preview" in a:
        preview([float(x) for x in a[a.index("--preview") + 1].split(",")])
    elif "--render" in a:
        render()
    else:
        print(__doc__)
