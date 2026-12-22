# Modellene til Tautrekking: snøbanen med råken i midten, snømannen med tromma, sløyfa med bjella, og flaggene.
import math, random
from mathutils import Vector, Matrix, noise
TAU = math.tau

def flytt(L, o, m): o.data.transform(m); return o
def glatt(o): o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); return o

def bane(L):
    # Ringer ut fra råken: bunn, vegg, kant, bane og skråning ned på isen
    n = 132; V, F, C = [], [], []; ytre = lambda a: 1 / (abs(math.cos(a) / 14.2) ** 4.5 + abs(math.sin(a) / 4.3) ** 4.5) ** (1 / 4.5)
    vink = []
    for k in range(n): a = k / n * TAU; vink.append(math.atan2(math.sin(a) * .42, math.cos(a)))
    hvit, is_, dyp, trakk = (L.lin(x) for x in ('#c3cee6', '#7cc0f2', '#2a74c4', '#8fa6cf'))
    mix = lambda a, b, u: tuple(x + (y - x) * max(0, min(1, u)) for x, y in zip(a, b))
    R = 21
    for j in range(R + 1):
        for k in range(n):
            a = vink[k]; rh = 1 / math.sqrt((math.cos(a) / 1.75) ** 2 + (math.sin(a) / 1.95) ** 2); kant = 1 + .07 * math.sin(a * 5 + 1) + .05 * math.sin(a * 11); rh *= kant; ry = ytre(a) + .25 * noise.noise(Vector((math.cos(a) * 9, math.sin(a) * 9, 3)))
            if j < 5: u = j / 4; r = rh * (.9 + .1 * u); z = -.15 + .53 * u ** 1.3; f = mix(dyp, is_, u)
            else:
                u = (j - 5) / (R - 5); r = rh * 1.06 + (ry - rh * 1.06) * u ** 1.15; x, y = math.cos(a) * r, math.sin(a) * r
                kantlokk = .16 * math.exp(-((r - rh) / .5) ** 2); fure = .035 * noise.noise(Vector((x * 1.7, y * 2.6, 1))); z = .44 + kantlokk + fure
                if u > .8: z *= math.cos((u - .8) / .2 * math.pi / 2) ** .7; z -= .05 * (u > .99)
                f = mix(hvit, trakk, (.75 if abs(y) < 1.5 else .25) * (.5 + noise.noise(Vector((x * 1.1, y * 3, 7))))) if u < .85 else hvit
                f = mix(f, L.lin('#e08a98' if x < 0 else '#7fcb9f'), .5 * max(0, min(1, (abs(x) - 2.6) / 2)) * (1 if u < .8 else .3))
                if u == 0: f = mix(is_, hvit, .6)
            V.append((math.cos(a) * r, math.sin(a) * r, z)); C.append(f)
    for j in range(R):
        for k in range(n): q = (k + 1) % n; F.append((j * n + k, (j + 1) * n + k, (j + 1) * n + q, j * n + q))
    o = L.objekt('tau_bane', V, F, '#ffffff')
    a = o.data.color_attributes['Col'].data
    for i, f in enumerate(C): a[i].color = (*f, 1)
    deler = [o]; random.seed(5)
    for k in range(26): # isblokker rundt råken
        v = k / 26 * TAU + random.uniform(-.06, .06); r = random.uniform(1.12, 1.24); s = random.uniform(.2, .4) * (.62 if math.sin(v) < -.3 else 1); b = L.kasse((0, 0, 0), (s * 1.5, s, s * .9), random.choice(['#a9dcff', '#c9eaff', '#86c4f5']), fas=.05, glod=1.12)
        flytt(L, b, Matrix.Translation((math.cos(v) * 1.8 * r, math.sin(v) * 2 * r, .56)) @ Matrix.Rotation(v + 1.57, 4, 'Z') @ Matrix.Rotation(random.uniform(-.35, .35), 4, 'X')); deler.append(b)
    for k in range(40): # snøballer langs ytterkanten
        x = -13 + k * .667; deler.append(L.kule((x, 3.9 + .15 * math.sin(k * 2.1), .3), .42 + .16 * math.sin(k * 1.9), '#c9d3ea', seg=9, s=(1.3, 1, .8)))
    return L.slaa(deler, 'tau_bane')

