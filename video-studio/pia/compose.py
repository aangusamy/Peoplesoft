"""Pia demo video, in the look of the PSiQ / PSX Mobile / Upgrade Analyzer videos: the blue gradient, the live
recordings in a floating window with a header and a label per step, long waits sped up (with a speed badge), the
camera moving in on Pia's panel, the Kokoro voice (af_heart) and the same generated music, ducked under the voice.

Recordings: clips/<name>.mp4 + .json (live.mjs records, frames.py draws the browser and the cursor), 2460 x 1330.

script.json, per section:
  speed    [from, to, factor]          times are seconds, or "@mark|offset" from clips/<name>.json
  focus    [at, view]                  at: a time, or "b:<beat id>|offset" (when that line starts); view: a name in VIEWS
  beats    at, label, text (caption), say (spoken, optional), wait (hold the screen here until the line is spoken)
  overlay  an image over the window, from / to, box [x, y, width] in output pixels
If a line runs past the moment its beat points at, the screen is held just before that moment until the voice gets there.

usage:
  python compose.py --plan                 timings, and any narration that runs into the next line
  python compose.py --preview 12,40,95     stills at these output times -> out/preview-<t>.jpg
  python compose.py --render               the video -> ../../public/videos/pia-demo.mp4 (+ .vtt)
"""
import functools
import json
import math
import os
import re
import shutil
import subprocess
import sys
from multiprocessing import Pool

import numpy as np
import soundfile as sf
from PIL import Image, ImageDraw, ImageFilter, ImageFont

D = os.path.dirname(os.path.abspath(__file__))
STUDIO = os.path.dirname(D)
sys.path.insert(0, STUDIO)
from mix import music  # noqa: E402  the same music bed as the other videos

FF = r"C:\Users\arumu\AppData\Local\Programs\Python\Python311\Lib\site-packages\imageio_ffmpeg\binaries\ffmpeg-win-x86_64-v7.1.exe"
PUBLIC = os.path.join(STUDIO, "..", "public", "videos")
OUT = os.path.join(D, "out")
FPS, W, H, SR = 30, 1920, 1080, 24000
SW, SH = 2460, 1330  # the recordings
WX, WY, WW, WH = 140, 170, 1640, 886  # the floating window
FADE_IN, FADE_OUT, GAP = 0.45, 0.35, 0.35

NAVY, DEEP, BLUE, SKY, INK, MUTED = (8, 20, 52), (14, 38, 102), (21, 87, 214), (96, 165, 250), (226, 232, 244), (160, 176, 206)
INDIGO, CYAN, VIOLET = (79, 70, 229), (14, 165, 233), (167, 139, 250)  # Pia's avatar gradient, and its colour on the site

FONTS = "C:/Windows/Fonts/"
font = lambda n, s: ImageFont.truetype(FONTS + n, s)
F = {
    "wm": font("segoeuib.ttf", 190), "kick": font("seguisb.ttf", 40), "sub": font("segoeuisl.ttf", 54),
    "num": font("segoeuil.ttf", 64), "title": font("seguisb.ttf", 50), "chip": font("seguisb.ttf", 24), "label": font("seguisb.ttf", 34),
    "small": font("segoeui.ttf", 26), "smallb": font("seguisb.ttf", 28), "card": font("seguisb.ttf", 27), "cardn": font("segoeuil.ttf", 36),
    "check": font("seguisb.ttf", 38), "mark": font("segoeuib.ttf", 44), "ui": font("segoeui.ttf", 21), "uib": font("seguisb.ttf", 21),
}

script = json.load(open(f"{D}/script.json", encoding="utf8"))
durs = {k: v["dur"] for k, v in json.load(open(f"{D}/audio/durations.json")).items()}


def ease(p):
    p = min(1.0, max(0.0, p))
    return 4 * p * p * p if p < 0.5 else 1 - (-2 * p + 2) ** 3 / 2


def ease_out(p):
    p = min(1.0, max(0.0, p))
    return 1 - (1 - p) ** 3


