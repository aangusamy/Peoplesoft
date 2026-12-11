"""Re-voice the PSX overview with Kokoro (af_heart): each line starts where the original line started.

usage: python kokoro_voice.py OUT_DIR     -> OUT_DIR/voice.wav and OUT_DIR/psx-overview.vtt
Then put the voice on the video (source: the PSX_voiceover.mp4 recording, backed up in Videos/originals):
  ffmpeg -i psx-overview-voiceover.mp4 -i OUT_DIR/voice.wav -map 0:v -map 1:a -c:v copy
         -af "loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000" -c:a aac -b:a 128k -shortest
         -movflags +faststart ../../public/videos/psx-overview.mp4
"""
import json, os, sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

OUT = sys.argv[1]
MODELS = r"C:\Velu\2026\7PSMOdernize\psx-navigation\videos\source-p2\models"
TOTAL = 102.6
# (start s, caption text, spoken text)
LINES = [
    (0.40, "Introducing PSX.", "Introducing P S X."),
    (2.81, "A modern experience layer for PeopleSoft.", "A modern experience layer for PeopleSoft."),
    (6.51, "This is the new PeopleSoft homepage: workspaces, apps, favorites and recent items, all in one place.",
           "This is the new PeopleSoft homepage. Workspaces, apps, favorites, and recent items, all in one place."),
    (14.71, "The Navigator opens the full menu, filtered by your own security.", "The Navigator opens the full menu, filtered by your own security."),
    (19.92, "Classic pages get the same look.", "Classic pages get the same look."),
    (22.63, "Here is User Profiles, with a new banner and sidebar.", "Here is User Profiles, with a new banner and sidebar."),
    (27.11, "The page tabs move into the sidebar.", "The page tabs move into the sidebar."),
    (29.98, "Click Roles, and PeopleSoft does the rest.", "Click Roles, and PeopleSoft does the rest."),
    (34.11, "Fields, grids and buttons are restyled, but everything still runs on delivered PeopleCode.",
            "Fields, grids, and buttons are restyled, but everything still runs on delivered people code."),
    (41.11, "Press Ctrl+K to search more than 7,000 pages instantly.", "Press control K to search more than seven thousand pages, instantly."),
    (47.61, "Process Monitor opens in the same design, including its pop-up windows.", "Process Monitor opens in the same design, including its pop-up windows."),
    (65.11, "Pick a colour design, like Classic or Midnight.", "Pick a color design, like Classic, or Midnight."),
    (76.10, "Or switch the navigation style, for example to a menu bar.", "Or switch the navigation style, for example, to a menu bar."),
    (87.11, "The delivered homepage is always one click away.", "The delivered homepage is always one click away."),
    (94.10, "No delivered objects changed.", "No delivered objects changed."),
    (96.70, "That's PSX.", "That's P S X."),
]
k = Kokoro(f"{MODELS}/kokoro-v1.0.onnx", f"{MODELS}/voices-v1.0.bin")
SR = 24000
track = np.zeros(int(TOTAL * SR), dtype=np.float32)
cues = []
for i, (t, cap, say) in enumerate(LINES):
    limit = (LINES[i + 1][0] if i + 1 < len(LINES) else TOTAL) - t - 0.25
    speed = 1.0
    while True:
        s, sr = k.create(say, voice="af_heart", speed=speed, lang="en-us")
        assert sr == SR
        a = np.abs(s); idx = np.where(a > 0.01)[0]
        s = s[max(0, idx[0] - int(0.04 * sr)): idx[-1] + int(0.12 * sr)]
        d = len(s) / sr
        if d <= limit or speed >= 1.3:
            break
        speed = round(min(1.3, speed * d / limit + 0.02), 3)
    a0 = int(t * SR)
    track[a0:a0 + len(s)] += s[: len(track) - a0]
    cues.append((t, t + d, cap))
    print(f"{t:6.2f} {d:5.2f}s (slot {limit:5.2f}) speed {speed}  {cap}", flush=True)
sf.write(os.path.join(OUT, "voice.wav"), track, SR)

def ts(x):
    h, r = divmod(x, 3600); m, s = divmod(r, 60)
    return f"{int(h):02d}:{int(m):02d}:{s:06.3f}"
with open(os.path.join(OUT, "psx-overview.vtt"), "w", encoding="utf8") as f:
    f.write("WEBVTT\n\n")
    for n, (a, b, c) in enumerate(cues, 1):
        f.write(f"{n}\n{ts(a)} --> {ts(b)}\n{c}\n\n")
