// Renders the videos in script.json: HTML scenes (stage.html) captured frame by frame with Edge, real clips
// composited by ffmpeg, then voice + music (mix.py), then the final MP4 and captions into ../public/videos.
//
// usage:
//   node render.mjs                     every video
//   node render.mjs trailer doctor      only these videos
//   node render.mjs trailer --preview   one still per scene in out/<id>/preview (fast, to check layout)
//   node render.mjs trailer --scenes psx,end   re-render only these scenes, then rebuild the video
import { chromium } from 'playwright-core';
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const D = path.dirname(fileURLToPath(import.meta.url));
const FF = 'C:/Users/arumu/AppData/Local/Programs/Python/Python311/Lib/site-packages/imageio_ffmpeg/binaries/ffmpeg-win-x86_64-v7.1.exe';
const PY = 'C:/Users/arumu/AppData/Local/Programs/Python/Python311/python.exe';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const PUBLIC = path.join(D, '..', 'public', 'videos');
const FPS = 25, LEAD = 0.6, TAIL = 1.0, FADE = 0.35, NAVY = '0x0B1322';
const WIN = { x: 712, y: 234, w: 1088, h: 612 };

const args = process.argv.slice(2);
const preview = args.includes('--preview');
const onlyScenes = args.includes('--scenes') ? args[args.indexOf('--scenes') + 1].split(',') : null;
const ids = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--scenes');

const script = JSON.parse(fs.readFileSync(path.join(D, 'script.json'), 'utf8'));
const durs = JSON.parse(fs.readFileSync(path.join(D, 'audio', 'durations.json'), 'utf8'));

function ff(argv, input) {
  const r = spawnSync(FF, ['-hide_banner', '-loglevel', 'error', '-y', ...argv], { input, maxBuffer: 1 << 30 });
  if (r.status) throw new Error(r.stderr.toString());
}

function timeline(v) {
  let t = 0;
  const scenes = v.scenes.map((s) => {
    const key = `${v.id}-${s.id}`;
    if (!durs[key]) throw new Error(`no voice for ${key}: run python tts.py`);
    const voDur = durs[key].dur;
    const dur = Math.max(s.min || 0, LEAD + voDur + TAIL);
    const x = { ...s, start: t, dur, voStart: LEAD, voDur, wav: path.join(D, 'audio', `${key}.wav`) };
    t += dur;
    return x;
  });
  return { scenes, total: t };
}

async function renderScene(page, s, file) {
  const isClip = s.type === 'product' && s.visual.type === 'clip';
  await page.evaluate((sc) => window.setupScene(sc), s);
  const n = Math.round(s.dur * FPS);
  const fade = `fade=t=in:st=0:d=${FADE}:color=${NAVY},fade=t=out:st=${(s.dur - FADE).toFixed(3)}:d=${FADE}:color=${NAVY}`;
  const enc = ['-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', '-r', String(FPS), '-an'];
  let argv;
  if (isClip) {
    const segs = s.visual.segments;
    const inputs = segs.flatMap(([a, b]) => ['-ss', String(a), '-t', String(b - a), '-i', path.resolve(D, s.visual.src)]);
    const crop = s.visual.crop ? `crop=${s.visual.crop[2]}:${s.visual.crop[3]}:${s.visual.crop[0]}:${s.visual.crop[1]},` : '';
    const parts = segs.map((_, i) => `[${i + 1}:v]${crop}scale=${WIN.w}:${WIN.h}:flags=lanczos,fps=${FPS},setsar=1,setpts=PTS-STARTPTS[s${i}]`).join(';');
    const cat = segs.map((_, i) => `[s${i}]`).join('') + `concat=n=${segs.length}:v=1:a=0[cat]`;
    const fc = `${parts};${cat};[cat]tpad=stop_mode=clone:stop_duration=60,trim=duration=${s.dur.toFixed(3)},setpts=PTS-STARTPTS,`
      + `pad=1920:1080:${WIN.x}:${WIN.y}:color=${NAVY}[base];[base][0:v]overlay=0:0:format=auto:shortest=1,${fade},format=yuv420p[v]`;
    argv = ['-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-', ...inputs, '-filter_complex', fc, '-map', '[v]', ...enc, file];
  } else {
    argv = ['-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-vf', `${fade},format=yuv420p`, ...enc, file];
  }
  const proc = spawn(FF, ['-hide_banner', '-loglevel', 'error', '-y', ...argv]);
  let err = '';
  proc.stderr.on('data', (d) => (err += d));
  const done = new Promise((res, rej) => proc.on('close', (c) => (c ? rej(new Error(err)) : res())));
  let last = null, shots = 0;
  for (let f = 0; f < n; f++) {
    const changed = await page.evaluate((t) => window.renderAt(t), f / FPS);
    if (changed || !last) {
      last = await page.screenshot(isClip ? { type: 'png', omitBackground: true } : { type: 'jpeg', quality: 95 });
      shots++;
    }
    if (!proc.stdin.write(last)) await new Promise((r) => proc.stdin.once('drain', r));
  }
  proc.stdin.end();
  await done;
  return shots;
}