# ------------------------------------------------------------------ timing
class Section:
    """a recording, with stretches played faster, holds where the voice needs time, and the narration placed on it"""

    def __init__(self, s):
        self.s = s
        self.src = os.path.join(D, "clips", f"{s['clip']}.mp4")
        meta = json.load(open(os.path.join(D, "clips", f"{s['clip']}.json")))
        self.marks = meta["marks"]
        res = self.resolve
        self.end = min(float(s.get("end", meta["dur"])), meta["dur"] - 0.05)
        self.pieces, r = [], 0.0
        for a, b, v in sorted((res(a), res(b), v) for a, b, v in s.get("speed", [])):
            a, b = max(a, r), min(b, self.end)
            if b <= a:
                continue
            if a > r:
                self.pieces.append((r, a, 1.0))
            self.pieces.append((a, b, v))
            r = b
        if r < self.end:
            self.pieces.append((r, self.end, 1.0))
        self.holds = []
        self.beats, t, prev = [], 0.0, None
        for b in s["beats"]:
            src = res(b["at"])
            want = self.out_of(src)
            at = max(want, t + GAP if self.beats else 0.25)
            if at > want + 0.05 and src != prev and src > 0:
                # something new is about to appear: hold the screen just before it, until the voice is ready for it
                self.holds.append((src - 0.001, at - want))
                want = at
            self.beats.append({**b, "src": src, "o": at, "late": at - want, "dur": durs[b["id"]]})
            t = at + durs[b["id"]]
            if b.get("wait"):
                h = res(b["wait"])
                need = t + GAP - self.out_of(h + 1e-6)
                if need > 0:
                    self.holds.append((h, need))
            prev = src
        self.play = self.out_of(self.end)
        self.dur = max(self.play, t + 1.2)
        self.stops = [(self.when(at), v) for at, v in s["focus"]]
        self.overlays = [{**ov, "t0": self.when(ov["from"]), "t1": self.when(ov["to"])} for ov in s.get("overlay", [])]

    def resolve(self, x):
        if isinstance(x, str) and x.startswith("@"):
            m, _, off = x[1:].partition("|")
            return self.marks[m] + (float(off) if off else 0.0)
        return float(x)

    def when(self, x):
        """output time of a focus/overlay point: a recording time, or a beat's start"""
        if isinstance(x, str) and x.startswith("b:"):
            bid, _, off = x[2:].partition("|")
            return next(b["o"] for b in self.beats if b["id"] == bid) + (float(off) if off else 0.0)
        return self.out_of(self.resolve(x))

    def out_of(self, r):
        o = sum(d for h, d in self.holds if h < r)
        for a, b, v in self.pieces:
            if r <= a:
                break
            o += (min(r, b) - a) / v
        return o

    def timeline(self):
        """pieces split at the holds: (a, b, v) and, for a hold, (h, h, None, d)"""
        out = []
        for a, b, v in self.pieces:
            for h, d in sorted(self.holds):
                if a <= h < b:
                    if h > a:
                        out.append((a, h, v))
                    out.append((h, h, None, d))
                    a = h
            out.append((a, b, v))
        return out

    def src_at(self, o):
        """recording time and speed at output time o (holds the last frame past the end)"""
        t = 0.0
        for p in self.timeline():
            if p[2] is None:
                if o < t + p[3]:
                    return p[0], 1.0
                t += p[3]
                continue
            a, b, v = p
            d = (b - a) / v
            if o < t + d:
                return a + (o - t) * v, v
            t += d
        return self.end, 1.0


def card_beats(part, lead=0.9):
    out, t = [], lead
    for b in script[part]["beats"]:
        out.append({**b, "o": t, "dur": durs[b["id"]]})
        t += durs[b["id"]] + 0.55
    return out, t + 1.2


SECTIONS = [Section(s) for s in script["sections"]]
INTRO_BEATS, INTRO_DUR = card_beats("intro", 1.3)
OUTRO_BEATS, OUTRO_DUR = card_beats("outro", 0.8)
OUTRO_DUR += 1.5


def parts():
    out, t = [("intro", 0, 0.0, INTRO_DUR)], INTRO_DUR
    for i, s in enumerate(SECTIONS):
        out.append(("section", i, t, s.dur))
        t += s.dur
    out.append(("outro", 0, t, OUTRO_DUR))
    return out, t + OUTRO_DUR


