"""A recording (rec/<name>: screencast frames + events) -> clips/<name>.mp4 at 30 fps, with the browser around the page
and the pointer drawn in (CDP frames have no cursor), plus clips/<name>.json with the marks in clip seconds.

    python frames.py s1_task [s2_...]

The clip is 1.5x the page's CSS pixels (2460 x 1329): the browser bar (74 css px) over the 1640 x 812 page. compose.py
zooms into it, so text stays sharp up to 1.5x.
"""
import functools
import json
import math
import os
import subprocess
import sys

from PIL import Image, ImageDraw, ImageFont

D = os.path.dirname(os.path.abspath(__file__))
FF = r"C:\Users\arumu\AppData\Local\Programs\Python\Python311\Lib\site-packages\imageio_ffmpeg\binaries\ffmpeg-win-x86_64-v7.1.exe"
FPS = 30
S = 1.5
VW, VH, BAR = 1640, 812, 74
CW, CH = int(VW * S), 1330  # 2460 x 1330 (even, for x264): the bar and the page, 1 px to spare
TAB = 38
URL = "192.168.56.103:8000/psc/ps/EMPLOYEE/HRMS/c/NUI_FRAMEWORK.PT_LANDINGPAGE.GBL"
FONTS = "C:/Windows/Fonts/"
f_ui = ImageFont.truetype(FONTS + "segoeui.ttf", int(14 * S))
f_uib = ImageFont.truetype(FONTS + "seguisb.ttf", int(14 * S))


@functools.lru_cache(maxsize=1)
def chrome():
    s = lambda v: int(v * S)
    im = Image.new("RGB", (CW, s(BAR)), (255, 255, 255))
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, CW, s(TAB)), fill=(222, 226, 232))
    d.rounded_rectangle((s(10), s(6), s(270), s(TAB) + s(10)), s(9), fill=(255, 255, 255))
    d.rounded_rectangle((s(22), s(13), s(40), s(31)), s(5), fill=(23, 84, 219))
    d.text((s(31), s(22)), "P", font=f_uib, fill=(255, 255, 255), anchor="mm")
    d.text((s(50), s(22)), "PSX \u00b7 Home", font=f_ui, fill=(40, 44, 52), anchor="lm")
    d.text((s(252), s(21)), "\u00d7", font=f_ui, fill=(110, 116, 128), anchor="mm")
    d.text((s(292), s(21)), "+", font=f_ui, fill=(110, 116, 128), anchor="mm")
    cc = (90, 96, 108)
    for k, x in enumerate((VW - 130, VW - 82, VW - 34)):
        x = s(x)
        if k == 0:
            d.line((x - s(7), s(20), x + s(7), s(20)), fill=cc, width=2)
        elif k == 1:
            d.rectangle((x - s(6), s(14), x + s(6), s(26)), outline=cc, width=2)
        else:
            d.line((x - s(6), s(14), x + s(6), s(26)), fill=cc, width=2)
            d.line((x - s(6), s(26), x + s(6), s(14)), fill=cc, width=2)
    d.line((0, s(BAR) - 1, CW, s(BAR) - 1), fill=(218, 222, 228))
    for k, g in enumerate(("\u2190", "\u2192", "\u21bb")):
        d.text((s(26 + k * 36), s(TAB + 18)), g, font=f_ui, fill=(110, 116, 128), anchor="mm")
    d.rounded_rectangle((s(130), s(TAB + 5), s(VW - 110), s(BAR - 5)), s(14), fill=(241, 243, 246))
    d.text((s(150), s(TAB + 18)), "\u24d8", font=f_ui, fill=(110, 116, 128), anchor="mm")
    d.text((s(166), s(TAB + 18)), URL, font=f_ui, fill=(60, 64, 72), anchor="lm")
    return im


@functools.lru_cache(maxsize=1)
def cursor():
    """a white arrow with a dark edge, 1.5x"""
    k = 4 * S
    pts = [(0, 0), (0, 17), (4, 13), (7, 20), (10, 19), (7, 12), (12, 12)]
    big = Image.new("RGBA", (int(16 * k), int(24 * k)), (0, 0, 0, 0))
    d = ImageDraw.Draw(big)
    d.polygon([(x * k + 2 * k, y * k + 1 * k) for x, y in pts], fill=(255, 255, 255, 255), outline=(20, 20, 24, 255), width=int(1.4 * k))
    return big.resize((int(16 * S), int(24 * S)), Image.LANCZOS)


