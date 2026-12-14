#!/usr/bin/env python3
"""CREATURA — reel «Петли на 100 кг для двери 80 кг?» (talking head + CEAM / SIMONSWERK b-roll).

Pipeline: ffmpeg decodes every timeline segment to raw frames (with a 10% margin for
push-in zoom) → Python composes zoom, whip-blur transitions, flash, client-question
message bubbles, word-by-word subtitles, kinetic numbers, brand chips and end card →
ffmpeg encodes H.264 + mixes voice / ambient music / whooshes.

B-roll (official brand videos, gitignored):
  ceam_intro.mp4  — ceamitalia.it homepage video (concealed hinge macro, door, interior)
  sw_ANSELMI-AN_108_3D_SC45__EN_.mp4 — simonswerk.com, ANSELMI AN 108 3D installation
  sw_VERTO_VT_170EWD_header_video.mp4 — simonswerk.com, VERTO VT 107E WD
"""
import json, subprocess, sys, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SRC = sys.argv[1]            # client .mov
TR = sys.argv[2]             # whisper transcript json
OUT = os.path.join(ROOT, 'PROMO', '2026-12_HINGE_REEL')
VID = os.path.join(ROOT, 'assets/promo/hinge_reel/video')
AUD = os.path.join(ROOT, 'assets/promo/hinge_reel/audio')
os.makedirs(OUT, exist_ok=True)

W, H, FPS = 1080, 1920, 30
MW, MH = 1188, 2112          # decode size (10% margin for zoom)
END = 42.75; TOTAL = 44.2
F = lambda n, s: ImageFont.truetype(os.path.join(ROOT, 'fonts', n), s)
MB = lambda s: F('brands/Montserrat-700.ttf', s)
MS = lambda s: F('brands/Montserrat-600.ttf', s)
MM = lambda s: F('brands/Montserrat-500.ttf', s)
CG = lambda s: F('CormorantGaramond-SemiBold.ttf', s)
GOLD = (242, 198, 109)

# ── timeline ──────────────────────────────────────────────────────────────
# (t0, t1, kind, file, ss, cx, z0, z1, chip)
CE = 'ceam_intro.mp4'; AN = 'sw_ANSELMI-AN_108_3D_SC45__EN_.mp4'; VE = 'sw_VERTO_VT_170EWD_header_video.mp4'
SEG = [
    (0.00, 8.67, 'headA', None, 0.00, .5, 1.00, 1.04, None),
    (8.67, 10.90, 'head', None, 8.67, .5, 1.06, 1.10, None),
    (10.90, 13.43, 'broll', CE, 0.30, .50, 1.00, 1.08, ('CEAM', 'скрытая петля')),
    (13.43, 16.55, 'head', None, 13.43, .5, 1.00, 1.03, None),
    (16.55, 18.37, 'head', None, 16.55, .5, 1.13, 1.16, None),
    (18.37, 20.30, 'head', None, 18.37, .5, 1.02, 1.05, None),
    (20.30, 23.17, 'broll', CE, 4.70, .62, 1.00, 1.06, ('CEAM', 'петля в двери')),
    (23.17, 25.90, 'head', None, 23.17, .5, 1.00, 1.04, None),
    (25.90, 28.40, 'broll', AN, 75.8, .55, 1.00, 1.07, ('SIMONSWERK', 'ANSELMI AN 108 3D')),
    (28.40, 31.00, 'head', None, 28.40, .5, 1.06, 1.10, None),
    (31.00, 33.83, 'head', None, 31.00, .5, 1.13, 1.17, None),
    (33.83, 36.00, 'broll', VE, 4.00, .50, 1.00, 1.06, ('SIMONSWERK', 'VERTO VT 107E WD')),
    (36.00, 38.15, 'broll', CE, 11.40, .62, 1.00, 1.05, ('CEAM', 'дверь в интерьере')),
    (38.15, END, 'head', None, 38.15, .5, 1.00, 1.05, None),
]
WHIP = [8.67, 10.90, 13.43, 20.30, 23.17, 25.90, 28.40, 33.83, 36.00, 38.15]
PUNCH = [16.55, 18.37, 31.00]          # same-take jump cuts: zoom punch + light flash