# ------------------------------------------------------------------ the camera: where it looks in the recording
VIEWS = {
    # centre x, centre y, width, in recording pixels (2460 x 1330); the height follows the window's shape
    "full": (1230, 665, 2460),
    "top": (1710, 520, 1500), "mid": (1710, 700, 1500), "bot": (1710, 925, 1500),
    "table": (1800, 620, 1320),     # s2: the review table, with the flagged role
    "runsteps": (1710, 760, 1500),  # s3: the start card, its inputs and steps
    "code": (1780, 640, 1360),      # s4: the suggested code
    "card": (1710, 990, 1500),      # s5: the approve-the-save card
    "answer": (1710, 760, 1500), "answer2": (1710, 830, 1500), "chart": (1710, 600, 1500),  # s6
    "menu": (1660, 760, 1400),      # s7: the Features menu
    "cost": (650, 1050, 1300),      # s7: cost by feature
    "log": (700, 960, 1400),        # s7: the audit log
}


def view(name):
    cx, cy, w = VIEWS[name]
    h = w * SH / SW
    return (min(max(0, cx - w / 2), SW - w), min(max(0, cy - h / 2), SH - h), w)


def camera(sec, o):
    """the part of the recording in the window at output time o, easing from one view to the next"""
    stops = [(t, view(n)) for t, n in sec.stops]
    cur = stops[0][1]
    for i, (t, v) in enumerate(stops):
        if o < t:
            break
        prev = stops[i - 1][1] if i else v
        p = ease((o - t) / 1.0)
        cur = tuple(a + (b - a) * p for a, b in zip(prev, v))
    x0, y0, w = cur
    return x0, y0, w, w * SH / SW


# ------------------------------------------------------------------ drawing
def gradient_bg(t=0.0):
    """navy to deep blue to blue, with a slow violet glow"""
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
    """Pia's avatar: an indigo-to-sky circle with a soft highlight, two white eyes and a smile"""
    s = size * 4
    yy, xx = np.mgrid[0:s, 0:s].astype(np.float32) / s
    u = np.clip((xx + yy) / 2, 0, 1)[..., None]
    col = np.array(INDIGO, np.float32) * (1 - u) + np.array(CYAN, np.float32) * u
    hl = np.exp(-(((xx - 0.32) / 0.32) ** 2 + ((yy - 0.26) / 0.26) ** 2))[..., None]
    col = col + hl * 70
    rgba = np.dstack([np.clip(col, 0, 255), np.full((s, s), 255, np.float32)]).astype(np.uint8)
    im = Image.fromarray(rgba, "RGBA")
    m = Image.new("L", (s, s), 0)
    ImageDraw.Draw(m).ellipse((0, 0, s - 1, s - 1), fill=255)
    im.putalpha(m)
    d = ImageDraw.Draw(im)
    wc = (255, 255, 255, 255)
    for ex in (0.36, 0.64):
        d.rounded_rectangle((s * (ex - 0.05), s * 0.33, s * (ex + 0.05), s * 0.52), int(s * 0.05), fill=wc)
    d.arc((s * 0.32, s * 0.40, s * 0.68, s * 0.72), 25, 155, fill=wc, width=int(s * 0.055))
    return im.resize((size, size), Image.LANCZOS)


@functools.lru_cache(maxsize=4)
def studio_logo(size):
    s = size * 4
    im = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    u = s / 26
    d.rounded_rectangle((0, 0, s - 1, s - 1), int(5 * u), fill=(35, 80, 216, 255))
    for y, w, a in ((7, 14, 255), (11.7, 9, 190), (16.4, 11.5, 128)):
        d.rounded_rectangle((6 * u, y * u, (6 + w) * u, (y + 2.6) * u), int(1.3 * u), fill=(255, 255, 255, a))
    return im.resize((size, size), Image.LANCZOS)


@functools.lru_cache(maxsize=16)
def speed_badge(v):
    txt = f"{v:g}\u00d7"
    w = 170 if v < 10 else 190
    im = Image.new("RGBA", (w, 64), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, w - 1, 63), 32, fill=(10, 18, 40, 210))
    for i in range(2):
        x = 26 + i * 22
        d.polygon([(x, 18), (x, 46), (x + 20, 32)], fill=SKY + (255,))
    d.text((112 + (w - 170) / 2, 32), txt, font=F["smallb"], fill=(255, 255, 255, 255), anchor="mm")
    return im


