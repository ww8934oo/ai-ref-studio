#!/usr/bin/env python3
"""Redo cube paint-out for 16 doll poses: red-black SOR Laplace fill + matched grain."""
import numpy as np, glob, os
from PIL import Image, ImageFilter

BASE = os.path.expanduser('~/workspace/ai-ref-studio')
SRC = {
    'D002': 'b63df695', 'D004': 'e4e47735', 'D005': 'aee33ad3', 'D006': '27a29636',
    'D007': 'ffc26453', 'D008': '35abae7d', 'D011': '2117e5d1', 'D012': '57710daa',
    'D016': 'd4ab014c', 'D017': '47b29706', 'D035': 'b2e1f227', 'D038': '825a796a',
    'D041': '3710db40', 'D055': '1801b546', 'D056': '944ba6cb', 'D059': 'f140962f',
}
H = W = 1600


def sor_laplace(reg, omega=1.92, tol=0.02, maxiter=20000):
    """reg: float array h x w x 3 with boundary rows/cols fixed. Solve Laplace inside."""
    h, w = reg.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w]
    interior = np.zeros((h, w), bool)
    interior[1:-1, 1:-1] = True
    red_i = interior & (((yy + xx) % 2) == 0)
    blk_i = interior & (((yy + xx) % 2) == 1)
    for it in range(maxiter):
        delta = 0.0
        for mask in (red_i, blk_i):
            avg = 0.25 * (np.roll(reg, 1, 0) + np.roll(reg, -1, 0) +
                          np.roll(reg, 1, 1) + np.roll(reg, -1, 1))
            # roll wraps edges, but mask excludes boundary so wrap values never written there;
            # interior cells adjacent to boundary read boundary cells correctly except at image corners of reg which are boundary.
            new = reg + omega * (avg - reg)
            d = np.abs(new - reg)[mask].max() if mask.any() else 0.0
            delta = max(delta, d)
            reg[mask] = new[mask]
        if delta < tol:
            break
    return reg


for pid, hsh in SRC.items():
    src = glob.glob(os.path.join(BASE, 'regen-full', f'media-generation-doll-{pid.lower()}-0-{hsh}*.webp'))[0]
    prev = Image.open(os.path.join(BASE, 'regen-final', f'doll_{pid}.webp')).convert('RGB')
    a = np.asarray(Image.open(src).convert('RGB')).astype(np.float64)
    b = np.asarray(prev).astype(np.float64)
    diff = np.abs(a - b).max(axis=2)
    ys, xs = np.where(diff > 12)
    x0, x1, y0, y1 = int(xs.min()), int(xs.max()), int(ys.min()), int(ys.max())
    EXP = 8
    rx0, rx1 = max(1, x0 - EXP), min(W - 1, x1 + EXP + 1)
    ry0, ry1 = max(1, y0 - EXP), min(H - 1, y1 + EXP + 1)
    out = a.copy()
    reg = out[ry0:ry1, rx0:rx1].copy()
    # init interior with boundary mean
    bnd = np.concatenate([reg[0].reshape(-1, 3), reg[-1].reshape(-1, 3),
                          reg[:, 0].reshape(-1, 3), reg[:, -1].reshape(-1, 3)])
    reg[1:-1, 1:-1] = bnd.mean(axis=0)
    reg = sor_laplace(reg)
    out[ry0:ry1, rx0:rx1] = reg
    # matched ACHROMATIC grain: robust high-pass sigma from clean bright frame pixels
    fx0, fx1 = max(0, rx0 - 120), min(W, rx1 + 120)
    fy0, fy1 = max(0, ry0 - 120), min(H, ry1 + 120)
    fimg = a[fy0:fy1, fx0:fx1]
    gray = fimg @ np.array([0.299, 0.587, 0.114])
    gimg = Image.fromarray(gray.astype(np.uint8))
    gblur = np.asarray(gimg.filter(ImageFilter.GaussianBlur(5))).astype(np.float64)
    hp = gray - gblur
    yy, xx = np.mgrid[fy0:fy1, fx0:fx1]
    outside = (xx < rx0) | (xx >= rx1) | (yy < ry0) | (yy >= ry1)
    vals = hp[outside & (gray > 205)]
    med = np.median(vals)
    sigma = min(3.0, 1.4826 * np.median(np.abs(vals - med)))
    rng = np.random.default_rng(11)
    noise = rng.normal(0, 1, (ry1 - ry0, rx1 - rx0))
    nimg = Image.fromarray(((noise - noise.min()) / (noise.max() - noise.min()) * 255).astype(np.uint8))
    noise = np.asarray(nimg.filter(ImageFilter.GaussianBlur(0.7))).astype(np.float64)
    noise = (noise - noise.mean()) / (noise.std() + 1e-9) * sigma
    # feather alpha inside region
    ayy, axx = np.mgrid[ry0:ry1, rx0:rx1]
    d = np.minimum(np.minimum(axx - rx0, rx1 - 1 - axx), np.minimum(ayy - ry0, ry1 - 1 - ayy)).astype(np.float64)
    alpha = np.clip(d / 10.0, 0, 1)
    out[ry0:ry1, rx0:rx1] += (noise * alpha)[..., None]
    img = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))
    img.save(os.path.join(BASE, 'regen-final2', f'doll_{pid}.webp'), 'WEBP', quality=92)
    img.save(os.path.join(BASE, 'doll-img', f'doll_{pid}.webp'), 'WEBP', quality=92)
    th = img.convert('RGB'); th.thumbnail((400, 400), Image.LANCZOS)
    th.save(os.path.join(BASE, 'thumbs', f'doll_{pid}.webp'), 'WEBP', quality=78)
    print(pid, 'region', (rx0, rx1, ry0, ry1), 'sigma', round(float(sigma), 2), 'ok')
print('ALL DONE')
