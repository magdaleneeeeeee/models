#!/usr/bin/env python3
"""CREATURA — reel «Петли на 100 кг для двери 80 кг?» (talking head + CEAM / SIMONSWERK b-roll).

Pipeline: ffmpeg decodes every timeline segment to raw frames (with a 10% margin for
push-in zoom) → Python composes zoom, whip-blur transitions, flash, client-question
message bubbles, word-by-word subtitles, kinetic numbers, brand chips and end card →
ffmpeg encodes H.264 + mixes voice / ambient music / whooshes.

B-roll (official brand media, gitignored, assets/promo/hinge_reel/):
  video/ceam_intro.mp4 — ceamitalia.it homepage video (concealed hinge macro, door, interior)
  video/sw_Tectus_website_hero_slider_60fps_1.mp4 — simonswerk.com hero video, TECTUS
  img/sw_tectus_*.webp — simonswerk.com TECTUS application photos
  img/ceam_1450_living.jpg, img/ceam_1430_desk.jpg — ceamitalia.it product pages
  img/ig_profile.png — CREATURA Instagram profile screenshot (rebuilt as visitor view)
Audio: source/promo/make_reel_audio.py (synthesised, royalty-free).
"""
import json, subprocess, sys, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SRC = sys.argv[1]            # client .mov
TR = sys.argv[2]             # whisper transcript json
OUT = os.path.join(ROOT, 'PROMO', '2026-12_HINGE_REEL')
VID = os.path.join(ROOT, 'assets/promo/hinge_reel/video')
IMG = os.path.join(ROOT, 'assets/promo/hinge_reel/img')
AUD = os.path.join(ROOT, 'assets/promo/hinge_reel/audio')
os.makedirs(OUT, exist_ok=True)

W, H, FPS = 1080, 1920, 30
MW, MH = 1188, 2112          # decode size (10% margin for zoom)
END = 41.0; VOICE_END = 42.75; TOTAL = 46.5
F = lambda n, s: ImageFont.truetype(os.path.join(ROOT, 'fonts', n), s)
MB = lambda s: F('brands/Montserrat-700.ttf', s)
MS = lambda s: F('brands/Montserrat-600.ttf', s)
MM = lambda s: F('brands/Montserrat-500.ttf', s)
CG = lambda s: F('CormorantGaramond-SemiBold.ttf', s)
GOLD = (242, 198, 109)

# ── timeline ──────────────────────────────────────────────────────────────
# (t0, t1, kind, file, ss, cx, z0, z1, chip)
CE = 'ceam_intro.mp4'; TE = 'sw_Tectus_website_hero_slider_60fps_1.mp4'
SEG = [
    (0.00, 8.67, 'headA', None, 0.00, .5, 1.00, 1.04, None),
    (8.67, 10.90, 'head', None, 8.67, .5, 1.06, 1.10, None),
    (10.90, 13.43, 'broll', CE, 0.30, .50, 1.00, 1.08, ('CEAM', 'скрытая петля')),
    (13.43, 16.55, 'head', None, 13.43, .5, 1.00, 1.03, None),
    (16.55, 18.37, 'head', None, 16.55, .5, 1.13, 1.16, None),
    (18.37, 20.30, 'head', None, 18.37, .5, 1.02, 1.05, None),
    (20.30, 23.17, 'broll', CE, 4.70, .62, 1.00, 1.06, ('CEAM', 'петля в двери')),
    (23.17, 25.90, 'head', None, 23.17, .5, 1.00, 1.04, None),
    (25.90, 28.40, 'broll', TE, 0.40, .60, 1.00, 1.07, ('SIMONSWERK', 'TECTUS')),
    (28.40, 31.00, 'head', None, 28.40, .5, 1.06, 1.10, None),
    (31.00, 33.83, 'head', None, 31.00, .5, 1.13, 1.17, None),
    (33.83, 34.90, 'photo', 'sw_tectus_wood.webp', 0, .62, 1.00, 1.06, ('SIMONSWERK', 'TECTUS TE 340 3D')),
    (34.90, 36.00, 'photo', 'sw_tectus_black.webp', 0, .60, 1.04, 1.10, ('SIMONSWERK', 'TECTUS')),
    (36.00, 37.10, 'photo', 'ceam_1450_living.jpg', 0, .66, 1.00, 1.06, ('CEAM', '1450')),
    (37.10, 38.15, 'photo', 'ceam_1430_desk.jpg', 0, .62, 1.04, 1.10, ('CEAM', '1430')),
    (38.15, VOICE_END, 'head', None, 38.15, .5, 1.00, 1.04, None),
]
WHIP = [8.67, 10.90, 13.43, 20.30, 23.17, 25.90, 28.40, 33.83, 36.00, 38.15]
PUNCH = [16.55, 18.37, 31.00, 34.90, 37.10]   # jump cuts: zoom punch + light flash

