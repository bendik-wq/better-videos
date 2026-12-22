# Baker fjellskygge og snø til to bilder av høydedata (Terrain Tiles på AWS: GMTED2010, ETOPO1 og SRTM, offentlig eie).
#   python3 -I relieff.py <mappe med z_x_y.png> <utmappe>     Lysstyrken er skygge fra nordvest, blått minus rødt er snø.
import sys, numpy as np
from PIL import Image
inn, ut = sys.argv[1:]
def flis(z, x, y):
    a = np.asarray(Image.open(f'{inn}/{z}_{x}_{y}.png').convert('RGB')).astype(np.float32); return a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
def bygg(z, xs, ys, lon0, lon1, lat0, lat1, W, H, navn, styrke, k):
    M = np.concatenate([np.concatenate([flis(z, x, y) for x in xs], 1) for y in ys], 0); n = 256 * 2 ** z
    M = np.maximum(M, 0); lon = lon0 + (np.arange(W * 2) + .5) / (W * 2) * (lon1 - lon0); lat = lat1 - (np.arange(H * 2) + .5) / (H * 2) * (lat1 - lat0); lc = np.clip(lat, -85, 85)
    px = (lon + 180) / 360 * n - xs[0] * 256 - .5; py = (1 - np.arcsinh(np.tan(np.radians(lc))) / np.pi) / 2 * n - ys[0] * 256 - .5
    px = np.clip(px, 0, M.shape[1] - 1.01); py = np.clip(py, 0, M.shape[0] - 1.01); x0 = px.astype(int); y0 = py.astype(int); fx = (px - x0)[None]; fy = (py - y0)[:, None]
    Y, X = np.ix_(y0, x0); h = (M[Y, X] * (1 - fx) + M[Y, X + 1] * fx) * (1 - fy) + (M[Y + 1, X] * (1 - fx) + M[Y + 1, X + 1] * fx) * fy
    m = 111200 * (lat1 - lat0) / (H * 2); gy, gx = np.gradient(h); gx = gx / m / np.maximum(.15, np.cos(np.radians(lat)))[:, None] / ((lon1 - lon0) / (W * 2) / ((lat1 - lat0) / (H * 2))); gy = gy / m
    nx, ny, nz = -gx * styrke, gy * styrke, 1; l = np.sqrt(nx ** 2 + ny ** 2 + 1); s = (nx * -.5 + ny * .5 + nz * .707) / l; s = np.clip(.5 + (s - .707) * .85, .08, .97)
    grense = np.interp(np.abs(lat), [0, 30, 45, 60, 68, 75], [5200, 4300, 2300, 850, 480, 150])[:, None]; sno = np.clip((h - grense * .55) / (grense * .75), 0, 1)
    d = (sno - .5) * 100; R = 28 + s * 180; B = R + d; G = R - .194 * d; im = np.stack([R, G, B], -1).clip(0, 255).astype(np.uint8)
    Image.fromarray(im).resize((W, H), Image.LANCZOS).save(f'{ut}/{navn}.webp', quality=k, method=6)
bygg(4, range(16), range(16), -180, 180, -90, 90, 1600, 800, '90', 14, 70)
bygg(6, range(27, 41), range(12, 27), -28, 45, 34, 72, 1600, 1360, '91', 5, 66)
bygg(7, range(65, 77), range(24, 40), 3.5, 33.5, 56.5, 72, 1400, 1600, '92', 3.4, 60)
