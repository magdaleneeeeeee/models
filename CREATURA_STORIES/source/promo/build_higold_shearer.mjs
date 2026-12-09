#!/usr/bin/env node
// HIGOLD — подборка со специальными ценами · 7 static stories (1080×1920 PNG). Prices: client list prices (₸) shown struck through + price −8% (×0.92). No % on the layout.
// Names/sizes: official higoldhardware.com pages & tables. Photos: official HIGOLD product images.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const IMG = (a) => pathToFileURL(path.join(ROOT, 'assets', 'promo', 'higold_shearer', a + '.jpg')).href;
const OUT = path.join(ROOT, 'PROMO', '2026-12_HIGOLD_SHEARER'); fs.mkdirSync(OUT, { recursive: true });
const NB = ' ';
const t = (s) => { let x = s; for (let i = 0; i < 2; i++) x = x.replace(/(^|[\s(«>])([А-Яа-яЁёA-Za-z]{1,2}|для|под|без)\s+/g, `$1$2${NB}`); return x.replace(/\s+—/g, NB + '—').replace(/(\d)\s(мм)/g, `$1${NB}$2`); };
const tg = (n) => `${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, NB)}${NB}₸`;
const P = [
  ['303555', 60000, 'Выдвижная корзина для посуды', 'Shearer 3.0 · Pull Out Dish Drawer Basket', 'Шкаф 600 мм', 'contain'],
  ['304182', 38000, 'Узкая выдвижная корзина', 'Shearer · Narrow Basket', 'Шкаф 150 мм · правая установка', 'cover'],
  ['303595', 117000, 'Трёхсторонняя выдвижная корзина', 'Shearer 4.0 · Three Sides Pull Out Basket', '', 'contain'],
  ['303585', 134000, 'Многофункциональная выдвижная корзина', 'Shearer 4.0 · Pull-Out Multi-Purpose Basket', 'Шкаф 600 мм', 'cover'],
  ['306274', 130000, 'Выдвижная корзина для специй', 'Shearer 4.0 · Seasoning Pull Out Basket', 'Шкаф 450 мм', 'contain'],
  ['303755', 57000, 'Многофункциональная выдвижная корзина', 'Shearer 6.0 Mini · Pull-Out Multi-Purpose Basket', 'Шкаф 600 мм', 'contain'],
  ['303751', 70000, 'Многофункциональная выдвижная корзина', 'Shearer 6.0 Mini · Pull-Out Multi-Purpose Basket', 'Шкаф 900 мм', 'contain'],
];
const C = { bg: '#F2EFEA', ink: '#22201E', mute: 'rgba(34,32,30,.58)', gold: '#A98A58', hair: 'rgba(34,32,30,.16)' };
const F = (w) => pathToFileURL(path.join(ROOT, 'fonts', 'brands', `Montserrat-${w}.ttf`)).href;
const CSS = `${[400, 500, 600, 700].map((w) => `@font-face{font-family:M;font-weight:${w};src:url(${F(w)})}`).join('')}
*{margin:0;padding:0;box-sizing:border-box}html,body{width:1080px;height:1920px;background:${C.bg}}
.s{position:relative;width:1080px;height:1920px;overflow:hidden;color:${C.ink};font-family:M,sans-serif;background:${C.bg}}
.box{position:absolute;left:96px;right:96px}
.hdr{top:262px;display:flex;justify-content:space-between;align-items:center;font:600 21px/1 M;letter-spacing:.5em}
.hdr b{color:${C.gold};font-weight:600;letter-spacing:.3em;margin-left:16px}.hdr span:last-child{color:${C.mute};font-weight:500;letter-spacing:.28em}
.card{position:absolute;left:96px;right:96px;top:320px;height:730px;background:#fff center/cover no-repeat}
.k{font:600 20px/1 M;letter-spacing:.3em;text-transform:uppercase;color:${C.gold};display:flex;align-items:center;gap:14px}
.k i{width:9px;height:9px;border-radius:50%;background:${C.gold}}
.nm{font:600 46px/1.12 M;letter-spacing:-.01em}
.en{font:600 17px/1.3 M;letter-spacing:.2em;text-transform:uppercase;color:${C.mute}}
.row{display:flex;justify-content:space-between;align-items:flex-end;border-top:1px solid ${C.hair};padding-top:22px}
.art{font:600 22px/1.3 M;letter-spacing:.14em;color:${C.mute}}.art b{display:block;font:700 40px/1 M;letter-spacing:.04em;color:${C.ink};margin-top:8px}
.price{font:700 104px/.9 M;letter-spacing:-.03em}
.old{display:inline-block;font:500 34px/1 M;color:${C.mute};text-decoration:line-through;text-decoration-color:${C.gold};text-decoration-thickness:2px;margin-bottom:14px}
.pr{text-align:right}
.ct{border-top:1px solid ${C.hair};padding-top:20px;display:flex;justify-content:space-between;align-items:flex-end;font:500 22px/1.45 M}
.ct b{display:block;font:600 18px/1 M;letter-spacing:.3em;color:${C.gold};margin-bottom:10px}.ct span{font-weight:700;font-size:26px;white-space:nowrap}`;
const browser = await chromium.launch(); const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
for (const [i, [art, price, ru, en, size, fit]] of P.entries()) {
  const html = `<div class="box hdr"><span>HIGOLD<b>SHEARER</b></span><span>0${i + 1} / 07</span></div>
    <div class="card" style="background-image:url(${IMG(art)});${fit === 'contain' ? 'background-size:contain;background-origin:content-box;padding:40px' : ''}"></div>
    <div class="box" style="top:1086px"><div class="k"><i></i>Специальная цена</div>
      <div class="nm" style="margin-top:20px">${t(ru)}</div><div class="en" style="margin-top:12px">${en}</div></div>
    <div class="box" style="top:1270px"><div class="row"><div class="art">АРТИКУЛ<b>${art}</b>${size ? `<div style="margin-top:10px;font-size:20px;max-width:330px">${t(size)}</div>` : ''}</div><div class="pr"><div class="old">${tg(price)}</div><div class="price">${tg(Math.round(price * 0.92))}</div></div></div></div>
    <div class="box" style="top:1478px"><div class="ct"><div><b>HIGOLD ASTANA</b>${t('Керей Жанибек хандар 42, офис 15')}</div><span>+7 701 070 98 32</span></div></div>`;
  const f = path.join(OUT, '_tmp.html');
  fs.writeFileSync(f, `<!doctype html><html lang="ru"><head><meta charset="utf-8"><style>${CSS}</style></head><body><div class="s">${html}</div></body></html>`);
  await page.goto(pathToFileURL(f).href);
  await page.evaluate(async () => { await Promise.all(['500 20px M', '600 20px M', '700 20px M'].map((x) => document.fonts.load(x, 'Жж₸'))); await document.fonts.ready; });
  await new Promise((r) => setTimeout(r, 300));
  const bad = await page.evaluate(() => [...document.querySelectorAll('.nm,.en,.row,.ct,.price')].map((e) => { const r = e.getBoundingClientRect(); return r.bottom > 1615 || r.right > 1000 ? `${e.textContent.trim().slice(0, 18)} ${Math.round(r.bottom)}/${Math.round(r.right)}` : ''; }).filter(Boolean));
  await page.screenshot({ path: path.join(OUT, `story_0${i + 1}_${art}.png`) }); fs.unlinkSync(f);
  console.log(art, bad.length ? '⚠ ' + bad.join(' | ') : 'ok');
}
await browser.close();