def reader(seg):
    t0, t1, kind, f, ss, cx = seg[:6]
    n = round((t1 - t0) * FPS)
    if kind == 'photo':
        im = Image.open(os.path.join(IMG, f)).convert('RGB')
        iw, ih = im.size; cw = ih * 9 / 16
        x0 = max(0, min(iw - cw, iw * cx - cw / 2))
        fr = np.asarray(im.resize((MW, MH), Image.LANCZOS, box=(x0, 0, x0 + cw, ih)))
        for i in range(n): yield fr
        return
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
words = [w for w in words if 7.1 <= w[0] < END]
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

# ── end card: phone with the CREATURA Instagram profile (visitor view) ──
IGBG = (12, 16, 20)
INTER = lambda w, sz: ImageFont.truetype(f'/usr/share/fonts/opentype/inter/Inter-{w}.otf', sz)

def ig_screen(followed=False):
    src = Image.open(os.path.join(IMG, 'ig_profile.png')).convert('RGB'); SW = src.width
    tan = src.getpixel((177, 640))
    st = Image.new('RGB', (SW, 80), IGBG); d = ImageDraw.Draw(st)            # status bar
    d.text((95, 46), '9:41', font=INTER('SemiBold', 38), fill='white', anchor='lm')
    d.rounded_rectangle((SW / 2 - 150, 14, SW / 2 + 150, 76), 31, fill=(0, 0, 0))
    for k in range(3): d.rounded_rectangle((990 + k * 22, 54 - k * 8, 1004 + k * 22, 60), 3, fill='white')
    d.rounded_rectangle((1070, 36, 1130, 60), 7, outline='white', width=3); d.rectangle((1074, 40, 1112, 56), fill='white')
    nav = Image.new('RGB', (SW, 140), IGBG); d = ImageDraw.Draw(nav)       # visitor nav bar
    d.line([(66, 40), (40, 70), (66, 100)], fill='white', width=7, joint='curve')
    d.text((100, 70), 'creatura_kazakhstan', font=INTER('Bold', 48), fill='white', anchor='lm')
    for k in range(3): d.ellipse((1100 + k * 28 - 7, 63, 1100 + k * 28 + 7, 77), fill='white')
    prof = src.crop((0, 350, SW, 1235)); d = ImageDraw.Draw(prof)           # avatar rebuilt w/o owner UI
    d.rectangle((0, 0, 350, 368), fill=IGBG)
    d.rectangle((528, 798, 840, 880), fill=IGBG)                            # owner-only «+ Добавить»
    cx, cy = 180, 205
    yy, xx = np.mgrid[0:400, 0:400]; ang = (np.arctan2(yy - 200, xx - 200) + np.pi) / (2 * np.pi)
    rr = np.hypot(yy - 200, xx - 200); ringm = ((rr > 146) & (rr < 158)).astype(np.uint8) * 255
    stops = np.array([(254, 218, 117), (250, 126, 30), (214, 41, 118), (150, 47, 191), (254, 218, 117)], float)
    pos = ang * 4; i0 = np.floor(pos).astype(int).clip(0, 3); fr_ = (pos - i0)[..., None]
    col = (stops[i0] * (1 - fr_) + stops[i0 + 1] * fr_).astype(np.uint8)
    ring = Image.fromarray(col); prof.paste(ring, (cx - 200, cy - 200), Image.fromarray(ringm).filter(ImageFilter.GaussianBlur(0.8)))
    d.ellipse((cx - 136, cy - 136, cx + 136, cy + 136), fill=tan)
    d.text((cx, cy), 'CREATURA', font=INTER('Regular', 40), fill=(246, 240, 230), anchor='mm')
    btn = Image.new('RGB', (SW, 130), IGBG); d = ImageDraw.Draw(btn)
    bw = (SW - 96 - 28) / 3; f = INTER('SemiBold', 38); boxes = []
    for k, label in enumerate(['Подписаться', 'Сообщение', 'Связаться']):
        x0 = 48 + k * (bw + 14); box = (x0, 17, x0 + bw, 113); boxes.append(box)
        blue = k == 0 and not followed
        d.rounded_rectangle(box, 22, fill=(0, 149, 246) if blue else (43, 48, 54))
        if k == 0 and followed: label = 'Вы подписаны'
        d.text(((box[0] + box[2]) / 2, 65), label, font=f, fill='white', anchor='mm')
    hl = Image.new('RGB', (SW, 290), IGBG); hl.paste(src.crop((244, 1590, 1010, 1880)), (0, 0))
    grid = src.crop((0, 1890, SW, 2365))
    parts = [st, nav, prof, btn, hl, grid]
    scr = Image.new('RGB', (SW, sum(p.height for p in parts)), IGBG); y = 0; btn_y = 0
    for p in parts:
        if p is btn: btn_y = y
        scr.paste(p, (0, y)); y += p.height
    b0 = boxes[0]
    return scr, ((b0[0] + b0[2]) / 2, btn_y + 65)

