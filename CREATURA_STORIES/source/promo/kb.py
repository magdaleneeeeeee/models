#!/usr/bin/env python3
"""Ken Burns renderer: smooth sub-pixel push/pan over still photos with cross-fades, piped to ffmpeg.
spec JSON: {"out":..., "W":1080, "H":1920, "fps":30, "shots":[{"img":path, "dur":s, "a":[cx,cy,vw], "b":[cx,cy,vw]}], "xf":0.8}
cx,cy = view centre (0..1 of image), vw = view width as fraction of image width."""
import sys, json, subprocess
import numpy as np
from PIL import Image
S = json.load(open(sys.argv[1])); W, H, fps, xf = S['W'], S['H'], S.get('fps', 30), S.get('xf', 0.8)
shots = []
for s in S['shots']:
    im = Image.open(s['img']).convert('RGB')
    vmin = min(s['a'][2], s['b'][2], (im.height * W / H) / im.width)
    need = max(W / vmin, 1)          # source width so the tightest view is ~1:1
    k = min(1.0, 1.25 * need / im.width)
    if k < 1: im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    shots.append((im, s))
starts = []; t = 0
for i, (_, s) in enumerate(shots): starts.append(t); t += s['dur'] - (xf if i < len(shots) - 1 else 0)
T = t; N = round(T * fps)
ease = lambda u: u * u * (3 - 2 * u)
def frame(im, s, u):
    e = ease(min(max(u, 0), 1)); cx, cy, vw = [a + (b - a) * e for a, b in zip(s['a'], s['b'])]
    iw, ih = im.size; w = min(vw * iw, ih * W / H); h = w * H / W   # never wider than the image height allows (no empty bands)
    x0 = min(max(cx * iw - w / 2, 0), iw - w); y0 = min(max(cy * ih - h / 2, 0), ih - h)
    return np.asarray(im.transform((W, H), Image.AFFINE, (w / W, 0, x0, 0, h / H, y0), resample=Image.BICUBIC), dtype=np.float32)
p = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(fps), '-i', '-',
                      '-c:v', 'libx264', '-crf', '15', '-preset', 'medium', '-pix_fmt', 'yuv420p', S['out']], stdin=subprocess.PIPE)
for n in range(N):
    t = n / fps; acc = None
    for i, (im, s) in enumerate(shots):
        st, d = starts[i], s['dur']
        if t < st or t > st + d: continue
        f = frame(im, s, (t - st) / d)
        a = 1.0
        if i > 0 and t < st + xf: a = (t - st) / xf
        acc = f if acc is None else acc * (1 - a) + f * a
    p.stdin.write(np.clip(acc, 0, 255).astype(np.uint8).tobytes())
p.stdin.close(); p.wait(); print(json.dumps({'dur': T}))