@functools.lru_cache(maxsize=64)
def label_card(text):
    f = F["label"]
    w = int(f.getbbox(text)[2]) + 76
    im = Image.new("RGBA", (w, 84), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, w - 1, 83), 18, fill=(10, 18, 40, 226))
    d.rounded_rectangle((20, 20, 26, 63), 3, fill=VIOLET + (255,))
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


@functools.lru_cache(maxsize=16)
def header(i):
    s = SECTIONS[i].s

    def draw(d):
        d.text((WX, 98), s["num"], font=F["num"], fill=SKY + (255,), anchor="ls")
        x = WX + F["num"].getbbox(s["num"])[2] + 22
        d.text((x, 96), s["title"], font=F["title"], fill=(255, 255, 255, 255), anchor="ls")
        tx = x + F["title"].getbbox(s["title"])[2] + 26
        d._image.alpha_composite(chip(s["tag"]), (int(tx), 56))
        d.text((WX + WW, 96), "Pia", font=F["mark"], fill=(255, 255, 255, 235), anchor="rs")
        mx = WX + WW - F["mark"].getbbox("Pia")[2] - 66
        d._image.alpha_composite(mark(52), (int(mx), 50))
    return layer(draw)


@functools.lru_cache(maxsize=8)
def overlay_img(path, crop, width):
    """a document, as a sheet of paper with a shadow"""
    im = Image.open(os.path.join(D, path)).convert("RGB").crop(crop)
    h = int(im.height * width / im.width)
    im = im.resize((width, h), Image.LANCZOS)
    pad = 18
    card = Image.new("RGBA", (width + 2 * pad + 60, h + 2 * pad + 60), (0, 0, 0, 0))
    ImageDraw.Draw(card).rounded_rectangle((30, 44, 30 + width + 2 * pad, 44 + h + 2 * pad), 14, fill=(0, 0, 20, 150))
    card = card.filter(ImageFilter.GaussianBlur(16))
    ImageDraw.Draw(card).rounded_rectangle((30, 30, 30 + width + 2 * pad, 30 + h + 2 * pad), 14, fill=(255, 255, 255, 255))
    card.paste(im, (30 + pad, 30 + pad))
    return card


# ------------------------------------------------------------------ frames
def section_frame(i, o, rec):
    """one frame of section i at output time o; rec is the recording frame (PIL RGB, SW x SH) at that moment"""
    sec = SECTIONS[i]
    img = bg_at(o)
    a = min(ease_out(o / FADE_IN), ease((sec.dur - o) / FADE_OUT))
    win = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    win.alpha_composite(SHADOW)
    x0, y0, w, h = camera(sec, o)
    shot = rec.resize((WW, WH), Image.BICUBIC, box=(x0, y0, x0 + w, y0 + h), reducing_gap=2.0)
    win.paste(shot, (WX, WY), MASK)
    win.alpha_composite(RIM)
    for ov in sec.overlays:
        p = min(ease_out((o - ov["t0"]) / 0.6), ease((ov["t1"] - o) / 0.45))
        if p > 0:
            card = overlay_img(ov["img"], tuple(ov["crop"]), ov["box"][2])
            win.alpha_composite(with_alpha(card, p), (int(ov["box"][0] - 30), int(ov["box"][1] - 30 + 30 * (1 - p))))
    cur = None
    for b in sec.beats:
        if o >= b["o"] - 0.1:
            cur = b
    if cur:
        lab = label_card(cur["label"])
        p = ease_out((o - cur["o"] + 0.1) / 0.5)
        win.alpha_composite(with_alpha(lab, p), (WX + 30 + int(-26 * (1 - p)), WY + WH - 30 - 84))
    _, v = sec.src_at(o)
    if v >= 1.5:
        b = speed_badge(v)
        win.alpha_composite(b, (WX + WW - b.width - 28, WY + 28))
    img.alpha_composite(with_alpha(win, a), (0, int(24 * (1 - ease_out(o / 0.6)))))
    img.alpha_composite(with_alpha(header(i), a))
    return img.convert("RGB")


CAPS = ["Tasks", "Documents", "Runbooks", "Troubleshoot", "Access", "Ask the data", "Audit"]


