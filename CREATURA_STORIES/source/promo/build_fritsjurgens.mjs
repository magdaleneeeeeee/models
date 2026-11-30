#!/usr/bin/env node
// FritsJurgens × Creatura — 5 video stories (1080×1920, H.264, 30 fps).
// Footage: official FritsJurgens films ("Opening Up" series, Tafelberg campaign) and mechanism animations from fritsjurgens.com.
// Hinge images: official FritsJurgens product renders (cdn.fritsjurgens.com). Logo: FritsJurgens wordmark from fritsjurgens.com.
//   node source/promo/build_fritsjurgens.mjs [--only 3]  → PROMO/2026-12_FRITSJURGENS/story_0N.mp4 + story_0N_poster.png
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const A = path.join(ROOT, 'assets', 'promo', 'fritsjurgens');
const V = (f) => path.join(A, 'video', f);
const OUT = path.join(ROOT, 'PROMO', '2026-12_FRITSJURGENS');
const TMP = path.join(ROOT, 'source', 'promo', '.tmp_fj');
fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(TMP, { recursive: true });
const only = process.argv.includes('--only') ? Number(process.argv[process.argv.indexOf('--only') + 1]) : 0;
const U = (...p) => pathToFileURL(path.join(...p)).href;
const NB = ' ';
const t = (s) => { let x = s; for (let i = 0; i < 2; i++) x = x.replace(/(^|[\s(«])([А-Яа-яЁёA-Za-z]{1,2}|для|под|без)\s+/g, `$1$2${NB}`); return x.replace(/\s+—/g, NB + '—').replace(/(\d)\s+(кг|мм)/g, `$1${NB}$2`); };
const ff = (args) => execFileSync('ffmpeg', ['-loglevel', 'error', '-y', ...args], { stdio: ['ignore', 'inherit', 'inherit'] });
const FPS = 30;

// ——— footage (file, start s, duration s in source, speed <1 = slow motion, crop focus cx/cy) ———
const F = {
  amaa: 'FJ_OU_AMAA_Studio_Banner_9x16.mp4', hayden: 'FJ_OU_Hayden_Kidd_and_Dan_McKerrow_Banner_9x16.mp4', triesch: 'FJ_OU_Triesch_BANNER_9x16.mp4',
  tafel: 'tafelberg-hero-9x16.mp4', heyl: 'FJ_OU_Heyligers_architects_Banner_16x9.mp4', kraut: 'FJ_OU020_Studio_Walter_Kräutler_Teaser_16x9_NoSub.mp4',
  rudin: 'FJ_OU018_Rudin_Donner_Design_Teaser_16x9_NoSub.mp4', livis: 'FJ_OU010_George_Livissianis_16x9_Teaser_NoSub.mp4', hold: 'hold-positions-middle.mp4',
};
const C = { bg: '#1B1A19', ivory: '#F3EEE7', soft: 'rgba(243,238,231,.86)', beige: '#CBB89D', graph: '#2A2826' };

const STORIES = [
  { n: 1, title: 'Знакомство с брендом',
    clips: [{ f: F.amaa, t: 6.2, d: 3.0 }, { f: F.amaa, t: 24.6, d: 3.6 }, { f: F.hayden, t: 25.8, d: 4.6 }], x: 0.6,
    layers: [{ html: 'top', start: 0.2 }],
    credits: 'AMAA Studio · Hayden Kidd & Dan McKerrow (Opening Up)' },
  { n: 2, title: 'Технология, которую не видно', base: true,
    win: { x: 96, y: 850, w: 888, h: 530 },
    clips: [{ f: F.hold, t: 0.0, d: 7.5, cy: 0.6 }, { f: F.triesch, t: 26.4, d: 4.4, cy: 0.86 }], x: 0.6,
    layers: [{ html: 'winlabel', start: 0, end: 7.0 }, { html: 'winlabel2', start: 7.4 }],
    credits: 'Анимация System 3 с fritsjurgens.com · Triesch (Opening Up) · рендеры механизмов FritsJurgens' },
  { n: 3, title: 'Комфорт, который чувствуется',
    clips: [{ f: F.heyl, t: 3.0, d: 3.0, speed: 0.5, cx: 0.55 }, { f: F.amaa, t: 12.5, d: 2.6, speed: 0.6 }, { f: F.hayden, t: 21.0, d: 3.0, speed: 0.6 }], x: 0.6,
    layers: [{ html: 'top', start: 0.2 }, { html: 'body', start: 0.6, end: 7.2 }, { html: 'slow', start: 0.4 }],
    credits: 'Heyligers architects · AMAA Studio · Hayden Kidd & Dan McKerrow (Opening Up), замедление 0,5–0,6×' },
  { n: 4, title: 'Когда дверь становится частью архитектуры',
    clips: [
      { f: F.hayden, t: 0.3, d: 2.8, cap: 'Hayden Kidd & Dan McKerrow' },
      { f: F.kraut, t: 5.3, d: 2.8, cx: 0.62, cap: 'Studio Walter Kräutler' },
      { f: F.heyl, t: 24.0, d: 2.8, cx: 0.5, cap: 'Heyligers architects' },
      { f: F.rudin, t: 11.0, d: 2.8, cx: 0.5, cap: 'Rudin Donner Design' },
      { f: F.livis, t: 3.0, d: 2.8, cx: 0.55, cap: 'George Livissianis' },
      { f: F.kraut, t: 21.3, d: 3.2, cx: 0.55, cap: 'Studio Walter Kräutler' }], x: 0.45, trans: 'slideleft',
    layers: [{ html: 'top', start: 0.2 }], caps: true,
    credits: 'FritsJurgens Opening Up: Hayden Kidd & Dan McKerrow, Studio Walter Kräutler, Heyligers architects, Rudin Donner Design, George Livissianis' },
  { n: 5, title: 'Премиальный интерьер начинается с деталей',
    clips: [{ f: F.heyl, t: 20.5, d: 5.0, cx: 0.5 }, { f: F.tafel, t: 4.0, d: 5.6 }], x: 0.8,
    layers: [{ html: 'top', start: 0.2 }, { html: 'cta', start: 1.2 }],
    credits: 'Heyligers architects (Opening Up) · FritsJurgens Tafelberg' },
];

// ——— overlays (HTML → transparent PNG) ———
const fontCss = `@font-face{font-family:CG;font-weight:600;src:url(${U(ROOT, 'fonts', 'CormorantGaramond-SemiBold.ttf')})}
@font-face{font-family:CG;font-style:italic;font-weight:500;src:url(${U(ROOT, 'fonts', 'CormorantGaramond-MediumItalic.ttf')})}
${[['Regular', 400], ['Medium', 500], ['SemiBold', 600]].map(([n, w]) => `@font-face{font-family:MR;font-weight:${w};src:url(${U(ROOT, 'fonts', `Manrope-${n}.ttf`)})}`).join('')}`;
const CSS = `${fontCss}*{margin:0;padding:0;box-sizing:border-box}html,body{width:1080px;height:1920px;background:transparent}
.s{position:relative;width:1080px;height:1920px;overflow:hidden;color:${C.ivory};font-family:MR,sans-serif}
.abs{position:absolute;left:96px;right:96px}
.hdr{top:262px;display:flex;justify-content:space-between;align-items:center;font:600 24px/1 MR;letter-spacing:.36em}
.hdr span:last-child{color:${C.beige};letter-spacing:.2em}
.k{font:600 25px/1.2 MR;letter-spacing:.26em;text-transform:uppercase;color:${C.beige}}
.t{font:600 76px/1.02 CG;letter-spacing:.015em;text-transform:uppercase}
.p{font:500 35px/1.42 MR;color:${C.soft}}
.rule{height:2px;width:110px;background:${C.beige}}
.fj{display:block;fill:${C.ivory}}
.cap{font:600 22px/1.2 MR;letter-spacing:.2em;text-transform:uppercase;color:${C.ivory}}
.chip{display:inline-flex;gap:14px;align-items:center;background:rgba(27,26,25,.72);padding:14px 20px;font:600 22px/1 MR;letter-spacing:.18em;text-transform:uppercase;color:${C.ivory}}
.chip i{width:10px;height:10px;border-radius:50%;background:${C.beige}}
.cta{display:flex;align-items:center;justify-content:space-between;gap:28px;background:${C.beige};color:${C.bg};font:600 38px/1.25 MR;padding:34px 40px}
.cta b{font-weight:700}
.cta svg{flex:none;width:46px;height:46px}
.wm{font:600 40px/1 MR;letter-spacing:.42em}`;
const LOGO = fs.readFileSync(path.join(A, 'img', 'fj_logo.svg'), 'utf8').replace('<svg', '<svg class="fj"');
const logo = (w) => LOGO.replace(/width="[^"]+"/, `width="${w}"`).replace(/height="[^"]+"/, `height="${Math.round(w * 69 / 401.5)}"`);
const hdr = (n) => `<div class="abs hdr"><span>CREATURA</span><span>${n} / 5</span></div>`;
const scrim = (top, h, dir = 180, a = 0.9) => `<div style="position:absolute;left:0;right:0;top:${top}px;height:${h}px;background:linear-gradient(${dir}deg,rgba(20,19,18,${a}) 0%,rgba(20,19,18,${a * 0.72}) 50%,rgba(20,19,18,0) 100%)"></div>`;
const HINGES = [['3-new-scale.png', 'System 3'], ['fx-new-scale-1747309868.png', 'System Fx'], ['m--new-scale-1747309826.png', 'System M+'], ['one-new-scale-1747309961.png', 'System One']];

const HTML = {
  1: {
    top: () => `${scrim(0, 760, 180, 0.92)}${scrim(1220, 700, 0, 0.92)}${hdr(1)}
      <div class="abs" style="top:340px"><div class="k">FritsJurgens · знакомство с брендом</div>
        <div class="t" style="margin-top:24px;font-size:72px">${t('Двери, которые меняют представление об интерьере')}</div></div>
      <div class="abs" style="top:1340px"><p class="p" style="font-size:32px;color:${C.ivory}">${t('FritsJurgens — инновационные поворотные системы для дверей, в которых инженерные технологии встречаются с современной архитектурой.')}</p></div>
      <div class="abs" style="top:1548px">${logo(300)}</div>`,
  },
  2: {
    base: () => `<div style="position:absolute;inset:0;background:${C.bg}"></div>${hdr(2)}
      <div class="abs" style="top:330px"><div class="k">В чём особенность</div>
        <div class="t" style="margin-top:22px;font-size:80px">${t('Технология, которую не видно')}</div>
        <p class="p" style="margin-top:24px;font-size:32px">${t('Главная особенность FritsJurgens — скрытый поворотный механизм, интегрированный непосредственно в дверное полотно.')}</p>
        <p class="p" style="margin-top:14px;font-size:32px;color:${C.ivory}">${t('Никаких лишних элементов. Только чистая архитектура и продуманная инженерия.')}</p></div>
      <div style="position:absolute;left:96px;top:1410px;width:888px;display:grid;grid-template-columns:repeat(4,1fr);gap:12px">
        ${HINGES.map(([f, n]) => `<div><div style="height:120px;background:#FFFFFF;display:flex;align-items:center;justify-content:center;padding:10px"><img src="${U(A, 'img', f.replace('.png', '_trim.png'))}" style="max-width:100%;max-height:100px;object-fit:contain"></div>
          <div class="cap" style="font-size:19px;margin-top:12px;color:${C.beige}">${n}</div></div>`).join('')}</div>
      <div class="abs" style="top:1574px"><p class="p" style="font-size:24px">${t('Видны только напольная и потолочная пластины')}</p></div>`,
    winlabel: () => `<div style="position:absolute;left:116px;top:870px" class="chip"><i></i>Принцип работы · System 3</div>`,
    winlabel2: () => `<div style="position:absolute;left:116px;top:870px" class="chip"><i></i>В готовом интерьере</div>`,
  },
  3: {
    top: () => `${scrim(0, 760, 180, 0.92)}${hdr(3)}
      <div class="abs" style="top:340px"><div class="k">Плавность в каждом движении</div>
        <div class="t" style="margin-top:22px;font-size:80px">${t('Комфорт, который чувствуется')}</div></div>`,
    body: () => `${scrim(1180, 740, 0, 0.9)}<div class="abs" style="top:1300px"><p class="p" style="font-size:33px;color:${C.ivory}">${t('Двери с системой FritsJurgens открываются плавно и легко.')}</p>
        <p class="p" style="font-size:31px;margin-top:12px">${t('Поворотный механизм позволяет двери открываться в обе стороны, создавая комфорт в ежедневном использовании.')}</p></div>`,
    slow: () => `<div style="position:absolute;left:96px;top:620px" class="chip"><i></i>Slow motion</div>`,
  },
  4: {
    top: () => `${scrim(0, 820, 180, 0.92)}${scrim(1300, 620, 0, 0.88)}${hdr(4)}
      <div class="abs" style="top:340px"><div class="k">Для архитектурных проектов</div>
        <div class="t" style="margin-top:22px;font-size:70px">${t('Когда дверь становится частью архитектуры')}</div></div>
      <div class="abs" style="top:1380px"><p class="p" style="font-size:31px;color:${C.ivory}">${t('FritsJurgens позволяет реализовывать нестандартные интерьерные решения, включая высокие и масштабные дверные полотна.')}</p>
        <p class="p" style="font-size:27px;margin-top:10px">${t('Для частных интерьеров, премиальных апартаментов и общественных пространств.')}</p></div>`,
    cap: (c) => `<div style="position:absolute;left:96px;top:650px" class="chip"><i></i>Проект · ${c}</div>`,
  },
  5: {
    top: () => `${scrim(0, 900, 180, 0.94)}${scrim(1050, 870, 0, 0.95)}${hdr(5)}
      <div class="abs" style="top:340px"><div class="k">Creatura × FritsJurgens</div>
        <div class="t" style="margin-top:22px;font-size:74px">${t('Премиальный интерьер начинается с деталей')}</div>
        <p class="p" style="margin-top:26px;font-size:32px">${t('FritsJurgens — когда технологии становятся незаметными, а результат производит впечатление.')}</p></div>`,
    cta: () => `<div class="abs" style="top:1190px"><p class="p" style="font-size:33px;color:${C.ivory};margin-bottom:24px">${t('Подбираете поворотную систему для своего проекта?')}</p>
        <div class="cta"><span>${t('Напишите нам')} <b>«КАТАЛОГ»</b> ${t('в Direct — поможем подобрать решение')}</span><svg viewBox="0 0 24 24"><path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="${C.bg}" stroke-width="1.8"/></svg></div>
        <div style="margin-top:40px;display:flex;align-items:center;gap:34px"><span class="wm">CREATURA</span><span style="width:2px;height:44px;background:${C.beige}"></span>${logo(250)}</div></div>`,
  },
};

const browser = await chromium.launch(); const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
async function png(html, file, opaque = false) {
  const f = path.join(TMP, 'o.html');
  fs.writeFileSync(f, `<!doctype html><html lang="ru"><head><meta charset="utf-8"><style>${CSS}</style></head><body><div class="s">${html}</div></body></html>`);
  await page.goto(pathToFileURL(f).href);
  await page.evaluate(async () => { await Promise.all(['600 40px CG', '500 20px MR', '600 20px MR'].map((x) => document.fonts.load(x, 'Жж'))); await document.fonts.ready;
    await Promise.all([...document.images].map((im) => (im.complete ? 0 : new Promise((r) => { im.onload = im.onerror = r; })))); });
  const bad = await page.evaluate(() => [...document.querySelectorAll('.abs:not(.hdr)')].map((e) => { const r = e.getBoundingClientRect(); return r.height && (r.bottom > 1615 || r.right > 1000) ? `${e.textContent.trim().slice(0, 26)} ${Math.round(r.bottom)}` : ''; }).filter(Boolean));
  await page.screenshot({ path: file, omitBackground: !opaque });
  if (bad.length) console.log('  ⚠ safe zone:', bad.join(' | '));
  return file;
}

// ——— video helpers ———
function seg(c, i, n, W = 1080, H = 1920) {
  const out = path.join(TMP, `s${n}_${i}.mp4`); const sp = c.speed || 1;
  const vf = [`scale=${W}:${H}:force_original_aspect_ratio=increase:flags=lanczos`, `crop=${W}:${H}:(iw-${W})*${c.cx ?? 0.5}:(ih-${H})*${c.cy ?? 0.5}`, `fps=${FPS}`];
  if (sp !== 1) vf.push(`setpts=PTS/${sp}`, `minterpolate=fps=${FPS}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1`);
  vf.push('format=yuv420p');
  ff(['-ss', String(c.t), '-t', String(c.d), '-i', V(c.f), '-an', '-vf', vf.join(','), '-c:v', 'libx264', '-crf', '14', '-preset', 'medium', out]);
  return { file: out, dur: c.d / sp };
}
function chain(segs, X, trans = 'fade', out) {
  if (segs.length === 1) { fs.copyFileSync(segs[0].file, out); return segs[0].dur; }
  const inputs = segs.flatMap((s) => ['-i', s.file]); let f = ''; let prev = '0:v'; let acc = segs[0].dur;
  for (let i = 1; i < segs.length; i++) { const lbl = i === segs.length - 1 ? 'vout' : `x${i}`; f += `[${prev}][${i}:v]xfade=transition=${trans}:duration=${X}:offset=${(acc - X).toFixed(3)}[${lbl}];`; acc += segs[i].dur - X; prev = lbl; }
  ff([...inputs, '-filter_complex', f.replace(/;$/, ''), '-map', '[vout]', '-c:v', 'libx264', '-crf', '14', '-preset', 'medium', '-pix_fmt', 'yuv420p', out]);
  return acc;
}

const audioDir = path.join(TMP, 'audio');
if (!fs.existsSync(path.join(audioDir, 'music_ambient.wav'))) execFileSync('python3', [path.join(ROOT, 'source', 'projects', 'make_audio.py'), audioDir, '24'], { stdio: 'inherit' });

const report = [];
for (const S of STORIES) {
  if (only && S.n !== only) continue;
  const n = S.n; const H = HTML[n];
  const segs = S.clips.map((c, i) => (S.win ? seg(c, i, n, S.win.w, S.win.h) : seg(c, i, n)));
  const bgv = path.join(TMP, `bg${n}.mp4`); const T = chain(segs, S.x, S.trans || 'fade', bgv);
  // layers with time windows
  const L = S.layers.map((l) => ({ ...l, file: null }));
  if (S.caps) { let acc = 0; S.clips.forEach((c, i) => { const d = segs[i].dur; L.push({ html: 'cap', arg: c.cap, start: acc + (i ? S.x * 0.6 : 0.3), end: acc + d - S.x * 0.4 }); acc += d - S.x; }); }
  for (const [i, l] of L.entries()) l.file = await png(H[l.html](l.arg), path.join(TMP, `L${n}_${i}.png`));
  const inputs = []; let fc = ''; let cur;
  if (S.base) {
    inputs.push('-loop', '1', '-t', T.toFixed(3), '-i', await png(H.base(), path.join(TMP, `base${n}.png`), true), '-i', bgv);
    fc += `[0:v]format=yuv420p[b];[b][1:v]overlay=${S.win.x}:${S.win.y}[v0];`; cur = 'v0';
  } else { inputs.push('-i', bgv); cur = '0:v'; }
  const off = inputs.filter((x) => x === '-i').length;
  L.forEach((l, i) => {
    inputs.push('-loop', '1', '-t', T.toFixed(3), '-i', l.file);
    const st = l.start ?? 0; const en = l.end ?? T; const fo = l.end ? `,fade=t=out:st=${(en - 0.5).toFixed(2)}:d=0.5:alpha=1` : '';
    fc += `[${off + i}:v]format=rgba,fade=t=in:st=${st.toFixed(2)}:d=0.6:alpha=1${fo}[o${i}];[${cur}][o${i}]overlay=0:0:enable='between(t,${st.toFixed(2)},${en.toFixed(2)})'[v${i + 1}];`;
    cur = `v${i + 1}`;
  });
  const ai = inputs.filter((x) => x === '-i').length;
  inputs.push('-i', path.join(audioDir, 'music_ambient.wav'));
  fc += `[${ai}:a]atrim=${(n - 1) * 2}:${((n - 1) * 2 + T).toFixed(3)},asetpts=PTS-STARTPTS,afade=t=in:d=0.8,afade=t=out:st=${(T - 1.2).toFixed(2)}:d=1.2,volume=0.9[a]`;
  const mp4 = path.join(OUT, `story_0${n}.mp4`);
  ff([...inputs, '-filter_complex', fc, '-map', `[${cur}]`, '-map', '[a]', '-t', T.toFixed(3), '-c:v', 'libx264', '-crf', '18', '-preset', 'slow', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-r', String(FPS), '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', mp4]);
  const poster = path.join(OUT, `story_0${n}_poster.png`);
  ff(['-ss', (S.n === 5 ? T - 1.5 : Math.min(T - 0.5, S.n === 2 ? 3.0 : 2.4)).toFixed(2), '-i', mp4, '-frames:v', '1', poster]);
  console.log(`story ${n}: ${T.toFixed(1)} s`);
  report.push({ n, title: S.title, T, credits: S.credits });
}
await browser.close();
if (!only) {
  fs.writeFileSync(path.join(OUT, 'SCRIPT.md'), `# FritsJurgens × Creatura — 5 видео-сторис

1080 × 1920, H.264 + AAC, 30 fps. Рядом с каждым роликом лежит \`story_0N_poster.png\` — кадр для превью или для запасной статичной версии.

| # | Сторис | Длительность | Видео |
|---|---|---|---|
${report.map((r) => `| ${r.n} | ${r.title} | ${r.T.toFixed(1)} с | ${r.credits} |`).join('\n')}

**Источники.** Только официальные материалы FritsJurgens: фильмы серии Opening Up и кампания Tafelberg (fj-global.b-cdn.net, страницы проектов на fritsjurgens.com), анимация System 3 со страницы продукта, рендеры механизмов System 3 / Fx / M+ / One и логотип с fritsjurgens.com. Видео только обрезаны под 9:16, замедлены (сторис 3) и соединены переходами. Цвет и содержание не изменены.
**Тексты** взяты из ТЗ. Дополнительная техническая строка проверена по fritsjurgens.com: «Every pivot hinge by FritsJurgens is hidden inside the pivot door. Visible are only the floor- and ceiling plate».
**Звук** — оригинальный фоновый трек, синтезированный для Creatura (\`source/projects/make_audio.py\`), без голосов и чужой музыки.
`);
}
