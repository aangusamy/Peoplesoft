"""Still images for the website, taken from the real recordings (never invented):

- public/images/posters/<video-id>.jpg  one poster per video in lib/products.ts (frame at its posterAt), 1280x720
- public/images/screens/<name>.jpg      product screenshots listed in SCREENS below, 1600 wide

usage: python make_images.py          (re-run after adding a video or changing a posterAt)
"""
import os
import re
import subprocess

D = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.dirname(D)
FF = r"C:\Users\arumu\AppData\Local\Programs\Python\Python311\Lib\site-packages\imageio_ffmpeg\binaries\ffmpeg-win-x86_64-v7.1.exe"
VIDEOS = os.path.join(SITE, "public", "videos")

# name, video file in public/videos, second, crop (x, y, w, h) or None
SCREENS = [
    ("pscode-assistant", "pscode-product-tour.mp4", 326, None),
    ("pscode-workspace", "pscode-product-tour.mp4", 41, None),
    ("pscode-record", "pscode-product-tour.mp4", 64, None),
    ("pscode-editor", "pscode-product-tour.mp4", 88, None),
    ("pscode-page-designer", "pscode-product-tour.mp4", 125, None),
    ("psiq-explain", "psiq-demo.mp4", 101, (140, 170, 1640, 886)),  # psiq/compose.py window
    ("psiq-review", "psiq-demo.mp4", 125, (140, 170, 1640, 886)),
    ("psiq-security", "psiq-demo.mp4", 264, (140, 170, 1640, 886)),
    ("docgen-dossier", "docgen-demo.mp4", 58, (140, 170, 1640, 886)),  # docgen/compose.py window
    ("docgen-generate", "docgen-demo.mp4", 165, (140, 170, 1640, 886)),
    ("docgen-cited", "docgen-demo.mp4", 182, (140, 170, 1640, 886)),
    ("upgrade-run", "upgrade-demo.mp4", 98, (140, 170, 1640, 886)),  # upgrade/compose.py window
    ("upgrade-conflict", "upgrade-demo.mp4", 153, (140, 170, 1640, 886)),
    ("upgrade-merged", "upgrade-demo.mp4", 210, (140, 170, 1640, 886)),
    ("upgrade-handoff", "upgrade-demo.mp4", 266, (140, 170, 1640, 886)),
    ("pia-task", "pia-demo.mp4", 64, (140, 170, 1640, 886)),  # pia/compose.py window
    ("pia-document", "pia-demo.mp4", 120, (140, 170, 1640, 886)),
    ("pia-troubleshoot", "pia-demo.mp4", 237, (140, 170, 1640, 886)),
    ("pia-access", "pia-demo.mp4", 312, (140, 170, 1640, 886)),
    ("psx-homepage", "psx-overview.mp4", 4, None),
    ("psx-navigator", "psx-overview.mp4", 10, None),
    ("psx-process-monitor", "psx-overview.mp4", 50, None),
    ("psx-theme", "psx-overview.mp4", 80, None),
    ("psx-mobile-homepage", "psx-mobile.mp4", 60, None),
]


def grab(src: str, t: float, out: str, vf: str) -> None:
    os.makedirs(os.path.dirname(out), exist_ok=True)
    r = subprocess.run([FF, "-hide_banner", "-loglevel", "error", "-y", "-ss", str(t), "-i", src, "-frames:v", "1",
                        "-vf", vf, "-q:v", "3", out], capture_output=True, text=True)
    if r.returncode:
        raise SystemExit(r.stderr)
    print(f"{os.path.relpath(out, SITE):48s} {os.path.getsize(out) // 1024:5d} KB")


def main() -> None:
    ts = open(os.path.join(SITE, "lib", "products.ts"), encoding="utf8").read()
    for vid, src, t in re.findall(r'id: "([^"]+)",\s*kind:.*?src: "([^"]+)".*?posterAt: ([\d.]+)', ts, flags=re.S):
        grab(os.path.join(SITE, "public", src.lstrip("/")), float(t),
             os.path.join(SITE, "public", "images", "posters", f"{vid}.jpg"), "scale=1280:720:flags=lanczos")
    for name, f, t, crop in SCREENS:
        vf = (f"crop={crop[2]}:{crop[3]}:{crop[0]}:{crop[1]}," if crop else "") + "scale=1600:-2:flags=lanczos"
        grab(os.path.join(VIDEOS, f), t, os.path.join(SITE, "public", "images", "screens", f"{name}.jpg"), vf)


if __name__ == "__main__":
    main()
