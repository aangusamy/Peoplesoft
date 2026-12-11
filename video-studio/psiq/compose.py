"""PSiQ demo video, rebuilt in the look of the PSX Mobile video: the blue gradient, the recordings in a floating window
with a header and a label per step, push-in zooms on the PSiQ panel, long waits sped up (with a speed badge), the
Kokoro voice (af_heart) and the same generated music, ducked under the voice.

usage:
  python compose.py --plan                 timings, and any narration that runs into the next line
  python compose.py --preview 12,40,95     stills at these output times -> out/preview-<t>.jpg
  python compose.py --render               the video -> ../../public/videos/psiq-demo.mp4 (+ .vtt)

Inputs: script.json (sections, narration, speed-ups, zoom stops), audio/ (tts.py), the five PSiQ recordings.
"""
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
from mix import music  # noqa: E402  the same music bed as the PSX / PScode videos

FF = r"C:\Users\arumu\AppData\Local\Programs\Python\Python311\Lib\site-packages\imageio_ffmpeg\binaries\ffmpeg-win-x86_64-v7.1.exe"
PUBLIC = os.path.join(STUDIO, "..", "public", "videos")
OUT = os.path.join(D, "out")
FPS, W, H, SR = 30, 1920, 1080, 24000
SW, SH = 1920, 1036  # recordings, normalised
WX, WY, WW, WH = 140, 170, 1640, 886  # the window the recording plays in
FADE_IN, FADE_OUT, GAP = 0.45, 0.35, 0.35

# the PSX Mobile palette
NAVY, DEEP, BLUE, SKY, INK, MUTED = (8, 20, 52), (14, 38, 102), (21, 87, 214), (96, 165, 250), (226, 232, 244), (160, 176, 206)
ORANGE = (224, 122, 82)  # PSiQ's accent

