#!/usr/bin/env node
// HIGOLD — «Специальные цены на механизмы» · 13 stories for Creatura Astana (1080×1920).
// Prices: client (₸, −8% applied). Names/sizes: official HIGOLD (higoldhardware.com, higold.com spec sheets) and, where marked
// in README, HIGOLD Việt Nam / retail listings. Photos: official HIGOLD imagery; motion via source/promo/kb.py.
//   node source/promo/build_higold_sale.mjs [--only N]  → PROMO/2026-12_HIGOLD_SALE/story_NN.mp4 | .png
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const A = path.join(ROOT, 'assets', 'promo', 'higold_sale');
const OUT = path.join(ROOT, 'PROMO', '2026-12_HIGOLD_SALE');
const TMP = path.join(ROOT, 'source', 'promo', '.tmp_sale');
for (const d of [OUT, TMP]) fs.mkdirSync(d, { recursive: true });
const only = process.argv.includes('--only') ? Number(process.argv[process.argv.indexOf('--only') + 1]) : 0;
const U = (...p) => pathToFileURL(path.join(...p)).href;
const NB = ' ';
const t = (s) => { let x = s; for (let i = 0; i < 2; i++) x = x.replace(/(^|[\s(«>])([А-Яа-яЁёA-Za-z]{1,2}|для|под|без)\s+/g, `$1$2${NB}`); return x.replace(/\s+—/g, NB + '—').replace(/(\d)\s(мм|ярус)/g, `$1${NB}$2`); };
const ff = (args) => execFileSync('ffmpeg', ['-loglevel', 'error', '-y', ...args], { stdio: ['ignore', 'inherit', 'inherit'] });
const tg = (n) => `${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, NB)}${NB}₸`;

// ——— products: [article, size label, old, new] ———
const P = [
  { ru: 'Вращающаяся обувница', en: 'O-Shape Rotating Shoe Rack · A Series', benefit: 'Поворот на 180° — вся коллекция обуви перед глазами в одном модуле.',
    spec: '10 ярусов · шкаф от 800 мм · 700 × 370 × (1660–1760) мм',
    shots: [{ img: 'shoe_room', a: [0.5, 0.42, 1.0], b: [0.5, 0.5, 0.78], dur: 4.6 }, { img: 'shoe_stack', a: [0.5, 0.5, 1.0], b: [0.55, 0.55, 0.8], dur: 4.6 }],
    v: [['703792S', '10 ярусов', 233000, 214360]] },
  { ru: 'Трёхъярусная угловая стойка', en: '3-tier Corner Clothes Rack', benefit: 'Неудобный угол шкафа становится полноценным местом для одежды и сумок.',
    spec: 'φ725 × (1900–2100) мм · шкаф глубиной от 800 мм',
    shots: [{ img: 'corner_room', a: [0.5, 0.42, 1.0], b: [0.5, 0.55, 0.74], dur: 8.4 }],
    v: [['703552S', '3 яруса', 137000, 126040]] },
  { ru: 'Органайзер для украшений', en: 'Multi-functional Jewelry Drawer · A Series', benefit: 'Украшения и аксессуары — каждый предмет в своей ячейке.',
    spec: 'Выдвижной органайзер · алюминиевый каркас',
    shots: [{ img: 'jewel_room', a: [0.5, 0.5, 1.0], b: [0.5, 0.55, 0.8], dur: 4.6 }, { img: 'jewel_top', a: [0.5, 0.5, 1.0], b: [0.5, 0.5, 0.82], dur: 4.6 }],
    v: [['703711S', '600 мм', 82000, 75440], ['703714S', '900 мм', 91000, 83720]] },
  { ru: 'Боковая выдвижная корзина', en: 'Side Mount Basket · A Series', benefit: 'Сумки и аксессуары — на трёх выдвижных полках сбоку шкафа.',
    spec: '3 яруса · левый монтаж · шкаф от 400 мм',
    shots: [{ img: 'side_room', a: [0.5, 0.45, 1.0], b: [0.45, 0.5, 0.74], dur: 8.4 }],
    v: [['703571S', '3 яруса', 126000, 115920]] },
  { ru: 'Верхняя брючница', en: 'Top Mounted Trousers Rack · BV Premium Grey', benefit: 'Брюки на выдвижных штангах — плавный и тихий ход каждый день.',
    spec: 'Шкаф от 400 мм · 350 × 453 × 171 мм',
    shots: [{ img: 'trousers_room', a: [0.5, 0.45, 1.0], b: [0.55, 0.5, 0.76], dur: 8.4 }],
    v: [['703502S', '400 мм', 36000, 33120]] },
  { ru: 'Верхняя двойная брючница', en: 'HIGOLD · артикул 706126S', benefit: 'Больше брюк — в одном выдвижном модуле под полкой.', spec: '',
    noPhoto: true, v: [['706126S', '', 44000, 40480]] },
  { ru: 'Держатель для галстуков', en: 'Tie Rack · BV Premium Grey', benefit: 'Галстуки и ремни — на выдвижной планке с шариковыми направляющими.',
    spec: '85 × 445 × 95 мм',
    shots: [{ img: 'tie_room', a: [0.5, 0.45, 1.0], b: [0.45, 0.5, 0.78], dur: 4.6 }, { img: 'tie_close', a: [0.5, 0.5, 1.0], b: [0.45, 0.5, 0.8], dur: 4.6 }],
    v: [['703541S', '', 18000, 16560]] },
  { ru: 'Держатель гардеробной штанги', en: 'Hanging Rod Holder · A Series', benefit: 'Литое основание — устойчивая опора для штанги с одеждой.',
    spec: '25 × 19 × 75 мм',
    shots: [{ img: 'rod_holder', a: [0.5, 0.5, 1.0], b: [0.6, 0.45, 0.72], dur: 4.6 }, { img: 'rod_room', a: [0.5, 0.5, 1.0], b: [0.5, 0.5, 0.82], dur: 4.6 }],
    v: [['703580S', '', 4000, 3680]] },
];
const FROM = Math.min(...P.flatMap((p) => p.v.map((x) => x[3])));
const N_ART = P.reduce((s, p) => s + p.v.length, 0);
const TOTAL = P.length + 5;

// ——— design system (HIGOLD: graphite / warm black / gold, Montserrat) ———
const C = { bg: '#12100E', ivory: '#F2EDE6', mute: 'rgba(242,237,230,.6)', gold: '#C3A47A', hair: 'rgba(195,164,122,.38)' };
const FONT = (w) => U(ROOT, 'fonts', 'brands', `Montserrat-${w}.ttf`);
const CSS = `${[400, 500, 600, 700].map((w) => `@font-face{font-family:M;font-weight:${w};src:url(${FONT(w)})}`).join('')}
*{margin:0;padding:0;box-sizing:border-box}html,body{width:1080px;height:1920px;background:transparent}
.s{position:relative;width:1080px;height:1920px;overflow:hidden;color:${C.ivory};font-family:M,sans-serif}
.box{position:absolute;left:96px;right:96px}
.hdr{top:262px;display:flex;justify-content:space-between;align-items:center;font:500 21px/1 M;letter-spacing:.5em}
.hdr b{font-weight:500;color:${C.gold};letter-spacing:.3em;margin-left:18px}
.hdr span:last-child{letter-spacing:.28em;color:${C.mute}}
.k{font:500 22px/1.3 M;letter-spacing:.34em;text-transform:uppercase;color:${C.gold}}
.t{font:600 70px/1.06 M;letter-spacing:-.01em}
.en{font:500 22px/1.3 M;letter-spacing:.18em;text-transform:uppercase;color:${C.mute}}
.p{font:400 30px/1.45 M;color:${C.mute}}
.rule{height:1px;width:80px;background:${C.gold}}
.badge{display:flex;align-items:center;justify-content:center;width:150px;height:150px;border-radius:50%;border:1.5px solid ${C.gold};font:600 44px/1 M;color:${C.gold};background:rgba(18,16,14,.4)}
.tbl .head{display:flex;justify-content:space-between;font:500 18px/1 M;letter-spacing:.3em;text-transform:uppercase;color:${C.mute};padding-bottom:16px;border-bottom:1px solid ${C.hair}}
.row{display:flex;justify-content:space-between;align-items:center;padding:18px 0;border-bottom:1px solid ${C.hair}}
.sz{font:600 44px/1 M;letter-spacing:-.01em}
.art{font:500 21px/1 M;letter-spacing:.16em;color:${C.mute};margin-top:12px}
.pr{text-align:right}
.old{display:inline-block;font:500 28px/1 M;color:${C.mute};text-decoration:line-through;text-decoration-color:${C.gold};text-decoration-thickness:1.5px}
.new{font:700 64px/1 M;letter-spacing:-.02em;margin-top:10px}
.big .new{font-size:96px}.big .old{font-size:34px}
.cap{font:500 18px/1.4 M;letter-spacing:.22em;text-transform:uppercase;color:${C.mute}}`;
const shade = (top, h, dir, a) => `<div style="position:absolute;left:0;right:0;top:${top}px;height:${h}px;background:linear-gradient(${dir}deg,rgba(18,16,14,${a}) 0%,rgba(18,16,14,${a * 0.8}) 45%,rgba(18,16,14,0) 100%)"></div>`;
const hdr = (n) => `<div class="box hdr"><span>HIGOLD<b>SPECIAL PRICE</b></span><span>${String(n).padStart(2, '0')} / ${TOTAL}</span></div>`;
const solid = (top) => `<div style="position:absolute;left:0;right:0;top:${top}px;bottom:0;background:${C.bg}"></div>`;

// ——— stories ———
const S = [];
S.push({ shots: [{ img: 'shoe_detail', a: [0.5, 0.45, 1.0], b: [0.55, 0.5, 0.8], dur: 7.5 }],
  layers: [{ at: 0.2, html: `${shade(0, 860, 180, 0.95)}${shade(1060, 860, 0, 0.97)}${hdr(1)}
      <div class="box" style="top:340px"><div class="k">−8% · специальное предложение</div>
        <div class="t" style="margin-top:26px;font-size:76px">${t('Специальные цены на механизмы HIGOLD')}</div>
        <p class="p" style="margin-top:24px;color:${C.ivory}">${t('Продуманные решения для функционального и комфортного пространства.')}</p></div>` },
    { at: 1.4, html: `<div class="box" style="top:1290px;display:flex;align-items:center;gap:40px"><div class="badge">−8%</div>
        <div><div class="cap">${N_ART} позиций для гардеробной</div><div style="font:500 30px/1.2 M;margin-top:14px;color:${C.mute}">цены от</div>
        <div class="new" style="font:700 76px/1 M;margin-top:6px">${tg(FROM)}</div></div></div>` }] });
P.forEach((p, i) => {
  const n = i + 2; const multi = p.v.length > 1;
  const priceBlock = multi
    ? `<div class="tbl"><div class="head"><span>Ширина шкафа · артикул</span><span>Цена</span></div>${p.v.map(([art, sz, o, nw]) => `<div class="row"><div><div class="sz">${sz.replace(' мм', `<small style="font-size:24px;font-weight:500;color:${C.mute};margin-left:6px">мм</small>`)}</div><div class="art">АРТ. ${art}</div></div><div class="pr"><div class="old">${tg(o)}</div><div class="new">${tg(nw)}</div></div></div>`).join('')}</div>`
    : (() => { const [art, sz, o, nw] = p.v[0]; return `<div class="big" style="display:flex;justify-content:space-between;align-items:flex-end;border-top:1px solid ${C.hair};padding-top:26px">
        <div><div class="art" style="margin:0;font-size:22px">АРТ. ${art}</div>${sz ? `<div class="sz" style="margin-top:16px">${sz}</div>` : ''}</div>
        <div class="pr"><div class="old">${tg(o)}</div><div class="new">${tg(nw)}</div></div></div>`; })();
  const top = multi ? 1250 : 1290;
  const text = `<div class="box" style="top:330px"><div class="en" style="color:${C.gold}">${p.en}</div><div class="t" style="margin-top:16px;font-size:56px">${t(p.ru)}</div>
      <p class="p" style="margin-top:20px;font-size:28px;color:${C.ivory}">${t(p.benefit)}</p></div>
    <div style="position:absolute;right:96px;top:${top - 200}px" class="badge">−8%</div>
    ${p.spec ? `<div class="box" style="top:${top - 46}px"><div class="cap" style="color:${C.ivory}">${t(p.spec)}</div></div>` : ''}
    <div class="box" style="top:${top}px">${priceBlock}</div>`;
  if (p.noPhoto) {
    S.push({ png: true, html: `<div style="position:absolute;inset:0;background:radial-gradient(ellipse 70% 45% at 50% 46%,#2B2622 0%,${C.bg} 100%)"></div>${hdr(n)}${text}
      <div style="position:absolute;left:96px;right:96px;top:720px;height:300px;border:1px solid ${C.hair};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px">
        <div style="font:600 64px/1 M;letter-spacing:.06em">706126S</div><div class="cap">${t('Фото и описание — у менеджера Creatura')}</div></div>` });
    return;
  }
  S.push({ H: top + 20, shots: p.shots, layers: [{ at: 0.2, html: `${shade(0, 680, 180, 0.92)}${solid(top)}${shade(top - 260, 260, 0, 1)}${hdr(n)}${text}` }] });
});
const interior = (n, img, a, b, kicker, title, line) => ({ shots: [{ img, a, b, dur: 7 }],
  layers: [{ at: 0.2, html: `${shade(0, 680, 180, 0.9)}${shade(1220, 700, 0, 0.95)}${hdr(n)}
      <div class="box" style="top:340px"><div class="k">${kicker}</div><div class="t" style="margin-top:24px">${t(title)}</div></div>` },
    { at: 1.6, html: `<div class="box" style="top:1420px"><div class="rule" style="margin-bottom:24px"></div><p class="p" style="color:${C.ivory}">${t(line)}</p>
        <div class="cap" style="margin-top:22px;color:${C.gold}">HIGOLD · −8% · от ${tg(FROM)}</div></div>` }] });
const k = P.length + 2;
S.push(interior(k, 'a_drawers', [0.5, 0.42, 1.0], [0.45, 0.55, 0.78], 'Функциональность', 'Всё содержимое шкафа — на виду', 'Выдвижные системы HIGOLD используют каждый сантиметр гардеробной.'));
S.push(interior(k + 1, 'a_shoes', [0.5, 0.4, 1.0], [0.5, 0.55, 0.8], 'Удобство', 'Комфорт в каждом движении', 'Плавный ход и продуманная конструкция — для ежедневного использования.'));
S.push(interior(k + 2, 'bv2_room', [0.5, 0.5, 1.0], [0.5, 0.55, 0.82], 'Эстетика', 'Механизмы, которые украшают интерьер', 'Кожа, металл и точные линии — часть современной гардеробной.'));
S.push({ png: true, html: `<div style="position:absolute;inset:0;background:${C.bg}"></div>${hdr(TOTAL)}
    <div class="box" style="top:340px"><div class="k">Специальные цены −8%</div>
      <div class="t" style="margin-top:22px;font-size:62px">${t('Выберите подходящее решение от HIGOLD')}</div>
      <p class="p" style="margin-top:20px;font-size:27px">${t('Ознакомьтесь с ассортиментом и воспользуйтесь специальными ценами на механизмы HIGOLD.')}</p></div>
    <div class="box" style="top:720px">${P.map((p) => `<div style="display:flex;justify-content:space-between;align-items:baseline;padding:13px 0;border-bottom:1px solid ${C.hair}">
        <span style="font:500 24px/1.2 M">${t(p.ru)}</span><span style="font:700 30px/1 M;white-space:nowrap;margin-left:20px">${p.v.length > 1 ? `<small style="font:500 20px M;color:${C.mute}">от </small>` : ''}${tg(Math.min(...p.v.map((x) => x[3])))}</span></div>`).join('')}</div>
    <div class="box" style="top:1340px;display:flex;align-items:center;gap:22px"><span style="font:600 30px/1.35 M">${t('Переходите по ссылке, чтобы выбрать и приобрести понравившуюся модель')}</span>
      <svg width="36" height="46" viewBox="0 0 24 30" style="flex:none"><path d="M12 1v26M4 19l8 8 8-8" fill="none" stroke="${C.gold}" stroke-width="1.6"/></svg></div>
    <div class="box" style="top:1580px"><div class="cap" style="font-size:15px">${t('Цены в тенге · скидка 8% уже учтена · CREATURA')}</div></div>` });

// ——— render ———
const browser = await chromium.launch(); const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
async function png(html, file, opaque = false) {
  const f = path.join(TMP, 'p.html');
  fs.writeFileSync(f, `<!doctype html><html lang="ru"><head><meta charset="utf-8"><style>${CSS}${opaque ? `html,body{background:${C.bg}}` : ''}</style></head><body><div class="s">${html}</div></body></html>`);
  await page.goto(pathToFileURL(f).href);
  await page.evaluate(async () => { await Promise.all(['400 20px M', '500 20px M', '600 20px M', '700 20px M'].map((x) => document.fonts.load(x, 'Жж₸'))); await document.fonts.ready; });
  await new Promise((r) => setTimeout(r, 250));
  const bad = await page.evaluate(() => [...document.querySelectorAll('.t,.en,.p,.k,.row,.cap,.badge,.new,.tbl')].map((e) => { const r = e.getBoundingClientRect(); return r.height && (r.top < 250 || r.bottom > 1615 || r.right > 1000) ? `${e.textContent.trim().slice(0, 22)} ${Math.round(r.top)}–${Math.round(r.bottom)}` : ''; }).filter(Boolean));
  await page.screenshot({ path: file, omitBackground: !opaque });
  if (bad.length) console.log('  ⚠', path.basename(file), bad.join(' | '));
}
const audio = path.join(TMP, 'audio');
if (!fs.existsSync(path.join(audio, 'music_ambient.wav'))) execFileSync('python3', [path.join(ROOT, 'source', 'projects', 'make_audio.py'), audio, '30'], { stdio: 'inherit' });

for (const [i, st] of S.entries()) {
  const n = i + 1; if (only && n !== only) continue;
  const base = path.join(OUT, `story_${String(n).padStart(2, '0')}`);
  for (const e of ['.mp4', '.png', '_poster.png']) fs.rmSync(base + e, { force: true });
  if (st.png) { await png(st.html, base + '.png', true); console.log(`story ${n}: png`); continue; }
  const H = st.H || 1920;
  const spec = { out: path.join(TMP, `bg${n}.mp4`), W: 1080, H, fps: 30, xf: 0.9, shots: st.shots.map((s) => ({ img: path.join(A, s.img + '.jpg'), dur: s.dur || 7.5, a: s.a, b: s.b })) };
  fs.writeFileSync(path.join(TMP, `kb${n}.json`), JSON.stringify(spec));
  const T = JSON.parse(execFileSync('python3', [path.join(ROOT, 'source', 'promo', 'kb.py'), path.join(TMP, `kb${n}.json`)]).toString().trim().split('\n').pop()).dur;
  const inputs = ['-f', 'lavfi', '-i', `color=c=${C.bg}:s=1080x1920:r=30:d=${T}`, '-i', spec.out]; let fc = '[0:v][1:v]overlay=0:0[v0];'; let cur = 'v0';
  for (const [k2, l] of st.layers.entries()) {
    const f = path.join(TMP, `L${n}_${k2}.png`); await png(l.html, f);
    inputs.push('-loop', '1', '-t', T.toFixed(3), '-i', f);
    fc += `[${k2 + 2}:v]format=rgba,fade=t=in:st=${l.at}:d=0.8:alpha=1[o${k2}];[${cur}][o${k2}]overlay=0:0[v${k2 + 1}];`; cur = `v${k2 + 1}`;
  }
  const ai = st.layers.length + 2; inputs.push('-i', path.join(audio, 'music_ambient.wav'));
  fc += `[${ai}:a]atrim=${(n % 5) * 3}:${((n % 5) * 3 + T).toFixed(3)},asetpts=PTS-STARTPTS,afade=t=in:d=0.6,afade=t=out:st=${(T - 1).toFixed(2)}:d=1[a]`;
  ff([...inputs, '-filter_complex', fc, '-map', `[${cur}]`, '-map', '[a]', '-t', T.toFixed(3), '-c:v', 'libx264', '-crf', '17', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-r', '30', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', base + '.mp4']);
  ff(['-ss', (T - 0.6).toFixed(2), '-i', base + '.mp4', '-frames:v', '1', base + '_poster.png']);
  console.log(`story ${n}: ${T.toFixed(1)} s`);
}
await browser.close();
