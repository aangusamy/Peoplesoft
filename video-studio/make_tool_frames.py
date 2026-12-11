"""Hover previews for the landing globe: 10 frames per tool, spread evenly through that tool's video
(between 6% and 94% of its length), 1024x576 JPEG. Also writes a contact sheet per tool for checking.

usage: python make_tool_frames.py [tool ...]   -> public/images/frames/<tool>/01.jpg ... 10.jpg
"""
import os
import re
import subprocess
import sys

D = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.dirname(D)
ROOT = os.path.dirname(os.path.dirname(SITE))  # c:\Velu\2026
FF = r"C:\Users\arumu\AppData\Local\Programs\Python\Python311\Lib\site-packages\imageio_ffmpeg\binaries\ffmpeg-win-x86_64-v7.1.exe"
OUT = os.path.join(SITE, "public", "images", "frames")
COUNT = 10

SOURCES = {
    "docgen": os.path.join(SITE, "public", "videos", "docgen-demo.mp4"),
    "upgrade": os.path.join(SITE, "public", "videos", "upgrade-demo.mp4"),
    "pia": os.path.join(SITE, "public", "videos", "pia-demo.mp4"),
    "psiq": os.path.join(SITE, "public", "videos", "psiq-demo.mp4"),
    "pscode": os.path.join(SITE, "public", "videos", "pscode-product-tour.mp4"),
    "psx": os.path.join(SITE, "public", "videos", "psx-overview.mp4"),
    "psx-mobile": os.path.join(SITE, "public", "videos", "psx-mobile.mp4"),
    "pulse": os.path.join(SITE, "public", "videos", "psadmin-doctor-explainer.mp4"),
}


def duration(src: str) -> float:
    err = subprocess.run([FF, "-i", src], capture_output=True, text=True).stderr
    h, m, s = re.search(r"Duration: (\d+):(\d+):([\d.]+)", err).groups()
    return int(h) * 3600 + int(m) * 60 + float(s)


def main() -> None:
    tools = sys.argv[1:] or list(SOURCES)
    for tool in tools:
        src = SOURCES[tool]
        dur = duration(src)
        folder = os.path.join(OUT, tool)
        os.makedirs(folder, exist_ok=True)
        for i in range(COUNT):
            t = dur * (0.06 + 0.88 * i / (COUNT - 1))
            out = os.path.join(folder, f"{i + 1:02d}.jpg")
            subprocess.run([FF, "-hide_banner", "-loglevel", "error", "-y", "-ss", f"{t:.2f}", "-i", src, "-frames:v", "1",
                            "-vf", "scale=1024:576:force_original_aspect_ratio=decrease:flags=lanczos,"
                                   "pad=1024:576:(ow-iw)/2:(oh-ih)/2:color=0x0b1428", "-q:v", "3", out], check=True)
        subprocess.run([FF, "-hide_banner", "-loglevel", "error", "-y", "-i", os.path.join(folder, "%02d.jpg"),
                        "-vf", "scale=384:-2,tile=5x2", "-frames:v", "1", os.path.join(D, "out", f"frames-{tool}.jpg")], check=True)
        size = sum(os.path.getsize(os.path.join(folder, f)) for f in os.listdir(folder)) // 1024
        print(f"{tool:11s} {dur:6.1f}s  {COUNT} frames  {size} KB")


if __name__ == "__main__":
    main()