FONTS = "C:/Windows/Fonts/"
font = lambda n, s: ImageFont.truetype(FONTS + n, s)
F = {
    "wm": font("segoeuib.ttf", 190), "kick": font("seguisb.ttf", 40), "sub": font("segoeuisl.ttf", 58), "body": font("segoeui.ttf", 36),
    "num": font("segoeuil.ttf", 64), "title": font("seguisb.ttf", 50), "chip": font("seguisb.ttf", 24), "label": font("seguisb.ttf", 34),
    "small": font("segoeui.ttf", 28), "smallb": font("seguisb.ttf", 28), "card": font("seguisb.ttf", 32), "cardn": font("segoeuil.ttf", 40),
    "check": font("seguisb.ttf", 40), "mark": font("segoeuib.ttf", 44),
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
    """A recording, with stretches played faster, the narration placed on it, and where the camera looks."""

    def __init__(self, s):
        self.s = s
        self.end = s["end"]
        cuts = sorted(s.get("speed", []))
        self.pieces, r = [], 0.0
        for a, b, v in cuts:
            if a > r:
                self.pieces.append((r, a, 1.0))
            self.pieces.append((a, min(b, self.end), v))
            r = min(b, self.end)
        if r < self.end:
            self.pieces.append((r, self.end, 1.0))
        self.play = self.out_of(self.end)
        # narration: on its cue, or just after the line before
        self.beats, t = [], 0.0
        for b in s["beats"]:
            at = max(self.out_of(b["at"]), t + GAP if self.beats else 0)
            want = self.out_of(b["at"])
            self.beats.append({**b, "o": at, "late": at - want, "dur": durs[b["id"]]})
            t = at + durs[b["id"]]
        self.dur = max(self.play, t + 0.9)

    def out_of(self, r):
        o = 0.0
        for a, b, v in self.pieces:
            if r <= a:
                break
            o += (min(r, b) - a) / v
        return o

    def src_at(self, o):
        """recording time and playback speed at output time o (holds the last frame past the end)"""
        t = 0.0
        for a, b, v in self.pieces:
            d = (b - a) / v
            if o < t + d:
                return a + (o - t) * v, v
            t += d
        return self.end - 0.04, 1.0


def card_beats(part, lead=0.9):
    out, t = [], lead
    for b in script[part]["beats"]:
        out.append({**b, "o": t, "dur": durs[b["id"]]})
        t += durs[b["id"]] + 0.55
    return out, t + 1.2


SECTIONS = [Section(s) for s in script["sections"]]
INTRO_BEATS, INTRO_DUR = card_beats("intro", 1.2)
OUTRO_BEATS, OUTRO_DUR = card_beats("outro", 0.8)
OUTRO_DUR += 1.5


def parts():
    """(kind, index, start, duration) of each part of the video"""
    out, t = [("intro", 0, 0.0, INTRO_DUR)], INTRO_DUR
    for i, s in enumerate(SECTIONS):
        out.append(("section", i, t, s.dur))
        t += s.dur
    out.append(("outro", 0, t, OUTRO_DUR))
    return out, t + OUTRO_DUR


# ------------------------------------------------------------------ the camera: named views of the recording
VIEWS = {
    "full": (0, 0, SW),
    # centre x, centre y, width (in recording pixels)
    "panel": {"s1": (1180, 420, 1480), "s2": (1180, 420, 1480), "s3": (1170, 484, 1500), "s4": (1170, 484, 1500), "s5": (1170, 484, 1500)},
    "dialogC": {"s1": (940, 550, 1100), "s4": (969, 545, 1100)},
    "dialogL": {"s1": (900, 500, 1100), "s2": (970, 548, 1100)},
    "dialogR": {"s2": (967, 549, 1100), "s3": (967, 531, 1100)},
    "dialogTL": {"s3": (667, 310, 1100), "s4": (440, 320, 1100), "s5": (270, 330, 1100)},
}


def view(name, sid):
    v = VIEWS[name]
    if isinstance(v, dict):
        cx, cy, w = v[sid]
        h = w * SH / SW
        x0, y0 = min(max(0, cx - w / 2), SW - w), min(max(0, cy - h / 2), SH - h)
        return (x0, y0, w)
    return v


def camera(sec, o):
    """the part of the recording in the window at output time o, easing from one view to the next"""
    sid = sec.s["id"]
    stops = [(sec.out_of(t), view(n, sid)) for t, n in sec.s["focus"]]
    cur = stops[0][1]
    for i, (t, v) in enumerate(stops):
        if o < t:
            break
        prev = stops[i - 1][1] if i else v
        p = ease((o - t) / 0.9)
        cur = tuple(a + (b - a) * p for a, b in zip(prev, v))
    x0, y0, w = cur
    return x0, y0, w, w * SH / SW


# ------------------------------------------------------------------ drawing
def gradient_bg(t=0.0):
    """the PSX Mobile background: navy to deep blue to blue, with a slow violet glow"""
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


def mark(size):
    """PSiQ's mark: an orange rounded square with a white Q"""
    s = size * 4
    im = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, s - 1, s - 1), int(s * 0.24), fill=ORANGE + (255,))
    d.text((s * 0.5, s * 0.47), "iQ", font=font("segoeuib.ttf", int(s * 0.5)), fill=(255, 255, 255, 255), anchor="mm")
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


def label_card(text):
    f = F["label"]
    w = int(f.getbbox(text)[2]) + 76
    im = Image.new("RGBA", (w, 84), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, w - 1, 83), 18, fill=(10, 18, 40, 226))
    d.rounded_rectangle((20, 20, 26, 63), 3, fill=SKY + (255,))
    d.text((44, 42), text, font=f, fill=(255, 255, 255, 255), anchor="lm")
    return im


# the window: shadow, rim and rounded mask (drawn once)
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


def header(sec):
    s = sec.s

    def draw(d):
        d.text((WX, 98), s["num"], font=F["num"], fill=SKY + (255,), anchor="ls")
        x = WX + F["num"].getbbox(s["num"])[2] + 22
        d.text((x, 96), s["title"], font=F["title"], fill=(255, 255, 255, 255), anchor="ls")
        tx = x + F["title"].getbbox(s["title"])[2] + 26
        c = chip(s["tag"])
        d._image.alpha_composite(c, (int(tx), 56))
        d.text((WX + WW, 96), "PSiQ", font=F["mark"], fill=(255, 255, 255, 235), anchor="rs")
        mx = WX + WW - F["mark"].getbbox("PSiQ")[2] - 64
        d._image.alpha_composite(mark(50), (int(mx), 52))
    return layer(draw)