def load(name):
    rd = os.path.join(D, "rec", name)
    frames = [json.loads(x) for x in open(os.path.join(rd, "frames.jsonl"), encoding="utf8") if x.strip()]
    events = [json.loads(x) for x in open(os.path.join(rd, "events.jsonl"), encoding="utf8") if x.strip()]
    t0 = next(e["t"] for e in events if e["type"] == "start")
    t1 = next((e["t"] for e in events if e["type"] == "end"), frames[-1]["t"])
    return rd, frames, events, t0, t1


def build(name):
    rd, frames, events, t0, t1 = load(name)
    mouse = [(e["t"] - t0, e["x"], e["y"]) for e in events if e["type"] == "mouse"]
    clicks = [e["t"] - t0 for e in events if e["type"] == "click"]
    marks = {}
    for e in events:
        if e["type"] == "mark":
            marks.setdefault(e["id"], round(e["t"] - t0, 3))
    ff = [(e["t"] - t0, e["on"]) for e in events if e["type"] in ("ff", "cut")]
    dur = t1 - t0
    os.makedirs(os.path.join(D, "clips"), exist_ok=True)
    json.dump({"dur": round(dur, 3), "marks": marks, "ff": ff, "clicks": [round(c, 3) for c in clicks]},
              open(os.path.join(D, "clips", f"{name}.json"), "w"), indent=1)
    out = os.path.join(D, "clips", f"{name}.mp4")
    enc = subprocess.Popen([FF, "-hide_banner", "-loglevel", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{CW}x{CH}",
                            "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "fast", "-crf", "15", "-pix_fmt", "yuv420p", out],
                           stdin=subprocess.PIPE)
    bar = chrome()
    cur = cursor()
    fi, mi, img, last_file = 0, 0, None, None
    n = int(dur * FPS)
    for k in range(n):
        t = k / FPS
        while fi + 1 < len(frames) and frames[fi + 1]["t"] - t0 <= t:
            fi += 1
        f = frames[fi]
        if f["file"] != last_file:
            page = Image.open(os.path.join(rd, "frames", f["file"])).convert("RGB")
            if page.size != (CW, int(VH * S)):
                page = page.resize((CW, int(VH * S)), Image.LANCZOS)
            img = Image.new("RGB", (CW, CH), (255, 255, 255))
            img.paste(bar, (0, 0))
            img.paste(page, (0, int(BAR * S)))
            last_file = f["file"]
        fr = img.copy()
        # the pointer: interpolated between logged positions
        while mi + 1 < len(mouse) and mouse[mi + 1][0] <= t:
            mi += 1
        if mouse and mouse[0][0] <= t:
            _, x, y = mouse[mi]
            if mi + 1 < len(mouse):
                ta, xa, ya = mouse[mi]
                tb, xb, yb = mouse[mi + 1]
                if tb - ta < 0.1:
                    p = (t - ta) / max(1e-6, tb - ta)
                    x, y = xa + (xb - xa) * p, ya + (yb - ya) * p
            px, py = x * S, (y + BAR) * S
            d = ImageDraw.Draw(fr, "RGBA")
            for c in clicks:
                if 0 <= t - c < 0.45:
                    p = (t - c) / 0.45
                    r = (8 + 26 * p) * S
                    d.ellipse((px - r, py - r, px + r, py + r), outline=(59, 130, 246, int(220 * (1 - p))), width=int(3 * S))
                    d.ellipse((px - r * 0.5, py - r * 0.5, px + r * 0.5, py + r * 0.5), fill=(59, 130, 246, int(70 * (1 - p))))
            fr.paste(cur, (int(px - 2 * S), int(py - 1 * S)), cur)
        enc.stdin.write(fr.tobytes())
    enc.stdin.close()
    enc.wait()
    print(f"{name}: {dur:.1f} s, {len(frames)} frames -> {out}")
    for k, v in marks.items():
        print(f"   {k:14s} {v:7.2f}")


if __name__ == "__main__":
    for nm in sys.argv[1:]:
        build(nm)
