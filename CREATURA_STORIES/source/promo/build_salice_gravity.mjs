#!/usr/bin/env node
// SALICE GRAVITY (Exedra Gravity) — 5 stories for Creatura Astana (1080×1920 MP4 + poster).
// Footage: official SALICE videos from salice.com/Exedra Gravity page (Vimeo): promo «Exedra Gravity IN/OUT» + technical 3D animation.
// Style after salice.com: white, black grotesk (Inter ≈ Switzer), signature orange #FA4616 as a thin accent.
// Facts only from salice.com: no cables/tie rods/springs; automatic extraction (OUT) / insertion (IN); doors 1100–3000 mm high, 300–900 mm wide, 10–30 mm thick, up to 40 kg.
//   node source/promo/build_salice_gravity.mjs [--only N]
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const V = (f) => path.join(ROOT, 'assets', 'promo', 'salice_gravity', 'video', f + '.mp4');
const OUT = path.join(ROOT, 'PROMO', '2026-12_SALICE_GRAVITY'); const TMP = path.join(ROOT, 'source', 'promo', '.tmp_grav');
for (const d of [OUT, TMP]) fs.mkdirSync(d, { recursive: true });
const only = process.argv.includes('--only') ? Number(process.argv[process.argv.indexOf('--only') + 1]) : 0;
const U = (...p) => pathToFileURL(path.join(...p)).href;
const NB = ' ';
const t = (s) => { let x = s; for (let i = 0; i < 2; i++) x = x.replace(/(^|[\s(«>])([А-Яа-яЁёA-Za-z]{1,2}|для|под|без)\s+/g, `$1$2${NB}`); return x.replace(/\s+—/g, NB + '—').replace(/(\d)\s(мм|кг)/g, `$1${NB}$2`); };
const ff = (args) => execFileSync('ffmpeg', ['-loglevel', 'error', '-y', ...args], { stdio: ['ignore', 'inherit', 'inherit'] });
const IN = '1098131137', OUTV = '1098131425', TECH = '1085695381';

// window: video rectangle on the white page; clips: [file, start, dur, cx]
const S = [
  { win: { y: 330, h: 960 }, clips: [[IN, 9.0, 3.6, 0.5], [OUTV, 10.0, 2.2, 0.5], [IN, 15.0, 3.0, 0.42]],
    html: () => text(1, 'SALICE', 'Детали, которые определяют <i>качество</i> пространства', 'Итальянская фурнитура для мебели и интерьера') },
  { win: { y: 330, h: 960 }, clips: [[TECH, 74.0, 3.6, 0.55], [TECH, 78.0, 4.0, 0.62], [TECH, 86.0, 3.0, 0.55]],
    html: () => text(2, 'SALICE · Exedra Gravity', 'SALICE GRAVITY — технологии, интегрированные в <i>современную мебель</i>', 'Система для дверей с убиранием в нишу') },
  { win: { y: 330, h: 820 }, clips: [[TECH, 80.0, 3.2, 0.6], [TECH, 90.0, 3.0, 0.55], [TECH, 131.0, 4.6, 0.5]],
    html: () => `${hdr(3)}<div class="box" style="top:1190px"><div class="k">Технология в деталях</div>
      <div class="t" style="margin-top:18px;font-size:58px">${t('Инженерная точность начинается с <i>каждой детали</i>')}</div>
      <div class="facts" style="margin-top:28px">
        <div><b>Без тросов, тяг и&nbsp;пружин</b></div><div><b>Автоматические движения</b>выдвижение (OUT) и&nbsp;задвигание (IN)</div>
        <div><b>Двери до&nbsp;40&nbsp;кг</b>высота 1100–3000&nbsp;мм</div></div></div>` },
  { win: { y: 330, h: 960 }, clips: [[IN, 13.6, 3.0, 0.5], [IN, 17.0, 3.6, 0.45], [OUTV, 5.0, 1.6, 0.5]],
    html: () => text(4, 'Эстетика и функциональность', 'Когда функциональность становится естественной частью <i>дизайна</i>', 'Двери уходят в нишу и не мешают пространству') },
  { win: { y: 330, h: 800 }, clips: [[OUTV, 10.0, 2.2, 0.5], [IN, 18.5, 2.4, 0.5], [TECH, 74.0, 2.6, 0.55]],
    html: () => `${hdr(5)}<div class="box" style="top:1170px"><div class="k">Creatura Astana</div>
      <div class="t" style="margin-top:18px;font-size:52px">${t('Подбираете фурнитуру для своего проекта? Познакомьтесь с решениями SALICE в&nbsp;Creatura')}</div>
      <div class="cta" style="margin-top:30px"><span>${t('Напишите нам, чтобы узнать подробности')}</span><svg width="40" height="14" viewBox="0 0 40 14"><path d="M0 7h38M32 1l6 6-6 6" fill="none" stroke="#FA4616" stroke-width="1.8"/></svg></div></div>` },
];
const C = { bg: '#FFFFFF', ink: '#111111', mute: 'rgba(17,17,17,.56)', orange: '#FA4616', hair: 'rgba(17,17,17,.14)' };
const CSS = `${[400, 500, 600, 700].map((w) => `@font-face{font-family:I;font-weight:${w};src:url(${U(ROOT, 'fonts', 'brands', `Inter-${w}.ttf`)})}`).join('')}
*{margin:0;padding:0;box-sizing:border-box}html,body{width:1080px;height:1920px;background:transparent}
.s{position:relative;width:1080px;height:1920px;overflow:hidden;color:${C.ink};font-family:I,sans-serif}
.box{position:absolute;left:72px;right:72px}
.hdr{top:262px;display:flex;justify-content:space-between;align-items:center;font:700 22px/1 I;letter-spacing:.32em}
.hdr span:last-child{font-weight:500;color:${C.mute};letter-spacing:.2em}
.hdr i{display:inline-block;width:28px;height:3px;background:${C.orange};margin-left:16px;vertical-align:middle}
.k{font:600 20px/1.3 I;letter-spacing:.24em;text-transform:uppercase;color:${C.orange}}
.t{font:600 62px/1.08 I;letter-spacing:-.025em}
.t i{font-style:normal;color:${C.mute}}
.p{font:400 26px/1.45 I;color:${C.mute}}
.facts{display:grid;grid-template-columns:1fr 1fr 1fr;gap:18px;border-top:1px solid ${C.hair};padding-top:22px}
.facts div{font:400 19px/1.4 I;color:${C.mute}}.facts b{display:block;font:600 22px/1.25 I;color:${C.ink};margin-bottom:6px}
.cta{display:flex;justify-content:space-between;align-items:center;border:1.5px solid ${C.ink};padding:26px 30px;font:600 28px/1.3 I}`;
const hdr = (n) => `<div class="box hdr"><span>SALICE<i></i></span><span>CREATURA · ${n}/5</span></div>`;
const text = (n, k, title, sub) => `${hdr(n)}<div class="box" style="top:1330px"><div class="k">${k}</div>
  <div class="t" style="margin-top:16px;font-size:54px">${t(title)}</div><p class="p" style="margin-top:14px">${t(sub)}</p></div>`;

const browser = await chromium.launch(); const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
async function png(html, file) {
  const f = path.join(TMP, 'p.html');
  fs.writeFileSync(f, `<!doctype html><html lang="ru"><head><meta charset="utf-8"><style>${CSS}</style></head><body><div class="s">${html}</div></body></html>`);
  await page.goto(pathToFileURL(f).href);
  await page.evaluate(async () => { await Promise.all(['400 20px I', '500 20px I', '600 20px I', '700 20px I'].map((x) => document.fonts.load(x, 'Жж'))); await document.fonts.ready; });
  await new Promise((r) => setTimeout(r, 250));
  const bad = await page.evaluate(() => [...document.querySelectorAll('.t,.p,.k,.facts,.cta')].map((e) => { const r = e.getBoundingClientRect(); return r.bottom > 1615 || r.right > 1010 ? `${e.textContent.trim().slice(0, 22)} ${Math.round(r.bottom)}` : ''; }).filter(Boolean));
  await page.screenshot({ path: file, omitBackground: true });
  if (bad.length) console.log('  ⚠', path.basename(file), bad.join(' | '));
}
const audio = path.join(TMP, 'audio');
if (!fs.existsSync(path.join(audio, 'music_ambient.wav'))) execFileSync('python3', [path.join(ROOT, 'source', 'projects', 'make_audio.py'), audio, '30'], { stdio: 'inherit' });
const W = 1080, X = 0.5;
for (const [i, st] of S.entries()) {
  const n = i + 1; if (only && n !== only) continue;
  const H = st.win.h; const segs = [];
  for (const [k, [f, ss, d, cx]] of st.clips.entries()) {
    const o = path.join(TMP, `s${n}_${k}.mp4`);
    ff(['-ss', String(ss), '-t', String(d), '-i', V(f), '-an', '-vf', `scale=${W}:${H}:force_original_aspect_ratio=increase:flags=lanczos,crop=${W}:${H}:(iw-${W})*${cx}:(ih-${H})/2,fps=30,format=yuv420p`, '-c:v', 'libx264', '-crf', '15', o]);
    segs.push({ o, d });
  }
  let fc = ''; let prev = '0:v'; let acc = segs[0].d;
  for (let k = 1; k < segs.length; k++) { const l = k === segs.length - 1 ? 'vw' : `x${k}`; fc += `[${prev}][${k}:v]xfade=transition=fade:duration=${X}:offset=${(acc - X).toFixed(2)}[${l}];`; acc += segs[k].d - X; prev = l; }
  const T = acc; const win = path.join(TMP, `win${n}.mp4`);
  ff([...segs.flatMap((s) => ['-i', s.o]), '-filter_complex', fc.replace(/;$/, ''), '-map', '[vw]', '-c:v', 'libx264', '-crf', '15', '-pix_fmt', 'yuv420p', win]);
  const ov = path.join(TMP, `L${n}.png`); await png(st.html(), ov);
  const base = path.join(OUT, `story_0${n}`);
  const f2 = `[0:v][1:v]overlay=0:${st.win.y}[b];[2:v]format=rgba,fade=t=in:st=0.2:d=0.7:alpha=1[o];[b][o]overlay=0:0[v];[3:a]atrim=${n * 3}:${(n * 3 + T).toFixed(2)},asetpts=PTS-STARTPTS,afade=t=in:d=0.6,afade=t=out:st=${(T - 1).toFixed(2)}:d=1[a]`;
  ff(['-f', 'lavfi', '-i', `color=c=white:s=1080x1920:r=30:d=${T.toFixed(2)}`, '-i', win, '-loop', '1', '-t', T.toFixed(2), '-i', ov, '-i', path.join(audio, 'music_ambient.wav'),
    '-filter_complex', f2, '-map', '[v]', '-map', '[a]', '-t', T.toFixed(2), '-c:v', 'libx264', '-crf', '17', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-r', '30', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', base + '.mp4']);
  ff(['-ss', (T / 2).toFixed(2), '-i', base + '.mp4', '-frames:v', '1', base + '_poster.png']);
  console.log(`story ${n}: ${T.toFixed(1)} s`);
}
await browser.close();