def reader(seg):
    t0, t1, kind, f, ss, cx = seg[:6]
    n = round((t1 - t0) * FPS)
    if kind.startswith('head'):
        vf = f'fps={FPS},scale={MW}:2114:flags=lanczos,crop={MW}:{MH},unsharp=5:5:0.7:5:5:0,eq=contrast=1.04:saturation=1.06'
        src = SRC
    else:
        src = os.path.join(VID, f)
        vf = (f"fps={FPS},crop='ih*9/16':ih:'max(0,min(iw-ih*9/16,iw*{cx}-ih*9/32))':0,"
              f"scale={MW}:{MH}:flags=lanczos,unsharp=5:5:0.4:5:5:0")
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-ss', f'{ss:.3f}', '-i', src, '-frames:v', str(n),
                          '-vf', vf, '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-'], stdout=subprocess.PIPE)
    last = None
    for i in range(n):
        b = p.stdout.read(MW * MH * 3)
        if len(b) == MW * MH * 3:
            last = np.frombuffer(b, np.uint8).reshape(MH, MW, 3)
        yield last
    p.stdout.close(); p.wait()

def zoom(fr, z):
    """z=1 → full margin frame; z=1.1 → native 1080 crop."""
    vw, vh = MW / z, MH / z
    x0, y0 = (MW - vw) / 2, (MH - vh) / 2
    im = Image.fromarray(fr).resize((W, H), Image.BILINEAR, box=(x0, y0, x0 + vw, y0 + vh))
    return np.asarray(im)

def ease(x): x = min(max(x, 0), 1); return 1 - (1 - x) ** 3

# ── overlays (PIL RGBA, cached) ───────────────────────────────────────────
def shadow_layer(size, box, r, blur=28, op=110):
    sh = Image.new('RGBA', size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).rounded_rectangle(box, r, fill=(0, 0, 0, op))
    return sh.filter(ImageFilter.GaussianBlur(blur))

def wrap(text, font, maxw, d):
    words, lines, cur = text.split(), [], ''
    for w in words:
        t = (cur + ' ' + w).strip()
        if d.textlength(t, font=font) <= maxw: cur = t
        else: lines.append(cur); cur = w
    lines.append(cur); return lines

def bubble(text, header=False):
    font = MS(42); pad = 40; maxw = 960
    d = ImageDraw.Draw(Image.new('RGBA', (10, 10)))
    lines = wrap(text, font, maxw, d)
    lh = 56; tw = max(d.textlength(l, font=font) for l in lines)
    bw, bh = int(tw + pad * 2), int(len(lines) * lh + pad * 1.5)
    hh = 70 if header else 0
    Wb, Hb = bw + 80, bh + hh + 80
    im = Image.new('RGBA', (Wb, Hb), (0, 0, 0, 0))
    box = (40, 40 + hh, 40 + bw, 40 + hh + bh)
    im = Image.alpha_composite(im, shadow_layer(im.size, box, 46))
    dr = ImageDraw.Draw(im)
    if header:  # avatar + name, like a Direct message
        dr.ellipse((40, 40, 92, 92), fill=(40, 40, 40, 255))
        dr.text((66, 66), 'К', font=MB(28), fill='white', anchor='mm')
        dr.text((108, 66), 'Клиент', font=MB(32), fill='white', anchor='lm',
                stroke_width=0)
        nx = 108 + dr.textlength('Клиент', font=MB(32)) + 16
        dr.text((nx, 66), '· сообщение', font=MM(28), fill=(255, 255, 255, 210), anchor='lm')
    dr.rounded_rectangle(box, 46, fill=(255, 255, 255, 250))
    # tail
    dr.polygon([(40, box[3] - 40), (40, box[3]), (14, box[3] + 4)], fill=(255, 255, 255, 250))
    y = box[1] + pad * 0.75
    for l in lines:
        dr.text((box[0] + pad, y), l, font=font, fill=(17, 17, 17)); y += lh
    return im

def chip(brand, sub):
    fb, fs = MB(34), MM(30)
    d = ImageDraw.Draw(Image.new('RGBA', (10, 10)))
    wb, ws = d.textlength(brand, font=fb), d.textlength(sub, font=fs)
    w = int(wb + ws + 34 * 2 + 30); h = 76
    im = Image.new('RGBA', (w + 60, h + 60), (0, 0, 0, 0))
    box = (30, 30, 30 + w, 30 + h)
    im = Image.alpha_composite(im, shadow_layer(im.size, box, 38, 18, 90))
    dr = ImageDraw.Draw(im)
    dr.rounded_rectangle(box, 38, fill=(255, 255, 255, 242))
    dr.text((30 + 34, 30 + h / 2), brand, font=fb, fill=(15, 15, 15), anchor='lm')
    x = 30 + 34 + wb + 15
    dr.ellipse((x - 5, 30 + h / 2 - 5, x + 5, 30 + h / 2 + 5), fill=GOLD)
    dr.text((x + 15, 30 + h / 2), sub, font=fs, fill=(70, 70, 70), anchor='lm')
    return im