def bubble(d, x, y, w, text, me):
    f = F["ui"]
    h = 46
    if me:
        d.rounded_rectangle((x, y, x + w, y + h), 18, fill=INDIGO + (255,))
        d.text((x + 18, y + h / 2), text, font=f, fill=(255, 255, 255, 255), anchor="lm")
    else:
        d._image.alpha_composite(mark(30), (int(x - 42), int(y + 8)))
        d.rounded_rectangle((x, y, x + w, y + h), 18, fill=(241, 245, 249, 255))
        d.text((x + 18, y + h / 2), text, font=f, fill=(30, 41, 59, 255), anchor="lm")


def intro_frame(t):
    img = bg_at(t)
    b = {x["id"]: x for x in INTRO_BEATS}
    slide(img, layer(lambda d: d._image.alpha_composite(mark(150), (160, 190))), t, 0.2, dy=0, dx=-30)
    slide(img, layer(lambda d: d.text((160, 400), "Introducing", font=F["kick"], fill=SKY + (255,), anchor="ls")), t, 0.45)
    slide(img, layer(lambda d: d.text((150, 580), "Pia", font=F["wm"], fill=(255, 255, 255, 255), anchor="ls")), t, 0.6)
    slide(img, layer(lambda d: d.text((160, 660), "PeopleSoft Intelligent Assistant", font=F["sub"], fill=INK + (255,), anchor="ls")), t, 0.9)
    slide(img, layer(lambda d: d.rounded_rectangle((160, 700, 290, 706), 3, fill=VIOLET + (255,))), t, 1.1, dy=0, dx=-40)

    # a PeopleSoft page with Pia's panel docked on the right
    def page(d):
        x, y = 1000, 150
        d.rounded_rectangle((x, y, x + 760, y + 500), 16, fill=(244, 247, 251, 240))
        d.rounded_rectangle((x, y, x + 760, y + 52), 16, fill=(15, 32, 80, 255))
        d.rectangle((x, y + 36, x + 760, y + 52), fill=(15, 32, 80, 255))
        d.text((x + 24, y + 27), "PeopleSoft", font=F["uib"], fill=(255, 255, 255, 255), anchor="lm")
        for r in range(3):
            for c in range(2):
                xx, yy = x + 28 + c * 190, y + 90 + r * 128
                d.rounded_rectangle((xx, yy, xx + 170, yy + 108), 12, fill=(255, 255, 255, 255), outline=(226, 232, 240, 255))
                d.rounded_rectangle((xx + 16, yy + 18, xx + 52, yy + 54), 9, fill=(219, 234, 254, 255))
                d.rounded_rectangle((xx + 16, yy + 70, xx + 130, yy + 82), 6, fill=(203, 213, 225, 255))
    slide(img, layer(page), t, b["i2"]["o"] + 0.1, dy=40, dur=0.8)

    def panel(d):
        x, y = 1420, 120
        d.rounded_rectangle((x, y, x + 400, y + 570), 18, fill=(255, 255, 255, 250))
        d._image.alpha_composite(mark(40), (x + 20, y + 16))
        d.text((x + 72, y + 36), "Pia", font=F["uib"], fill=(30, 41, 59, 255), anchor="lm")
        d.text((x + 116, y + 37), "PeopleSoft Intelligent Assistant", font=font("segoeui.ttf", 15), fill=(100, 116, 139, 255), anchor="lm")
        d.line((x, y + 72, x + 400, y + 72), fill=(226, 232, 240, 255), width=2)
    slide(img, layer(panel), t, b["i2"]["o"] + 0.6, dy=0, dx=40, dur=0.7)
    steps = [
        (b["i2"]["o"] + 1.6, lambda d: bubble(d, 1560, 220, 240, "Create these users", True)),
        (b["i2"]["o"] + 1.9, lambda d: d.rounded_rectangle((1640, 272, 1800, 300), 10, fill=(238, 242, 255, 255))
         or d.text((1654, 286), "access_request.pdf", font=font("segoeui.ttf", 15), fill=INDIGO + (255,), anchor="lm")),
        (b["i2"]["o"] + 3.2, lambda d: bubble(d, 1490, 330, 300, "3 users found. Please review.", False)),
        (b["i2"]["o"] + 4.6, lambda d: confirm_card(d, 1450, 400)),
    ]
    for at, fn in steps:
        slide(img, layer(fn), t, at, dy=16, dur=0.45)

    for i, c in enumerate(CAPS):
        def card(d, i=i, c=c):
            x = 160 + i * 232
            d.rounded_rectangle((x, 800, x + 216, 930), 18, fill=(10, 18, 40, 190), outline=(255, 255, 255, 40), width=2)
            d.text((x + 22, 842), f"{i + 1:02d}", font=F["cardn"], fill=SKY + (255,), anchor="lm")
            d.text((x + 22, 894), c, font=F["card"], fill=(255, 255, 255, 255), anchor="lm")
        slide(img, layer(card), t, b["i3"]["o"] + 0.2 + i * 0.8)
    fo = ease((INTRO_DUR - t) / 0.5)
    if fo < 1:
        img = Image.blend(bg_at(t), img, fo)
    return img.convert("RGB")