def snomann(L):
    K = L.kule; R = [K((0, 0, .95), 1.15, '#f8fbff', seg=30, s=(1, 1, .9)), K((0, 0, 2.35), .84, '#f8fbff', seg=28, s=(1, 1, .92)), K((0, -.03, 3.45), .64, '#f8fbff', seg=28)]
    R += [K((s * .23, -.6, 3.6), .085, '#17131f', seg=12) for s in (-1, 1)] + [K((s * .2, -.645, 3.63), .026, '#ffffff', seg=6, glod=1.6) for s in (-1, 1)]
    R += [K((s * .4, -.5, 3.36), .12, '#ff9fae', seg=10, s=(1, .4, .8)) for s in (-1, 1)]
    R += [L.ror((0, -.55, 3.46), (.03, -1.12, 3.4), .115, .02, '#ff7a1a', 12, ringer=4)]
    R += [K((math.sin(a) * .34, -.57 + .02 * abs(a), 3.33 - math.cos(a) * .13), .045, '#17131f', seg=8) for a in (-1.1, -.66, -.22, .22, .66, 1.1)]
    R += [K((0, -.8, z), .085, '#17131f', seg=10, s=(1, .6, 1)) for z in (2.65, 2.32)]
    R += [L.ring((0, 0, 2.98), .53, .17, '#1d8a5b', akse='Z', n=36, k=12), L.kasse((.36, -.62, 2.62), (.27, .13, .72), '#1d8a5b', fas=.05), L.kasse((.36, -.625, 2.42), (.28, .14, .1), '#ffd24a', fas=.02), L.kasse((.36, -.625, 2.66), (.28, .14, .1), '#ffd24a', fas=.02)]
    hatt = [L.ror((0, 0, 0), (0, 0, .09), .8, .78, '#232846', 32), L.ror((0, 0, .08), (0, 0, .84), .5, .56, '#232846', 32), L.ror((0, 0, .1), (0, 0, .29), .525, .535, '#e02038', 32), K((.3, -.44, .25), .1, '#ff3b4e', seg=10, glod=1.3), *[flytt(L, L.kule((0, 0, 0), .16, '#1f9a55', seg=8, s=(1, .3, .5)), Matrix.Translation((.3 + s * .15, -.46, .3)) @ Matrix.Rotation(s * -.5, 4, 'Y')) for s in (-1, 1)]]
    for o in hatt: flytt(L, o, Matrix.Translation((0, .06, 3.88)) @ Matrix.Rotation(.14, 4, 'Y'))
    return L.slaa(R + hatt, 'tau_snomann')

def arm(L): # dreies rundt skulderen, peker mot kameraet
    R = [L.ror((0, 0, 0), (0, -.62, 0), .1, .085, '#7a4a2a', 9), L.kule((0, -.66, 0), .2, '#e02038', seg=14), L.ring((0, -.52, 0), .13, .06, '#ffffff', akse='Y', n=14, k=7), L.ror((0, -.6, .02), (0, -1.5, .02), .05, .045, '#f3d9a4', 9), L.kule((0, -1.55, .02), .2, '#fff3dc', seg=14)]
    return L.slaa(R, 'tau_arm')

