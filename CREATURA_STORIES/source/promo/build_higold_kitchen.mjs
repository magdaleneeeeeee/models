#!/usr/bin/env node
// HIGOLD — акционные кухонные механизмы · 7 stories (1080×1920). Light premium edition (photos are bright by brief).
// Prices: client (₸, −8% applied, re-checked). Names/sizes: official higoldhardware.com tables; 401331–401334: distributor data (see README).
//   node source/promo/build_higold_kitchen.mjs [--only N]  → PROMO/2026-12_HIGOLD_KITCHEN/story_0N.mp4 | .png
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const A = path.join(ROOT, 'assets', 'promo', 'higold_kitchen');
const OUT = path.join(ROOT, 'PROMO', '2026-12_HIGOLD_KITCHEN');
const TMP = path.join(ROOT, 'source', 'promo', '.tmp_kitchen');
for (const d of [OUT, TMP]) fs.mkdirSync(d, { recursive: true });
const only = process.argv.includes('--only') ? Number(process.argv[process.argv.indexOf('--only') + 1]) : 0;
const U = (...p) => pathToFileURL(path.join(...p)).href;
const NB = ' ';
const t = (s) => { let x = s; for (let i = 0; i < 2; i++) x = x.replace(/(^|[\s(«>])([А-Яа-яЁёA-Za-z]{1,2}|для|под|без)\s+/g, `$1$2${NB}`); return x.replace(/\s+—/g, NB + '—').replace(/(\d)\s(мм|ярус)/g, `$1${NB}$2`); };
const ff = (args) => execFileSync('ffmpeg', ['-loglevel', 'error', '-y', ...args], { stdio: ['ignore', 'inherit', 'inherit'] });
const tg = (n) => `${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, NB)}${NB}₸`;

// [article, size, old, new] — prices re-checked: new = old × 0.92 for every line
const P = [
  { ru: 'Узкая выдвижная колонна', en: 'Narrow Tall Larder Unit · Shearer', benefit: 'Даже узкий проём становится полноценным местом для хранения.',
    spec: 'Шкаф 150 мм · 5 ярусов · 100 × 510 × (1685–2085) мм', shots: [{ img: 'narrow', a: [0.5, 0.45, 1.0], b: [0.45, 0.5, 0.82], dur: 8.4 }], v: [['201192', '150 мм', 135000, 124200]] },
  { ru: 'Выдвижная колонна для высокого шкафа', en: 'Tall Cabinet Pull Out Unit · Shearer', benefit: 'Высокий шкаф открывается целиком — каждый ярус на виду.',
    spec: 'Шкаф 300 мм · 5 ярусов', shots: [{ img: 'tall_sea', a: [0.55, 0.5, 1.0], b: [0.6, 0.5, 0.86], dur: 4.6 }, { img: 'tall_room', a: [0.5, 0.45, 1.0], b: [0.5, 0.55, 0.84], dur: 4.6 }], v: [['201182', '300 мм', 233000, 214360]] },
  { ru: 'Опускающаяся сушка для посуды', en: 'Pull Down Elevator Dish Basket · Shearer', benefit: 'Посуда из верхнего шкафа опускается к вам — без табурета.',
    spec: 'Шкаф 800 мм', shots: [{ img: 'dish_use', a: [0.5, 0.5, 1.0], b: [0.42, 0.5, 0.82], dur: 4.6 }, { img: 'dish_close', a: [0.5, 0.5, 1.0], b: [0.5, 0.5, 0.84], dur: 4.6 }], v: [['401223', '800 мм', 174000, 160080]] },
  { ru: 'Подъёмник NEBULA', en: 'Nebula Lifter · HIGOLD', benefit: 'Содержимое верхних шкафов — на уровне рук, с плавной поддержкой.',
    spec: 'Нагрузка до 15 кг', shots: [{ img: 'nebula_room', a: [0.5, 0.3, 0.7], b: [0.5, 0.28, 0.52], dur: 4.6 }, { img: 'nebula_sea', a: [0.72, 0.1, 0.6], b: [0.72, 0.1, 0.46], dur: 4.6 }],
    v: [['401283', '800 мм', 188000, 172960], ['401284', '900 мм', 192000, 176640]] },
  { ru: 'Подъёмная корзина для посуды', en: 'Dish & Bowl Lift Basket · Diamond', benefit: 'Тарелки и чаши под рукой — верхний шкаф работает в полную силу.',
    spec: 'Два уровня хранения', shots: [{ img: 'diamond_room', a: [0.5, 0.42, 1.0], b: [0.5, 0.46, 0.84], dur: 4.6 }, { img: 'diamond_main', a: [0.5, 0.5, 0.62], b: [0.5, 0.5, 0.52], dur: 4.6 }],
    v: [['401331', '600 мм', 106000, 97520], ['401333', '800 мм', 114000, 104880], ['401334', '900 мм', 122000, 112240]] },
];
for (const p of P) for (const [a, , o, n] of p.v) if (Math.round(o * 0.92) !== n) throw new Error(`price check failed ${a}`);
const FROM = Math.min(...P.flatMap((p) => p.v.map((x) => x[3])));
const TOTAL = P.length + 2;

const C = { bg: '#F2EFEA', ink: '#22201E', mute: 'rgba(34,32,30,.6)', gold: '#A98A58', hair: 'rgba(34,32,30,.16)' };
const CSS = `${[400, 500, 600, 700].map((w) => `@font-face{font-family:M;font-weight:${w};src:url(${U(ROOT, 'fonts', 'brands', `Montserrat-${w}.ttf`)})}`).join('')}
*{margin:0;padding:0;box-sizing:border-box}html,body{width:1080px;height:1920px;background:transparent}
.s{position:relative;width:1080px;height:1920px;overflow:hidden;color:${C.ink};font-family:M,sans-serif}
.box{position:absolute;left:96px;right:96px}
.hdr{top:262px;display:flex;justify-content:space-between;align-items:center;font:600 21px/1 M;letter-spacing:.5em}
.hdr b{font-weight:600;color:${C.gold};letter-spacing:.3em;margin-left:18px}
.hdr span:last-child{letter-spacing:.28em;color:${C.mute};font-weight:500}
.k{font:600 21px/1.3 M;letter-spacing:.3em;text-transform:uppercase;color:${C.gold}}
.t{font:600 60px/1.08 M;letter-spacing:-.015em}
.p{font:400 28px/1.45 M;color:${C.mute}}
.badge{display:flex;align-items:center;justify-content:center;width:140px;height:140px;border-radius:50%;background:${C.gold};color:#fff;font:600 40px/1 M}
.tbl .head{display:flex;justify-content:space-between;font:600 17px/1 M;letter-spacing:.28em;text-transform:uppercase;color:${C.mute};padding-bottom:14px;border-bottom:1px solid ${C.hair}}
.row{display:flex;justify-content:space-between;align-items:center;padding:16px 0;border-bottom:1px solid ${C.hair}}
.sz{font:600 42px/1 M}.sz small{font-size:22px;font-weight:500;color:${C.mute};margin-left:6px}
.art{font:600 21px/1 M;letter-spacing:.14em;color:${C.mute};margin-top:10px}
.pr{text-align:right}
.old{display:inline-block;font:500 28px/1 M;color:${C.mute};text-decoration:line-through;text-decoration-color:${C.gold};text-decoration-thickness:2px}
.new{font:700 62px/1 M;letter-spacing:-.02em;margin-top:8px}
.big .new{font-size:100px}.big .old{font-size:36px}
.cap{font:600 18px/1.4 M;letter-spacing:.2em;text-transform:uppercase;color:${C.mute}}`;
const fade = (top, h, dir, a) => `<div style="position:absolute;left:0;right:0;top:${top}px;height:${h}px;background:linear-gradient(${dir}deg,rgba(242,239,234,${a}) 0%,rgba(242,239,234,${a * 0.85}) 45%,rgba(242,239,234,0) 100%)"></div>`;
const hdr = (n) => `<div class="box hdr"><span>HIGOLD<b>−8%</b></span><span>${String(n).padStart(2, '0')} / ${String(TOTAL).padStart(2, '0')}</span></div>`;
const solid = (top) => `<div style="position:absolute;left:0;right:0;top:${top}px;bottom:0;background:${C.bg}"></div>`;

const S = [];
S.push({ shots: [{ img: 'tall_room', a: [0.5, 0.4, 1.0], b: [0.5, 0.55, 0.84], dur: 7.5 }], H: 1920,
  html: `${fade(0, 900, 180, 0.97)}${solid(1260)}${fade(960, 300, 0, 1)}${hdr(1)}
    <div class="box" style="top:340px"><div class="k">Акция · HIGOLD</div>
      <div class="t" style="margin-top:24px;font-size:72px">${t('Специальные цены на продукцию HIGOLD')}</div>
      <p class="p" style="margin-top:22px;color:${C.ink}">${t('Выбирайте функциональные решения для вашего интерьера по специальным ценам.')}</p></div>
    <div class="box" style="top:1330px;display:flex;align-items:center;gap:36px"><div class="badge">−8%</div>
      <div><div class="cap">${P.reduce((s, p) => s + p.v.length, 0)} позиций · цены от</div><div class="new" style="font:700 76px/1 M;margin-top:12px">${tg(FROM)}</div></div></div>` });
P.forEach((p, i) => {
  const multi = p.v.length > 1; const top = multi ? 1260 - (p.v.length - 2) * 96 : 1290;
  const block = multi
    ? `<div class="tbl"><div class="head"><span>Шкаф · артикул</span><span>Цена со скидкой</span></div>${p.v.map(([a, sz, o, n]) => `<div class="row"><div><div class="sz">${sz.replace(' мм', '<small>мм</small>')}</div><div class="art">АРТ. ${a}</div></div><div class="pr"><div class="old">${tg(o)}</div><div class="new">${tg(n)}</div></div></div>`).join('')}</div>`
    : (() => { const [a, sz, o, n] = p.v[0]; return `<div class="big" style="display:flex;justify-content:space-between;align-items:flex-end;border-top:1px solid ${C.hair};padding-top:24px">
        <div><div class="art" style="margin:0;font-size:24px">АРТ. ${a}</div><div class="sz" style="margin-top:16px">${sz}</div></div>
        <div class="pr"><div class="old">${tg(o)}</div><div class="new">${tg(n)}</div></div></div>`; })();
  S.push({ shots: p.shots, H: top + 20, html: `${fade(0, 780, 180, 0.99)}${solid(top)}${fade(top - 200, 200, 0, 1)}${hdr(i + 2)}
    <div class="box" style="top:330px"><div class="k">${p.en}</div><div class="t" style="margin-top:16px">${t(p.ru)}</div>
      <p class="p" style="margin-top:18px;color:${C.ink}">${t(p.benefit)}</p></div>
    <div style="position:absolute;right:96px;top:${top - 190}px" class="badge">−8%</div>
    <div class="box" style="top:${top - 44}px"><div class="cap" style="color:${C.ink}">${t(p.spec)}</div></div>
    <div class="box" style="top:${top}px">${block}</div>` });
});
S.push({ shots: [{ img: 'diamond_wide', a: [0.5, 0.5, 0.6], b: [0.45, 0.5, 0.48], dur: 7.5 }], H: 1920,
  html: `${fade(0, 900, 180, 0.97)}${solid(1180)}${fade(880, 300, 0, 1)}${hdr(TOTAL)}
    <div class="box" style="top:340px"><div class="k">HIGOLD · −8%</div><div class="t" style="margin-top:24px;font-size:80px">${t('Понравилась позиция?')}</div></div>
    <div class="box" style="top:1200px"><div style="background:${C.ink};color:${C.bg};padding:34px 38px;font:500 32px/1.4 M">${t('Напишите нам слово')} <b style="color:#D9BD8C;font-weight:700">«КАТАЛОГ»</b>, ${t('и менеджер поможет подобрать подходящее решение.')}</div>
      <p class="p" style="margin-top:28px;color:${C.ink}">${t('Также можно связаться с менеджером по номеру телефона в шапке профиля.')}</p>
      <div class="cap" style="margin-top:26px">${t('Цены в тенге · скидка 8% уже учтена')}</div></div>` });

const browser = await chromium.launch(); const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
async function png(html, file) {
  const f = path.join(TMP, 'p.html');
  fs.writeFileSync(f, `<!doctype html><html lang="ru"><head><meta charset="utf-8"><style>${CSS}</style></head><body><div class="s">${html}</div></body></html>`);
  await page.goto(pathToFileURL(f).href);
  await page.evaluate(async () => { await Promise.all(['400 20px M', '500 20px M', '600 20px M', '700 20px M'].map((x) => document.fonts.load(x, 'Жж₸'))); await document.fonts.ready; });
  await new Promise((r) => setTimeout(r, 250));
  const bad = await page.evaluate(() => [...document.querySelectorAll('.t,.p,.k,.row,.cap,.badge,.new,.tbl')].map((e) => { const r = e.getBoundingClientRect(); return r.height && (r.top < 250 || r.bottom > 1615 || r.right > 1000) ? `${e.textContent.trim().slice(0, 22)} ${Math.round(r.top)}–${Math.round(r.bottom)}` : ''; }).filter(Boolean));
  await page.screenshot({ path: file, omitBackground: true });
  if (bad.length) console.log('  ⚠', path.basename(file), bad.join(' | '));
}
const audio = path.join(TMP, 'audio');
if (!fs.existsSync(path.join(audio, 'music_ambient.wav'))) execFileSync('python3', [path.join(ROOT, 'source', 'projects', 'make_audio.py'), audio, '30'], { stdio: 'inherit' });
for (const [i, st] of S.entries()) {
  const n = i + 1; if (only && n !== only) continue;
  const base = path.join(OUT, `story_0${n}`);
  const spec = { out: path.join(TMP, `bg${n}.mp4`), W: 1080, H: st.H, fps: 30, xf: 0.9, shots: st.shots.map((s) => ({ img: path.join(A, s.img + '.jpg'), dur: s.dur || 4.6, a: s.a, b: s.b })) };
  fs.writeFileSync(path.join(TMP, `kb${n}.json`), JSON.stringify(spec));
  const T = JSON.parse(execFileSync('python3', [path.join(ROOT, 'source', 'promo', 'kb.py'), path.join(TMP, `kb${n}.json`)]).toString().trim().split('\n').pop()).dur;
  const ov = path.join(TMP, `L${n}.png`); await png(st.html, ov);
  const fc = `[0:v][1:v]overlay=0:0[b];[2:v]format=rgba,fade=t=in:st=0.2:d=0.7:alpha=1[o];[b][o]overlay=0:0[v];[3:a]atrim=${n * 2}:${(n * 2 + T).toFixed(3)},asetpts=PTS-STARTPTS,afade=t=in:d=0.6,afade=t=out:st=${(T - 1).toFixed(2)}:d=1[a]`;
  ff(['-f', 'lavfi', '-i', `color=c=${C.bg}:s=1080x1920:r=30:d=${T}`, '-i', spec.out, '-loop', '1', '-t', T.toFixed(3), '-i', ov, '-i', path.join(audio, 'music_ambient.wav'),
    '-filter_complex', fc, '-map', '[v]', '-map', '[a]', '-t', T.toFixed(3), '-c:v', 'libx264', '-crf', '17', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-r', '30', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', base + '.mp4']);
  ff(['-ss', (T - 0.6).toFixed(2), '-i', base + '.mp4', '-frames:v', '1', base + '_poster.png']);
  console.log(`story ${n}: ${T.toFixed(1)} s`);
}
await browser.close();
