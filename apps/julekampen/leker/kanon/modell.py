"""Rekvisittene til Nissekanonen. Løpet peker langs +y i Blender (framover i spillet) og dreier rundt origo."""
import math, numpy as np
from mathutils import Vector, Matrix, noise
ROD, GULL, HVIT, GRONN, MORK = '#c9152c', '#ffc42e', '#fff6ea', '#1d7a52', '#1a1018'

def bygg(L):
    def drei(profil, farge, n=48, akse='Y', p=(0, 0, 0), glod=1):
        """Dreier en profil av (langs, radius) rundt aksen."""
        V, F, m = [], [], len(profil)
        for s, r in profil:
            for k in range(n): a = k / n * math.tau; V.append((math.cos(a) * r, s, math.sin(a) * r))
        for j in range(m - 1):
            for k in range(n): F.append((j * n + k, (j + 1) * n + k, (j + 1) * n + (k + 1) % n, j * n + (k + 1) % n))
        o = L.objekt('d', V, F, farge, glod)
        if akse == 'Z': o.data.transform(Matrix.Rotation(math.pi / 2, 4, 'X'))
        if akse == 'X': o.data.transform(Matrix.Rotation(-math.pi / 2, 4, 'Z'))
        o.data.transform(Matrix.Translation(p)); return o
    def myk(o, w=.05, s=2): return L.endre(o, ('BEVEL', dict(width=w, segments=s, limit_method='ANGLE')))
    def ringband(y, r, b, t, farge=GULL, n=48):  # avrundet bånd rundt løpet
        return drei([(y - b, r - .05)] + [(y - b * math.cos(a), r + t * math.sin(a) ** .7) for a in np.linspace(.12, math.pi - .12, 7)] + [(y + b, r - .05)], farge, n)
    def stjerne(p, R, rot, farge=GULL, d=.1):
        V = [(math.cos(math.pi / 2 + i * math.pi / 5) * R * (1 if i % 2 == 0 else .48), 0, math.sin(math.pi / 2 + i * math.pi / 5) * R * (1 if i % 2 == 0 else .48)) for i in range(10)]
        V = [(x, -d, z) for x, _, z in V] + [(x * .82, d, z * .82) for x, _, z in V]
        o = L.objekt('st', V, [tuple(range(10)), tuple(range(19, 9, -1))] + [(i, i + 10, (i + 1) % 10 + 10, (i + 1) % 10) for i in range(10)], farge, glatt=False)
        o.data.transform(Matrix.Translation(p) @ rot); return o

    # --- Løpet: tykk og rund bak, smal midje, og en vid munning ---
    def radius(y): return 1.92 - .42 * math.sin(min(1, max(0, (y + 1.6) / 5.2)) * math.pi / 2) + .34 * max(0, (y - 3.0) / 2.2) ** 2
    ytre = [(-2.55 - 1.5 * math.cos(a) * .72, 1.92 * math.sin(a)) for a in np.linspace(.02, math.pi / 2, 9)] + [(y, radius(y)) for y in np.linspace(-2.3, 5.2, 22)]
    lop = drei(ytre, ROD, 56); c0 = np.array(L.lin(ROD)); L.mal(lop, ROD, f=lambda co, c: c0 * (.82 + .3 * (co.z / 2 + .5)))
    munn = drei([(5.05, 1.84), (5.2, 2.05), (5.42, 2.12), (5.62, 2.04), (5.7, 1.82), (5.64, 1.6), (5.45, 1.48)], GULL, 56)
    inne = drei([(5.5, 1.5), (4.6, 1.44), (3.2, 1.4), (3.1, .02)], '#3a1420', 40); L.mal(inne, '#3a1420', f=lambda co, c: np.array(c) * (1.6 if co.y > 5 else .6 if co.y > 4 else .25))
    R = [lop, munn, inne, L.kule((0, -3.98, 0), .5, GULL, seg=20), drei([(-3.72, .3), (-3.68, .62), (-3.5, .78), (-3.4, .6)], GULL, 32)]
    R += [ringband(y, radius(y), b, t) for y, b, t in ((-2.35, .26, .16), (.1, .2, .13), (2.7, .2, .13))]
    for y0, n in ((-1.1, 9), (1.4, 8)):  # hvite prikker, som på en julekule
        for k in range(n): a = k / n * math.tau + y0; r = radius(y0); q = Vector((math.cos(a) * r, y0, math.sin(a) * r)); o = L.kule((0, 0, 0), .27, HVIT, seg=12, s=(1, 1, .22)); o.data.transform(Matrix.Translation(q) @ Vector((math.cos(a), .06, math.sin(a))).to_track_quat('Z', 'Y').to_matrix().to_4x4()); R.append(o)
    for a in (0, math.pi):  # store stjerner på sidene
        pass
    # granbar med lys rundt munningen
    R.append(L.ring((0, 4.72, 0), radius(4.72) + .1, .27, GRONN, n=64, k=8, f=lambda a, t: 1 + .28 * math.sin(a * 31 + t * 3) + .12 * math.sin(a * 17)))
    for k in range(14): a = k / 14 * math.tau; r = radius(4.72) + .34; R.append(L.kule((math.cos(a) * r, 4.72 + .08 * math.sin(k * 2.1), math.sin(a) * r), .14, ['#ffd257', '#ff5a6a', '#6fb6ff'][k % 3], glod=2.6, seg=9))
    # snø som har lagt seg oppå, og fenghullet der lunta sitter
    sno = [L.kule((.35 * math.sin(y * 3), y, radius(y) - .02), .62 + .14 * math.sin(y * 2.4), '#fff', seg=10, s=(1.25, 1.1, .42)) for y in np.linspace(-.9, 1.9, 6)]
    R.append(L.snolag(sno, .2, .16, 420, .05)); R += [L.ror((0, -2.6, 1.72), (0, -2.75, 2.25), .3, .24, GULL, 16), L.ror((0, -2.75, 2.2), (0, -2.76, 2.27), .16, .16, MORK, 12)]
    R += [L.ror((-2.35, 0, 0), (2.35, 0, 0), .42, .42, GULL, 20)]
    lop = L.slaa(R, 'kanon_lop')

    # --- Vogna: grønne vanger, store hjul med sukkerstangkant ---
    W = []
    for s in (-1, 1):
        P = [(-3.9, -2.4), (-3.4, -2.6), (2.0, -1.3), (1.6, .35), (.75, .62), (-.75, .5), (-1.7, -.35), (-3.7, -1.55)]
        V = [(s * 2.12 - .2, y, z) for y, z in P] + [(s * 2.12 + .2, y, z) for y, z in P]; n = len(P)
        W.append(L.mal(myk(L.objekt('v', V, [tuple(range(n))[::-1], tuple(range(n, 2 * n))] + [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)], glatt=False), .09, 3), GRONN))
        X = s * 2.85; hy, hz, HR = .1, -.75, 1.85
        for k in range(24):  # kanten er stripet som en sukkerstang
            a0, a1 = k / 24 * math.tau, (k + 1.04) / 24 * math.tau
            W.append(L.ror((X, hy + math.cos(a0) * HR, hz + math.sin(a0) * HR), (X, hy + math.cos(a1) * HR, hz + math.sin(a1) * HR), .25, .25, ROD if k % 2 else HVIT, 10))
        for k in range(8): a = k / 8 * math.tau; W.append(L.ror((X, hy, hz), (X, hy + math.cos(a) * (HR - .1), hz + math.sin(a) * (HR - .1)), .16, .12, GULL, 10))
        W += [L.kule((X, hy, hz), .5, ROD, seg=18, s=(.75, 1, 1)), L.kule((X + s * .32, hy, hz), .24, GULL, seg=14)]
        W += [stjerne((s * 2.34, -2.0, -1.0), .42, Matrix.Rotation(-s * math.pi / 2, 4, 'Z'))]
    W += [myk(L.kasse((0, y, z), (4.1, .55, .5), '#155c3e', fas=0), .08) for y, z in ((1.2, -1.0), (-2.9, -2.1))] + [L.ror((-2.9, .1, -.75), (2.9, .1, -.75), .2, .2, GULL, 14)]
    W.append(L.snolag([L.kule((x, y, -2.55), .8 + .2 * math.sin(x * 3 + y), '#fff', seg=9, s=(1.3, 1.2, .5)) for x, y in ((-2.9, .6), (2.9, .6), (-2.9, -.8), (2.9, -.7), (-2.1, -3.7), (2.1, -3.7), (0, -4), (-1, -3.9), (1.1, -3.8))], .2, .26, 520, .07))
    vogn = L.slaa(W, 'kanon_vogn')

    # --- Pipa: indre radius 1, høyde 1.7 (skaleres til målet) ---
    Q = []; import random; rn = random.Random(3)
    Q.append(drei([(-.3, 1.17), (1.45, 1.17), (1.45, 1.0), (-.2, .98), (-.2, .02)], '#4a2a2e', 40, 'Z'))
    for r_ in range(6):
        n = 15
        for k in range(n):
            a = (k + r_ % 2 * .5) / n * math.tau; b = L.kasse((0, 0, 0), (.47, .24, .245), ['#b8402f', '#c9543a', '#a5352c', '#d06a48'][rn.randrange(4)], fas=.045)
            b.data.transform(Matrix.Rotation(a, 4, 'Z') @ Matrix.Translation((0, -1.15, -.02 + r_ * .275))); Q.append(b)
    for k in range(16): a = k / 16 * math.tau; b = L.kasse((0, 0, 0), (.5, .42, .2), '#8f8aa6' if k % 2 else '#a39dba', fas=.05); b.data.transform(Matrix.Rotation(a, 4, 'Z') @ Matrix.Translation((0, -1.16, 1.6))); Q.append(b)
    Q.append(L.snolag([L.kule((math.cos(a) * 1.2, math.sin(a) * 1.2, 1.74), .27 + .05 * math.sin(a * 5), '#fff', seg=9, s=(1.1, 1.1, .55)) for a in np.linspace(0, math.tau, 22)[:-1]], .15, .13, 700, .035))
    Q.append(drei([(.15, 1.0), (.15, .02)], '#ff8a2a', 32, 'Z', glod=3))
    Q.append(L.snolag([L.kule((math.cos(a) * 1.42, math.sin(a) * 1.42, -.05), .36 + .1 * math.sin(a * 4), '#fff', seg=9, s=(1.2, 1.2, .6)) for a in np.linspace(0, math.tau, 16)[:-1]], .15, .18, 420, .05))
    pipe = L.slaa(Q, 'kanon_pipe')

    # --- Vindpølsa: ligger langs +x fra origo, lengde 3 ---
    S = []
    for k in range(6):
        x0, x1 = k * .5, (k + 1) * .5; r = lambda x: .52 - .085 * x; S.append(drei([(x0, r(x0)), ((x0 + x1) / 2, r((x0 + x1) / 2) + .035), (x1, r(x1))], HVIT if k % 2 else '#ff5a1e', 24, 'X'))
    S += [L.ring((0, 0, 0), .53, .06, GULL, n=24, k=8)]; S[-1].data.transform(Matrix.Rotation(math.pi / 2, 4, 'Z'))
    pose = L.slaa(S, 'kanon_pose')
    st = [L.ror((0, 0, -.4 + k * .75), (0, 0, -.4 + (k + 1) * .75 + .01), .16, .16, HVIT if k % 2 else ROD, 14) for k in range(8)] + [L.kule((0, 0, 5.75), .3, GULL, seg=16), L.snolag([L.kule((math.cos(a) * .35, math.sin(a) * .35, 0), .5, '#fff', seg=8, s=(1.2, 1.2, .6)) for a in (0, 2.1, 4.2)], .2, .2, 160, .05)]
    stang = L.slaa(st, 'kanon_stang')
    alle = [lop, vogn, pipe, pose, stang]
    for o in alle: o.hide_render = True
    for o in alle: o.hide_render = False; L.ao([o], .9, .8, samples=32); o.hide_render = True
    for o in alle: o.hide_render = False
    return alle