PHW = 800                                     # screen width on the reel
def phone(followed):
    scr, (bx, by) = ig_screen(followed)
    k = PHW / scr.width; scr = scr.resize((PHW, int(scr.height * k)), Image.LANCZOS)
    bez = 20; Wp, Hp = PHW + bez * 2, scr.height + bez * 2
    ph = Image.new('RGBA', (Wp + 160, Hp + 160), (0, 0, 0, 0))
    glow = Image.new('RGBA', ph.size, (0, 0, 0, 0))
    ImageDraw.Draw(glow).rounded_rectangle((80, 80, 80 + Wp, 80 + Hp), 96, fill=GOLD + (90,))
    ph = Image.alpha_composite(ph, glow.filter(ImageFilter.GaussianBlur(40)))
    d = ImageDraw.Draw(ph)
    d.rounded_rectangle((80, 80, 80 + Wp, 80 + Hp), 96, fill=(28, 28, 30, 255), outline=(120, 110, 95, 255), width=3)
    m = Image.new('L', scr.size, 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, scr.width, scr.height), 78, fill=255)
    ph.paste(scr, (80 + bez, 80 + bez), m)
    return ph, (80 + bez + bx * k, 80 + bez + by * k)

PH0, BTN = phone(False); PH1, _ = phone(True)
PH_TOP = 730                                   # phone body top (y) when settled
TAP = 43.60
POP = END + 0.35                               # Instagram window pops up over her shot

def endcard(fr):
    im = Image.fromarray(fr).filter(ImageFilter.GaussianBlur(22)).convert('RGBA')
    return Image.alpha_composite(im, Image.new('RGBA', (W, H), (8, 9, 11, 200)))

def end_frame(t, bg):
    fr = bg.copy()
    def txt(s, font, y, col, t0):
        x = ease((t - t0) / 0.45)
        if x <= 0: return
        ov = Image.new('RGBA', (W, 200), (0, 0, 0, 0))
        ImageDraw.Draw(ov).text((W / 2, 100), s, font=font, fill=col + (int(255 * x),), anchor='mm')
        fr.alpha_composite(ov, (0, int(y - 100 + 30 * (1 - x))))
    txt('C R E A T U R A', CG(58), 330, GOLD, POP + 0.25)
    txt('Подписывайтесь', MB(84), 450, (255, 255, 255), POP + 0.35)
    txt('у нас много полезного', MM(46), 548, (235, 235, 235), POP + 0.75)
    txt('о премиальной фурнитуре', MM(46), 606, (235, 235, 235), POP + 0.85)
    u = min(1, max(0, (t - POP) / 0.55))
    if u <= 0: return fr
    c1 = 1.5; back = 1 + (c1 + 1) * (u - 1) ** 3 + c1 * (u - 1) ** 2     # ease-out-back pop
    ph = PH1 if t >= TAP + 0.05 else PH0
    s = (0.86 + 0.14 * back) * (1 + 0.010 * max(0, t - (POP + 0.6)))     # pop, then slow push-in
    ph2 = ph.resize((int(ph.width * s), int(ph.height * s)), Image.BILINEAR)
    if u < 1:
        a = ph2.getchannel('A').point(lambda v: int(v * min(1, u * 2.5))); ph2.putalpha(a)
    top = PH_TOP + int(140 * (1 - ease(u)))
    px, py = W / 2 - ph2.width / 2, top - 80 * s
    fr.alpha_composite(ph2, (int(px), int(py)))
    bx, by = px + BTN[0] * s, py + BTN[1] * s
    # finger tap: dot arrives, presses, ripple
    if TAP - 0.45 <= t < TAP + 0.9:
        ov = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
        u = ease((t - (TAP - 0.45)) / 0.4)
        r = 44 * (0.6 + 0.4 * u) * (0.82 if TAP <= t < TAP + 0.15 else 1)
        al = int(170 * u * (1 - ease((t - (TAP + 0.4)) / 0.5)))
        d.ellipse((bx - r, by - r + 40 * (1 - u), bx + r, by + r + 40 * (1 - u)), fill=(255, 255, 255, al))
        if t >= TAP:
            v = ease((t - TAP) / 0.6); R = 44 + 120 * v
            d.ellipse((bx - R, by - R, bx + R, by + R), outline=(255, 255, 255, int(200 * (1 - v))), width=5)
        fr.alpha_composite(ov)
    if t > TOTAL - 0.45:
        fr = Image.blend(fr, Image.new('RGBA', (W, H), (0, 0, 0, 255)), ease((t - (TOTAL - 0.45)) / 0.45))
    return fr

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
        if t >= END:   # her shot keeps playing and calmly dims/blurs while the Instagram window pops up
            r = ease((t - END) / 1.6)
            base = end_frame(t, Image.blend(base, endcard(img), r))
        enc.stdin.write(np.asarray(base.convert('RGB')).tobytes())
        last_fr = img; fi += 1
    print(f'{t1:6.2f}s done', flush=True)