const browser = await chromium.launch({ executablePath: EDGE, headless: true });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
await page.goto(pathToFileURL(path.join(D, 'stage.html')).href);
await page.evaluate(() => window.setupScene({ type: 'title', title: 'Aa', kicker: 'Aa', subtitle: 'Aa', vo: '', voStart: 0, voDur: 1 }));
await page.evaluate(() => document.fonts.ready);
if (!(await page.evaluate(() => document.fonts.check('600 40px "IBM Plex Sans"')))) console.warn('warning: IBM Plex Sans did not load');

for (const v of script.videos) {
  if (ids.length && !ids.includes(v.id)) continue;
  const out = path.join(D, 'out', v.id);
  fs.mkdirSync(path.join(out, 'scenes'), { recursive: true });
  const tl = timeline(v);
  console.log(`\n${v.id}: ${tl.scenes.length} scenes, ${tl.total.toFixed(1)} s`);

  if (preview) {
    fs.mkdirSync(path.join(out, 'preview'), { recursive: true });
    for (const s of tl.scenes) {
      await page.evaluate((sc) => window.setupScene(sc), s);
      await page.evaluate((t) => window.renderAt(t), s.dur - TAIL);
      await page.screenshot({ path: path.join(out, 'preview', `${s.id}.png`) });
    }
    console.log(`previews in ${path.join(out, 'preview')}`);
    continue;
  }

  for (const s of tl.scenes) {
    const file = path.join(out, 'scenes', `${s.id}.mp4`);
    if (onlyScenes && !onlyScenes.includes(s.id) && fs.existsSync(file)) continue;
    const t0 = Date.now();
    const shots = await renderScene(page, s, file);
    console.log(`  ${s.id.padEnd(10)} ${s.dur.toFixed(1).padStart(5)} s  ${shots} captures  ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  }

  fs.writeFileSync(path.join(out, 'timeline.json'), JSON.stringify({ total: tl.total, scenes: tl.scenes.map((s) => ({
    id: s.id, vo: s.vo, wav: s.wav, voStart: s.start + s.voStart, voDur: s.voDur })) }, null, 1));
  const list = tl.scenes.map((s) => `file '${path.join(out, 'scenes', `${s.id}.mp4`).replace(/\\/g, '/')}'`).join('\n');
  fs.writeFileSync(path.join(out, 'scenes.txt'), list);
  ff(['-f', 'concat', '-safe', '0', '-i', path.join(out, 'scenes.txt'), '-c', 'copy', path.join(out, 'silent.mp4')]);
  const r = spawnSync(PY, [path.join(D, 'mix.py'), v.id], { encoding: 'utf8' });
  if (r.status) throw new Error(r.stderr);
  console.log('  ' + r.stdout.trim());
  fs.mkdirSync(PUBLIC, { recursive: true });
  const final = path.join(PUBLIC, `${v.output}.mp4`);
  ff(['-i', path.join(out, 'silent.mp4'), '-i', path.join(out, 'mix.wav'), '-map', '0:v', '-map', '1:a', '-c:v', 'copy',
    '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-c:a', 'aac', '-b:a', '160k', '-ar', '48000', '-shortest', '-movflags', '+faststart', final]);
  fs.copyFileSync(path.join(out, 'captions.vtt'), path.join(PUBLIC, `${v.output}.vtt`));
  console.log(`  -> ${final}`);
}
await browser.close();