# ------------------------------------------------------------------ frames
def section_frame(sec, o, rec):
    """one frame of a section: rec is the recording frame (PIL RGB, SW x SH) at this moment"""
    img = bg_at(o)
    a = min(ease_out(o / FADE_IN), ease((sec.dur - o) / FADE_OUT))
    win = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    win.alpha_composite(SHADOW)
    x0, y0, w, h = camera(sec, o)
    shot = rec.resize((WW, WH), Image.BICUBIC, box=(x0, y0, x0 + w, y0 + h))
    win.paste(shot, (WX, WY), MASK)
    win.alpha_composite(RIM)
    # the step label, bottom left in the window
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
        win.alpha_composite(speed_badge(v), (WX + WW - 170 - 28, WY + 28))
    hd = header(sec)
    img.alpha_composite(with_alpha(win, a), (0, int(24 * (1 - ease_out(o / 0.6)))))
    img.alpha_composite(with_alpha(hd, a))
    return img.convert("RGB")


CAPS = [("01", "Change & Fix error"), ("02", "Explain & Review"), ("03", "Classic to Fluid"), ("04", "Diagnose"), ("05", "Security")]


def intro_frame(t):
    img = bg_at(t)
    b = {x["id"]: x for x in INTRO_BEATS}
    slide(img, layer(lambda d: d._image.alpha_composite(mark(150), (160, 200))), t, 0.2, dy=0, dx=-30)
    slide(img, layer(lambda d: d.text((160, 400), "Introducing", font=F["kick"], fill=SKY + (255,), anchor="ls")), t, 0.45)
    slide(img, layer(lambda d: d.text((150, 580), "PSiQ", font=F["wm"], fill=(255, 255, 255, 255), anchor="ls")), t, 0.6)
    slide(img, layer(lambda d: d.text((160, 660), "AI Assistant for PeopleSoft", font=F["sub"], fill=INK + (255,), anchor="ls")), t, 0.9)
    slide(img, layer(lambda d: d.rounded_rectangle((160, 700, 290, 706), 3, fill=ORANGE + (255,))), t, 1.1, dy=0, dx=-40)

    # beside App Designer: a quick sketch of the two windows
    def sketch(d):
        x, y = 1010, 190
        d.rounded_rectangle((x, y, x + 520, y + 420), 16, fill=(255, 255, 255, 236))
        d.rectangle((x, y + 16, x + 520, y + 56), fill=(226, 232, 244, 255))
        d.text((x + 22, y + 36), "Application Designer", font=F["smallb"], fill=(30, 41, 59, 255), anchor="lm")
        for i in range(9):
            ww = (300, 380, 240, 420, 330, 260, 400, 280, 340)[i]
            d.rounded_rectangle((x + 30, y + 86 + i * 34, x + 30 + ww, y + 100 + i * 34), 6, fill=(148, 163, 184, 150) if i % 3 else (59, 130, 246, 140))
        px = x + 560
        d.rounded_rectangle((px, y - 20, px + 300, y + 470), 16, fill=(255, 255, 255, 246))
        d.rectangle((px, y - 4, px + 300, y + 36), fill=(255, 237, 228, 255))
        d.text((px + 20, y + 16), "PSiQ", font=F["smallb"], fill=ORANGE + (255,), anchor="lm")
        for i, lab in enumerate(["Explain", "Review", "Change", "Fix error", "Classic to Fluid", "Diagnose", "Security"]):
            yy = y + 62 + i * 54
            d.rounded_rectangle((px + 20, yy, px + 280, yy + 40), 10, fill=(241, 245, 249, 255), outline=(203, 213, 225, 255))
            d.text((px + 36, yy + 20), lab, font=F["small"], fill=(30, 41, 59, 255), anchor="lm")
    slide(img, layer(sketch), t, b["i2"]["o"] + 0.2, dy=40, dur=0.8)

    # the five things it does, along the bottom
    for i, (n, c) in enumerate(CAPS):
        def card(d, i=i, n=n, c=c):
            x = 160 + i * 326
            d.rounded_rectangle((x, 800, x + 304, 940), 18, fill=(10, 18, 40, 190), outline=(255, 255, 255, 40), width=2)
            d.text((x + 26, 846), n, font=F["cardn"], fill=SKY + (255,), anchor="lm")
            d.text((x + 26, 900), c, font=F["card"], fill=(255, 255, 255, 255), anchor="lm")
        at = b["i2"]["o"] + 1.4 + i * 0.35 if i < 2 else b["i3"]["o"] + (i - 2) * 0.9
        slide(img, layer(card), t, at)
    fo = ease((INTRO_DUR - t) / 0.5)
    if fo < 1:
        img = Image.blend(bg_at(t), img, fo)
    return img.convert("RGB")