FIX = {'исправляются?': 'справляются?', 'пренекральной': 'неправильной', 'пусть': 'может',
       '100': '100', 'килограмм,': 'кг,', 'килограмм?': 'кг?'}

def sub_img(words, active):
    font = MB(56); sp = 16; padx, pady = 34, 20
    d = ImageDraw.Draw(Image.new('RGBA', (10, 10)))
    ws = [d.textlength(w, font=font) for w in words]
    tw = sum(ws) + sp * (len(words) - 1)
    w, h = int(tw + padx * 2), 56 + pady * 2 + 10
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    dr = ImageDraw.Draw(im)
    dr.rounded_rectangle((0, 0, w, h), 26, fill=(12, 12, 12, 190))
    x = padx
    for i, (wd, ww) in enumerate(zip(words, ws)):
        col = GOLD if i == active else (255, 255, 255)
        dr.text((x, h / 2 + 2), wd, font=font, fill=col, anchor='lm'); x += ww + sp
    return im

def big_text(t, size, col=(255, 255, 255), strike=False):
    font = MB(size)
    d = ImageDraw.Draw(Image.new('RGBA', (10, 10)))
    tw = int(d.textlength(t, font=font)); th = int(size * 1.25)
    im = Image.new('RGBA', (tw + 80, th + 80), (0, 0, 0, 0))
    sh = Image.new('RGBA', im.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).text((40, 40 + th / 2), t, font=font, fill=(0, 0, 0, 150), anchor='lm')
    im = Image.alpha_composite(im, sh.filter(ImageFilter.GaussianBlur(14)))
    dr = ImageDraw.Draw(im)
    dr.text((40, 40 + th / 2), t, font=font, fill=col, anchor='lm')
    if strike:
        dr.line((30, 40 + th / 2 + 4, tw + 50, 40 + th / 2 + 4), fill=GOLD, width=max(6, size // 14))
    return im

def paste(base, ov, cx, cy, s=1.0, a=1.0):
    if a <= 0.01: return
    if abs(s - 1) > 0.005:
        ov = ov.resize((max(1, int(ov.width * s)), max(1, int(ov.height * s))), Image.BILINEAR)
    if a < 0.999:
        al = ov.getchannel('A').point(lambda v: int(v * a)); ov = ov.copy(); ov.putalpha(al)
    base.alpha_composite(ov, (int(cx - ov.width / 2), int(cy - ov.height / 2)))

def pop(t, t0, dur=0.32):
    """scale/alpha for a pop-in starting at t0"""
    x = (t - t0) / dur
    if x < 0: return 0, 0
    if x >= 1: return 1, 1
    s = 0.82 + 0.26 * ease(x) - 0.08 * max(0, (x - 0.6) / 0.4)
    return s, min(1, x * 2.2)

# subtitles: words → chunks (≤3 words / ≤20 chars), hidden while the question bubbles are up
words = []
for s in json.load(open(TR)):
    for a, b, w in s['w']:
        w = w.strip(); words.append([a, b, FIX.get(w, w)])
words = [w for w in words if w[0] >= 7.1]
chunks, cur = [], []
for w in words:
    if cur and (len(cur) >= 3 or len(' '.join(x[2] for x in cur + [w])) > 20
                or w[0] - cur[-1][1] > 0.35 or cur[-1][2][-1] in '.,?!'):
        chunks.append(cur); cur = []
    cur.append(w)
chunks.append(cur)
for i, c in enumerate(chunks):
    nxt = chunks[i + 1][0][0] if i + 1 < len(chunks) else c[-1][1] + 0.3
    c_end = min(nxt, c[-1][1] + 0.45)
    chunks[i] = (c[0][0], c_end, c)
SUBC = {}

B1 = bubble('Зачем вы советуете мне петли на 100 кг, если дверь весит всего 80 кг?', header=True)
B2 = bubble('Неужели ваши петли не справляются?')
CHIPS = {}
K30 = big_text('+30%', 230, GOLD)
K30s = big_text('нагрузки от доводчика', 52)
K50 = big_text('50 лет', 170); K50x = big_text('50 лет', 170, (255, 255, 255), strike=True)
K5 = big_text('5 лет', 210, GOLD)

def endcard(fr):
    im = Image.fromarray(fr).filter(ImageFilter.GaussianBlur(18)).convert('RGBA')
    im = Image.alpha_composite(im, Image.new('RGBA', (W, H), (8, 8, 8, 175)))
    return im

def end_overlay(t):
    ov = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
    x = (t - END) / 0.6
    a = int(255 * ease(x)); dy = int(30 * (1 - ease(x)))
    f = CG(132); txt = 'C R E A T U R A'
    d.text((W / 2, 820 + dy), txt, font=f, fill=(255, 255, 255, a), anchor='mm')
    d.line((W / 2 - 60, 930 + dy, W / 2 + 60, 930 + dy), fill=GOLD + (a,), width=3)
    d.text((W / 2, 1000 + dy), 'премиальная фурнитура', font=MM(42), fill=(255, 255, 255, a), anchor='mm')
    d.text((W / 2, 1075 + dy), 'CEAM  ·  SIMONSWERK', font=MS(36), fill=GOLD + (a,), anchor='mm')
    x2 = ease((t - END - 0.35) / 0.5); a2 = int(255 * x2)
    d.rounded_rectangle((W / 2 - 250, 1230, W / 2 + 250, 1330), 50, fill=(255, 255, 255, a2))
    d.text((W / 2, 1281), 'Подписывайтесь', font=MB(42), fill=(15, 15, 15, a2), anchor='mm')
    return ov

# ── render loop ───────────────────────────────────────────────────────────
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}',
                        '-r', str(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-crf', '18',
                        '-pix_fmt', 'yuv420p', os.path.join(OUT, '.video.mp4')], stdin=subprocess.PIPE)