# end card: blurred frozen frame → phone with the profile → tap «Подписаться»
END_BG = endcard(last_fr)
while fi < round(TOTAL * FPS):
    t = fi / FPS
    r = ease((t - END) / 1.6)
    bg = Image.blend(Image.fromarray(last_fr).convert('RGBA'), END_BG, r) if r < 1 else END_BG
    fr = end_frame(t, bg)
    enc.stdin.write(np.asarray(fr.convert('RGB')).tobytes()); fi += 1
enc.stdin.close(); enc.wait()

# ── audio: voice (front) + music bed ducked under voice + quiet sfx ───────
EV = [('sfx_air.wav', c - 0.30, 0.16) for c in WHIP] + \
     [('sfx_pop.wav', 0.27, 0.22), ('sfx_pop.wav', 4.97, 0.22)] + \
     [('sfx_tick.wav', c, 0.10) for c in (17.40, 31.50, 33.30)] + \
     [('sfx_air.wav', 34.90 - 0.30, 0.10), ('sfx_air.wav', 37.10 - 0.30, 0.10), ('sfx_ping.wav', TAP, 0.30), ('sfx_pop.wav', POP, 0.14)]
ins = ['-i', SRC, '-i', os.path.join(AUD, 'music_bed.wav')]
for f, _, _ in EV: ins += ['-i', os.path.join(AUD, f)]
fc = (f'[0:a]aresample=48000,highpass=f=70,acompressor=threshold=0.08:ratio=3:attack=8:release=200:makeup=1.6,'
      f'apad,atrim=0:{TOTAL},asplit=2[v][vk];'
      f'[1:a]atrim=0:{TOTAL},volume=0.30[m0];'
      f'[m0][vk]sidechaincompress=threshold=0.02:ratio=10:attack=15:release=450:makeup=1[m];')
for i, (f, t0, vol) in enumerate(EV):
    ms = max(0, int(t0 * 1000))
    fc += f'[{i + 2}:a]volume={vol},adelay={ms}|{ms}[e{i}];'
fc += '[v][m]' + ''.join(f'[e{i}]' for i in range(len(EV))) + \
      f'amix=inputs={len(EV) + 2}:normalize=0,afade=t=out:st={TOTAL - 0.5}:d=0.5,loudnorm=I=-15:TP=-1.5:LRA=11,aresample=48000[a]'
dst = os.path.join(OUT, 'CREATURA_reel_petli_CEAM_SIMONSWERK.mp4')
subprocess.run(['ffmpeg', '-v', 'error', '-y', *ins, '-i', os.path.join(OUT, '.video.mp4'),
                '-filter_complex', fc, '-map', f'{len(EV) + 2}:v', '-map', '[a]', '-c:v', 'copy',
                '-c:a', 'aac', '-b:a', '192k', '-t', str(TOTAL), '-movflags', '+faststart', dst], check=True)
os.remove(os.path.join(OUT, '.video.mp4'))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', '2.5', '-i', dst, '-frames:v', '1', '-q:v', '3',
                os.path.join(OUT, 'poster.jpg')], check=True)
print('OK', dst)