def tromme(L): # skinnet vender opp og litt fram, midten i origo
    r, h, n = 1.18, .95, 40; R = [L.ror((0, 0, -h), (0, 0, 0), r, r, '#d11f38', n), L.ror((0, 0, -.02), (0, 0, .045), r * .97, r * .95, '#fff1d6', n), L.ring((0, 0, .03), r + .02, .085, '#ffc93c', akse='Z', n=n, k=8), L.ring((0, 0, -h), r + .02, .085, '#ffc93c', akse='Z', n=n, k=8)]
    for k in range(20): a, b = k / 20 * TAU, (k + 1) / 20 * TAU; p = lambda v, z: (math.cos(v) * (r + .035), math.sin(v) * (r + .035), z); R.append(L.ror(p(a, -.08 if k % 2 else -h + .08), p(b, -h + .08 if k % 2 else -.08), .028, .028, '#fff8e8', 5))
    s = [Vector((math.cos(TAU / 4 + i * math.pi / 5) * (.42 if i % 2 == 0 else .19), math.sin(TAU / 4 + i * math.pi / 5) * (.42 if i % 2 == 0 else .19), .055)) for i in range(10)]; R.append(L.objekt('s', [(0, 0, .055), *s], [(0, i + 1, (i + 1) % 10 + 1) for i in range(10)], '#e8455a'))
    o = L.slaa(R, 'tau_tromme'); return flytt(L, o, Matrix.Rotation(.62, 4, 'X'))

def merke(L): # stor sløyfe foran tauet, bjella henger under
    s = L.sloyfe(0, 0, 0, 1.25, '#e8213c')
    for o in s: flytt(L, o, Matrix.Translation((0, -.2, -.1))); L.endre(o, ('SUBSURF', dict(levels=1)))
    glatt(s[0]); R = [*s, L.ring((0, 0, 0), .2, .07, '#ffc93c', akse='Y', n=20, k=8)]; flytt(L, R[-1], Matrix.Rotation(math.pi / 2, 4, 'Z'))
    return L.slaa(R, 'tau_sloyfe')
def bjelle(L):
    prof = [(0, 0), (.12, -.01), (.2, -.07), (.25, -.2), (.29, -.38), (.37, -.52), (.44, -.6), (.44, -.65), (.36, -.64)]; n = 28; V, F = [], []
    for r, z in prof: V += [(math.cos(k / n * TAU) * r, math.sin(k / n * TAU) * r, z - .12) for k in range(n)]
    for j in range(len(prof) - 1): F += [(j * n + k, (j + 1) * n + k, (j + 1) * n + (k + 1) % n, j * n + (k + 1) % n) for k in range(n)]
    return L.slaa([L.objekt('b', V, F, '#ffc22e', glod=1.12), L.kule((0, 0, -.8), .13, '#c98a10', seg=12), L.ring((0, 0, -.06), .1, .035, '#ffc22e', n=14, k=6)], 'tau_bjelle')

def flagg(L, i, farge, lys):
    R = [L.ror((0, 0, k * .5), (0, 0, k * .5 + .5), .1, .1, '#ffffff' if k % 2 else farge, 12) for k in range(10)] + [L.kule((0, 0, 5.1), .24, '#ffd24a', seg=14), L.ror((-1.15, -.02, 4.6), (1.15, -.02, 4.6), .06, .06, '#ffd24a', 10), L.kule((0, 0, 0), .7, '#f6f9ff', s=(1.2, 1, .7), seg=14)]
    n, m = 12, 14; V, F = [], [] # duken buler som i vind og har svalehale
    for j in range(m + 1):
        for k in range(n + 1): u, v = k / n * 2 - 1, j / m; V.append((u * 1.02, -.14 - .1 * math.sin(v * 5 + u * 1.5) * v, 4.55 - v * (2.0 + .55 * abs(u))))
    for j in range(m):
        for k in range(n): a = j * (n + 1) + k; F.append((a, a + n + 1, a + n + 2, a + 1))
    d = L.objekt('d', V, F, farge); L.mal(d, farge, f=lambda c, f: L.lin(lys) if abs(c.x) > .82 or c.z > 4.38 else f); L.endre(d, ('SOLIDIFY', dict(thickness=.06, offset=0))); glatt(d); return L.slaa(R + [d], f'tau_flagg{i}')

def bygg(L):
    obs = [bane(L), snomann(L), arm(L), tromme(L), merke(L), bjelle(L), flagg(L, 0, '#d8203a', '#ffe1a0'), flagg(L, 1, '#168a4e', '#ffe1a0')]
    for i, o in enumerate(obs): o.location = (0, i * 40, 0)
    L.ao(obs, avstand=.7, styrke=.8)
    for o in obs: o.location = (0, 0, 0)
    return obs
