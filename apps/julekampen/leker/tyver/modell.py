"""Rekvisittene til Nattens tyver: sledene, gavene, sekken, vakta i nattskjorte med lykt, og den lille byen rundt torget.
x er mot høyre, z er opp, og alt vender fram mot -y. Det som er hvitt her (slede, gave, kappe, bånd), farger spillet selv."""
import math, os, random
from mathutils import Vector, Matrix, noise
import numpy as np

def bygg(L):
    random.seed(12); K, R_, Q, S, V3 = L.kasse, L.ror, L.kule, L.slaa, Vector; TAU = math.tau
    GULL, KREM, SNO, HUD, ROD, MORK, TRE = '#ffc62e', '#fff0d2', '#f4f8ff', '#f3bf97', '#c9182f', '#1b1830', '#7a4524'

    def kurve(P, n=5):  # myk linje gjennom punktene
        P = [V3(p) for p in P]; ut = []
        for i in range(len(P) - 1):
            a, b, c, d = P[max(0, i - 1)], P[i], P[i + 1], P[min(len(P) - 1, i + 2)]
            for k in range(n): t = k / n; ut.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
        return ut + [P[-1]]
    def slange(P, r, farge, n=7, glod=1, f=None):  # ett sammenhengende rør langs en linje
        P = [V3(p) for p in P]; V, F, m = [], [], len(P)
        for i, p in enumerate(P):
            q = (P[min(m - 1, i + 1)] - P[max(0, i - 1)]).to_track_quat('Z', 'Y'); rr = r(i / (m - 1)) if callable(r) else r
            V += [p + q @ V3((math.cos(k / n * TAU) * rr, math.sin(k / n * TAU) * rr, 0)) for k in range(n)]
        for i in range(m - 1): F += [(i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k) for k in range(n)]
        F += [tuple(range(n))[::-1], tuple((m - 1) * n + k for k in range(n))]; o = L.objekt('s', V, F, farge, glod)
        if f:  # farge etter hvor langt ut på røret man er
            a = o.data.color_attributes['Col'].data
            for i in range(m):
                for k in range(n): a[i * n + k].color = (*f(i / (m - 1), k), a[i * n + k].color[3])
        return o
    def myk(obs, vox, polys, farge, f=None, glatt=8):  # smelter former sammen til én myk kropp
        o = S(obs, 'm'); L.endre(o, ('REMESH', dict(mode='VOXEL', voxel_size=vox)), ('SMOOTH', dict(factor=.6, iterations=glatt))); L.endre(o, ('DECIMATE', dict(ratio=min(1, polys / max(1, len(o.data.polygons) * 2)))),)
        o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); return L.mal(o, farge, f=f)
    def flytt(obs, p=(0, 0, 0), r=0, akse='Z', s=1):
        for o in obs: o.data.transform(Matrix.Translation(p) @ Matrix.Rotation(r, 4, akse) @ Matrix.Scale(s, 4))
        return obs
    def boks(p, s, farge, r=0, fas=.08, seg=2, akse='Z', glod=1):
        o = K(p, s, farge, r, glod, 0, akse); L.endre(o, ('BEVEL', dict(width=fas, segments=seg))); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); L.endre(o, ('WEIGHTED_NORMAL', dict(keep_sharp=False))); return L.mal(o, farge, glod)
    def drei(P, farge, n=24, akse='Z', glod=1, f=None, c=None):  # dreid form av (radius, høyde). f gjør den ujevn, c gir fargen
        ve = [(math.cos(k / n * TAU) * r * (f(k / n * TAU, z) if f else 1), math.sin(k / n * TAU) * r * (f(k / n * TAU, z) if f else 1), z) for r, z in P for k in range(n)]
        o = L.objekt('d', ve, [(j * n + k, j * n + (k + 1) % n, (j + 1) * n + (k + 1) % n, (j + 1) * n + k) for j in range(len(P) - 1) for k in range(n)], farge, glod)
        if c: L.mal(o, farge, glod, c)
        if akse == 'Y': o.data.transform(Matrix.Rotation(math.pi / 2, 4, 'X'))  # høyden peker mot kameraet
        return o
    def stripet(P, n, bred, A, B, f=None):  # dreid form med skarpe striper: hver stripe har sine egne hjørner
        D = []
        for s in range(n):
            ve = [(math.cos((s + k / bred) / n * TAU) * r * (f((s + k / bred) / n * TAU, z) if f else 1), math.sin((s + k / bred) / n * TAU) * r * (f((s + k / bred) / n * TAU, z) if f else 1), z) for r, z in P for k in range(bred + 1)]; w = bred + 1
            D.append(L.objekt('st', ve, [(j * w + k, j * w + k + 1, (j + 1) * w + k + 1, (j + 1) * w + k) for j in range(len(P) - 1) for k in range(bred)], A if s % 2 else B))
        return D
    def stjerne(p, r, farge, tykk=.06, glod=1, akse='Y', n=5, inn=.46):
        ve = [(0, 0, tykk)] + [(math.sin(q * math.pi / n) * r * (1 if q % 2 == 0 else inn), math.cos(q * math.pi / n) * r * (1 if q % 2 == 0 else inn), 0) for q in range(n * 2)]
        o = L.objekt('st', ve, [(0, 1 + (q + 1) % (n * 2), 1 + q) for q in range(n * 2)], farge, glod, glatt=False)
        if akse == 'Y': o.data.transform(Matrix.Rotation(math.pi / 2, 4, 'X'))
        o.data.transform(Matrix.Translation(p)); return o
    def lysende(p, r, s=(1, 1, 1), glod=3.4, farge='#ffcf7a', seg=9): return Q(p, r, farge, glod=glod, seg=seg, s=s)
    def girlander(P, tykk=.085, tett=.1, baer=1, slakk=0):  # granbar med lys langs en linje
        P = kurve(P, 6); L_ = slange(P, lambda u: tykk * (1 + .28 * math.sin(u * len(P) * 5)), '#1d7a50', 7, f=lambda u, k: L.lin('#2b9b67' if (k + int(u * len(P))) % 3 == 0 else '#155e3d')); D = [L_]
        for i in range(1, len(P) - 1, 2): D.append(lysende(P[i] + V3((0, -tykk * 1.05, -.01)), .042, glod=3.2, seg=6))
        for i in range(2, len(P) - 1, 4): D.append(Q(P[i] + V3((.02, -tykk, .02)), .038, '#e0263a', seg=6, glod=1.2))
        return D
    def krans(p, r=.28, t=.085): return [L.ring(p, r, t, '#1f7d52', n=18, k=6, f=lambda a, q: 1 + .3 * math.sin(a * 11 + q * 3))] + [Q((p[0] + math.cos(a) * r, p[1] - t, p[2] + math.sin(a) * r), t * .45, '#e0263a', glod=1.2, seg=6) for a in (.4, 1.6, 2.7, 3.8, 5.6)] + L.sloyfe(p[0], p[1] - t * 1.2, p[2] - r - .02, r * 1.1, ROD)
    A = []

    # ---------------- Sleden: et trau med buede sider, forgylte meier, ranker på siden og lykt i baugen
    def trau(bunn, topp, b, farge, kant, tykk=.09, rkant=.055, ut=.13):
        P, T = kurve([(x, 0, z) for x, z in bunn]), kurve([(x, 0, z) for x, z in topp]); D = []
        o = L.objekt('u', [V3((p.x, y * b / 2, p.z)) for p in P for y in (-1, 1)], [(i * 2, i * 2 + 1, i * 2 + 3, i * 2 + 2) for i in range(len(P) - 1)]); L.endre(o, ('SOLIDIFY', dict(thickness=tykk, offset=0)), ('SUBSURF', dict(levels=1, subdivision_type='SIMPLE'))); D.append(L.mal(o, farge))
        bul = lambda u, v: ut * math.sin(v * math.pi * .75) * math.sin(max(0, min(1, u)) * math.pi) ** .5
        for s in (-1, 1):
            V, F, m = [], [], 14
            for i in range(m + 1):
                u = i / m; pb, pt = P[round(u * (len(P) - 1))], T[round((1 - u) * (len(T) - 1))]
                for j in range(6): v = j / 5; q = pb.lerp(pt, v); V.append((q.x, s * (b / 2 + bul(u, v)), q.z))
            for i in range(m): F += [(i * 6 + j, (i + 1) * 6 + j, (i + 1) * 6 + j + 1, i * 6 + j + 1) for j in range(5)]
            o = L.objekt('sd', V, F); L.endre(o, ('SOLIDIFY', dict(thickness=tykk, offset=0)),); D.append(L.mal(o, farge))
        side = lambda i: b / 2 + bul(1 - i / (len(T) - 1), 1)
        G = [slange([(q.x, s * side(i), q.z) for i, q in enumerate(T)], rkant, kant, 6) for s in (-1, 1)] + [slange([(e.x, -b / 2, e.z), (e.x, b / 2, e.z)], rkant, kant, 6) for e in (T[0], T[-1])]
        return D, G
    def meier(x0, x1, b, z, r, farge, krol):
        D = []
        for s in (-1, 1):
            P = [(x0 - .12, s * b / 2, z + .1), (x0, s * b / 2, z)] + [(x0 + (x1 - x0) * k / 4, s * b / 2, z) for k in range(1, 5)] + [(x1 + math.sin(t) * krol, s * b / 2, z + krol - math.cos(t) * krol) for t in (.5, 1.1, 1.7, 2.4, 3.1, 3.8, 4.5)] + [(x1 - .05, s * b / 2, z + krol * .75)]
            D += [slange(P, r, farge, 6), Q((x1 - .05, s * b / 2, z + krol * .75), r * 1.8, farge, seg=7)] + [R_((x0 + (x1 - x0) * u, s * b / 2, z), (x0 + (x1 - x0) * u, s * b * .42, z + .4), r * .8, r * .8, TRE, 6) for u in (.1, .5, .88)]
        return D
    d, g = trau([(1.16, 1.2), (1.06, .74), (.7, .46), (0, .4), (-.75, .42), (-1.08, .7), (-1.24, 1.42)], [(-1.24, 1.42), (-.9, 1.08), (-.35, .9), (.35, .88), (.82, .99), (1.16, 1.2)], 1.18, '#ffffff', GULL)
    A.append(S(d, 'tyver_slede'))
    ranke = []
    for s in (-1, 1):
        y = s * .735
        for m in (-1, 1): ranke += [slange(kurve([(m * .16, y, .66), (m * .34, y, .76), (m * .55, y * .985, .7), (m * .62, y * .97, .58), (m * .5, y * .975, .55), (m * .46, y * .98, .64)], 3), lambda u: .026 * (1 - u * .45), KREM, 5), Q((m * .74, y * .955, .74), .035, KREM, seg=6)]
        ranke.append(stjerne((0, y * 1.012, .665), .13, GULL, .05 * -s, akse='Y'))
        if s > 0: ranke[-1].data.transform(Matrix.Rotation(0, 4, 'Z'))
    lykt = [R_((1.2, 0, 1.18), (1.42, 0, 1.42), .035, .03, GULL, 6), L.ring((1.42, 0, 1.36), .05, .018, GULL, n=8, k=4), drei([(.02, 1.31), (.15, 1.24), (.16, 1.2), (.02, 1.2)], GULL, 8), R_((0, 0, 0), (0, 0, .01), .01, .01, GULL, 4)]
    flytt([lykt[2]], (1.42, 0, 0)); lykt += [lysende((1.42, 0, 1.08), .12, (1, 1, 1.15)), R_((1.42, 0, .92), (1.42, 0, .97), .13, .12, GULL, 8)]
    A.append(S(g + meier(-1.04, .98, 1.02, .07, .058, GULL, .33) + [boks((-.04, 0, .47), (1.9, 1.06, .1), TRE, fas=.04)] + ranke + lykt + [Q((-1.27, s * .59, 1.5), .085, GULL, seg=8) for s in (-1, 1)], 'tyver_beslag'))

    # ---------------- Gavene er små og mange, så de har få flater. Gullgaven har råd til ruter og stor sløyfe
    A.append(S([boks((0, 0, .245), (.5, .5, .48), '#ffffff', fas=.05, seg=2)], 'tyver_gave'))
    A.append(S([K((0, 0, .247), (.125, .516, .496), '#ffffff', fas=.012), K((0, 0, .247), (.516, .125, .496), '#ffffff', fas=.012)] + [flytt([Q((0, 0, 0), .105, '#ffffff', seg=7, s=(1.35, .62, .8))], (s * .115, 0, .56), -s * .45, 'Y')[0] for s in (-1, 1)] + [Q((0, 0, .53), .055, '#ececf4', seg=6)] + [K((s * .13, -.09, .5), (.2, .075, .02), '#f4f4fa', r=s * .5, fas=0) for s in (-1, 1)], 'tyver_band'))
    V, F = [], []
    for sx, sy in ((0, -1), (0, 1), (-1, 0), (1, 0)):
        for i in range(4):
            for j in range(3):
                a, z, w, h = -.42 + (i + .5) * .21, .1 + (j + .5) * .235, .105, .117; P = lambda u, q, ut: V3((sx * ut + (u if sy else 0), sy * ut + (u if sx else 0), q)); n = len(V)
                V += [P(a - w, z, .478), P(a, z - h, .478), P(a + w, z, .478), P(a, z + h, .478), P(a, z, .53)]; F += [(n + 4, n + k, n + (k + 1) % 4) if (sy < 0 or sx > 0) else (n + 4, n + (k + 1) % 4, n + k) for k in range(4)]
    ruter = L.objekt('r', V, F, GULL, glatt=False)
    A.append(S([boks((0, 0, .42), (.95, .95, .8), GULL, fas=.07, seg=3), ruter, boks((0, 0, .86), (1.08, 1.08, .24), GULL, fas=.07, seg=3), boks((0, 0, .5), (.22, 1.12, .98), ROD, fas=.03), boks((0, 0, .5), (1.12, .22, .98), ROD, fas=.03)] + L.sloyfe(0, 0, 1.0, 1.15, ROD) + flytt(L.sloyfe(0, 0, 0, .85, '#e8344a'), (0, 0, 1.05), math.pi / 2) + [Q((sx * .5, sy * .5, .86), .07, GULL, seg=8) for sx in (-1, 1) for sy in (-1, 1)], 'tyver_gull'))

    # ---------------- Sekken midt på plassen, full av gaver, med tau og brettet kant
    rynke = lambda a, z: 1 + .05 * math.sin(a * 7 + z * 2) * (.4 + z * .5) + .025 * math.sin(a * 13 + 1)
    sekk = drei([(.02, .0), (.8, .0), (1.02, .12), (1.14, .42), (1.12, .78), (.98, 1.1), (.82, 1.28), (.8, 1.36), (.93, 1.52), (1.02, 1.6), (1.0, 1.68), (.88, 1.66), (.74, 1.5), (.66, 1.3), (.02, 1.22)], '#b8182c', 30, f=rynke, c=lambda co, c: np.array(L.lin('#5a0b18' if math.hypot(co.x, co.y) < .7 and co.z > 1.1 else '#b8182c')) * (1 + .22 * math.sin(math.atan2(co.y, co.x) * 7 + co.z * 2)))
    A.append(S([sekk, slange([(math.cos(a) * .86 * rynke(a, 1.32), math.sin(a) * .86 * rynke(a, 1.32), 1.32 + .02 * math.sin(a * 5)) for a in [k / 28 * TAU for k in range(29)]], .055, GULL, 6)] + L.sloyfe(0, -.92, 1.26, .7, GULL) + [stjerne((0, -1.2, .62), .3, GULL, .06)], 'tyver_sekk'))

    # ---------------- Vakta: Nissen i nattskjorte. Kropp, hode, lyktearm, lykt og tøffel hver for seg, så han kan gå og svinge lykta
    BLA, STR = '#6f9fe0', '#f3ead8'
    mage = lambda a, z: (1 + .16 * max(0, -math.sin(a)) ** 2 * math.exp(-((z - 1.02) / .42) ** 2)) * (1 + .045 * math.sin(a * 11) * max(0, 1 - z / 1.15))
    skjorte = stripet([(.02, .3), (.82, .3), (.9, .34), (.86, .5), (.8, .74), (.78, 1.0), (.75, 1.24), (.66, 1.5), (.52, 1.72), (.36, 1.86), (.02, 1.9)], 22, 2, BLA, STR, mage)
    blonde = drei([(.86, .24), (.99, .2), (.97, .3), (.86, .36)], '#fdf6e6', 44, f=lambda a, z: mage(a, z) * (1 + .035 * math.sin(a * 22)))
    krage = drei([(.3, 1.92), (.52, 1.8), (.56, 1.72), (.5, 1.72)], '#fdf6e6', 28, f=lambda a, z: 1 + .05 * math.sin(a * 14))
    legg = lambda z: -(.0 + {1.5: .69, 1.22: .84, .94: .905, .66: .84}[z])
    knapper = [Q((0, legg(z), z), .062, ROD, glod=1.15, seg=9, s=(1, .5, 1)) for z in (1.22, .94, .66)]
    arm2 = [slange(kurve([(-.55, .02, 1.58), (-.86, .0, 1.34), (-.95, -.16, 1.06), (-.78, -.42, .98)], 4), lambda u: .2 + .05 * u, STR, 12, f=lambda u, k: L.lin(BLA if int(u * 8) % 2 else STR)), L.ring((0, 0, 0), .23, .055, '#fdf6e6', akse='Z', n=14, k=6), Q((-.7, -.52, 1.0), .15, HUD, seg=11)]
    arm2[1].data.transform(Matrix.Translation((-.78, -.42, .98)) @ V3((.35, -.9, .1)).to_track_quat('Z', 'Y').to_matrix().to_4x4())
    lomme = [boks((.36, -.76, .98), (.34, .1, .32), STR, r=.42, fas=.03), slange([(.24, -.9, 1.16), (.3, -.93, 1.32), (.38, -.9, 1.42)], .03, '#c98b2e', 6), Q((.4, -.89, 1.46), .06, '#c98b2e', seg=7)]  # tannbørste i lomma
    A.append(S(skjorte + [blonde, krage] + knapper + arm2 + lomme, 'tyver_vaktkropp'))

    skjegg = myk([Q((x, y, z), r, SNO, seg=12) for x, y, z, r in ((0, -.4, -.02, .27), (.2, -.34, .06, .2), (-.2, -.34, .06, .2), (.36, -.16, .17, .15), (-.36, -.16, .17, .15), (.12, -.42, -.24, .2), (-.12, -.42, -.24, .2), (0, -.44, -.42, .15), (.03, -.43, -.56, .08), (.42, .02, .3, .1), (-.42, .02, .3, .1))], .05, 900, SNO, glatt=4)
    for v in skjegg.data.vertices: v.co += V3((.02 * math.sin(v.co.z * 26 + v.co.x * 9), -.024 * math.sin(v.co.x * 24 + v.co.z * 6), 0))
    hode = [Q((0, 0, .32), .46, HUD, seg=20, s=(1, .95, 1)), Q((0, -.47, .3), .115, '#ee8f74', seg=12, s=(1, .9, .92))] + [Q((s * .27, -.36, .24), .1, '#f0957c', seg=10, s=(1, .35, .8)) for s in (-1, 1)] + [Q((s * .45, .02, .3), .095, HUD, seg=9, s=(.5, 1, 1.1)) for s in (-1, 1)]
    oyne = [Q((s * .165, -.4, .42), .085, '#ffffff', glod=1.1, seg=12, s=(.9, .5, 1.1)) for s in (-1, 1)] + [Q((s * .15, -.447, .41), .045, '#150f1c', seg=9, s=(1, .5, 1.15)) for s in (-1, 1)] + [Q((s * .165, -.402, .47), .092, HUD, seg=12, s=(1, .56, .62)) for s in (-1, 1)]
    bryn = [slange(kurve([(s * .06, -.45, .55), (s * .17, -.46, .6), (s * .3, -.37, .56)], 3), lambda u: .052 * (1 - .45 * u), SNO, 7) for s in (-1, 1)]
    bart = [slange(kurve([(0, -.5, .19), (s * .13, -.52, .14), (s * .27, -.45, .13), (s * .37, -.38, .22)], 4), lambda u: .085 * (1 - .75 * u) + .01, '#ffffff', 8) for s in (-1, 1)]
    har = myk([Q((s * .3, .24, .22), .2, SNO, seg=10) for s in (-1, 1)] + [Q((0, .34, .2), .22, SNO, seg=10)], .06, 260, SNO, glatt=3)
    # Nattlua er lang og stripet, og dusken henger ned på siden
    ryggrad = kurve([(0, .04, .62), (.02, .08, .86), (.12, .16, 1.08), (.34, .26, 1.16), (.58, .34, 1.0), (.7, .36, .74)], 5); m = len(ryggrad) - 1
    lue = []
    for b in range(9):
        i0, i1 = round(b / 9 * m), round((b + 1) / 9 * m); rr = lambda i: .45 * (1 - (i / m) ** 1.05 * .86); ring = []
        for i in range(i0, i1 + 1):
            q = (ryggrad[min(m, i + 1)] - ryggrad[max(0, i - 1)]).to_track_quat('Z', 'Y'); ring.append([ryggrad[i] + q @ V3((math.cos(k / 18 * TAU) * rr(i), math.sin(k / 18 * TAU) * rr(i), 0)) for k in range(18)])
        w = 18; lue.append(L.objekt('l', [p for r in ring for p in r], [(j * w + k, j * w + (k + 1) % w, (j + 1) * w + (k + 1) % w, (j + 1) * w + k) for j in range(len(ring) - 1) for k in range(w)], BLA if b % 2 else STR))
    kant = myk([Q((math.cos(a) * .43, math.sin(a) * .42 + .02, .6 + .03 * math.sin(a * 3)), .105, SNO, seg=8) for a in [k / 16 * TAU for k in range(16)]], .05, 520, SNO, glatt=3)
    dusk = myk([Q((.72 + .07 * math.cos(a * 2.4), .36 + .07 * math.sin(a * 2.4), .6 + .07 * math.sin(a * 1.7)), .13, SNO, seg=8) for a in range(6)], .05, 240, SNO, glatt=2)
    A.append(S(hode + oyne + bryn + bart + lue + [skjegg, har, kant, dusk], 'tyver_vakthode'))
    # Armen peker fram fra skulderen, og hånda holder i lyktehanken
    erme = slange(kurve([(0, .06, .02), (.1, -.22, .04), (.08, -.52, .16), (0, -.78, .3)], 4), lambda u: .19 + .07 * u, STR, 12, f=lambda u, k: L.lin(BLA if int(u * 8) % 2 else STR)); mansjett = L.ring((0, 0, 0), .245, .055, '#fdf6e6', akse='Z', n=14, k=6); mansjett.data.transform(Matrix.Translation((0, -.78, .3)) @ V3((-.25, -.9, .45)).to_track_quat('Z', 'Y').to_matrix().to_4x4())
    A.append(S([erme, mansjett, Q((-.03, -.93, .37), .155, HUD, seg=12), Q((-.12, -.9, .47), .06, HUD, seg=8)] + [Q((-.03 + .06 * k, -1.06, .37 + .01 * k), .058, HUD, seg=7) for k in (-1, 0, 1)], 'tyver_vaktarm'))
    # Lykta henger i hanken, som er i origo
    staal = '#2c2a44'; glass = drei([(.2, -.82), (.27, -.74), (.29, -.56), (.24, -.36), (.18, -.32)], '#ffd894', 12, glod=3.7)
    A.append(S([L.ring((0, 0, -.12), .15, .028, staal, n=16, k=6), drei([(.02, -.17), (.08, -.2), (.1, -.25), (.3, -.32), (.33, -.37), (.2, -.36)], GULL, 14), glass, drei([(.2, -.82), (.31, -.84), (.35, -.92), (.33, -.98), (.02, -.98)], GULL, 14)] + [slange([(math.cos(a) * .3, math.sin(a) * .3, -.36), (math.cos(a) * .335, math.sin(a) * .335, -.6), (math.cos(a) * .3, math.sin(a) * .3, -.85)], .02, staal, 5) for a in [(k + .5) / 4 * TAU for k in range(4)]] + [L.ring((0, 0, -.6), .315, .016, staal, akse='Z', n=18, k=5)], 'tyver_vaktlykt'))
    toffel = drei([(.02, 0), (.2, 0), (.24, .05), (.235, .14), (.18, .24), (.1, .29), (.02, .3)], '#a8263a', 16); toffel.data.transform(Matrix.Translation((0, -.1, 0)) @ Matrix.Diagonal((1, 1.6, 1, 1)))
    A.append(S([toffel, L.ring((0, .1, .23), .15, .05, '#fdf6e6', akse='Z', n=14, k=6), Q((0, -.36, .27), .085, SNO, seg=9)], 'tyver_vaktfot'))

    # ---------------- Lyktestolpen: støpejern med gull, krans og snø på hatten
    JERN = '#24463f'
    fot = [drei([(.02, 0), (.42, 0), (.44, .1), (.32, .18), (.3, .34), (.2, .44), (.13, .62), (.105, 1.0), (.09, 2.95), (.13, 3.02), (.1, 3.12), (.17, 3.26), (.22, 3.3), (.02, 3.3)], JERN, 12)] + [L.ring((0, 0, z), r, .03, GULL, akse='Z', n=14, k=5) for z, r in ((.47, .2), (1.02, .11), (3.03, .13))]
    hatt = [drei([(.17, 3.3), (.2, 3.34), (.33, 3.95), (.3, 3.98)], '#ffd894', 6, glod=3.1)] + [R_((math.cos(a) * .19, math.sin(a) * .19, 3.32), (math.cos(a) * .335, math.sin(a) * .335, 3.97), .025, .025, JERN, 5) for a in [k / 6 * TAU for k in range(6)]] + [drei([(.02, 4.42), (.08, 4.38), (.12, 4.26), (.36, 4.06), (.42, 3.98), (.4, 3.94), (.02, 3.94)], JERN, 12), Q((0, 0, 4.46), .075, GULL, seg=8)]
    snohatt = L.snolag([R_((0, 0, 4.07), (0, 0, 4.33), .4, .1, '#fff', 12)], .25, .1, 170, .02)
    A.append(S(fot + hatt + [snohatt, R_((-.42, 0, 2.86), (.42, 0, 2.86), .035, .035, JERN, 6), Q((-.45, 0, 2.86), .06, GULL, seg=7), Q((.45, 0, 2.86), .06, GULL, seg=7)] + krans((0, -.16, 2.5), .27, .085) + [L.snolag([Q((0, 0, .02), .55, '#fff', s=(1.2, 1.1, .4))], .3, .12, 110, .05)], 'tyver_lykt'))

    # ---------------- Byuret: tida går mot tolv
    KY = 3.55; tall = []
    for q in range(12):
        a = q / 12 * TAU; r = 1.12; tall.append(flytt([K((0, 0, 0), (.1 if q % 3 else .16, .05, .2 if q % 3 else .3), '#2a2440' if q else ROD, fas=.012)], (math.sin(a) * r, -.33, KY + math.cos(a) * r), a, 'Y')[0])
    skive = drei([(1.36, .3), (.02, .3)], '#ffe9b8', 40, 'Y', glod=1.5); ramme = drei([(1.3, .3), (1.34, .4), (1.46, .42), (1.56, .34), (1.58, .2), (1.52, .1), (1.52, -.3), (1.4, -.36), (.02, -.36)], JERN, 40, 'Y'); gull1 = L.ring((0, -.38, 0), 1.45, .05, GULL, n=44, k=6)
    flytt([skive, ramme, gull1], (0, 0, KY))
    sokkel = [boks((0, 0, .16), (1.5, 1.2, .32), '#6f7596', fas=.06), boks((0, 0, .42), (1.16, .9, .24), JERN, fas=.05), boks((0, 0, 1.0), (.82, .62, .95), JERN, fas=.05), boks((0, -.3, 1.0), (.56, .06, .66), '#2f5d52', fas=.025), stjerne((0, -.335, 1.0), .22, GULL, .05), boks((0, 0, 1.52), (1.0, .78, .14), GULL, fas=.05), drei([(.3, 1.55), (.22, 1.75), (.28, 2.1), (.5, 2.3)], JERN, 14)] + [slange(kurve([(s * .3, 0, 1.62), (s * .72, 0, 1.72), (s * .92, 0, 2.0), (s * .74, 0, 2.2), (s * .6, 0, 2.05)], 4), .05, GULL, 6) for s in (-1, 1)]
    toppen = [drei([(.44, 5.02), (.4, 5.16), (.2, 5.28), (.1, 5.44), (.02, 5.46)], GULL, 14), stjerne((0, -.06, 5.72), .34, GULL, .09), stjerne((0, .06, 5.72), .34, GULL, -.09), L.snolag([K((math.sin(a) * 1.56, 0, KY + math.cos(a) * 1.56), (.5, .74, .16), '#fff', r=a, akse='Y', fas=0) for a in (-.95, -.63, -.32, .32, .63, .95)], .3, .13, 420, .04)]
    A.append(S(sokkel + [skive, ramme, gull1] + tall + toppen + girlander([(-1.36, -.42, KY - .75), (-.75, -.5, KY - 1.42), (0, -.54, KY - 1.62), (.75, -.5, KY - 1.42), (1.36, -.42, KY - .75)], .1) + L.sloyfe(0, -.62, KY - 1.66, .9, ROD) + [L.snolag([Q((0, -.1, 0), 1.0, '#fff', s=(1.25, .95, .3))], .3, .16, 160, .06)], 'tyver_klokke'))
    def viser(navn, l, b): V = [(-b, 0, -.22), (b, 0, -.22), (b * 1.5, 0, l * .62), (0, 0, l), (-b * 1.5, 0, l * .62)]; o = L.objekt('v', V, [(0, 1, 2, 3, 4)], '#2a1f3c'); L.endre(o, ('SOLIDIFY', dict(thickness=.045, offset=0)), ('BEVEL', dict(width=.012, segments=1))); return S([o, R_((0, .03, 0), (0, -.05, 0), .12, .1, GULL, 12)], navn)
    A += [viser('tyver_viser1', 1.02, .045), viser('tyver_viser0', .68, .065)]

    # ---------------- Bygårdene: stående panel, lune vinduer og butikker med ting i vinduet
    def hus(navn, b, h, farge, list_, dor, butikk, dx, skilt):
        R, m = [], tuple(c * .8 for c in L.lin(farge)); n = round(b / .4); w = b / n; tak = b * .56; gavl = lambda x: tak * (1 - abs(x) / (b / 2))
        for k in range(n): x = -b / 2 + (k + .5) * w; hh = h + gavl(x); R.append(K((x, 0, hh / 2), (w * .97, .3, hh), farge if k % 2 else m, fas=.03))
        for s in (-1, 1): R += [K((s * (b / 2 - .02), 1.6, h / 2), (.2, 3.2, h), m, fas=0), boks((s * (b / 2 + .02), -.08, h / 2), (.26, .4, h), list_, fas=.04)]
        v = math.atan2(tak, b / 2); l = math.hypot(tak, b / 2) + .5
        for s in (-1, 1): R += [K((s * (b / 4 + .12), 1.3, h + tak / 2 - .06), (l, 3.6, .14), '#4b2f2a', r=s * v, akse='Y'), K((s * (b / 4 + .12), -.46, h + tak / 2 - .02), (l, .12, .3), list_, r=s * v, akse='Y', fas=.02)]
        R.append(L.snolag([K((s * (b / 4 + .12), 1.25, h + tak / 2 + .2), (l + .1, 3.9, .32), '#fff', r=s * v, akse='Y', fas=0) for s in (-1, 1)] + [Q((0, y, h + tak + .2), .36, '#fff', s=(1.1, 1.5, .7)) for y in (-.4, .6, 1.8)], .3, .22, 620, .09))
        for s in (-1, 1):
            for k in range(7): u = (k + .5) / 7; x = s * (b / 2 + .12) * (1 - u * .94); z = h + tak * u * .94 - .14; q = random.uniform(.12, .4); R.append(R_((x, -.5, z), (x, -.5, z - q), .04, .004, '#cfe6ff', 5))
        def vindu(x, z, bb, hh, lys='#ffbf5c', gl=2.3, sno=1):
            D = [boks((x, -.2, z), (bb + .3, .16, hh + .3), list_, fas=.03), K((x, -.26, z), (bb, .1, hh), lys, glod=gl, fas=0), K((x, -.32, z), (.06, .06, hh), list_, fas=0), K((x, -.32, z + hh * .12), (bb, .06, .06), list_, fas=0)]
            for s in (-1, 1): D.append(L.mal(L.objekt('g', [(x + s * bb * .5, -.315, z + hh / 2), (x + s * bb * .12, -.315, z + hh / 2), (x + s * bb * .5, -.315, z - hh * .25)], [(0, 1, 2) if s > 0 else (0, 2, 1)]), '#f3e2c4'))  # gardin
            return D + ([L.snolag([K((x, -.34, z - hh / 2 - .16), (bb + .4, .3, .1), '#fff', fas=0)], .3, .1, 80, .02)] if sno else [])
        for x in ((-b * .27, b * .27) if b > 4.4 else (0,)): R += vindu(x, h - .85, .82, 1.0, gl=2.4 if x > 0 else 1.9) + [boks((x + s * .74, -.2, h - .85), (.34, .1, 1.24), dor, fas=.02) for s in (-1, 1)]
        R += vindu(0, h + tak * .36, .6, .72, '#ffca72', 2.0) + [boks((0, -.24, h + .02), (b + .3, .26, .2), list_, fas=.04)]
        # butikkvinduet med stripet markise
        bx, bb = butikk, b * .46; R += [boks((bx, -.24, 1.28), (bb + .36, .26, 1.66), list_, fas=.05), K((bx, -.35, 1.28), (bb, .1, 1.3), '#ffb850', glod=2.0, fas=0)] + [K((bx + s * bb / 6, -.42, 1.28), (.06, .06, 1.3), list_, fas=0) for s in (-1, 1)] + [boks((bx, -.42, .42), (bb + .5, .34, .14), list_, fas=.03)]
        k0 = 9; mr = []
        for k in range(k0):
            x0, x1 = bx - bb / 2 - .28 + k * (bb + .56) / k0, bx - bb / 2 - .28 + (k + 1) * (bb + .56) / k0; V = [(x0, -.35, 2.5), (x1, -.35, 2.5), (x1, -1.12, 2.02), (x0, -1.12, 2.02), (x1, -1.14, 1.86), ((x0 + x1) / 2, -1.14, 1.78), (x0, -1.14, 1.86)]
            o = L.objekt('m', V, [(0, 1, 2, 3)[::-1], (3, 2, 4, 5, 6)[::-1]], dor if k % 2 else '#fbf1de', glatt=False); L.endre(o, ('SOLIDIFY', dict(thickness=.03, offset=0)),); mr.append(o)
        R += mr + [L.snolag([K((bx, -.62, 2.44), (bb + .5, .62, .1), '#fff', r=0, fas=0)], .3, .13, 170, .03)]
        # døra
        R += [boks((dx, -.22, 1.12), (1.2, .26, 2.24), list_, fas=.05)] + [K((dx - .36 + k * .18, -.37, 1.06), (.165, .1, 1.9), dor, fas=.015) for k in range(5)] + [K((dx, -.43, 1.62), (.5, .04, .46), '#ffc566', glod=2.3, fas=0), K((dx, -.46, 1.62), (.05, .04, .46), list_, fas=0), Q((dx + .33, -.46, .98), .055, GULL, seg=7), boks((dx, -.62, .09), (1.5, .8, .18), '#8d93b4', fas=.04)] + krans((dx, -.5, 1.12), .2, .06)
        for s in (-1, 1): R += [boks((dx + s * .82, -.42, 1.72), (.2, .2, .32), '#ffd07a', glod=3.2, fas=.03, seg=1), drei([(.02, 2.06), (.17, 1.9), (.17, 1.87), (.02, 1.87)], JERN, 6)]; flytt([R[-1]], (dx + s * .82, -.42, 0))
        R += girlander([(-b / 2 + .1, -.36, h - .02), (-b * .25, -.44, h - .3), (0, -.44, h - .06), (b * .25, -.44, h - .3), (b / 2 - .1, -.36, h - .02)], .075) + skilt(bx, bb)
        R.append(L.snolag([Q((x, -.35, -.05), .42 + .1 * math.sin(x * 3), '#fff', s=(1.5, 1.1, .6), seg=8) for x in np.arange(-b / 2, b / 2 + .1, .62) if abs(x - dx) > .95], .2, .2, 260, .06)); return S(R, navn)
    def brod(bx, bb):  # bakeren: brød og kringle
        hy = [Q((bx - bb * .32 + k * .3, -.44, .66), .15, '#b9763a', seg=8, s=(1.1, .7, .75)) for k in range(4)] + [boks((bx + bb * .3, -.44, .78), (.4, .2, .5), '#8a4b2c', fas=.05), boks((bx + bb * .3, -.45, 1.06), (.52, .24, .1), SNO, fas=.04)]
        kr = [slange(kurve([(-.05, 0, -.2), (-.3, 0, .1), (-.18, 0, .3), (0, -.03, .08), (.18, 0, .3), (.3, 0, .1), (.05, 0, -.2)], 5), .062, '#c98235', 7), R_((0, 0, .34), (0, 0, .62), .02, .02, JERN, 5)]; return hy + flytt(kr, (bx, -1.24, 2.9), s=1.25) + [slange([(bx, -.2, 3.66), (bx, -.7, 3.72), (bx, -1.24, 3.66)], .035, JERN, 5)]
    def leker(bx, bb):  # lekebutikken: bamse, klosser og ball
        bam = [Q((0, 0, .22), .22, '#a56a38', seg=10), Q((0, -.02, .54), .17, '#a56a38', seg=10), Q((0, -.17, .5), .07, '#e8c596', seg=7)] + [Q((s * .13, 0, .68), .065, '#a56a38', seg=7) for s in (-1, 1)] + [Q((s * .06, -.17, .58), .02, '#150f1c', seg=5) for s in (-1, 1)]
        return flytt(bam, (bx, -.46, .5)) + [boks((bx - bb * .32 + (k % 2) * .3, -.45, .62 + (k // 2) * .27), (.25, .2, .25), c, fas=.03) for k, c in enumerate(('#2f7bea', '#e8344a', '#22a457'))] + [Q((bx + bb * .32, -.45, .7), .2, '#e8344a', glod=1.15, seg=11)] + flytt([boks((0, 0, 0), (.5, .3, .5), '#e8344a', fas=.05), K((0, 0, 0), (.12, .32, .52), GULL, fas=0), K((0, 0, 0), (.52, .32, .12), GULL, fas=0), *L.sloyfe(0, 0, .24, .6, GULL), R_((0, 0, .3), (0, 0, .72), .02, .02, JERN, 5)], (bx, -1.24, 2.95)) + [slange([(bx, -.2, 3.66), (bx, -.7, 3.72), (bx, -1.24, 3.66)], .035, JERN, 5)]
    def lys_(bx, bb):  # lysstøperen: kubbelys i alle høyder
        return [d for k in range(6) for x, hh in [(bx - bb * .4 + k * bb * .16, .22 + .3 * abs(math.sin(k * 2.1)))] for d in (R_((x, -.45, .5), (x, -.45, .5 + hh), .085, .085, ['#e8344a', '#fbf1de', '#2f7bea'][k % 3], 8), lysende((x, -.45, .58 + hh), .045, (1, 1, 1.7), seg=6))] + flytt([drei([(.02, .5), (.1, .46), (.2, .2), (.32, .02), (.3, -.04), (.02, -.04)], GULL, 14), Q((0, 0, -.08), .075, GULL, seg=8), R_((0, 0, .48), (0, 0, .75), .02, .02, JERN, 5)], (bx, -1.24, 2.9)) + [slange([(bx, -.2, 3.66), (bx, -.7, 3.72), (bx, -1.24, 3.66)], .035, JERN, 5)]
    A += [hus('tyver_hus0', 5.0, 4.5, '#b3323c', '#fbf1de', '#1f6b4d', .9, -1.55, brod), hus('tyver_hus1', 5.8, 4.9, '#d99a3a', '#fbf1de', '#a3263a', -1.0, 1.95, leker), hus('tyver_hus2', 4.4, 4.7, '#4a7fb0', '#fbf1de', '#c78a2c', .75, -1.35, lys_)]

    # ---------------- Markedsboden
    bod = [boks((0, .1, .5), (2.9, 1.1, 1.0), '#8a4b2c', fas=.05)] + [K((-1.3 + k * .325, -.47, .5), (.29, .08, .94), '#a65f36' if k % 2 else '#93502d', fas=.02) for k in range(9)] + [boks((0, -.05, 1.04), (3.1, 1.5, .1), '#c48a52', fas=.04)] + [R_((x, y, 0), (x, y, 2.45 if y > 0 else 2.2), .07, .07, TRE, 7) for x in (-1.42, 1.42) for y in (-.62, .62)]
    for k in range(11):
        x0, x1 = -1.75 + k * 3.5 / 11, -1.75 + (k + 1) * 3.5 / 11; o = L.objekt('m', [(x0, .85, 2.8), (x1, .85, 2.8), (x1, -.95, 2.18), (x0, -.95, 2.18), (x1, -.97, 1.98), ((x0 + x1) / 2, -.97, 1.88), (x0, -.97, 1.98)], [(3, 2, 1, 0), (6, 5, 4, 2, 3)], ROD if k % 2 else '#fbf1de', glatt=False); L.endre(o, ('SOLIDIFY', dict(thickness=.035, offset=0)),); bod.append(o)
    hjerte = lambda x, z, s: L.objekt('h', [V3((x, -.66, z)) + V3((s * (.16 * math.sin(t) ** 3) * 1.1, 0, s * (.13 * math.cos(t) - .05 * math.cos(2 * t) - .02 * math.cos(3 * t)))) for t in [k / 14 * TAU for k in range(14)]], [tuple(range(14))], '#9a5426', glatt=False)
    hj = [hjerte(-1.0 + k * .5, 1.68, 1.15) for k in range(5)]; [L.endre(o, ('SOLIDIFY', dict(thickness=.07, offset=0)),) for o in hj]
    bod += hj + [Q((-1.05 + (k % 5) * .2, -.42 + .16 * (k // 5), 1.16), .1, c, seg=8, glod=1.1) for k, c in enumerate(['#e8344a', '#f59a23'] * 5)] + [boks((.55 + .3 * (k % 3), -.3 + .28 * (k // 3), 1.2), (.24, .24, .22), c, r=k, fas=.03) for k, c in enumerate(('#2f7bea', '#22a457', '#e8344a', '#9a4fe0', '#ff7a1a'))] + [L.snolag([K((0, -.02, 2.66), (3.3, 1.7, .16), '#fff', fas=0, r=0)], .3, .16, 320, .06)]
    bod[-1].data.transform(Matrix.Translation((0, 0, 2.6)) @ Matrix.Rotation(.32, 4, 'X') @ Matrix.Translation((0, 0, -2.6)))
    bod += [slange([(-1.0, -.7, 2.1), (-1.0, -.7, 1.98)], .015, JERN, 4)] + [lysende((s * 1.18, -.72, 1.86), .11, glod=3.4) for s in (-1, 1)] + girlander([(-1.5, -.98, 2.16), (-.75, -1.02, 1.92), (0, -1.02, 2.12), (.75, -1.02, 1.92), (1.5, -.98, 2.16)], .07) + [L.snolag([Q((x, -.55, -.05), .4, '#fff', s=(1.4, .9, .5), seg=8) for x in (-1.4, -.8, .9, 1.5)], .2, .2, 130, .06)]
    A.append(S(bod, 'tyver_bod'))

    # ---------------- Snø: brøytekant, fonna man havner i, og snømannen man later som man er
    # Brøytekanten er en lang, myk rygg som tynnes ut i begge ender, så flere kan ligge inntil hverandre
    V, F, nx, ny = [], [], 26, 10
    for i in range(nx + 1):
        for j in range(ny + 1):
            u, v = i / nx * 2 - 1, j / ny * 2 - 1; e = max(0, 1 - abs(u) ** 3); b = 1.05 * (.55 + .45 * e) * (1 + .1 * math.sin(u * 7)); p = V3((u * 3.1, v * b + .1 * math.sin(u * 5), 0)); h = .74 * e ** .6 * max(0, 1 - v * v) ** .72; V.append((p.x, p.y, h * (1 + .2 * noise.noise(p * 1.1)) + (.09 * noise.noise(p * 2.7) if h > .05 else -.06)))
    voll = L.objekt('v', V, [(i * (ny + 1) + j, (i + 1) * (ny + 1) + j, (i + 1) * (ny + 1) + j + 1, i * (ny + 1) + j + 1) for i in range(nx) for j in range(ny)], SNO); A.append(S([voll] + [Q((x, y, .04), r, SNO, seg=6) for x, y, r in ((-1.6, -1.15, .12), (.4, -1.25, .09), (1.9, -1.0, .13), (-.6, 1.1, .1))], 'tyver_voll'))
    fonn = L.snolag([Q((0, 0, .0), 1.05, '#fff', s=(1.2, 1.1, .8), seg=14), Q((.7, -.3, .0), .55, '#fff'), Q((-.75, .15, .0), .6, '#fff'), Q((.15, .6, .05), .6, '#fff')], .3, .16, 460, .12)
    for v in fonn.data.vertices:
        r = math.hypot(v.co.x, v.co.y); v.co.z += (.16 * math.exp(-((r - .46) / .16) ** 2) - .34 * math.exp(-(r / .3) ** 2)) if v.co.z > .3 else 0
    A.append(S([fonn] + [Q((math.cos(a) * r, math.sin(a) * r, .08), q, SNO, seg=6) for a, r, q in ((.3, 1.5, .12), (1.9, 1.45, .09), (3.6, 1.55, .13), (4.9, 1.4, .1), (5.6, 1.62, .07))], 'tyver_fonn'))
    kropp = myk([Q((0, 0, .52), .66, SNO, seg=18), Q((0, 0, 1.3), .5, SNO, seg=18), Q((0, 0, 1.92), .38, SNO, seg=16)], .06, 1100, SNO, glatt=4)
    A.append(S([kropp, slange([(0, -.34, 1.94), (.0, -.55, 1.92), (.03, -.78, 1.88)], lambda u: .075 * (1 - u * .8), '#ff7f1f', 8)] + [Q((s * .14, -.35, 2.04), .052, MORK, seg=8) for s in (-1, 1)] + [Q((math.cos(a) * .2, -.36 + .02 * abs(math.cos(a)), 1.86 + math.sin(a) * .13), .026, MORK, seg=6) for a in (3.6, 4.1, 4.71, 5.3, 5.8)] + [Q((0, -.48 + .02 * k, 1.42 - k * .22), .05, MORK, seg=7) for k in range(3)]
        + [L.ring((0, 0, 1.63), .36, .1, '#e8344a', akse='Z', n=20, k=7, f=lambda a, t: 1 + .08 * math.sin(a * 24)), boks((.2, -.42, 1.36), (.19, .09, .52), '#e8344a', r=-.2, akse='Y', fas=.03)] + [slange(kurve([(s * .42, 0, 1.36), (s * .78, -.05, 1.52), (s * 1.02, -.08, 1.78)], 3), lambda u: .035 * (1 - .4 * u), '#6b4226', 6) for s in (-1, 1)] + [slange([(s * .88, -.06, 1.62), (s * 1.06, -.1, 1.6)], .02, '#6b4226', 5) for s in (-1, 1)]
        + [drei([(.02, 2.2), (.5, 2.2), (.52, 2.24), (.5, 2.28), (.3, 2.28), (.3, 2.62), (.27, 2.66), (.02, 2.66)], '#2b2745', 20), L.ring((0, 0, 2.33), .3, .035, ROD, akse='Z', n=20, k=5), L.snolag([R_((0, 0, 2.64), (0, 0, 2.72), .25, .2, '#fff', 10)], .2, .08, 60, .02)], 'tyver_snomann'))

    # ---------------- Tyveutstyr: maske med lure øyne, kappe i sledens farge og krone til den som leder
    V, F, nx, nz = [], [], 26, 6
    for i in range(nx + 1):
        for j in range(nz + 1): u, v = i / nx * 2 - 1, j / nz * 2 - 1; a = u * 1.5; hh = .135 + .05 * math.cos(u * 4.2) * (1 - abs(u)) - .06 * abs(u) ** 3 - (.05 * math.exp(-(u / .1) ** 2) if v < 0 else .0); V.append((math.sin(a) * .5, -math.cos(a) * .5 + .5 - .02 * math.cos(v * 1.5), v * hh + .03 * abs(u)))
    F = [(i * (nz + 1) + j, (i + 1) * (nz + 1) + j, (i + 1) * (nz + 1) + j + 1, i * (nz + 1) + j + 1) for i in range(nx) for j in range(nz)]
    band = L.objekt('m', V, F, '#1d1a2b'); L.endre(band, ('SOLIDIFY', dict(thickness=.045, offset=0)),); L.mal(band, '#1d1a2b')
    oy = [Q((s * .165, .012, -.005), .088, '#ffffff', glod=1.2, seg=13, s=(1.08, .5, .92)) for s in (-1, 1)] + [Q((s * .145, -.034, -.012), .046, '#120d1a', seg=10, s=(1, .5, 1.1)) for s in (-1, 1)] + [Q((s * .13, -.052, .012), .014, '#ffffff', glod=1.6, seg=5) for s in (-1, 1)]
    lokk = [flytt([boks((0, 0, 0), (.24, .09, .07), '#1d1a2b', fas=.02)], (s * .165, -.012, .078), s * -.28, 'Y')[0] for s in (-1, 1)]; A.append(S([band] + oy + lokk, 'tyver_maske'))
    V, F, nx, nz = [], [], 22, 9
    for j in range(nz + 1):
        v = j / nz
        for i in range(nx + 1): u = i / nx * 2 - 1; a = u * (1.35 + .28 * v); r = .36 + .13 * min(1, v * 4) + .28 * v ** 1.3 + (.045 * math.sin(u * 15) * v); V.append((math.sin(a) * r, math.cos(a) * r * (1 + .1 * v), .93 - .82 * v + .03 * math.cos(u * 15) * v ** 3))
    F = [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(nz) for i in range(nx)]
    kappe = L.objekt('k', V, F, '#ffffff'); L.endre(kappe, ('SOLIDIFY', dict(thickness=.04, offset=0)),); L.mal(kappe, '#ffffff', f=lambda co, c: np.array(c) * (1 - .16 * max(0, math.sin(math.atan2(co.x, co.y) / (1.35 + .28 * (.93 - co.z) / .82) * 15 + 3.1))))
    A.append(S([kappe, L.ring((0, .02, .92), .36, .075, '#ffffff', akse='Z', n=22, k=7), Q((0, -.37, .9), .075, '#ffe9a0', seg=8)], 'tyver_kappe'))
    takker = 7; pro = [(.42, 0), (.46, .02), (.45, .12), (.42, .16), (.43, .3)]; kr = drei(pro + [(.39, .3), (.38, .02), (.42, 0)], GULL, 28)
    tagg = [o for k in range(takker) for a in [k / takker * TAU] for o in (R_((math.cos(a) * .425, math.sin(a) * .425, .26), (math.cos(a) * .49, math.sin(a) * .49, .58), .115, .02, GULL, 6), Q((math.cos(a) * .5, math.sin(a) * .5, .62), .055, GULL, seg=8), Q((math.cos(a + .45) * .455, math.sin(a + .45) * .455, .1), .05, ['#e8344a', '#2f7bea', '#22a457'][k % 3], glod=1.2, seg=7))]
    A.append(S([kr, L.ring((0, 0, .02), .44, .045, GULL, akse='Z', n=28, k=6), Q((0, 0, .2), .37, ROD, seg=14, s=(1, 1, .75))] + tagg, 'tyver_krone'))

    # ---------------- Bakt skygge. Det som står på bakken, får skygge fra den
    bakke = K((0, 0, -.5), (40, 40, 1), '#ffffff', fas=0); A = [o for o in A if o]
    for o in A: o.hide_render = True
    par = {'tyver_slede': 'tyver_beslag', 'tyver_beslag': 'tyver_slede', 'tyver_gave': 'tyver_band'}; svever = ('tyver_vakt', 'tyver_viser', 'tyver_maske', 'tyver_kappe', 'tyver_krone')
    for o in A:
        o.hide_render = False; bakke.hide_render = o.name.startswith(svever)
        for a in A:
            if a.name == par.get(o.name): a.hide_render = False
        stor = o.name.startswith(('tyver_hus', 'tyver_bod', 'tyver_klokke')); L.ao([o], .9 if stor else .4, .5 if o.name == 'tyver_gull' else .85, samples=20)
        for a in A: a.hide_render = True
    bakke.data.name = 'bakke'; print('trekanter', {o.name: sum(len(p.vertices) - 2 for p in o.data.polygons) for o in A}, flush=True); return A
