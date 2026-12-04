#!/usr/bin/env node
// CREATURA — Instagram stories 3–5 December (12 × 1080×1920, MP4 with slow camera motion + posters; 04/4 also a repost background PNG).
// Official imagery only: SALICE (salice.com), FORMANI (formani.com), SERVETTO (servetto.it + official YouTube preview), CEAM (ceamitalia.it), VERUM (verumitaly.com).
//   node source/promo/build_d35.mjs [--only 3-2]
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const A = path.join(ROOT, 'assets', 'promo', 'd35');
const OUT = path.join(ROOT, 'PROMO', '2026-12-03_05_CREATURA');
const TMP = path.join(ROOT, 'source', 'promo', '.tmp_d35');
fs.mkdirSync(TMP, { recursive: true });
const only = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1] : null;
const U = (...p) => pathToFileURL(path.join(...p)).href;
const NB = ' ';
const t = (s) => { let x = s; for (let i = 0; i < 2; i++) x = x.replace(/(^|[\s(«>])([А-Яа-яЁёA-Za-z]{1,2}|для|под|без)\s+/g, `$1$2${NB}`); return x.replace(/\s+—/g, NB + '—'); };
const ff = (args) => execFileSync('ffmpeg', ['-loglevel', 'error', '-y', ...args], { stdio: ['ignore', 'inherit', 'inherit'] });

// ——— day palettes (one Creatura system, three moods) ———
const DAY = {
  3: { label: '3 декабря', bg: '#1B1917', fg: '#F2EDE6', mute: 'rgba(242,237,230,.72)', acc: '#CBB89D', hair: 'rgba(203,184,157,.42)', shade: '27,25,23' },
  4: { label: '4 декабря', bg: '#ECEAE6', fg: '#1E1D1B', mute: 'rgba(30,29,27,.66)', acc: '#8A775F', hair: 'rgba(138,119,95,.42)', shade: '236,234,230' },
  5: { label: '5 декабря', bg: '#241F1B', fg: '#F3EEE7', mute: 'rgba(243,238,231,.72)', acc: '#D2BC97', hair: 'rgba(210,188,151,.42)', shade: '36,31,27' },
};
const FONTS = `@font-face{font-family:CG;font-weight:600;src:url(${U(ROOT, 'fonts', 'CormorantGaramond-SemiBold.ttf')})}
@font-face{font-family:CG;font-weight:500;src:url(${U(ROOT, 'fonts', 'CormorantGaramond-Medium.ttf')})}
@font-face{font-family:CG;font-style:italic;font-weight:500;src:url(${U(ROOT, 'fonts', 'CormorantGaramond-MediumItalic.ttf')})}
${[400, 500, 600].map((w) => `@font-face{font-family:M;font-weight:${w};src:url(${U(ROOT, 'fonts', 'brands', `Montserrat-${w}.ttf`)})}`).join('')}`;
const css = (D) => `${FONTS}*{margin:0;padding:0;box-sizing:border-box}html,body{width:1080px;height:1920px;background:transparent}
.s{position:relative;width:1080px;height:1920px;overflow:hidden;color:${D.fg};font-family:M,sans-serif}
.box{position:absolute;left:96px;right:96px}
.hdr{top:262px;display:flex;justify-content:space-between;align-items:center;font:500 20px/1 M;letter-spacing:.42em}
.hdr span:last-child{color:${D.acc};letter-spacing:.24em}
.k{font:500 21px/1.3 M;letter-spacing:.3em;text-transform:uppercase;color:${D.acc}}
.t{font:600 84px/1.02 CG;letter-spacing:-.005em}
.t i{font-style:italic;font-weight:500;color:${D.acc}}
.p{font:400 30px/1.45 M;color:${D.mute}}
.rule{height:1px;width:84px;background:${D.acc}}
.cap{font:500 18px/1.35 M;letter-spacing:.22em;text-transform:uppercase;color:${D.mute}}
.cta{border:1px solid ${D.acc};padding:28px 34px;font:500 30px/1.35 M}
.ct{display:grid;grid-template-columns:1fr 1fr;gap:30px;border-top:1px solid ${D.hair};padding-top:26px}
.ct b{display:block;font:600 19px/1 M;letter-spacing:.3em;color:${D.acc};margin-bottom:12px}
.ct div{font:400 22px/1.45 M;color:${D.fg}}
.ct span{display:block;font-weight:600;margin-top:6px}`;
const shade = (D, top, h, dir, a) => `<div style="position:absolute;left:0;right:0;top:${top}px;height:${h}px;background:linear-gradient(${dir}deg,rgba(${D.shade},${a}) 0%,rgba(${D.shade},${a * 0.82}) 45%,rgba(${D.shade},0) 100%)"></div>`;
const hdr = (D, n) => `<div class="box hdr"><span>CREATURA</span><span>${D.label} · ${n}/4</span></div>`;
const contacts = (top) => `<div class="box" style="top:${top}px"><div class="ct">
  <div><b>АСТАНА</b>${t('Керей Жәнібек хандар, 42, офис 15')}<span>+7 701 070 98 32</span></div>
  <div><b>АЛМАТЫ</b>${t('Аль-Фараби, 53А')}<span>+7 701 720 98 32</span></div></div></div>`;
// standard story: top title block over photo + bottom product label
const std = (d, n, kicker, title, opt = {}) => { const D = DAY[d];
  return `${shade(D, 0, opt.topShade || 920, 180, opt.topA || 0.97)}${opt.cta ? shade(D, 820, 300, 0, 1) + `<div style="position:absolute;left:0;right:0;top:1100px;bottom:0;background:${D.bg}"></div>` : shade(D, 1440, 480, 0, 0.85)}${hdr(D, n)}
    <div class="box" style="top:340px"><div class="k">${kicker}</div><div class="rule" style="margin:26px 0"></div><div class="t" style="font-size:${opt.size || 80}px">${title}</div></div>
    ${opt.cap ? `<div class="box" style="top:${opt.cta ? 1060 : 1560}px"><div class="cap">${opt.cap}</div></div>` : ''}
    ${opt.cta ? `<div class="box" style="top:1120px"><div class="cta">${t(opt.cta)}</div></div>${contacts(1330)}` : ''}`; };

// ——— 12 stories ———
const S = [
  // 3 декабря
  { id: '3-1', d: 3, shots: [{ img: 'grav_det', a: [0.42, 0.5, 1.0], b: [0.5, 0.5, 0.6], dur: 4.4 }, { img: 'grav_7987', a: [0.45, 0.5, 1.0], b: [0.4, 0.45, 0.8], dur: 4.4 }],
    html: std(3, 1, 'SALICE · Exedra Gravity', t('Функциональность, <i>продуманная до деталей</i>'), { cap: 'Система для дверей с убиранием в нишу · SALICE' }) },
  { id: '3-2', d: 3, shots: [{ img: 'formani_one_p', a: [0.5, 0.52, 1.0], b: [0.5, 0.52, 0.8], dur: 3.2 }, { img: 'formani_eclipse_p', a: [0.5, 0.52, 1.0], b: [0.5, 0.52, 0.8], dur: 3.2 }, { img: 'formani_pba_p', a: [0.5, 0.52, 1.0], b: [0.5, 0.52, 0.8], dur: 3.2 }],
    html: std(3, 2, 'FORMANI', t('Детали, которые формируют <i>характер интерьера</i>'), { cap: 'FORMANI · ONE · ECLIPSE · коллекция PBA' }) },
  { id: '3-3', d: 3, shots: [{ img: 'serv_room', a: [0.3, 0.5, 0.6], b: [0.68, 0.5, 0.6], dur: 4.6 }, { img: 'serv_down', a: [0.4, 0.5, 0.7], b: [0.48, 0.55, 0.52], dur: 4.2 }],
    html: std(3, 3, 'SERVETTO 2004', t('Удобство хранения — <i>в одном движении</i>'), { cap: 'Пантограф для гардероба · SERVETTO, Италия' }) },
  { id: '3-4', d: 3, shots: [{ img: 'ceam_1131s', a: [0.7, 0.5, 0.9], b: [0.72, 0.48, 0.5], dur: 3.4 }, { img: 'ceam_1230s', a: [0.65, 0.5, 0.9], b: [0.68, 0.5, 0.52], dur: 3.4 }, { img: 'ceam_1418', a: [0.62, 0.5, 0.9], b: [0.66, 0.5, 0.55], dur: 3.4 }],
    html: std(3, 4, 'CEAM · петли', t('Надёжность начинается с <i>правильной фурнитуры</i>'), { size: 74, cap: 'CEAM · скрытые петли', cta: 'Подберём решения для вашего проекта. Свяжитесь с Creatura.' }) },
  // 4 декабря — VERUM NUDA GALA (светлая серия)
  { id: '4-1', d: 4, shots: [{ img: 'gala_8', a: [0.56, 0.47, 0.84], b: [0.56, 0.47, 0.78], dur: 7.5 }],
    html: std(4, 1, 'VERUM · NUDA GALA', t('У VERUM NUDA GALA — <i>новые цвета</i>'), { topA: 0.9 }) },
  { id: '4-2', d: 4, shots: [{ img: 'gala_5', a: [0.56, 0.47, 0.84], b: [0.56, 0.47, 0.8], dur: 4 }, { img: 'gala_4', a: [0.56, 0.47, 0.84], b: [0.56, 0.47, 0.8], dur: 4 }],
    html: std(4, 2, 'VERUM · NUDA GALA', t('Дизайн, в котором важна <i>каждая деталь</i>'), { cap: 'Ручка без розетки · коллекция NUDA' }) },
  { id: '4-3', d: 4, shots: [1, 2, 3, 4, 5, 6, 7, 8].map((k) => ({ img: `gala_${k}`, a: [0.56, 0.47, 0.84], b: [0.56, 0.47, 0.82], dur: 1.55 })), xf: 0.5,
    html: std(4, 3, 'VERUM · NUDA GALA', t('Новые оттенки — <i>новые возможности</i> для интерьера'), { size: 74 }) },
  { id: '4-4', d: 4, repost: true },
  // 5 декабря
  { id: '5-1', d: 5, shots: [6, 2, 8, 3].map((k) => ({ img: `gala_${k}`, a: [0.56, 0.47, 0.84], b: [0.56, 0.47, 0.8], dur: 2.2 })), xf: 0.6, light: true,
    html: null },
  { id: '5-2', d: 5, shots: [{ img: 'wind_hero', a: [0.62, 0.5, 0.6], b: [0.58, 0.45, 0.38], dur: 4.2 }, { img: 'wind_8326', a: [0.5, 0.5, 0.95], b: [0.55, 0.45, 0.7], dur: 4.2 }],
    html: std(5, 2, 'SALICE · WIND', t('Продуманные решения для <i>кухонных фасадов</i>'), { cap: 'Подъёмный механизм для фасадов · SALICE' }) },
  { id: '5-3', d: 5, shots: [{ img: 'pinhang_det', a: [0.5, 0.5, 0.95], b: [0.5, 0.5, 0.7], dur: 3.6 }, { img: 'pinhang_5446', a: [0.5, 0.5, 1.0], b: [0.5, 0.55, 0.8], dur: 4.6 }],
    html: std(5, 3, 'SALICE · Pin Hang', t('Даже небольшие детали <i>делают мебель удобнее</i>'), { size: 76, cap: 'Система Pin · выдвижные крючки · SALICE' }) },
  { id: '5-4', d: 5, shots: [{ img: 'pinwine_det', a: [0.5, 0.5, 0.9], b: [0.45, 0.5, 0.62], dur: 3.6 }, { img: 'pinwine_4026', a: [0.5, 0.45, 1.0], b: [0.5, 0.55, 0.78], dur: 4.6 }],
    html: std(5, 4, 'SALICE · Pin Wine', t('Порядок и удобство <i>в каждой детали</i>'), { cap: 'Система Pin · держатели для бутылок', cta: 'Ищете фурнитуру для своего проекта? Обращайтесь в Creatura.' }) },
];
// 5-1: light gala palette on dark day → frame the handle in a light panel
S.find((s) => s.id === '5-1').html = (() => { const D = DAY[5];
  return `<div style="position:absolute;left:0;right:0;top:0;height:640px;background:${D.bg}"></div><div style="position:absolute;left:0;right:0;top:1500px;bottom:0;background:${D.bg}"></div>
    ${hdr(D, 1)}<div class="box" style="top:340px"><div class="k">VERUM · NUDA GALA</div><div class="rule" style="margin:24px 0"></div>
    <div class="t" style="font-size:76px">${t('VERUM NUDA GALA — <i>эстетика в деталях</i>')}</div></div>
    <div class="box" style="top:1550px"><div class="cap">${t('Форма и оттенки коллекции NUDA GALA')}</div></div>`; })();

// ——— render ———
const browser = await chromium.launch(); const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
async function png(D, html, file, opaque = false) {
  const f = path.join(TMP, 'p.html');
  fs.writeFileSync(f, `<!doctype html><html lang="ru"><head><meta charset="utf-8"><style>${css(D)}${opaque ? `html,body{background:${D.bg}}` : ''}</style></head><body><div class="s">${html}</div></body></html>`);
  await page.goto(pathToFileURL(f).href);
  await page.evaluate(async () => { await Promise.all(['600 40px CG', 'italic 500 40px CG', '400 20px M', '500 20px M', '600 20px M'].map((x) => document.fonts.load(x, 'Жжә'))); await document.fonts.ready;
    await Promise.all([...document.images].map((im) => (im.complete ? 0 : new Promise((r) => { im.onload = im.onerror = r; })))); });
  await new Promise((r) => setTimeout(r, 250));
  const bad = await page.evaluate(() => [...document.querySelectorAll('.t,.p,.k,.cap,.cta,.ct')].map((e) => { const r = e.getBoundingClientRect(); return r.height && (r.top < 250 || r.bottom > 1615 || r.right > 1000) ? `${e.textContent.trim().slice(0, 22)} ${Math.round(r.top)}–${Math.round(r.bottom)}` : ''; }).filter(Boolean));
  await page.screenshot({ path: file, omitBackground: !opaque });
  if (bad.length) console.log('  ⚠', path.basename(file), bad.join(' | '));
}
const audio = path.join(TMP, 'audio');
if (!fs.existsSync(path.join(audio, 'music_ambient.wav'))) execFileSync('python3', [path.join(ROOT, 'source', 'projects', 'make_audio.py'), audio, '30'], { stdio: 'inherit' });

for (const st of S) {
  if (only && st.id !== only) continue;
  const D = DAY[st.d]; const dir = path.join(OUT, `${st.d}_DECEMBER`); fs.mkdirSync(dir, { recursive: true });
  const base = path.join(dir, `story_${st.id.split('-')[1]}`);
  for (const e of ['.mp4', '.png', '_poster.png', '_repost_background.png', '_preview.png']) fs.rmSync(base + e, { force: true });
  if (st.repost) {
    // Background for sharing the carousel post: text top, empty centre for the post sticker, CTA + contacts below.
    const frame = (inner) => `<div style="position:absolute;inset:0;background:${D.bg}"></div>${hdr(D, 4)}
      <div class="box" style="top:340px"><div class="k">Новая публикация</div><div class="rule" style="margin:24px 0"></div>
        <div class="t" style="font-size:64px">${t('Больше деталей и новые цветовые решения — <i>в нашей публикации</i>')}</div></div>
      ${inner}
      <div class="box" style="top:1290px"><div class="cta" style="display:flex;justify-content:space-between;align-items:center"><span>Переходите смотреть</span>
        <svg width="40" height="14" viewBox="0 0 40 14"><path d="M0 7h38M32 1l6 6-6 6" fill="none" stroke="${D.acc}" stroke-width="1.4"/></svg></div></div>${contacts(1420)}`;
    await png(D, frame(''), base + '_repost_background.png', true);
    await png(D, frame(`<div style="position:absolute;left:270px;top:720px;width:540px;height:540px;background:#fff url(${U(A, 'gala_6.jpg')}) 48% 47%/auto 900px;box-shadow:0 30px 70px rgba(0,0,0,.18)"></div>
      <div class="cap" style="position:absolute;left:270px;top:690px">${t('здесь — репост карусели')}</div>`), base + '_preview.png', true);
    console.log(st.id, 'repost background + preview'); continue;
  }
  const spec = { out: path.join(TMP, `bg${st.id}.mp4`), W: 1080, H: 1920, fps: 30, xf: st.xf ?? 0.9, shots: st.shots.map((s) => ({ img: path.join(A, s.img + '.jpg'), dur: s.dur, a: s.a, b: s.b })) };
  fs.writeFileSync(path.join(TMP, `kb${st.id}.json`), JSON.stringify(spec));
  const T = JSON.parse(execFileSync('python3', [path.join(ROOT, 'source', 'promo', 'kb.py'), path.join(TMP, `kb${st.id}.json`)]).toString().trim().split('\n').pop()).dur;
  const ov = path.join(TMP, `L${st.id}.png`); await png(D, st.html, ov);
  const seed = Number(st.id.replace('-', '')) % 7;
  const fc = `[1:v]format=rgba,fade=t=in:st=0.25:d=0.8:alpha=1[o];[0:v][o]overlay=0:0[v];[2:a]atrim=${seed * 2}:${(seed * 2 + T).toFixed(3)},asetpts=PTS-STARTPTS,afade=t=in:d=0.6,afade=t=out:st=${(T - 1).toFixed(2)}:d=1[a]`;
  ff(['-i', spec.out, '-loop', '1', '-t', T.toFixed(3), '-i', ov, '-i', path.join(audio, 'music_ambient.wav'), '-filter_complex', fc, '-map', '[v]', '-map', '[a]', '-t', T.toFixed(3),
    '-c:v', 'libx264', '-crf', '17', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-r', '30', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', base + '.mp4']);
  ff(['-ss', (T - 0.6).toFixed(2), '-i', base + '.mp4', '-frames:v', '1', base + '_poster.png']);
  console.log(st.id, `${T.toFixed(1)} s`);
}
await browser.close();