def motion_blur(a, k, dx):
    if k < 2: return np.roll(a, dx, axis=1) if dx else a
    acc = np.zeros(a.shape, np.uint32)
    step = max(1, k // 6)
    n = 0
    for s in range(-k, k + 1, step):
        acc += np.roll(a, s + dx, axis=1); n += 1
    return (acc // n).astype(np.uint8)

last_fr = None; END_BG = None
fi = 0
for seg in SEG:
    t0, t1, kind, f, ss, cx, z0, z1, ch = seg
    rd = reader(seg); n = round((t1 - t0) * FPS)
    for i, fr in enumerate(rd):
        t = fi / FPS
        u = i / max(1, n - 1)
        z = z0 + (z1 - z0) * u
        # zoom punch on same-take jump cuts
        for p in PUNCH:
            if 0 <= t - p < 0.25: z *= 1 + 0.06 * (1 - ease((t - p) / 0.25))
        img = zoom(fr, z)
        if kind == 'headA':   # drop the frame down so the message sits above the head
            off = 300
            bg = Image.fromarray(img).resize((54, 96), Image.BILINEAR).resize((W, H), Image.BILINEAR)
            bg = np.asarray(bg.filter(ImageFilter.GaussianBlur(6))).copy()
            fg = img[:H - off]
            feather = np.linspace(0, 1, 90)[:, None, None]
            bg[off + 90:] = fg[90:]
            bg[off:off + 90] = (fg[:90] * feather + bg[off:off + 90] * (1 - feather)).astype(np.uint8)
            img = bg
        # whip transitions
        for c in WHIP:
            d = t - c
            if -0.14 <= d < 0:
                k = int(70 * ease((d + 0.14) / 0.14)); img = motion_blur(img, k, -int(260 * ((d + 0.14) / 0.14) ** 2))
            elif 0 <= d < 0.2:
                x = 1 - ease(d / 0.2); k = int(70 * x); img = motion_blur(img, k, int(260 * x * x))
        fl = 0.0
        for c in WHIP: fl = max(fl, 0.42 * max(0, 1 - abs(t - c) / 0.08))
        for c in PUNCH: fl = max(fl, 0.22 * max(0, 1 - abs(t - c) / 0.07))
        if fl > 0: img = (img.astype(np.float32) * (1 - fl) + 255 * fl).astype(np.uint8)
        base = Image.fromarray(img).convert('RGBA')
        # bubbles (client question)
        if t < 7.4:
            out = ease((t - 7.0) / 0.3) if t > 7.0 else 0
            s, a = pop(t, 0.25)
            paste(base, B1, 40 + B1.width / 2 - 40 * 0, 270 + B1.height / 2 - 60 * out - 30 * (1 - a), s, a * (1 - out))
            s, a = pop(t, 4.95)
            paste(base, B2, 40 + B2.width / 2, 270 + B1.height - 50 + B2.height / 2 - 60 * out, s, a * (1 - out))
        # brand chip on b-roll
        if ch:
            if ch not in CHIPS: CHIPS[ch] = chip(*ch)
            s, a = pop(t, t0 + 0.18, 0.3)
            a *= 1 - ease((t - (t1 - 0.15)) / 0.15) if t > t1 - 0.15 else 1
            cimg = CHIPS[ch]
            paste(base, cimg, 30 + cimg.width / 2, 300, s, a)
        # kinetic numbers
        if 17.40 <= t < 18.37:
            s, a = pop(t, 17.40, 0.28); paste(base, K30, W / 2, 900, s, a)
            s, a = pop(t, 17.55, 0.28); paste(base, K30s, W / 2, 1060, s, a)
        if 31.50 <= t < 33.83:
            if t < 33.30:
                s, a = pop(t, 31.50, 0.28); paste(base, K50, W / 2, 860, s, a)
            else:
                paste(base, K50x, W / 2, 800, 0.7, 0.75)
                s, a = pop(t, 33.30, 0.26); paste(base, K5, W / 2, 980, s, a)
        # subtitles
        for ci, (a0, a1, cw) in enumerate(chunks):
            if a0 <= t < a1:
                act = 0
                for j, w in enumerate(cw):
                    if t >= w[0]: act = j
                key = (ci, act)
                if key not in SUBC: SUBC[key] = sub_img([w[2] for w in cw], act)
                s, a = pop(t, a0, 0.14)
                paste(base, SUBC[key], W / 2, 1420, 0.9 + 0.1 * s if s else 0.9, a)
                break
        enc.stdin.write(np.asarray(base.convert('RGB')).tobytes())
        last_fr = img; fi += 1
    print(f'{t1:6.2f}s done', flush=True)

# end card on the frozen last frame
END_BG = endcard(last_fr)
while fi < round(TOTAL * FPS):
    t = fi / FPS
    x = ease((t - END) / 0.35)
    fr = Image.blend(Image.fromarray(last_fr).convert('RGBA'), END_BG, x)
    fr.alpha_composite(end_overlay(t))
    enc.stdin.write(np.asarray(fr.convert('RGB')).tobytes()); fi += 1
enc.stdin.close(); enc.wait()

# ── audio: voice + soft ambient + whooshes ────────────────────────────────
mix = ''.join(f'[w{i}]' for i in range(len(WHIP) + 1))
fc = (f'[0:a]aresample=48000,apad,atrim=0:{TOTAL},volume=1.15[v];'
      f'[1:a]atrim=0:{TOTAL},volume=0.11,afade=t=out:st={TOTAL - 1.2}:d=1.2[m];'
      f'[2:a]asplit={len(WHIP) + 1}' + ''.join(f'[s{i}]' for i in range(len(WHIP) + 1)) + ';')
fc += ''.join(f'[s{i}]adelay={int((c - 0.18) * 1000)}|{int((c - 0.18) * 1000)},volume=0.4[w{i}];' for i, c in enumerate(WHIP + [END]))
fc += f'[v][m]{mix}amix=inputs={len(WHIP) + 3}:normalize=0,alimiter=limit=0.95[a]'
dst = os.path.join(OUT, 'CREATURA_reel_petli_CEAM_SIMONSWERK.mp4')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', SRC, '-i', os.path.join(AUD, 'music_ambient.wav'),
                '-i', os.path.join(AUD, 'sfx_whoosh.wav'), '-i', os.path.join(OUT, '.video.mp4'),
                '-filter_complex', fc, '-map', '3:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k',
                '-t', str(TOTAL), '-movflags', '+faststart', dst], check=True)
os.remove(os.path.join(OUT, '.video.mp4'))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', '2.5', '-i', dst, '-frames:v', '1', '-q:v', '3',
                os.path.join(OUT, 'poster.jpg')], check=True)
print('OK', dst)
