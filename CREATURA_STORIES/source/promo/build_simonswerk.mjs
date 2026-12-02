#!/usr/bin/env node
// SIMONSWERK — 2 December · Creatura Astana. "Noir" luxury edition: dark stage, champagne hairlines, editorial serif.
// Feed carousel (6 × 1080×1350) + 5 stories (1080×1920: 3 MP4 + 2 PNG).
// Only Creatura's SIMONSWERK range: TECTUS TE 340 3D and TECTUS FVZ (TE 311 3D FVZ 44). Official imagery from simonswerk.com;
// the TECTUS 360° frames are cut out of their white studio background (source/promo/sw_cutout.py) — product pixels untouched.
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
for (const d of [path.join(OUT, 'carousel'), path.join(OUT, 'stories'), TMP]) fs.mkdirSync(d, { recursive: true });
const U = (...p) => pathToFileURL(path.join(...p)).href;
const IMG = (f) => U(A, f);
const CUT = (i) => U(A, 'cut', String(i).padStart(3, '0') + '.png');
const NB = ' ';
const t = (s) => { let x = s; for (let i = 0; i < 2; i++) x = x.replace(/(^|[\s(«>])([А-Яа-яЁёA-Za-z]{1,2}|для|под|без)\s+/g, `$1$2${NB}`); return x.replace(/\s+—/g, NB + '—').replace(/(\d)\s+(кг|мм|°)/g, `$1${NB}$2`); };
const ff = (args) => execFileSync('ffmpeg', ['-loglevel', 'error', '-y', ...args], { stdio: ['ignore', 'inherit', 'inherit'] });

const C = { bg: '#0D0C0B', ivory: '#EEE8DF', mute: 'rgba(238,232,223,.62)', champ: '#BFA57A', hair: 'rgba(191,165,122,.45)' };
const SIM = fs.readFileSync(path.join(A, 'sim_logo.svg'), 'utf8').replace(/<\?xml[^>]*>/, '');
const simLogo = (w, color = C.ivory) => SIM.replace('<svg', `<svg style="display:block;width:${w}px;height:auto;fill:${color}"`).replace(/fill="[^"]*"/g, '');
const fonts = `@font-face{font-family:CG;font-weight:500;src:url(${U(ROOT, 'fonts', 'CormorantGaramond-Medium.ttf')})}
@font-face{font-family:CG;font-weight:600;src:url(${U(ROOT, 'fonts', 'CormorantGaramond-SemiBold.ttf')})}
@font-face{font-family:CG;font-style:italic;font-weight:500;src:url(${U(ROOT, 'fonts', 'CormorantGaramond-MediumItalic.ttf')})}
${[['Regular', 400], ['Medium', 500], ['SemiBold', 600]].map(([n, w]) => `@font-face{font-family:MR;font-weight:${w};src:url(${U(ROOT, 'fonts', `Manrope-${n}.ttf`)})}`).join('')}`;
const css = (W, H, transparent) => `${fonts}*{margin:0;padding:0;box-sizing:border-box}html,body{width:${W}px;height:${H}px;background:${transparent ? 'transparent' : C.bg}}
.s{position:relative;width:${W}px;height:${H}px;overflow:hidden;color:${C.ivory};font-family:MR,sans-serif}
.box{position:absolute;left:96px;right:96px}
.c{text-align:center}
.k{font:500 21px/1.3 MR;letter-spacing:.42em;text-transform:uppercase;color:${C.champ}}
.t{font:500 84px/1.02 CG;letter-spacing:-.01em;color:${C.ivory}}
.t i{font-style:italic;color:${C.champ}}
.p{font:400 29px/1.5 MR;color:${C.mute};letter-spacing:.01em}
.rule{height:1px;width:88px;background:${C.champ}}
.c .rule{margin-left:auto;margin-right:auto}
.ph{position:absolute;background-size:cover;background-position:center}
.frame{position:absolute;border:1px solid ${C.hair};pointer-events:none}
.top{display:flex;justify-content:space-between;align-items:center;font:500 20px/1 MR;letter-spacing:.42em;text-transform:uppercase;color:${C.ivory}}
.top span:last-child{color:${C.champ};letter-spacing:.3em}
.feat{display:flex;justify-content:center;align-items:center;gap:26px;font:500 21px/1.2 MR;letter-spacing:.24em;text-transform:uppercase;color:${C.ivory}}
.feat i{width:1px;height:26px;background:${C.hair}}
.cta{border:1px solid ${C.champ};padding:34px 40px;font:500 31px/1.4 MR;color:${C.ivory};text-align:center}
.cta b{color:${C.champ};font-weight:600;letter-spacing:.08em}
.wm{font:500 30px/1 MR;letter-spacing:.62em;margin-right:-.62em}
.stage{position:absolute;inset:0;background:radial-gradient(ellipse 62% 42% at 50% 46%,#38332D 0%,#1E1B18 48%,${C.bg} 100%)}
.floor{position:absolute;left:50%;transform:translateX(-50%);width:640px;height:70px;border-radius:50%;background:radial-gradient(ellipse at center,rgba(0,0,0,.55) 0%,rgba(0,0,0,0) 70%)}
.cut{position:absolute;left:50%;transform:translateX(-50%)}`;
const shade = (top, h, dir, a) => `<div style="position:absolute;left:0;right:0;top:${top}px;height:${h}px;background:linear-gradient(${dir}deg,rgba(13,12,11,${a}) 0%,rgba(13,12,11,${a * 0.78}) 45%,rgba(13,12,11,0) 100%)"></div>`;
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI'];

// ——— CAROUSEL 1080×1350 · hairline frame inset 36 ———
const fr = '<div class="frame" style="inset:36px"></div>';
const top = (i, left = 'SIMONSWERK · TECTUS') => `<div class="box top" style="top:76px;left:84px;right:84px"><span>${left}</span><span>${ROMAN[i]} / VI</span></div>`;
const CAR = [
  // I — обложка: дверь в интерьере
  `<div class="ph" style="inset:0;background-image:url(${IMG('interior_fvz.jpg')});background-position:50% 62%"></div>
   ${shade(0, 260, 180, 0.7)}${shade(560, 790, 0, 0.96)}${fr}${top(0)}
   <div class="box" style="top:900px;left:84px;right:84px"><div class="t" style="font-size:96px">${t('Детали, которые определяют <i>качество</i>')}</div>
     <div class="rule" style="margin:34px 0 26px"></div><p class="p">${t('SIMONSWERK — дверные петли для продуманных решений')}</p></div>`,
  // II — продукт крупным планом
  `<div class="stage"></div><div class="floor" style="top:1000px"></div>
   <img class="cut" src="${CUT(40)}" style="top:70px;width:1180px">${fr}${top(1, 'TECTUS TE 340 3D')}
   <div class="box c" style="top:1080px"><div class="t" style="font-size:56px">${t('Фурнитура, которая объединяет функциональность и <i>эстетику</i>')}</div></div>`,
  // III — в деталях: конструкция
  `<div class="stage"></div>
   <img class="cut" src="${CUT(84)}" style="top:20px;width:1240px">${fr}${top(2, 'Конструкция TECTUS')}
   <div class="box c" style="top:1000px"><div class="t" style="font-size:56px">${t('Продуманная конструкция для современных дверных <i>решений</i>')}</div>
     <div class="feat" style="margin-top:34px"><span>Скрытая петля</span><i></i><span>3D-регулировка</span><i></i><span>${t('Открывание 180°')}</span></div></div>`,
  // IV — в интерьере: паспарту
  `${top(3, 'TECTUS TE 340 3D')}
   <div class="ph" style="left:120px;top:150px;width:840px;height:754px;background-image:url(${IMG('interior_te340.jpg')})"></div>
   <div class="frame" style="left:104px;top:134px;width:872px;height:786px"></div>
   <div class="box c" style="top:990px"><div class="k">В интерьере</div>
     <div class="t" style="font-size:58px;margin-top:22px">${t('Когда каждая деталь работает на общий <i>результат</i>')}</div></div>${fr}`,
  // V — акцент на бренде
  `<div class="ph" style="inset:0;background-image:url(${IMG('finish_black.jpg')});background-position:50% 40%"></div>
   ${shade(0, 300, 180, 0.8)}${shade(700, 650, 0, 0.97)}${fr}
   <div class="box" style="top:84px;display:flex;justify-content:center">${simLogo(300)}</div>
   <div class="box c" style="top:1030px"><div class="t" style="font-size:60px">${t('SIMONSWERK — внимание к деталям в каждом <i>проекте</i>')}</div></div>`,
  // VI — CTA
  `<div class="stage"></div><div class="floor" style="top:540px;width:420px"></div>
   <img class="cut" src="${CUT(40)}" style="top:40px;width:600px">${fr}
   <div class="box c" style="top:650px"><div class="wm" style="font-size:46px">CREATURA</div>
     <div class="t" style="font-size:58px;margin-top:40px">${t('Подберите подходящее решение для своего <i>проекта</i>')}</div>
     <div class="cta" style="margin-top:40px">${t('Напишите нам слово')} <b>«КАТАЛОГ»</b> — ${t('отправим подробную информацию')}</div>
     <div style="margin-top:44px;display:flex;justify-content:center">${simLogo(200, C.mute)}</div></div>`,
];

// ——— STORIES 1080×1920 · text in y 262–1610, frame inset 40 ———
const sfr = '<div class="frame" style="inset:40px"></div>';
const stop = (n) => `<div class="box top" style="top:262px"><span>CREATURA</span><span>${ROMAN[n - 1]} / V</span></div>`;
const ST = {
  1: { // зацепка — плавное приближение к двери (видео)
    video: 'zoom',
    layers: [
      { start: 0.2, html: `${shade(0, 980, 180, 0.97)}${shade(1180, 740, 0, 0.92)}${sfr}${stop(1)}
        <div class="box" style="top:350px"><div class="k">SIMONSWERK · TECTUS</div>
          <div class="t" style="margin-top:26px;font-size:80px">${t('В качественном интерьере важна каждая <i>деталь</i>.')}</div></div>` },
      { start: 3.2, html: `<div class="box" style="top:1400px"><div class="rule" style="margin-bottom:28px"></div>
          <div class="t" style="font-size:62px;font-style:italic;color:${C.ivory}">${t('Даже та, которую не всегда замечают.')}</div></div>` },
    ] },
  2: { // бренд — петля разворачивается (видео)
    video: 'spinA',
    layers: [{ start: 0.2, html: `${sfr}${stop(2)}<div class="box" style="top:380px;display:flex;justify-content:center">${simLogo(400)}</div>
        <div class="box c" style="top:1340px"><div class="k">TECTUS TE 340 3D</div>
          <div class="t" style="margin-top:24px;font-size:60px">${t('SIMONSWERK — дверная фурнитура для продуманных интерьерных <i>решений</i>')}</div></div>` }] },
  3: { // детали — конструкция (видео)
    video: 'spinB',
    layers: [{ start: 0.2, html: `${sfr}${stop(3)}<div class="box c" style="top:350px"><div class="k">В деталях</div>
          <div class="t" style="margin-top:24px;font-size:66px">${t('Функциональность начинается с правильно подобранной <i>фурнитуры</i>')}</div></div>` },
      { start: 2.4, html: `<div class="box" style="top:1566px"><div class="feat"><span>Скрытая петля</span><i></i><span>3D-регулировка</span><i></i><span>${t('Открывание 180°')}</span></div></div>` }] },
  4: { png: true, html: () => `<div class="stage" style="background:radial-gradient(ellipse 70% 40% at 50% 62%,#2A2622 0%,${C.bg} 100%)"></div>${sfr}${stop(4)}
      <div class="box c" style="top:350px"><div class="k">Новая публикация</div>
        <div class="t" style="margin-top:24px;font-size:66px">${t('Подробнее о SIMONSWERK — в нашей новой <i>публикации</i>')}</div></div>
      <div style="position:absolute;left:220px;top:700px;width:640px;height:800px;box-shadow:0 40px 90px rgba(0,0,0,.6);background:url(${U(OUT, 'carousel', 'slide_01.png')}) 0 0/640px 800px"></div>
      <div class="frame" style="left:204px;top:684px;width:672px;height:832px"></div>
      <div class="box c" style="top:1560px"><div class="k" style="display:inline-flex;gap:18px;align-items:center;color:${C.ivory}">Листайте карусель
        <svg width="40" height="14" viewBox="0 0 40 14"><path d="M0 7h38M32 1l6 6-6 6" fill="none" stroke="${C.champ}" stroke-width="1.4"/></svg></div></div>` },
  5: { png: true, html: () => `<div class="ph" style="left:0;top:0;width:1080px;height:1300px;background-image:url(${IMG('finish_bronze.jpg')});background-position:50% 40%"></div>
      ${shade(0, 560, 180, 0.85)}${shade(620, 690, 0, 1)}<div style="position:absolute;left:0;right:0;top:1300px;bottom:0;background:${C.bg}"></div>${sfr}${stop(5)}
      <div class="box c" style="top:1040px"><div class="t" style="font-size:66px">${t('Подбираете фурнитуру для своего <i>проекта</i>?')}</div>
        <div class="cta" style="margin-top:40px">${t('Напишите нам слово')} <b>«КАТАЛОГ»</b> — ${t('поможем с выбором')}</div>
        <div style="margin-top:46px;display:flex;justify-content:center;align-items:center;gap:30px"><span class="wm" style="font-size:28px">CREATURA</span><span style="width:1px;height:34px;background:${C.hair}"></span>${simLogo(190, C.mute)}</div></div>` },
};

const browser = await chromium.launch(); const page = await browser.newPage();
async function shot(html, file, W, H, transparent = false) {
  await page.setViewportSize({ width: W, height: H });
  const f = path.join(TMP, 'p.html');
  fs.writeFileSync(f, `<!doctype html><html lang="ru"><head><meta charset="utf-8"><style>${css(W, H, transparent)}</style></head><body><div class="s">${html}</div></body></html>`);
  await page.goto(pathToFileURL(f).href);
  await page.evaluate(async () => { await Promise.all(['500 40px CG', 'italic 500 40px CG', '400 20px MR', '500 20px MR', '600 20px MR'].map((x) => document.fonts.load(x, 'Жж'))); await document.fonts.ready;
    await Promise.all([...document.images].map((im) => (im.complete ? 0 : new Promise((r) => { im.onload = im.onerror = r; })))); });
  const lim = H === 1920 ? [250, 1615] : [56, H - 56];
  const bad = await page.evaluate(([a, b]) => [...document.querySelectorAll('.t,.p,.cta,.feat,.k')].map((e) => { const r = e.getBoundingClientRect(); return r.height && (r.top < a || r.bottom > b || r.left < 60 || r.right > innerWidth - 60) ? `${e.textContent.trim().slice(0, 24)} ${Math.round(r.top)}–${Math.round(r.bottom)}` : ''; }).filter(Boolean), lim);
  await page.screenshot({ path: file, omitBackground: transparent });
  if (bad.length) console.log('  ⚠', path.basename(file), bad.join(' | '));
}
for (let i = 0; i < CAR.length; i++) { await shot(CAR[i], path.join(OUT, 'carousel', `slide_0${i + 1}.png`), 1080, 1350); }
console.log('carousel: 6 slides');

// ——— video ———
const audio = path.join(TMP, 'audio');
if (!fs.existsSync(path.join(audio, 'music_ambient.wav'))) execFileSync('python3', [path.join(ROOT, 'source', 'projects', 'make_audio.py'), audio, '24'], { stdio: 'inherit' });
const enc = ['-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', '-r', '30'];
async function background(kind) {
  const out = path.join(TMP, `${kind}.mp4`);
  if (kind === 'zoom') { // slow push-in towards the TECTUS hinge on the door
    const big = path.join(TMP, 'zoom_src.png');
    ff(['-i', path.join(A, 'interior_fvz.jpg'), '-vf', 'scale=-1:5760:flags=lanczos,crop=3240:5760:(iw-3240)*0.86:0', big]);
    const D = 8.5, N = Math.round(D * 30);
    ff(['-loop', '1', '-i', big, '-vf', `zoompan=z='1+0.28*(on/${N})*(on/${N})*(3-2*on/${N})':x='(iw-iw/zoom)*0.62':y='(ih-ih/zoom)*0.44':d=${N}:s=1080x1920:fps=30`, '-frames:v', String(N), ...enc, out]);
    return { file: out, dur: D };
  }
  const stage = path.join(TMP, `stage_${kind}.png`);
  await shot(`<div class="stage" style="background:radial-gradient(ellipse 64% 34% at 50% 50%,#38332D 0%,#1E1B18 48%,${C.bg} 100%)"></div><div class="floor" style="top:${kind === 'spinA' ? 1250 : 1430}px;width:620px"></div>`, stage, 1080, 1920);
  // product layer (cut-out frames with alpha), 1500 px wide, centred
  const seq = path.join(TMP, `${kind}.txt`); const cut = (i) => path.join(A, 'cut', String(i).padStart(3, '0') + '.png');
  const lines = [];
  if (kind === 'spinA') { for (let i = 0; i <= 52; i++) lines.push([cut(i), 1 / 15]); lines.push([cut(52), 2.6]); }
  else { lines.push([cut(52), 1.4]); for (let i = 66; i <= 94; i++) lines.push([cut(i), 1 / 12]); lines.push([cut(94), 2.6]); }
  fs.writeFileSync(seq, lines.map(([f, d]) => `file '${f}'\nduration ${d.toFixed(4)}`).join('\n') + `\nfile '${lines.at(-1)[0]}'\n`);
  const dur = lines.reduce((s, [, d]) => s + d, 0);
  const W = kind === 'spinA' ? 1240 : 1300; const y = kind === 'spinA' ? 330 : 470;
  const xf = kind === 'spinB' ? `,fade=t=out:st=1.15:d=0.25:alpha=1:enable='lt(t,1.4)'` : '';
  ff(['-loop', '1', '-t', dur.toFixed(3), '-i', stage, '-f', 'concat', '-safe', '0', '-i', seq,
    '-filter_complex', `[1:v]format=rgba,scale=${W}:${W}:flags=lanczos,fps=30${xf}[p];[0:v][p]overlay=(W-w)/2:${y}:shortest=1,format=yuv420p`, '-t', dur.toFixed(3), ...enc, out]);
  return { file: out, dur };
}

for (const [n, S] of Object.entries(ST)) {
  const base = path.join(OUT, 'stories', `story_0${n}`);
  for (const f of ['.mp4', '.png', '_poster.png']) fs.rmSync(base + f, { force: true });
  if (S.png) { await shot(S.html(), base + '.png', 1080, 1920); console.log('story', n, 'png'); continue; }
  const v = await background(S.video); const T = v.dur;
  const inputs = ['-i', v.file]; let fc = ''; let cur = '0:v';
  for (const [i, l] of S.layers.entries()) {
    const png = path.join(TMP, `L${n}_${i}.png`); await shot(l.html, png, 1080, 1920, true);
    inputs.push('-loop', '1', '-t', T.toFixed(3), '-i', png);
    fc += `[${i + 1}:v]format=rgba,fade=t=in:st=${l.start}:d=0.9:alpha=1[o${i}];[${cur}][o${i}]overlay=0:0[v${i}];`; cur = `v${i}`;
  }
  const ai = S.layers.length + 1; inputs.push('-i', path.join(audio, 'music_ambient.wav'));
  fc += `[${ai}:a]atrim=${n * 3}:${(n * 3 + T).toFixed(3)},asetpts=PTS-STARTPTS,afade=t=in:d=0.6,afade=t=out:st=${(T - 1).toFixed(2)}:d=1[a]`;
  ff([...inputs, '-filter_complex', fc, '-map', `[${cur}]`, '-map', '[a]', '-t', T.toFixed(3), '-c:v', 'libx264', '-crf', '17', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-r', '30', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', base + '.mp4']);
  ff(['-ss', (T - 0.5).toFixed(2), '-i', base + '.mp4', '-frames:v', '1', base + '_poster.png']);
  console.log('story', n, `${T.toFixed(1)} s`);
}
await browser.close();
