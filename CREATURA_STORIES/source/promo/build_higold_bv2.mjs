#!/usr/bin/env node
// HIGOLD BV 2.0 — 9-story sales campaign for Creatura Astana (1080×1920). Prices: client (₸, −8% already applied).
// Sizes & articles: official HIGOLD dimension tables (higoldhardware.com, "B2.0 Series" = BV2.0系列 on higold.com).
// Imagery: official HIGOLD BV 2.0 photography (8K originals), animated with slow camera moves (source/promo/kb.py).
//   node source/promo/build_higold_bv2.mjs [--only N]  → PROMO/2026-12_HIGOLD_BV2/story_0N.mp4 | .png (+ _poster.png)
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const A = path.join(ROOT, 'assets', 'promo', 'higold_bv2');
const OUT = path.join(ROOT, 'PROMO', '2026-12_HIGOLD_BV2');
const TMP = path.join(ROOT, 'source', 'promo', '.tmp_bv2');
for (const d of [OUT, TMP]) fs.mkdirSync(d, { recursive: true });
const only = process.argv.includes('--only') ? Number(process.argv[process.argv.indexOf('--only') + 1]) : 0;
const U = (...p) => pathToFileURL(path.join(...p)).href;
const IMG = (f) => U(A, f + '.jpg');
const NB = ' ';
const t = (s) => { let x = s; for (let i = 0; i < 2; i++) x = x.replace(/(^|[\s(«>])([А-Яа-яЁёA-Za-z]{1,2}|для|под|без)\s+/g, `$1$2${NB}`); return x.replace(/\s+—/g, NB + '—'); };
const ff = (args) => execFileSync('ffmpeg', ['-loglevel', 'error', '-y', ...args], { stdio: ['ignore', 'inherit', 'inherit'] });
const tg = (n) => `${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, NB)}${NB}₸`;

// ——— products (client prices; sizes from official HIGOLD tables: cabinet width / W×D×H) ———
const P = [
  { key: 'acc', ru: 'Органайзер для аксессуаров', en: 'Accessories Storage Box', h: 50,
    benefit: 'Украшения, часы и аксессуары — каждый предмет на своём месте.',
    shots: [{ img: 'acc_room', a: [0.42, 0.62, 0.62], b: [0.40, 0.66, 0.46] }, { img: 'acc_top', a: [0.5, 0.5, 0.62], b: [0.5, 0.5, 0.5] }],
    v: [['706342S', 700, 82000, 75440], ['706343S', 800, 85000, 78200], ['706344S', 900, 89000, 81880]] },
  { key: 'beauty', ru: 'Органайзер для косметики', en: 'Beauty Storage Box', h: 50,
    benefit: 'Косметика и уход — в продуманных отсеках, всё под рукой.',
    shots: [{ img: 'beauty_room', a: [0.5, 0.55, 0.62], b: [0.5, 0.58, 0.48] }, { img: 'beauty_close', a: [0.45, 0.5, 0.6], b: [0.52, 0.5, 0.48] }],
    v: [['706361S', 600, 74000, 68080], ['706363S', 800, 90000, 82800], ['706364S', 900, 94000, 86480]] },
  { key: 'under', ru: 'Органайзер для белья', en: 'Underwear Storage Box', h: 90,
    benefit: 'Деликатные вещи — в мягкой коже, бережно и аккуратно.',
    shots: [{ img: 'under_room', a: [0.56, 0.66, 0.62], b: [0.6, 0.7, 0.46] }, { img: 'under_top', a: [0.5, 0.5, 0.62], b: [0.5, 0.5, 0.5] }],
    v: [['706311S', 600, 70000, 64400], ['706313S', 800, 78000, 71760]] },
  { key: 'deep', ru: 'Глубокая кожаная корзина', en: 'Deep Leather Basket', h: 260,
    benefit: 'Для объёмной одежды — глубокая выдвижная корзина в коже.',
    shots: [{ img: 'deep_room', a: [0.5, 0.6, 0.78], b: [0.6, 0.7, 0.44], dur: 8.4 }],
    v: [['706351S', 600, 77000, 70840], ['706353S', 800, 83000, 76360], ['706354S', 900, 86000, 79120]] },
];
const FROM = Math.min(...P.flatMap((p) => p.v.map((x) => x[3])));
const N_SIZES = P.reduce((s, p) => s + p.v.length, 0);

// ——— design system ———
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
.t{font:600 74px/1.04 M;letter-spacing:-.01em}
.en{font:500 50px/1.1 M;letter-spacing:.01em}
.p{font:400 31px/1.45 M;color:${C.mute}}
.rule{height:1px;width:80px;background:${C.gold}}
.badge{display:flex;align-items:center;justify-content:center;width:150px;height:150px;border-radius:50%;border:1.5px solid ${C.gold};font:600 44px/1 M;color:${C.gold};letter-spacing:-.01em;background:rgba(18,16,14,.35)}
.tbl .head{display:flex;justify-content:space-between;font:500 18px/1 M;letter-spacing:.3em;text-transform:uppercase;color:${C.mute};padding-bottom:16px;border-bottom:1px solid ${C.hair}}
.row{display:flex;justify-content:space-between;align-items:center;padding:15px 0;border-bottom:1px solid ${C.hair}}
.sz{font:600 46px/1 M;letter-spacing:-.01em}.sz small{font-size:24px;font-weight:500;color:${C.mute};margin-left:6px}
.art{font:500 19px/1 M;letter-spacing:.16em;color:${C.mute};margin-top:12px}
.pr{text-align:right}
.old{display:inline-block;font:500 25px/1 M;color:${C.mute};text-decoration:line-through;text-decoration-color:${C.gold};text-decoration-thickness:1.5px}
.new{font:700 58px/1 M;letter-spacing:-.02em;margin-top:8px;color:${C.ivory}}
.cap{font:500 19px/1.3 M;letter-spacing:.28em;text-transform:uppercase;color:${C.mute}}`;
const shade = (top, h, dir, a) => `<div style="position:absolute;left:0;right:0;top:${top}px;height:${h}px;background:linear-gradient(${dir}deg,rgba(18,16,14,${a}) 0%,rgba(18,16,14,${a * 0.8}) 45%,rgba(18,16,14,0) 100%)"></div>`;
const hdr = (n) => `<div class="box hdr"><span>HIGOLD<b>BV 2.0</b></span><span>${String(n).padStart(2, '0')} / 09</span></div>`;
const solid = (top) => `<div style="position:absolute;left:0;right:0;top:${top}px;bottom:0;background:${C.bg}"></div>`;

// ——— stories ———
const S = [];
// 01 — внимание: специальные цены
S.push({ shots: [{ img: 'beauty_room0', a: [0.5, 0.52, 1.0], b: [0.5, 0.56, 0.82] }],
  layers: [{ at: 0.2, html: `${shade(0, 820, 180, 0.94)}${shade(1050, 870, 0, 0.97)}${hdr(1)}
      <div class="box" style="top:340px"><div class="k">Специальное предложение</div>
        <div class="t" style="margin-top:26px;font-size:108px;letter-spacing:.01em">BV 2.0</div>
        <p class="p" style="margin-top:22px;color:${C.ivory}">${t('Гардеробные механизмы HIGOLD с кожаной отделкой')}</p></div>` },
    { at: 1.4, html: `<div class="box" style="top:1250px;display:flex;align-items:center;gap:40px"><div class="badge">−8%</div>
        <div><div class="cap">${P.length} модели · ${N_SIZES} размеров</div><div style="font:500 30px/1.2 M;margin-top:14px;color:${C.mute}">цены от</div>
        <div class="new" style="font-size:76px;margin-top:6px">${tg(FROM)}</div></div></div>
      <div class="box" style="top:1520px"><p class="p" style="font-size:28px">${t('Порядок в гардеробной — по специальной цене.')}</p></div>` }] });
// 02–05 — товарные
P.forEach((p, i) => {
  const rows = p.v.map(([art, w, old, nw]) => `<div class="row"><div><div class="sz">${w}<small>мм</small></div><div class="art">АРТ. ${art}</div></div>
      <div class="pr"><div class="old">${tg(old)}</div><div class="new">${tg(nw)}</div></div></div>`).join('');
  const top = p.v.length === 3 ? 1210 : 1300;
  S.push({ shots: p.shots.map((s) => ({ ...s, dur: s.dur || 4.6 })), H: top + 20,
    layers: [{ at: 0.2, html: `${shade(0, 640, 180, 0.9)}${solid(top)}${shade(top - 200, 200, 0, 1)}${hdr(i + 2)}
        <div class="box" style="top:330px"><div class="k">${t(p.ru)}</div>
          <div class="en" style="margin-top:20px">${p.en}</div>
          <p class="p" style="margin-top:18px;font-size:29px;color:${C.ivory}">${t(p.benefit)}</p></div>
        <div style="position:absolute;right:96px;top:${top - 180}px" class="badge">−8%</div>
        <div class="box tbl" style="top:${top}px"><div class="head"><span>Ширина шкафа · артикул</span><span>Цена</span></div>${rows}</div>
        <div class="box" style="top:${top - 44}px"><div class="cap" style="font-size:16px;letter-spacing:.2em;color:${C.ivory}">${t(`Глубина 475 мм · высота ${p.h} мм · Premium Grey`)}</div></div>` }] });
});
// 06–08 — интерьерные
const interior = (n, shots, kicker, title, line) => ({ shots,
  layers: [{ at: 0.2, html: `${shade(0, 640, 180, 0.88)}${shade(1220, 700, 0, 0.95)}${hdr(n)}
      <div class="box" style="top:340px"><div class="k">${kicker}</div>
        <div class="t" style="margin-top:24px;font-size:70px">${t(title)}</div></div>` },
    { at: 1.6, html: `<div class="box" style="top:1420px"><div class="rule" style="margin-bottom:24px"></div><p class="p" style="color:${C.ivory}">${t(line)}</p>
        <div class="cap" style="margin-top:22px;color:${C.gold}">BV 2.0 · −8% · от ${tg(FROM)}</div></div>` }] });
S.push(interior(6, [{ img: 'col_trousers_room', a: [0.3, 0.5, 0.5], b: [0.62, 0.52, 0.5], dur: 7 }], 'В интерьере', 'Каждый сантиметр гардеробной работает',
  'Выдвижные системы используют глубину шкафа полностью.'));
S.push(interior(7, [{ img: 'col_shallow_room', a: [0.5, 0.42, 0.95], b: [0.5, 0.6, 0.62], dur: 7 }], 'Комфорт каждый день', 'Порядок, который приятно открывать',
  'Всё видно сразу, всё — на своём месте.'));
S.push(interior(8, [{ img: 'col_tray_top', a: [0.36, 0.5, 0.5], b: [0.56, 0.52, 0.44], dur: 3.9 }, { img: 'col_trousers_close', a: [0.4, 0.5, 0.5], b: [0.55, 0.5, 0.42], dur: 3.9 }],
  'Функциональность и эстетика', 'Кожа и металл в каждой детали', 'Гардеробная, в которую хочется возвращаться.'));
// 09 — CTA (PNG, место под стикер-ссылку)
S.push({ png: true, html: `<div style="position:absolute;inset:0;background:${C.bg}"></div>${hdr(9)}
    <div class="box" style="top:340px"><div class="k">Специальная цена −8%</div>
      <div class="t" style="margin-top:22px;font-size:66px">${t('Соберите свою гардеробную BV 2.0')}</div></div>
    <div style="position:absolute;left:96px;right:96px;top:600px;display:grid;grid-template-columns:1fr 1fr;gap:20px">
      ${P.map((p) => `<div><div style="height:220px;background:#ECE8E2 url(${IMG(p.key + '_pack')}) 50% 50%/cover;background-blend-mode:multiply"></div>
        <div style="margin-top:16px;font:500 21px/1.3 M;color:${C.mute}">${p.en}</div>
        <div style="margin-top:6px;font:500 22px/1 M;color:${C.mute}">от <span style="font:700 40px/1 M;color:${C.ivory};margin-left:6px">${tg(Math.min(...p.v.map((x) => x[3])))}</span></div></div>`).join('')}</div>
    <div class="box" style="top:1310px;display:flex;align-items:center;gap:22px"><span style="font:600 32px/1.3 M">${t('Переходите по ссылке и оформляйте заказ')}</span>
      <svg width="36" height="46" viewBox="0 0 24 30" style="flex:none"><path d="M12 1v26M4 19l8 8 8-8" fill="none" stroke="${C.gold}" stroke-width="1.6"/></svg></div>
    <div class="box" style="top:1590px"><div class="cap" style="font-size:16px">${t('Цены в тенге · скидка 8% уже учтена · CREATURA')}</div></div>` });

// ——— render ———
const browser = await chromium.launch(); const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
async function png(html, file, opaque = false) {
  const f = path.join(TMP, 'p.html');
  fs.writeFileSync(f, `<!doctype html><html lang="ru"><head><meta charset="utf-8"><style>${CSS}${opaque ? `html,body{background:${C.bg}}` : ''}</style></head><body><div class="s">${html}</div></body></html>`);
  await page.goto(pathToFileURL(f).href);
  await page.evaluate(async () => { await Promise.all(['400 20px M', '500 20px M', '600 20px M', '700 20px M'].map((x) => document.fonts.load(x, 'Жж₸'))); await document.fonts.ready;
    await Promise.all([...document.images].map((im) => (im.complete ? 0 : new Promise((r) => { im.onload = im.onerror = r; })))); });
  await new Promise((r) => setTimeout(r, 250));
  const bad = await page.evaluate(() => [...document.querySelectorAll('.t,.en,.p,.k,.row,.cap,.badge,.new')].map((e) => { const r = e.getBoundingClientRect(); return r.height && (r.top < 250 || r.bottom > 1615 || r.right > 1000) ? `${e.textContent.trim().slice(0, 22)} ${Math.round(r.top)}–${Math.round(r.bottom)}` : ''; }).filter(Boolean));
  await page.screenshot({ path: file, omitBackground: !opaque });
  if (bad.length) console.log('  ⚠', path.basename(file), bad.join(' | '));
}
const audio = path.join(TMP, 'audio');
if (!fs.existsSync(path.join(audio, 'music_ambient.wav'))) execFileSync('python3', [path.join(ROOT, 'source', 'projects', 'make_audio.py'), audio, '30'], { stdio: 'inherit' });

for (const [i, st] of S.entries()) {
  const n = i + 1; if (only && n !== only) continue;
  const base = path.join(OUT, `story_0${n}`);
  for (const e of ['.mp4', '.png', '_poster.png']) fs.rmSync(base + e, { force: true });
  if (st.png) { await png(st.html, base + '.png', true); console.log(`story ${n}: png`); continue; }
  const H = st.H || 1920;
  const spec = { out: path.join(TMP, `bg${n}.mp4`), W: 1080, H, fps: 30, xf: 0.9, shots: st.shots.map((s) => ({ img: path.join(A, s.img + '.jpg'), dur: s.dur || 7.5, a: s.a, b: s.b })) };
  fs.writeFileSync(path.join(TMP, `kb${n}.json`), JSON.stringify(spec));
  const T = JSON.parse(execFileSync('python3', [path.join(ROOT, 'source', 'promo', 'kb.py'), path.join(TMP, `kb${n}.json`)]).toString().trim().split('\n').pop()).dur;
  const inputs = ['-f', 'lavfi', '-i', `color=c=${C.bg}:s=1080x1920:r=30:d=${T}`, '-i', spec.out]; let fc = '[0:v][1:v]overlay=0:0[v0];'; let cur = 'v0';
  for (const [k, l] of st.layers.entries()) {
    const f = path.join(TMP, `L${n}_${k}.png`); await png(l.html, f);
    inputs.push('-loop', '1', '-t', T.toFixed(3), '-i', f);
    fc += `[${k + 2}:v]format=rgba,fade=t=in:st=${l.at}:d=0.8:alpha=1[o${k}];[${cur}][o${k}]overlay=0:0[v${k + 1}];`; cur = `v${k + 1}`;
  }
  const ai = st.layers.length + 2; inputs.push('-i', path.join(audio, 'music_ambient.wav'));
  fc += `[${ai}:a]atrim=${(n % 4) * 3}:${((n % 4) * 3 + T).toFixed(3)},asetpts=PTS-STARTPTS,afade=t=in:d=0.6,afade=t=out:st=${(T - 1).toFixed(2)}:d=1[a]`;
  ff([...inputs, '-filter_complex', fc, '-map', `[${cur}]`, '-map', '[a]', '-t', T.toFixed(3), '-c:v', 'libx264', '-crf', '17', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-r', '30', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', base + '.mp4']);
  ff(['-ss', (T - 0.6).toFixed(2), '-i', base + '.mp4', '-frames:v', '1', base + '_poster.png']);
  console.log(`story ${n}: ${T.toFixed(1)} s`);
}
await browser.close();
