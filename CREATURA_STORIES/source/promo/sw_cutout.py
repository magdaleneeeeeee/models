#!/usr/bin/env python3
"""Cut the official TECTUS 360° frames out of their flat white studio background so the product can sit on a dark stage.
Foreground = large connected regions darker than the paper white, holes filled (bright metal faces inside the outline kept).
Edge pixels are un-premultiplied against white. Product pixels themselves are untouched."""
import sys, glob, os
import numpy as np
from PIL import Image
from scipy import ndimage
src, dst = sys.argv[1], sys.argv[2]
os.makedirs(dst, exist_ok=True)
for f in sorted(glob.glob(os.path.join(src, '*.jpg'))):
    im = np.asarray(Image.open(f).convert('RGB')).astype(np.float32)
    mn = im.min(axis=2)
    fg = mn < 232
    fg = ndimage.binary_closing(fg, iterations=3)
    lab, n = ndimage.label(fg)
    if n:
        sizes = ndimage.sum(fg, lab, range(1, n + 1))
        keep = np.isin(lab, 1 + np.where(sizes > fg.size * 0.0004)[0])
    else:
        keep = fg
    keep = ndimage.binary_fill_holes(keep)
    keep = ndimage.binary_dilation(keep, iterations=1)
    a = ndimage.gaussian_filter(keep.astype(np.float32), 0.8)
    edge = (a > 0) & (a < 1)
    wa = np.clip((255 - mn) / 30.0, 0, 1)
    a = np.where(edge, np.minimum(a, np.maximum(wa, a * 0.6)), a)
    A = np.maximum(a[..., None], 1e-3)
    rgb = np.where((a[..., None] < 0.999) & (a[..., None] > 0), np.clip((im - (1 - A) * 255) / A, 0, 255), im)
    Image.fromarray(np.dstack([rgb, a * 255]).astype(np.uint8), 'RGBA').save(os.path.join(dst, os.path.basename(f).replace('.jpg', '.png')))
print('ok')
