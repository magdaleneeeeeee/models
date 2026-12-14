#!/usr/bin/env python3
"""Cover for the hinge reel (1080×1920). All text sits inside the centre 3:4 band
(y 240–1680) that Instagram shows on the profile grid, sized to stay readable there.
Usage: python3 hinge_reel_cover.py <client .mov> [time_s]"""
import os, sys, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'PROMO', '2026-12_HINGE_REEL')
SRC = sys.argv[1]; T = sys.argv[2] if len(sys.argv) > 2 else '38.72'
W, H = 1080, 1920
F = lambda n, s: ImageFont.truetype(os.path.join(ROOT, 'fonts', n), s)
MB = lambda s: F('brands/Montserrat-700.ttf', s)
MM = lambda s: F('brands/Montserrat-500.ttf', s)
CG = lambda s: F('CormorantGaramond-SemiBold.ttf', s)
GOLD = (242, 198, 109)

raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', T, '-i', SRC, '-frames:v', '1',
                      '-vf', 'scale=1188:2114:flags=lanczos,crop=1080:1920:54:60,unsharp=5:5:0.8:5:5:0,eq=contrast=1.05:saturation=1.05',
                      '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-'], capture_output=True, check=True).stdout
im = Image.fromarray(np.frombuffer(raw, np.uint8).reshape(H, W, 3)).convert('RGBA')

# dark gradient for the text block (bottom) and a light one at the top for the wordmark
g = np.zeros((H, 1), np.float32)
y = np.arange(H)[:, None]
g = np.clip((y - 880) / 520, 0, 1) ** 1.3 * 0.88 + np.clip((420 - y) / 300, 0, 1) * 0.45
ov = np.zeros((H, W, 4), np.uint8); ov[..., 3] = (np.repeat(g, W, 1) * 255).astype(np.uint8); ov[..., :3] = (8, 8, 10)
im = Image.alpha_composite(im, Image.fromarray(ov))
d = ImageDraw.Draw(im)

def fit(text, font_fn, size, maxw):
    while d.textlength(text, font=font_fn(size)) > maxw: size -= 2
    return font_fn(size)

def shadow_text(xy, text, font, fill, anchor='mm', blur=10):
    sh = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(sh).text(xy, text, font=font, fill=(0, 0, 0, 170), anchor=anchor)
    im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(blur)))
    ImageDraw.Draw(im).text(xy, text, font=font, fill=fill, anchor=anchor)

# wordmark (top of the grid-visible band)
shadow_text((W / 2, 320), 'C R E A T U R A', CG(64), (255, 255, 255))

# text block, bottom of the grid-visible band
cy = 1150
pill = 'ВОПРОС КЛИЕНТА'; pf = MB(40)
pw = d.textlength(pill, font=pf) + 64
d.rounded_rectangle((W / 2 - pw / 2, cy - 38, W / 2 + pw / 2, cy + 38), 38, fill=GOLD)
d.text((W / 2, cy + 1), pill, font=pf, fill=(20, 18, 14), anchor='mm')

f1 = fit('для двери 80 кг?', MB, 112, 960)
def two_tone(yc, parts):
    tw = sum(d.textlength(t, font=f1) for t, _ in parts); x = W / 2 - tw / 2
    for t, c in parts:
        shadow_text((x, yc), t, f1, c, anchor='lm'); x += d.textlength(t, font=f1)
two_tone(cy + 150, [('Петли на ', (255, 255, 255)), ('100 кг', GOLD)])
two_tone(cy + 280, [('для двери ', (255, 255, 255)), ('80 кг?', GOLD)])
shadow_text((W / 2, cy + 400), 'Зачем нужен запас по нагрузке', fit('Зачем нужен запас по нагрузке', MM, 54, 900), (240, 240, 240))
shadow_text((W / 2, cy + 478), 'CEAM  ·  SIMONSWERK', MB(34), GOLD)

os.makedirs(OUT, exist_ok=True)
cover = im.convert('RGB'); cover.save(os.path.join(OUT, 'cover.jpg'), quality=95)

# preview: how the tile looks on the profile grid (centre 3:4 crop at phone size)
tile = cover.crop((0, 240, 1080, 1680)).resize((390, 520), Image.LANCZOS)
cover.crop((0, 240, 1080, 1680)).save(os.path.join(OUT, 'cover_grid_3x4.jpg'), quality=95)
prev = Image.new('RGB', (390 * 3 + 8, 520), (12, 16, 20))
ref = Image.open(os.path.join(ROOT, 'assets/promo/hinge_reel/img/ig_profile.png')).convert('RGB')
a = ref.crop((0, 2030, 402, 2370)).resize((390, 330)); b = ref.crop((804, 2030, 1206, 2370)).resize((390, 330))
prev.paste(a, (0, 95)); prev.paste(tile, (394, 0)); prev.paste(b, (788, 95))
prev.save(os.path.join(OUT, 'cover_preview_grid.jpg'), quality=90)
print('ok')
