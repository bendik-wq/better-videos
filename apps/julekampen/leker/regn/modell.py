"""Rekvisittene til Gaveregn: pakker, stjerne, kull, fallskjerm, hjemmesleden, nissesleden og reinsdyrene.
Delene som heter pakke, stor og kjelke er lyse, for spillet farger dem selv. x er forover, z er opp."""
import math, random
from mathutils import Vector, Matrix, noise

def bygg(L):
    random.seed(8); K, R_, Q, S = L.kasse, L.ror, L.kule, L.slaa
    GULL, KREM = '#ffc62e', '#fff3da'

    def kurve(P, n=5):  # myk linje gjennom punktene
        P = [Vector(p) for p in P]; ut = []
        for i in range(len(P) - 1):
            a, b, c, d = P[max(0, i - 1)], P[i], P[i + 1], P[min(len(P) - 1, i + 2)]
            for k in range(n): t = k / n; ut.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
        return ut + [P[-1]]
    def slange(P, r, farge, n=7, glod=1):  # ett sammenhengende rør langs en linje
        P = [Vector(p) for p in P]; V, F, m = [], [], len(P)
        for i, p in enumerate(P):
            q = (P[min(m - 1, i + 1)] - P[max(0, i - 1)]).to_track_quat('Z', 'Y'); rr = r(i / (m - 1)) if callable(r) else r
            V += [p + q @ Vector((math.cos(k / n * math.tau) * rr, math.sin(k / n * math.tau) * rr, 0)) for k in range(n)]
        for i in range(m - 1): F += [(i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k) for k in range(n)]
        F += [tuple(range(n))[::-1], tuple((m - 1) * n + k for k in range(n))]; return L.objekt('s', V, F, farge, glod)
    def myk(obs, vox, polys, farge, f=None, glatt=8):  # smelter former sammen til én myk kropp
        o = S(obs, 'm'); L.endre(o, ('REMESH', dict(mode='VOXEL', voxel_size=vox)), ('SMOOTH', dict(factor=.6, iterations=glatt))); L.endre(o, ('DECIMATE', dict(ratio=min(1, polys / max(1, len(o.data.polygons) * 2)))),)
        o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); return L.mal(o, farge, f=f)
    def flytt(obs, p=(0, 0, 0), r=0, akse='Z', s=1):
        for o in obs: o.data.transform(Matrix.Translation(p) @ Matrix.Rotation(r, 4, akse) @ Matrix.Scale(s, 4))
        return obs
    def boks(p, s, farge, r=0, fas=.08, seg=3, akse='Z', glod=1):
        o = K(p, s, farge, r, glod, 0, akse); L.endre(o, ('BEVEL', dict(width=fas, segments=seg))); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); L.endre(o, ('WEIGHTED_NORMAL', dict(keep_sharp=False))); return L.mal(o, farge, glod)

    # --- Pakkene står på bakken og er omtrent 1 brede ---
    A = []
    prikker = [Q((x, y, z), .085, '#c9c9d6', seg=7, s=(1, .14, 1) if abs(y) > .46 else (.14, 1, 1)) for s in (-1, 1) for a, z in ((-.3, .25), (.3, .3), (-.32, .72), (.29, .74)) for x, y in ((a, s * .475), (s * .475, a))]
    A.append(S([boks((0, 0, .48), (.95, .95, .92), '#ffffff', fas=.1), *prikker], 'regn_pakke'))
    A.append(S([K((0, 0, .485), (.2, .985, .945), KREM, fas=.02), K((0, 0, .485), (.985, .2, .945), KREM, fas=.02), *L.sloyfe(0, 0, .93, .95, KREM)], 'regn_band'))
    striper = [K((-.6 + k * .3, 0, .5), (.1, 1.215, .9), '#c4c4d4', fas=.01) for k in range(5) if k != 2]
    A.append(S([boks((0, 0, .5), (1.55, 1.2, .96), '#ffffff', fas=.1), boks((0, 0, .95), (1.66, 1.31, .3), '#f1f1ff', fas=.08), *striper], 'regn_stor'))
    A.append(S([K((0, 0, .5), (.3, 1.24, .98), GULL, fas=.02), K((0, 0, .95), (.32, 1.345, .33), GULL, fas=.02), K((0, 0, .5), (1.59, .28, .98), GULL, fas=.02), K((0, 0, .95), (1.695, .3, .33), GULL, fas=.02), *L.sloyfe(0, 0, 1.08, 1.35, GULL), *flytt(L.sloyfe(0, 0, 0, 1.0, '#fff0b8'), (0, 0, 1.13), math.pi / 2)], 'regn_storband'))

    # --- Gullstjernen: tykk og rund ---
    V, F = [(0, -.34, .75), (0, .34, .75)], []
    for i in range(10): a = math.pi / 2 + i * math.pi / 5; r = .4 if i % 2 else .82; V.append((math.cos(a) * r, 0, .75 + math.sin(a) * r))
    for i in range(10): F += [(0, 2 + i, 2 + (i + 1) % 10), (1, 2 + (i + 1) % 10, 2 + i)]
    o = L.objekt('st', V, F); L.endre(o, ('BEVEL', dict(width=.05, segments=2)), ('SUBSURF', dict(levels=2))); A.append(S([L.mal(o, '#ffc21a', 1.55), *[Q((s * .17, -.3, .83), .055, '#3a2208', seg=8, s=(.8, .5, 1.3)) for s in (-1, 1)], slange([(math.cos(a) * .13, -.31, .7 + math.sin(a) * .1) for a in (3.5, 3.9, 4.3, 4.71, 5.1, 5.5, 5.9)], .022, '#3a2208', 5)], 'regn_stjerne'))

    # --- Kullklumpen: kantete, med glør i sprekkene ---
    def kull(co, c):
        g = abs(noise.noise(co * 3.1 + Vector((3, 1, 7)))); return L.lin('#ff5a14') if g < .045 else L.lin('#2b2433' if noise.noise(co * 5) > 0 else '#191420')
    k1 = myk([Q((x, y, z), r, '#1c1622', seg=12) for x, y, z, r in ((0, 0, .42, .42), (.3, .12, .3, .3), (-.28, -.14, .33, .32), (.05, .28, .32, .3), (.02, -.24, .56, .28))], .055, 1500, '#1c1622', glatt=2)
    for v in k1.data.vertices: q = v.co * 3.4; v.co += (v.co - Vector((0, 0, .4))).normalized() * (.10 * round(noise.noise(q) * 4) / 2)
    L.mal(k1, '#1c1622', f=kull); k1.data.polygons.foreach_set('use_smooth', [False] * len(k1.data.polygons))
    A.append(S([k1, *[Q((math.cos(a) * .47, math.sin(a) * .42, .28 + .2 * math.sin(a * 2.7)), .07, '#ff6a1c', glod=3, seg=6) for a in (.3, 1.7, 2.9, 4.1, 5.2)]], 'regn_kull'))

    # --- Fallskjermen til de store gavene ---
    n = 16; V, F = [], []; ringer = [(.02, 1.0), (.42, .93), (.78, .72), (1.0, .4), (1.02, .26)]
    for q, (r, z) in enumerate(ringer):
        for i in range(n * 2): a = i / (n * 2) * math.tau; bul = 1 + (.045 * math.cos(i * math.pi / 2) if q else 0); V.append((math.cos(a) * r * bul, math.sin(a) * r * bul, z + (.05 if q == 4 and i % 4 == 0 else 0)))
    for q in range(len(ringer) - 1): F += [(q * n * 2 + i, (q + 1) * n * 2 + i, (q + 1) * n * 2 + (i + 1) % (n * 2), q * n * 2 + (i + 1) % (n * 2)) for i in range(n * 2)]
    o = L.objekt('sk', V, F); L.endre(o, ('SOLIDIFY', dict(thickness=.03)),); L.mal(o, '#ffffff', f=lambda co, c: L.lin('#f03040' if int((math.atan2(co.y, co.x) / math.tau + 1 + 1 / 16) * 8) % 2 else '#fff6ea'))
    A.append(S([o, Q((0, 0, 1.0), .08, GULL, seg=8)] + [R_((math.cos(a) * 1.0, math.sin(a) * 1.0, .28), (0, 0, -.75), .014, .014, '#fff2d0', 4) for a in [i / 8 * math.tau for i in range(8)]], 'regn_skjerm'))

    # --- Sleder: et trau formet av en bunnlinje foran, under og bak ---
    def trau(bunn, topp, b, farge, innside, kant, tykk=.09, rkant=.055):
        P, T = kurve([(x, 0, z) for x, z in bunn]), kurve([(x, 0, z) for x, z in topp]); D = []
        o = L.objekt('u', [Vector((p.x, y * b / 2, p.z)) for p in P for y in (-1, 1)], [(i * 2, i * 2 + 1, i * 2 + 3, i * 2 + 2) for i in range(len(P) - 1)]); L.endre(o, ('SOLIDIFY', dict(thickness=tykk, offset=0)), ('SUBSURF', dict(levels=1, subdivision_type='SIMPLE'))); D.append(L.mal(o, farge))
        for s in (-1, 1):
            V, F, m = [], [], 14  # siden buler litt ut
            for i in range(m + 1):
                u = i / m; pb, pt = P[round(u * (len(P) - 1))], T[round((1 - u) * (len(T) - 1))]
                for j in range(6): v = j / 5; q = pb.lerp(pt, v); V.append((q.x, s * (b / 2 + .13 * math.sin(v * math.pi * .75) * math.sin(u * math.pi) ** .5), q.z))
            for i in range(m): F += [(i * 6 + j, (i + 1) * 6 + j, (i + 1) * 6 + j + 1, i * 6 + j + 1) for j in range(5)]
            o = L.objekt('sd', V, F); L.endre(o, ('SOLIDIFY', dict(thickness=tykk, offset=0)),); D.append(L.mal(o, farge))
        def side(i, q): u = 1 - i / (len(T) - 1); return b / 2 + .13 * math.sin(math.pi * .75) * math.sin(max(0, min(1, u)) * math.pi) ** .5
        G = [slange([(q.x, s * side(i, q), q.z) for i, q in enumerate(T)], rkant, kant, 6) for s in (-1, 1)] + [slange([(e.x, -b / 2, e.z), (e.x, b / 2, e.z)], rkant, kant, 6) for e in (T[0], T[-1])]
        return D, G
    def meier(x0, x1, b, z, r, farge, krol=.34):
        D = []
        for s in (-1, 1):
            P = [(x0, s * b / 2, z)] + [(x0 + (x1 - x0) * k / 4, s * b / 2, z) for k in range(1, 5)] + [(x1 + math.sin(t) * krol, s * b / 2, z + krol - math.cos(t) * krol) for t in (.5, 1.1, 1.7, 2.4, 3.1, 3.8, 4.5)] + [(x1 - .05, s * b / 2, z + krol * .75)]
            D += [slange(P, r, farge, 7), Q((x1 - .05, s * b / 2, z + krol * .75), r * 1.8, farge, seg=8), Q((x0, s * b / 2, z), r * 1.4, farge, seg=7)] + [R_((x0 + (x1 - x0) * u, s * b / 2, z), (x0 + (x1 - x0) * u, s * b * .42, z + .42), r * .8, r * .8, farge, 6) for u in (.12, .5, .88)]
        return D
    d, g = trau([(1.05, 1.0), (.95, .62), (.55, .38), (0, .34), (-.65, .36), (-1.0, .62), (-1.12, 1.22)], [(-1.12, 1.22), (-.8, .98), (-.3, .8), (.3, .78), (.75, .86), (1.05, 1.0)], 1.25, '#ffffff', KREM, GULL)
    A.append(S(d + [Q((s * 0, y * .77, .6), .2, '#dedeea', seg=12, s=(1, .16, 1)) for s in (1,) for y in (-1, 1)], 'regn_kjelke'))
    A.append(S(g + meier(-1.0, .85, .95, .07, .055, GULL, .3) + [boks((-.05, 0, .47), (1.75, 1.1, .16), '#7a3b1e', fas=.05)], 'regn_beslag'))

    d, g = trau([(1.75, 1.75), (1.72, 1.05), (1.25, .58), (.4, .46), (-.8, .5), (-1.5, .85), (-1.85, 2.1)], [(-1.85, 2.1), (-1.35, 1.62), (-.6, 1.2), (.3, 1.05), (1.1, 1.22), (1.75, 1.75)], 1.7, '#c4162c', '#7d0e1e', GULL, .11, .075)
    sekk = myk([Q((-.85, 0, 1.45), .78, '#8a5a34', seg=14, s=(1, .95, 1)), Q((-.8, 0, 2.0), .55, '#8a5a34', seg=12), Q((-.7, 0, 2.4), .42, '#8a5a34', seg=12)], .1, 1300, '#a06a3c', f=lambda co, c: c * (1 + .14 * math.sin(math.atan2(co.y, co.x + .8) * 9)))
    krans = [slange([(-.75 + math.cos(a) * .47, math.sin(a) * .47, 2.42) for a in [k / 14 * math.tau for k in range(15)]], .07, '#8a5528', 6)]
    topp = [boks((-.95, .2, 2.75), (.5, .5, .5), '#22a457', r=.4, fas=.05, seg=2), K((-.95, .2, 2.75), (.52, .11, .52), GULL, r=.4, fas=0), K((-.95, .2, 2.75), (.11, .52, .52), GULL, r=.4, fas=0), boks((-.5, -.22, 2.7), (.42, .42, .5), '#2f7bea', r=-.5, fas=.05, seg=2), K((-.5, -.22, 2.7), (.43, .1, .51), '#fff', r=-.5, fas=0), boks((-.95, -.35, 2.62), (.36, .36, .42), '#ff6fb5', r=.9, fas=.05, seg=2), Q((-.55, .3, 2.72), .2, '#e8343f', seg=10)]
    lykt = [Q((1.86, s * .6, 1.86), .13, '#ffd27a', glod=3.6, seg=9) for s in (-1, 1)] + [Q((-1.4 + k * .52, s * 1.02, .98 - .16 * math.sin(k / 5 * math.pi) + abs(k - 2.5) * .06), .07, GULL, seg=7, glod=1.5) for k in range(6) for s in (-1, 1)]
    A.append(S(d + g + meier(-1.7, 1.55, 1.3, .08, .075, GULL, .5) + [boks((.35, 0, .72), (1.0, 1.5, .5), '#7d0e1e', fas=.12)] + [sekk] + krans + topp + lykt, 'regn_nisseslede'))

    # --- Reinsdyr: kroppen for seg og beina for seg, så de kan galoppere ---
    BRUN, LYS, MORK = '#a5693a', '#f1dbb8', '#5a3420'
    def pels(co, c):
        mage = max(0, min(1, (.78 - co.z) * 4)) if co.x < .55 else 0; mule = max(0, min(1, (co.x - 1.16) * 7)); return c * (1 - max(mage, mule) * .9) + __import__('numpy').array(L.lin(LYS)) * max(mage, mule) * .9
    kropp = myk([Q((-.42, 0, .92), .36, BRUN, seg=14, s=(1.05, .9, .95)), Q((0, 0, .92), .34, BRUN, seg=14, s=(1.2, .88, .92)), Q((.4, 0, .96), .36, BRUN, seg=14, s=(1, .9, 1)), Q((.62, 0, 1.2), .24, BRUN, seg=12), Q((.76, 0, 1.42), .21, BRUN, seg=12), Q((.9, 0, 1.6), .25, BRUN, seg=14, s=(1.1, .95, 1)), Q((1.16, 0, 1.5), .17, BRUN, seg=12, s=(1.35, 1, .9))], .05, 2100, BRUN, f=pels)
    hode = [Q((1.4, 0, 1.55), .075, '#2a1a18', seg=9, s=(1, 1.3, 1)), Q((-.82, 0, 1.06), .13, LYS, seg=9, s=(1, .8, 1.2))] + [Q((1.03, s * .19, 1.67), .055, '#1a1016', seg=8) for s in (-1, 1)] + [Q((.8, s * .3, 1.72), .12, BRUN, seg=8, s=(.5, 1.3, .7)) for s in (-1, 1)]
    for s in (-1, 1):
        G = lambda *P: slange(kurve([(x, s * y, z) for x, y, z in P], 3), lambda u: .045 * (1 - u * .55), '#ecd2a0', 6)
        hode += [G((.82, .1, 1.8), (.7, .28, 2.05), (.62, .42, 2.35), (.74, .46, 2.62)), G((.68, .3, 2.1), (.86, .4, 2.28), (.95, .42, 2.42)), G((.63, .42, 2.33), (.46, .52, 2.48), (.42, .52, 2.62)), G((.8, .14, 1.86), (.98, .2, 1.98), (1.06, .22, 2.1))]
    sele = [L.ring((0, 0, 0), .37, .05, '#d21f35', akse='Z', n=20, k=6)]; flytt(sele, (.33, 0, .97), math.pi / 2, 'Y'); krage = [L.ring((0, 0, 0), .245, .055, '#d21f35', akse='Z', n=18, k=6)]; flytt(krage, (.64, 0, 1.24), .95, 'Y')
    bjeller = [Q((.33 + .0, math.sin(a) * .42, .97 + math.cos(a) * .42), .055, GULL, glod=1.6, seg=7) for a in (-1.9, -1.2, -.5, .5, 1.2, 1.9)] + [Q((.84, 0, 1.1), .085, GULL, glod=1.6, seg=9)]
    dekken = [boks((-.12, 0, 1.13), (.5, .52, .22), '#1d8a5b', fas=.09)] + [slange([(-.37 + t, s * .27, 1.06) for t in (0, .25, .5)], .03, GULL, 5) for s in (-1, 1)]
    A.append(S([kropp] + hode + sele + krage + bjeller + dekken, 'regn_rein'))
    def bein(navn, x, bak): return S([d for s in (-1, 1) for d in (myk([Q((0, s * .17, -.02), .15 if bak else .13, BRUN, seg=10, s=(1, .8, 1.3)), R_((0, s * .17, 0), (-.05 if bak else .02, s * .17, -.42), .1, .07, BRUN, 9, ringer=3), R_((-.05 if bak else .02, s * .17, -.38), (0, s * .17, -.72), .068, .058, BRUN, 9, ringer=3)], .035, 260, BRUN, glatt=3), R_((0, s * .17, -.7), (.03, s * .17, -.84), .075, .085, MORK, 9))], navn)
    A += [bein('regn_beinF', .4, 0), bein('regn_beinB', -.45, 1)]

    bakke = K((0, 0, -.52), (30, 30, 1), '#ffffff', fas=0)
    for o in A: o.hide_render = True
    for o in A:
        o.hide_render = False; bakke.hide_render = o.name.startswith(('regn_rein', 'regn_bein', 'regn_nisse', 'regn_skjerm', 'regn_stjerne')); par = {'regn_kjelke': 'regn_beslag', 'regn_beslag': 'regn_kjelke', 'regn_pakke': 'regn_band', 'regn_stor': 'regn_storband'}.get(o.name)
        for a in A:
            if a.name == par: a.hide_render = False
        L.ao([o], .45, .8 if o.name != 'regn_stjerne' else .3, samples=24)
        for a in A: a.hide_render = True
    return A
