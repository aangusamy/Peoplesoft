# Video studio

Builds the website's videos: the 2-minute suite trailer and the one-minute explainers for AI Studio,
Upgrade Analyzer and psadmin Doctor. Output goes straight into `../public/videos/` (MP4 + captions `.vtt`).

| Video | id | Output |
| --- | --- | --- |
| Suite trailer (home page) | `trailer` | `peoplesoft-ai-studio-trailer.mp4` |
| AI Studio explainer | `ai-studio` | `ai-studio-explainer.mp4` |
| Upgrade Analyzer explainer | `upgrade` | `upgrade-analyzer-explainer.mp4` |
| psadmin Doctor explainer | `doctor` | `psadmin-doctor-explainer.mp4` |

## How it works

1. **`script.json`** — every scene of every video: its type, its on-screen text and the narration (`vo`).
2. **`tts.py`** — speaks each scene's narration with Kokoro (local, voice `af_heart`) into `audio/`.
   Only scenes whose text changed are re-spoken. Product names are spelled out for the voice (`SAY` list).
3. **`stage.html`** — draws any scene at any moment, in the website's style. Text appears when the narration
   reaches it (`cue` = a word from the narration).
4. **`render.mjs`** — captures each scene frame by frame with Edge, puts real clips (PScode, PSiQ, PSX recordings)
   into the window on product scenes, then **`mix.py`** adds the voice, the background music (the same generated
   music as the PScode / PSX videos, ducked under the voice) and writes captions.

## Making a change

```bash
# 1. edit script.json (text, narration, clip times...)
python tts.py                              # re-speak changed narration
node render.mjs trailer --preview          # quick stills in out/trailer/preview/ to check layout
node render.mjs trailer                    # render the full video (about 3 minutes)
node render.mjs trailer --scenes psx,end   # or re-render only some scenes
```

After rendering, update the `duration` of that video in `../lib/products.ts` if it changed.

Scene types: `title`, `points`, `lanes`, `product` (left text + a clip or a diagram), `visual` (a big diagram),
`tiles`, `checklist`, `outro`. Diagrams: `sources`, `threeway`, `worklist`, `consult`, `differential`.

## Needs

- Python 3.11 at `C:\Users\arumu\AppData\Local\Programs\Python\Python311` with kokoro-onnx, soundfile, numpy,
  imageio-ffmpeg (already installed). Kokoro model files are read from the PSX video project (`MODELS` in tts.py).
- Microsoft Edge, and `npm install` here once (playwright-core).
- The source recordings referenced in `script.json` (`visual.src`).
