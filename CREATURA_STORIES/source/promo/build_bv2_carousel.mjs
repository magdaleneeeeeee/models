#!/usr/bin/env node
// HIGOLD BV 2.0 — feed carousel «Акционные позиции» (6 × 1080×1350). No prices / no discount % by brief.
// Articles & sizes: official HIGOLD tables (higoldhardware.com, B2.0 Series = BV2.0系列). Photos: official HIGOLD BV 2.0 8K shoot.
//   node source/promo/build_bv2_carousel.mjs  → PROMO/2026-12_HIGOLD_BV2_CAROUSEL/slide_0N.png + CAPTION.md
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const A = (f) => pathToFileURL(path.join(ROOT, 'assets', 'promo', 'higold_bv2', f + '.jpg')).href;
const OUT = path.join(ROOT, 'PROMO', '2026-12_HIGOLD_BV2_CAROUSEL'); fs.mkdirSync(OUT, { recursive: true });
const NB = ' ';
const t = (s) => { let x = s; for (let i = 0; i < 2; i++) x = x.replace(/(^|[\s(«>])([А-Яа-яЁёA-Za-z]{1,2}|для|под|без)\s+/g, `$1$2${NB}`); return x.replace(/\s+—/g, NB + '—').replace(/(\d)\s(мм)/g, `$1${NB}$2`); };
const C = { bg: '#F2EFEA', ink: '#22201E', mute: 'rgba(34,32,30,.6)', gold: '#A98A58', hair: 'rgba(34,32,30,.16)' };
const F = (w) => pathToFileURL(path.join(ROOT, 'fonts', 'brands', `Montserrat-${w}.ttf`)).href;
const CSS = `${[400, 500, 600, 700].map((w) => `@font-face{font-family:M;font-weight:${w};src:url(${F(w)})}`).join('')}
*{margin:0;padding:0;box-sizing:border-box}html,body{width:1080px;height:1350px;background:${C.bg}}
.s{position:relative;width:1080px;height:1350px;overflow:hidden;color:${C.ink};font-family:M,sans-serif;background:${C.bg}}
.box{position:absolute;left:80px;right:80px}
.top{top:62px;display:flex;justify-content:space-between;font:600 20px/1 M;letter-spacing:.46em}
.top b{color:${C.gold};font-weight:600;letter-spacing:.3em;margin-left:16px}.top span:last-child{color:${C.mute};font-weight:500;letter-spacing:.28em}
.tile{position:absolute;left:80px;right:80px;background-size:cover;background-position:center}
.pack{background-color:#fff;background-size:auto 86%;background-repeat:no-repeat}
.tag{display:inline-flex;align-items:center;gap:14px;background:${C.ink};color:#F2EFEA;padding:13px 22px;font:600 18px/1 M;letter-spacing:.26em}
.tag i{width:9px;height:9px;border-radius:50%;background:#D7B985}
.art{font:700 64px/1 M;letter-spacing:.02em}
.nm{font:600 34px/1.2 M}
.p{font:400 25px/1.45 M;color:${C.mute}}
.spec{font:600 17px/1.4 M;letter-spacing:.2em;text-transform:uppercase;color:${C.ink};padding-top:16px;border-top:1px solid ${C.hair}}
.t{font:600 64px/1.08 M;letter-spacing:-.015em}
.cta{background:${C.ink};color:${C.bg};padding:30px 36px;font:500 30px/1.35 M;display:flex;justify-content:space-between;align-items:center}
.cta b{color:#D7B985;font-weight:700}`;
const top = (n) => `<div class="box top"><span>HIGOLD<b>BV 2.0</b></span><span>${String(n).padStart(2, '0')} / 06</span></div>`;
const tag = '<span class="tag"><i></i>АКЦИОННАЯ ПОЗИЦИЯ</span>';
const ACC = { nm: 'Органайзер для аксессуаров', d: 'Металлические линии и фактурная кожа: украшения, часы и аксессуары — каждый на своём месте.' };
const product = (n, art, w, dims, name, desc, tile) => `${top(n)}${tile}
  <div class="box" style="top:880px">${tag}
    <div class="art" style="margin-top:26px">${art}</div>
    <div class="nm" style="margin-top:14px">${t(name)}</div>
    <p class="p" style="margin-top:12px">${t(desc)}</p>
    <div class="spec" style="margin-top:22px">${t(`Шкаф ${w} мм · ${dims} мм · Premium Grey`)}</div></div>`;
const SL = [
  // 1 — обложка
  `${top(1)}
   <div class="tile pack" style="top:140px;height:560px;background-image:url(${A('acc_pack_trim')});background-position:50% 50%"></div>
   <div class="tile pack" style="top:716px;height:250px;left:540px;background-image:url(${A('beauty_pack_trim')});background-size:auto 92%;background-position:50% 50%"></div>
   <div class="tile" style="top:716px;height:250px;right:540px;background-image:url(${A('acc_top')});background-position:50% 55%"></div>
   <div class="box" style="top:1010px">${tag}<div class="t" style="margin-top:24px;font-size:58px">${t('Специальные предложения HIGOLD BV 2.0')}</div>
     <p class="p" style="margin-top:14px;font-size:27px;color:${C.ink}">${t('Выбранные механизмы для ваших мебельных проектов.')}</p></div>`,
  product(2, '706342S', 700, '664 × 475 × 50', ACC.nm, ACC.d, `<div class="tile pack" style="top:140px;height:700px;background-image:url(${A('acc_pack_trim')});background-position:50% 50%"></div>`),
  product(3, '706343S', 800, '764 × 475 × 50', ACC.nm, ACC.d, `<div class="tile" style="top:140px;height:700px;background-image:url(${A('acc_top')});background-position:50% 55%"></div>`),
  product(4, '706344S', 900, '864 × 475 × 50', ACC.nm, ACC.d, `<div class="tile" style="top:140px;height:700px;background-image:url(${A('acc_room')});background-size:150%;background-position:38% 72%"></div>`),
  product(5, '706361S', 600, '564 × 475 × 50', 'Органайзер для косметики', 'Отдельные отсеки для средств макияжа и ухода — всё под рукой и на своём месте.',
    `<div class="tile" style="top:140px;height:700px;background-image:url(${A('beauty_close')});background-position:50% 50%"></div>`),
  // 6 — финальный
  `${top(6)}
   <div class="tile" style="top:140px;height:600px;background-image:url(${A('beauty_room')});background-position:50% 60%"></div>
   <div class="box" style="top:790px">${tag}
     <div class="t" style="margin-top:24px;font-size:56px">${t('Подберите решения HIGOLD для своего проекта')}</div>
     <p class="p" style="margin-top:16px;color:${C.ink}">${t('На выбранные позиции действуют специальные предложения. Запросите каталог, чтобы ознакомиться с ассортиментом.')}</p>
     <div class="cta" style="margin-top:30px"><span>Напишите слово <b>«КАТАЛОГ»</b></span><svg width="40" height="14" viewBox="0 0 40 14"><path d="M0 7h38M32 1l6 6-6 6" fill="none" stroke="#D7B985" stroke-width="1.6"/></svg></div></div>`,
];
const browser = await chromium.launch(); const page = await browser.newPage({ viewport: { width: 1080, height: 1350 } });
for (const [i, html] of SL.entries()) {
  const f = path.join(OUT, '_tmp.html');
  fs.writeFileSync(f, `<!doctype html><html lang="ru"><head><meta charset="utf-8"><style>${CSS}</style></head><body><div class="s">${html}</div></body></html>`);
  await page.goto(pathToFileURL(f).href);
  await page.evaluate(async () => { await Promise.all(['400 20px M', '500 20px M', '600 20px M', '700 20px M'].map((x) => document.fonts.load(x, 'Жж'))); await document.fonts.ready; });
  await new Promise((r) => setTimeout(r, 400));
  const bad = await page.evaluate(() => [...document.querySelectorAll('.t,.p,.art,.nm,.spec,.cta,.tag')].map((e) => { const r = e.getBoundingClientRect(); return r.bottom > 1290 || r.right > 1000 ? `${e.textContent.trim().slice(0, 20)} ${Math.round(r.bottom)}` : ''; }).filter(Boolean));
  await page.screenshot({ path: path.join(OUT, `slide_0${i + 1}.png`) }); fs.unlinkSync(f);
  console.log('slide', i + 1, bad.length ? '⚠ ' + bad.join(' | ') : 'ok');
}
await browser.close();