def confirm_card(d, x, y):
    d.rounded_rectangle((x, y, x + 340, y + 260), 14, fill=(255, 255, 255, 255), outline=(199, 210, 254, 255), width=2)
    d.text((x + 20, y + 30), "Create user profile: please review", font=F["uib"], fill=(30, 41, 59, 255), anchor="lm")
    for k, (a, v) in enumerate((("LWONG", "PeopleSoft User"), ("DOKAFOR", "Employee"), ("EROSSI", "HR Administrator"))):
        yy = y + 72 + k * 36
        d.rounded_rectangle((x + 20, yy - 10, x + 40, yy + 10), 5, fill=INDIGO + (255,))
        d.text((x + 52, yy), a, font=F["uib"], fill=(30, 41, 59, 255), anchor="lm")
        d.text((x + 170, yy), v, font=F["ui"], fill=(71, 85, 105, 255), anchor="lm")
    d.rounded_rectangle((x + 20, y + 190, x + 180, y + 236), 10, fill=INDIGO + (255,))
    d.text((x + 100, y + 213), "Confirm", font=F["uib"], fill=(255, 255, 255, 255), anchor="mm")
    d.text((x + 260, y + 213), "Cancel", font=F["ui"], fill=(71, 85, 105, 255), anchor="mm")


def outro_frame(t):
    img = bg_at(t + 400)
    b = {x["id"]: x for x in OUTRO_BEATS}
    slide(img, layer(lambda d: d._image.alpha_composite(mark(130), (160, 150))), t, 0.1, dy=0, dx=-30)
    slide(img, layer(lambda d: d.text((150, 450), "Pia", font=F["wm"], fill=(255, 255, 255, 255), anchor="ls")), t, 0.3)
    slide(img, layer(lambda d: d.text((160, 530), "PeopleSoft Intelligent Assistant", font=F["sub"], fill=INK + (255,), anchor="ls")), t, 0.5)
    lines = [("Nothing is saved without your approval", 0.0), ("Your own session, your own roles", 0.27),
             ("Passwords never reach the AI", 0.52), ("Everything it does is audited", 0.72)]
    for i, (txt, f) in enumerate(lines):
        def row(d, i=i, txt=txt):
            y = 630 + i * 70
            d.ellipse((164, y - 18, 200, y + 18), fill=(52, 211, 153, 60))
            d.line((172, y, 180, y + 8, 193, y - 8), fill=(52, 211, 153, 255), width=5)
            d.text((222, y), txt, font=F["check"], fill=(255, 255, 255, 255), anchor="lm")
        slide(img, layer(row), t, b["o2"]["o"] + b["o2"]["dur"] * f, dx=-30, dy=0)

    def studio(d):
        d._image.alpha_composite(studio_logo(46), (160, 940))
        d.text((222, 963), "Part of PeopleSoft AI Studio", font=F["smallb"], fill=INK + (255,), anchor="lm")
    slide(img, layer(studio), t, b["o3"]["o"])
    fo = ease((OUTRO_DUR - t) / 1.2)
    if fo < 1:
        img = Image.blend(Image.new("RGBA", (W, H), NAVY + (255,)), img, fo)
    return img.convert("RGB")


