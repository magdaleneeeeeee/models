#!/usr/bin/env node
// SIMONSWERK — 2 December: feed carousel (6 × 1080×1350) + 5 stories (1080×1920; 3 MP4 + 2 PNG).
// Only Creatura's SIMONSWERK range (TECTUS TE 340 3D, TECTUS FVZ / TE 311 3D FVZ 44). Official imagery from simonswerk.com:
// application photos, product stills and the TECTUS 360° animation frames (product page sequence).
//   node source/promo/build_simonswerk.mjs  → PROMO/2026-12-02_SIMONSWERK/{carousel,stories}
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const A = path.join(ROOT, 'assets', 'promo', 'simonswerk');
const OUT = path.join(ROOT, 'PROMO', '2026-12-02_SIMONSWERK');
const TMP = path.join(ROOT, 'source', 'promo', '.tmp_sw');
for (const d of [OUT, path.join(OUT, 'carousel'), path.join(OUT, 'stories'), TMP]) fs.mkdirSync(d, { recursive: true });
const U = (...p) => pathToFileURL(path.join(...p)).href;
const IMG = (f) => U(A, f);
const SPIN = (i) => U(A, 'spin', String(i).padStart(3, '0') + '.jpg');
const NB = ' ';
const t = (s) => { let x = s; for (let i = 0; i < 2; i++) x = x.replace(/(^|[\s(«])([А-Яа-яЁёA-Za-z]{1,2}|для|под|без)\s+/g, `$1$2${NB}`); return x.replace(/\s+—/g, NB + '—').replace(/(\d)\s+(кг|мм|°)/g, `$1${NB}$2`); };
const ff = (args) => execFileSync('ffmpeg', ['-loglevel', 'error', '-y', ...args], { stdio: ['ignore', 'inherit', 'inherit'] });

const C = { ivory: '#F3F0EB', stone: '#E7E2DA', ink: '#1E1D1B', grey: '#7F7A72', bronze: '#9A8262', white: '#FFFFFF' };
const SIM = fs.readFileSync(path.join(A, 'sim_logo.svg'), 'utf8').replace(/<\?xml[^>]*>/, '');
const simLogo = (w, color = C.ink) => SIM.replace('<svg', `<svg style="display:block;width:${w}px;height:auto;fill:${color}"`).replace(/fill="[^"]*"/g, '');
const fonts = `@font-face{font-family:CG;font-weight:600;src:url(${U(ROOT, 'fonts', 'CormorantGaramond-SemiBold.ttf')})}
@font-face{font-family:CG;font-weight:500;src:url(${U(ROOT, 'fonts', 'CormorantGaramond-Medium.ttf')})}
@font-face{font-family:CG;font-style:italic;font-weight:500;src:url(${U(ROOT, 'fonts', 'CormorantGaramond-MediumItalic.ttf')})}
${[['Regular', 400], ['Medium', 500], ['SemiBold', 600]].map(([n, w]) => `@font-face{font-family:MR;font-weight:${w};src:url(${U(ROOT, 'fonts', `Manrope-${n}.ttf`)})}`).join('')}`;
const css = (W, H, transparent) => `${fonts}*{margin:0;padding:0;box-sizing:border-box}html,body{width:${W}px;height:${H}px;background:${transparent ? 'transparent' : C.ivory}}
.s{position:relative;width:${W}px;height:${H}px;overflow:hidden;color:${C.ink};font-family:MR,sans-serif}
.k{font:600 23px/1.2 MR;letter-spacing:.26em;text-transform:uppercase;color:${C.bronze}}
.t{font:600 74px/1.04 CG;letter-spacing:-.005em}
.t i{font-style:italic;font-weight:500;color:${C.bronze}}
.p{font:500 32px/1.42 MR;color:${C.grey}}
.rule{height:2px;width:96px;background:${C.bronze}}
.ph{position:absolute;background-size:cover;background-position:center}
.cap{font:600 19px/1.2 MR;letter-spacing:.2em;text-transform:uppercase;color:${C.grey}}
.chips{display:flex;flex-wrap:wrap;gap:12px}.chips span{border:1.5px solid rgba(30,29,27,.25);padding:14px 20px;font:600 22px/1 MR;letter-spacing:.06em}
.cta{display:flex;align-items:center;justify-content:space-between;gap:24px;background:${C.ink};color:${C.ivory};font:600 34px/1.3 MR;padding:32px 38px}
.cta svg{flex:none;width:42px;height:42px}
.wm{font:600 44px/1 MR;letter-spacing:.42em}
.mark{display:flex;justify-content:space-between;align-items:center;font:600 22px/1 MR;letter-spacing:.36em}`;
const arrow = (c) => `<svg viewBox="0 0 24 24"><path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="${c}" stroke-width="1.8"/></svg>`;
const shade = (top, h, dir, rgb, a) => `<div style="position:absolute;left:0;right:0;top:${top}px;height:${h}px;background:linear-gradient(${dir}deg,rgba(${rgb},${a}) 0%,rgba(${rgb},${a * 0.7}) 50%,rgba(${rgb},0) 100%)"></div>`;

// ——— CAROUSEL 1080×1350 (margins 80 px) ———
const M = 80;
const CAR = [
  // 1 Обложка — интерьер с дверью
  `<div class="ph" style="left:0;top:0;width:1080px;height:900px;background-image:url(${IMG('interior_fvz.jpg')});background-position:50% 60%"></div>
   <div style="position:absolute;left:${M}px;right:${M}px;top:960px"><div class="k">SIMONSWERK · TECTUS</div>
     <div class="t" style="margin-top:20px;font-size:78px">${t('Детали, которые определяют качество')}</div>
     <p class="p" style="margin-top:20px;font-size:30px">${t('SIMONSWERK — дверные петли для продуманных решений')}</p></div>`,
  // 2 Продукт — петля крупным планом
  `<div style="position:absolute;left:${M}px;right:${M}px;top:${M}px" class="mark"><span>CREATURA</span><span style="color:${C.bronze}">02 / 06</span></div>
   <div class="ph" style="left:${M}px;top:160px;width:920px;height:820px;background:${C.white} url(${SPIN(40)}) 50% 50%/auto 1120px no-repeat"></div>
   <div style="position:absolute;left:${M}px;right:${M}px;top:1010px"><div class="cap">TECTUS TE 340 3D</div>
     <div class="t" style="margin-top:16px;font-size:62px">${t('Фурнитура, которая объединяет функциональность и эстетику')}</div></div>`,
  // 3 В деталях — конструкция
  `<div style="position:absolute;left:${M}px;right:${M}px;top:${M}px" class="mark"><span>CREATURA</span><span style="color:${C.bronze}">03 / 06</span></div>
   <div class="ph" style="left:${M}px;top:160px;width:920px;height:720px;background:${C.white} url(${SPIN(80)}) 50% 50%/auto 1050px no-repeat"></div>
   <div style="position:absolute;left:${M}px;right:${M}px;top:910px"><div class="cap">Конструкция TECTUS</div>
     <div class="t" style="margin-top:16px;font-size:62px">${t('Продуманная конструкция для современных дверных решений')}</div>
     <div class="chips" style="margin-top:28px"><span>${t('Полностью скрытая петля')}</span><span>3D-регулировка</span><span>${t('Открывание 180°')}</span></div></div>`,
  // 4 В интерьере — установленная петля
  `<div class="ph" style="left:0;top:0;width:1080px;height:968px;background-image:url(${IMG('interior_te340.jpg')});background-position:50% 50%"></div>
   <div style="position:absolute;left:${M}px;right:${M}px;top:1010px"><div class="cap">TECTUS TE 340 3D · в интерьере</div>
     <div class="t" style="margin-top:16px;font-size:62px">${t('Когда каждая деталь работает на общий результат')}</div></div>`,
  // 5 Акцент на бренде — предметный кадр
  `<div class="ph" style="inset:0;background-image:url(${IMG('finish_black.jpg')});background-position:50% 40%"></div>
   ${shade(820, 530, 0, '18,17,16', 0.92)}${shade(0, 260, 180, '18,17,16', 0.6)}
   <div style="position:absolute;left:${M}px;top:${M}px">${simLogo(240, C.ivory)}</div>
   <div style="position:absolute;left:${M}px;right:${M}px;top:1080px;color:${C.ivory}">
     <div class="t" style="font-size:60px;color:${C.ivory}">${t('SIMONSWERK — внимание к деталям в каждом проекте')}</div></div>`,
  // 6 CTA — Creatura
  `<div style="position:absolute;left:${M}px;right:${M}px;top:${M}px" class="mark"><span>CREATURA</span><span style="color:${C.bronze}">06 / 06</span></div>
   <div class="ph" style="left:${M}px;top:160px;width:920px;height:520px;background:${C.white} url(${SPIN(100)}) 50% 50%/auto 760px no-repeat"></div>
   <div style="position:absolute;left:${M}px;right:${M}px;top:730px"><div class="wm" style="font-size:58px">CREATURA</div>
     <div class="t" style="margin-top:30px;font-size:60px">${t('Подберите подходящее решение для своего проекта')}</div>
     <div class="cta" style="margin-top:36px"><span>${t('Напишите нам слово «КАТАЛОГ» — отправим подробную информацию')}</span>${arrow(C.ivory)}</div>
     <div style="margin-top:34px">${simLogo(220, C.grey)}</div></div>`,
];

// ——— STORIES 1080×1920 (text within y 262–1610) ———
const hdr = (n) => `<div style="position:absolute;left:96px;right:96px;top:262px" class="mark"><span>CREATURA</span><span style="color:${C.bronze}">${n} / 5</span></div>`;
const ST = {
  // 1 — зацепка: плавное приближение к двери (MP4, фото снизу, текст сверху)
  1: { video: 'zoom', bg: `<div style="position:absolute;inset:0;background:${C.ivory}"></div>`,
    over: `${hdr(1)}<div style="position:absolute;left:96px;right:96px;top:340px"><div class="k">SIMONSWERK · TECTUS</div>
      <div class="t" style="margin-top:22px;font-size:70px">${t('В качественном интерьере важна каждая деталь.')}</div>
      <p class="t" style="margin-top:16px;font-size:58px;font-style:italic;font-weight:500;color:${C.bronze}">${t('Даже та, которую не всегда замечают.')}</p></div>` },
  // 2 — знакомство с брендом: вращение петли (MP4)
  2: { video: 'spinA', bg: `<div style="position:absolute;inset:0;background:${C.white}"></div>`,
    over: `${hdr(2)}<div style="position:absolute;left:96px;right:96px;top:340px">${simLogo(420)}</div>
      <div style="position:absolute;left:96px;right:96px;top:1330px"><div class="cap">TECTUS TE 340 3D</div>
      <div class="t" style="margin-top:18px;font-size:62px">${t('SIMONSWERK — дверная фурнитура для продуманных интерьерных решений')}</div></div>` },
  // 3 — детали: конструкция (MP4)
  3: { video: 'spinB', bg: `<div style="position:absolute;inset:0;background:${C.white}"></div>`,
    over: `${hdr(3)}<div style="position:absolute;left:96px;right:96px;top:340px"><div class="k">В деталях</div>
      <div class="t" style="margin-top:20px;font-size:66px">${t('Функциональность начинается с правильно подобранной фурнитуры')}</div></div>
      <div style="position:absolute;left:96px;right:96px;top:1450px"><div class="chips"><span>${t('Полностью скрытая петля')}</span><span>3D-регулировка</span><span>${t('Открывание 180°')}</span></div></div>` },
  // 4 — анонс публикации (PNG, обложка карусели в рамке)
  4: { png: true, html: () => `<div style="position:absolute;inset:0;background:${C.stone}"></div>${hdr(4)}
      <div style="position:absolute;left:96px;right:96px;top:340px"><div class="k">Новая публикация</div>
        <div class="t" style="margin-top:20px;font-size:64px">${t('Подробнее о SIMONSWERK — в нашей новой публикации.')}</div></div>
      <div style="position:absolute;left:180px;top:720px;width:720px;height:900px;box-shadow:0 30px 70px rgba(30,29,27,.22);background:url(${U(OUT, 'carousel', 'slide_01.png')}) 0 0/720px 900px"></div>
      <div style="position:absolute;left:180px;top:1640px;width:720px;display:flex;justify-content:space-between;align-items:center">
        <div style="display:flex;gap:10px">${[1, 2, 3, 4, 5, 6].map((i) => `<i style="width:12px;height:12px;border-radius:50%;background:${i === 1 ? C.ink : 'rgba(30,29,27,.25)'}"></i>`).join('')}</div>
        <span style="font:600 26px/1 MR;letter-spacing:.14em;text-transform:uppercase;display:flex;gap:14px;align-items:center">Листайте карусель <svg width="34" height="34" viewBox="0 0 24 24"><path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="${C.ink}" stroke-width="1.8"/></svg></span></div>` },
  // 5 — CTA (PNG)
  5: { png: true, html: () => `<div style="position:absolute;inset:0;background:${C.ivory}"></div>
      <div class="ph" style="left:0;top:0;width:1080px;height:1100px;background-image:url(${IMG('finish_bronze.jpg')});background-position:50% 35%"></div>
      ${shade(0, 420, 180, '24,22,20', 0.75)}
      <div style="position:absolute;left:96px;right:96px;top:262px;color:${C.ivory}" class="mark"><span>CREATURA</span><span style="color:${C.ivory}">5 / 5</span></div>
      <div style="position:absolute;left:96px;right:96px;top:1150px"><div class="t" style="font-size:62px">${t('Подбираете фурнитуру для своего проекта?')}</div>
        <div class="cta" style="margin-top:30px"><span>${t('Напишите нам слово «КАТАЛОГ» — поможем с выбором')}</span>${arrow(C.ivory)}</div>
        <div style="margin-top:34px;display:flex;align-items:center;gap:30px"><span class="wm">CREATURA</span><span style="width:2px;height:40px;background:${C.bronze}"></span>${simLogo(230, C.grey)}</div></div>` },
};

const browser = await chromium.launch(); const page = await browser.newPage();
async function shot(html, file, W, H, transparent = false) {
  await page.setViewportSize({ width: W, height: H });
  const f = path.join(TMP, 'p.html');
  fs.writeFileSync(f, `<!doctype html><html lang="ru"><head><meta charset="utf-8"><style>${css(W, H, transparent)}</style></head><body><div class="s">${html}</div></body></html>`);
  await page.goto(pathToFileURL(f).href);
  await page.evaluate(async () => { await Promise.all(['600 40px CG', '500 20px MR', '600 20px MR', 'italic 500 40px CG'].map((x) => document.fonts.load(x, 'Жж'))); await document.fonts.ready; });
  await new Promise((r) => setTimeout(r, 400));
  const lim = H === 1920 ? [250, 1615] : [60, H - 60];
  const bad = await page.evaluate(([a, b]) => [...document.querySelectorAll('.t,.p,.cta,.chips,.k,.cap')].map((e) => { const r = e.getBoundingClientRect(); return r.height && (r.top < a || r.bottom > b || r.right > innerWidth - 60) ? `${e.textContent.trim().slice(0, 24)} ${Math.round(r.top)}–${Math.round(r.bottom)}` : ''; }).filter(Boolean), lim);
  await page.screenshot({ path: file, omitBackground: transparent });
  if (bad.length) console.log('  ⚠', path.basename(file), bad.join(' | '));
}

for (let i = 0; i < CAR.length; i++) { await shot(CAR[i], path.join(OUT, 'carousel', `slide_0${i + 1}.png`), 1080, 1350); console.log('slide', i + 1); }

// ——— video sources ———
const audio = path.join(TMP, 'audio');
if (!fs.existsSync(path.join(audio, 'music_ambient.wav'))) execFileSync('python3', [path.join(ROOT, 'source', 'projects', 'make_audio.py'), audio, '24'], { stdio: 'inherit' });
function clip(kind) {
  const out = path.join(TMP, `${kind}.mp4`);
  if (kind === 'zoom') { // photo block 1080×1360 at y 560, slow push-in towards the hinge
    const big = path.join(TMP, 'zoom_src.png');
    ff(['-i', path.join(A, 'interior_te340.jpg'), '-vf', 'scale=-1:4080:flags=lanczos', big]);
    const D = 8, N = D * 30;
    ff(['-loop', '1', '-i', big, '-vf', `zoompan=z='1+0.42*(on/${N})*(on/${N})*(3-2*on/${N})':x='(iw-iw/zoom)*0.78':y='(ih-ih/zoom)*0.5':d=${N}:s=1080x1260:fps=30,format=yuv420p`, '-frames:v', String(N), '-c:v', 'libx264', '-crf', '16', out]);
    return { file: out, x: 0, y: 660, dur: D };
  }
  const [a, b, hold] = kind === 'spinA' ? [0, 45, 2.5] : [45, 104, 1.4];
  const list = path.join(TMP, `${kind}.txt`);
  const fr = []; for (let i = a; i <= b; i++) fr.push(i);
  fs.writeFileSync(list, fr.map((i) => `file '${path.join(A, 'spin', String(i).padStart(3, '0') + '.jpg')}'\nduration ${1 / 15}`).join('\n') + `\nfile '${path.join(A, 'spin', String(b).padStart(3, '0') + '.jpg')}'\nduration ${hold}\nfile '${path.join(A, 'spin', String(b).padStart(3, '0') + '.jpg')}'\n`);
  ff(['-f', 'concat', '-safe', '0', '-i', list, '-vf', 'scale=1080:1080:flags=lanczos,fps=30,format=yuv420p', '-c:v', 'libx264', '-crf', '16', out]);
  const dur = (b - a + 1) / 15 + hold;
  return { file: out, x: 0, y: kind === 'spinA' ? 300 : 420, dur };
}

for (const [n, S] of Object.entries(ST)) {
  const base = path.join(OUT, 'stories', `story_0${n}`);
  if (S.png) { await shot(S.html(), base + '.png', 1080, 1920); console.log('story', n, 'png'); continue; }
  const v = clip(S.video); const T = Math.max(v.dur, 6.5);
  const bgPng = path.join(TMP, `bg${n}.png`); const ovPng = path.join(TMP, `ov${n}.png`);
  await shot(S.bg, bgPng, 1080, 1920); await shot(S.over, ovPng, 1080, 1920, true);
  const fc = `[0:v]format=yuv420p[b];[1:v]tpad=stop_mode=clone:stop_duration=${T}[vv];[b][vv]overlay=${v.x}:${v.y}:shortest=0[v1];[2:v]format=rgba,fade=t=in:st=0.3:d=0.8:alpha=1[o];[v1][o]overlay=0:0[v2];[3:a]atrim=${n * 3}:${n * 3 + T},asetpts=PTS-STARTPTS,afade=t=in:d=0.6,afade=t=out:st=${T - 1}:d=1[a]`;
  ff(['-loop', '1', '-t', String(T), '-i', bgPng, '-i', v.file, '-loop', '1', '-t', String(T), '-i', ovPng, '-i', path.join(audio, 'music_ambient.wav'),
    '-filter_complex', fc, '-map', '[v2]', '-map', '[a]', '-t', String(T), '-c:v', 'libx264', '-crf', '18', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-r', '30', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', base + '.mp4']);
  ff(['-ss', String(T - 0.4), '-i', base + '.mp4', '-frames:v', '1', base + '_poster.png']);
  console.log('story', n, `${T.toFixed(1)} s`);
}
await browser.close();