def outro_frame(t):
    img = bg_at(t + 400)
    b = {x["id"]: x for x in OUTRO_BEATS}
    slide(img, layer(lambda d: d._image.alpha_composite(mark(130), (160, 170))), t, 0.1, dy=0, dx=-30)
    slide(img, layer(lambda d: d.text((150, 470), "PSiQ", font=F["wm"], fill=(255, 255, 255, 255), anchor="ls")), t, 0.3)
    slide(img, layer(lambda d: d.text((160, 550), "AI Assistant for PeopleSoft", font=F["sub"], fill=INK + (255,), anchor="ls")), t, 0.5)
    lines = [("Read only on the database", 0.3), ("You approve every AI call", 0.52), ("App Designer's Save stays the compile gate", 0.75)]
    for i, (txt, f) in enumerate(lines):
        def row(d, i=i, txt=txt):
            y = 660 + i * 76
            d.ellipse((164, y - 18, 200, y + 18), fill=(52, 211, 153, 60))
            d.line((172, y, 180, y + 8, 193, y - 8), fill=(52, 211, 153, 255), width=5)
            d.text((222, y), txt, font=F["check"], fill=(255, 255, 255, 255), anchor="lm")
        slide(img, layer(row), t, b["o1"]["o"] + b["o1"]["dur"] * f, dx=-30, dy=0)

    def studio(d):
        d._image.alpha_composite(studio_logo(46), (160, 920))
        d.text((222, 943), "Part of PeopleSoft AI Studio", font=F["smallb"], fill=INK + (255,), anchor="lm")
    slide(img, layer(studio), t, b["o2"]["o"])
    fo = ease((OUTRO_DUR - t) / 1.2)
    if fo < 1:
        img = Image.blend(Image.new("RGBA", (W, H), NAVY + (255,)), img, fo)
    return img.convert("RGB")


# ------------------------------------------------------------------ recordings
def decoder(src, start=0.0):
    vf = f"fps={FPS},scale={SW}:{SH}:force_original_aspect_ratio=decrease,pad={SW}:{SH}:(ow-iw)/2:(oh-ih)/2:color=white"
    args = [FF, "-hide_banner", "-loglevel", "error"]
    if start:
        args += ["-ss", f"{start:.3f}"]
    return subprocess.Popen(args + ["-i", src, "-vf", vf, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)


def frame_at(src, r):
    p = decoder(src, r)
    buf = p.stdout.read(SW * SH * 3)
    p.kill()
    return Image.frombytes("RGB", (SW, SH), buf)


class Reader:
    """reads a recording front to back, giving the frame at any later time"""

    def __init__(self, src):
        self.p, self.i, self.img = decoder(src), -1, None

    def at(self, r):
        want = max(0, int(r * FPS + 1e-6))
        while self.i < want:
            buf = self.p.stdout.read(SW * SH * 3)
            if len(buf) < SW * SH * 3:
                break
            self.i += 1
            if self.i >= want - 0:
                self.img = Image.frombytes("RGB", (SW, SH), buf)
        return self.img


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
        rd = Reader(sec.s["src"])
        for f in range(n):
            o = f / FPS
            r, _ = sec.src_at(o)
            enc.stdin.write(section_frame(sec, o, rd.at(r)).tobytes())
        rd.p.kill()
    else:
        fn = intro_frame if kind == "intro" else outro_frame
        for f in range(n):
            enc.stdin.write(fn(f / FPS).tobytes())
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
            print(f"           play {sec.play:.1f} s of {sec.end:.1f} s recording")
            for b in sec.beats:
                flag = f"  LATE {b['late']:.1f}s" if b["late"] > 0.6 else ""
                print(f"           {b['id']} at {b['o']:6.1f} for {b['dur']:4.1f}  {b['label']}{flag}")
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
                    im = section_frame(sec, o, frame_at(sec.s["src"], r))
                else:
                    im = (intro_frame if kind == "intro" else outro_frame)(o)
                im.save(f"{OUT}/preview-{t:g}.jpg", quality=88)
                print("preview", t, kind, i, round(o, 2))


def render():
    ps, total = parts()
    os.makedirs(os.path.join(OUT, "parts"), exist_ok=True)
    with Pool(min(4, len(ps))) as pool:
        files = pool.map(render_part, ps)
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