# ------------------------------------------------------------------ recordings
def decoder(src, start=0.0):
    args = [FF, "-hide_banner", "-loglevel", "error"]
    if start:
        args += ["-ss", f"{start:.3f}"]
    return subprocess.Popen(args + ["-i", src, "-vf", f"fps={FPS}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
                            stdout=subprocess.PIPE, bufsize=SW * SH * 3)


def frame_at(src, r):
    p = decoder(src, r)
    buf = p.stdout.read(SW * SH * 3)
    p.kill()
    return Image.frombytes("RGB", (SW, SH), buf)


class Reader:
    """reads a recording front to back, giving the frame at any later time"""

    def __init__(self, src):
        self.p, self.i, self.buf = decoder(src), -1, None

    def at(self, r):
        want = max(0, int(r * FPS + 1e-6))
        while self.i < want:
            buf = self.p.stdout.read(SW * SH * 3)
            if len(buf) < SW * SH * 3:
                break
            self.i, self.buf = self.i + 1, buf
        return Image.frombytes("RGB", (SW, SH), self.buf)


# ------------------------------------------------------------------ render
ENC = ["-c:v", "libx264", "-preset", "medium", "-crf", "19", "-pix_fmt", "yuv420p", "-r", str(FPS), "-an"]


def render_part(job):
    kind, i, start, dur = job
    path = os.path.join(OUT, "parts", f"{kind}{i}.mp4")
    enc = subprocess.Popen([FF, "-hide_banner", "-loglevel", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                            "-r", str(FPS), "-i", "-", *ENC, path], stdin=subprocess.PIPE)
    n = int(round(dur * FPS))
    if kind == "section":
        sec = SECTIONS[i]
        rd = Reader(sec.src)
        for f in range(n):
            o = f / FPS
            r, _ = sec.src_at(o)
            enc.stdin.write(section_frame(i, o, rd.at(r)).tobytes())
        rd.p.kill()
    else:
        fn = intro_frame if kind == "intro" else outro_frame
        for f in range(n):
            enc.stdin.write(fn(f / FPS).tobytes())
    enc.stdin.close()
    enc.wait()
    print("done", kind, i, flush=True)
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
    gain = (10 ** ((-17 - 11 * act) / 20)).astype(np.float32)  # music -17 dB alone, -28 dB under the voice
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
            held = sum(d for _, d in sec.holds)
            print(f"           play {sec.play:.1f} s of {sec.end:.1f} s recording, held {held:.1f} s")
            for b in sec.beats:
                flag = f"  LATE {b['late']:.1f}s" if b["late"] > 0.6 else ""
                print(f"           {b['id']} at {b['o']:6.1f} (g {start + b['o']:6.1f}) for {b['dur']:4.1f}  src {b['src']:6.1f}  {b['label']}{flag}")
    print(f"total {total:.1f} s ({int(total // 60)}:{int(total % 60):02d})")


def preview(times):
    ps, _ = parts()
    os.makedirs(OUT, exist_ok=True)
    for t in times:
        for kind, i, start, dur in ps:
            if start <= t < start + dur:
                o = t - start
                if kind == "section":
                    sec = SECTIONS[i]
                    r, _ = sec.src_at(o)
                    im = section_frame(i, o, frame_at(sec.src, r))
                else:
                    im = (intro_frame if kind == "intro" else outro_frame)(o)
                im.save(f"{OUT}/preview-{t:g}.jpg", quality=88)
                print("preview", t, kind, i, round(o, 2), flush=True)


def render():
    ps, total = parts()
    os.makedirs(os.path.join(OUT, "parts"), exist_ok=True)
    # the longest parts first, so the pool finishes together
    with Pool(5) as pool:
        files = dict(zip([(k, i) for k, i, _, _ in sorted(ps, key=lambda p: -p[3])],
                         pool.map(render_part, sorted(ps, key=lambda p: -p[3]), chunksize=1)))
    with open(f"{OUT}/parts.txt", "w") as f:
        f.writelines(f"file '{files[(k, i)].replace(os.sep, '/')}'\n" for k, i, _, _ in ps)
    subprocess.run([FF, "-hide_banner", "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{OUT}/parts.txt",
                    "-c", "copy", f"{OUT}/silent.mp4"], check=True)
    mix(total)
    final = os.path.join(PUBLIC, f"{script['output']}.mp4")
    subprocess.run([FF, "-hide_banner", "-loglevel", "error", "-y", "-i", f"{OUT}/silent.mp4", "-i", f"{OUT}/mix.wav",
                    "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-c:a", "aac",
                    "-b:a", "160k", "-ar", "48000", "-shortest", "-movflags", "+faststart", final], check=True)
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
