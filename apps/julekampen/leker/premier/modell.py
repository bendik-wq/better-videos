"""Rekvisittene til Nissens premier: gavene, podiet og åtte pokaler. Blender har z opp, og kameraet ser fra -y."""
import math, random
from mathutils import Vector, Matrix, noise
GULL, ROD, NATT = '#f5ab1c', '#d01c34', '#1c2558'

def bygg(L):
    random.seed(4); V, K, Q, R_ = Vector, L.kasse, L.kule, L.ror; ut = []
    def ferdig(obs, navn): o = L.slaa(obs, 'premier_' + navn); ut.append(o); return o
    def flytt(o, p=(0, 0, 0), r=0, akse='Z', s=1): o.data.transform(Matrix.Translation(p) @ Matrix.Rotation(r, 4, akse) @ Matrix.Scale(s, 4)); return o
    def drei(P, farge, n=32, glod=1, glatt=True):
        ve = [(math.cos(k / n * math.tau) * r, math.sin(k / n * math.tau) * r, z) for r, z in P for k in range(n)]
        return L.objekt('d', ve, [(j * n + k, j * n + (k + 1) % n, (j + 1) * n + (k + 1) % n, (j + 1) * n + k) for j in range(len(P) - 1) for k in range(n)], farge, glod, glatt)
    def bane(P, r, farge, n=8, glod=1):
        P = [V(p) for p in P]; ve, fa, m = [], [], len(P)
        for i, p in enumerate(P):
            q = (P[min(m - 1, i + 1)] - P[max(0, i - 1)]).to_track_quat('Z', 'Y'); rr = r(i / (m - 1)) if callable(r) else r
            ve += [p + q @ V((math.cos(k / n * math.tau) * rr, math.sin(k / n * math.tau) * rr, 0)) for k in range(n)]
        for i in range(m - 1): fa += [(i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k) for k in range(n)]
        return L.objekt('b', ve, fa + [tuple(range(n))[::-1], tuple((m - 1) * n + k for k in range(n))], farge, glod)
    def plate(P, tykk, farge, glod=1, fas=.04):  # flat form [(x, z)] med tykkelse, vendt mot kameraet
        n = len(P); o = L.objekt('p', [(x, -tykk / 2, z) for x, z in P] + [(x, tykk / 2, z) for x, z in P], [tuple(range(n)), tuple(range(n, 2 * n))[::-1]] + [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)], farge, glod, False)
        L.endre(o, ('BEVEL', dict(width=fas, segments=2))); return L.mal(o, farge, glod)
    def stjerne(p, r, farge, tykk=.06, glod=1):
        o = L.objekt('st', [(0, -tykk, 0)] + [(math.sin(q * math.pi / 5) * r * (1 if q % 2 == 0 else .46), 0, math.cos(q * math.pi / 5) * r * (1 if q % 2 == 0 else .46)) for q in range(10)], [(0, 1 + q, 1 + (q + 1) % 10) for q in range(10)], farge, glod, glatt=False)
        L.endre(o, ('SOLIDIFY', dict(thickness=.03, offset=0))); L.mal(o, farge, glod); o.data.transform(Matrix.Translation(p)); return o
    def fot():  # felles sokkel for alle pokalene, 0,62 høy
        return [drei([(0, 0), (.52, 0), (.54, .04), (.54, .2), (.48, .25), (0, .25)], NATT, 36), drei([(.44, .25), (.4, .3), (.2, .36), (.11, .46), (.1, .56), (.2, .64), (0, .66)], GULL, 28), flytt(L.ring((0, 0, 0), .53, .035, GULL, akse='Z', n=36, k=6, glod=1), (0, 0, .04)), stjerne((0, -.55, .125), .1, GULL, .03, 1.2)]

    # --- Gavene: tre farger, løst lokk med stor sløyfe ---
    for i, (f, m, b) in enumerate((('#d01c34', '#e8394e', GULL), ('#1f8a4c', '#2fae63', '#fff3d8'), ('#5a34b8', '#7a50dc', GULL))):
        def prikk(co, c, f=f, m=m): u, v = (co.x if abs(co.y) > abs(co.x) else co.y), co.z; return [q * (.85 + .2 * co.z) for q in L.lin(m if math.sin(u * 13) * math.sin(v * 13) > .45 else f)]
        def eske(s, z, h, navn_f): 
            o = L.endre(K((0, 0, z), (s, s, h), f, fas=0), ('BEVEL', dict(width=.05, segments=3)), ('SUBSURF', dict(levels=0))); return L.mal(o, navn_f)
        kropp = eske(1.7, .75, 1.5, f)
        ferdig([kropp, K((0, 0, .75), (.36, 1.74, 1.5), b, fas=.01), K((0, 0, .75), (1.74, .36, 1.5), b, fas=.01), *[stjerne((sx * .52, -.86, z), .17, m, .03, 1.15) for sx in (-1, 1) for z in (.4, 1.05)]], f'eske{i}')
        lo = eske(1.86, .16, .34, m); sl = []
        for s in (-1, 1):
            bu = bane([(0, 0, .36), (s * .3, 0, .62), (s * .62, 0, .82), (s * .82, 0, .62), (s * .66, 0, .42), (s * .3, 0, .37), (0, 0, .36)], .1, b, 8); bu.data.transform(Matrix.Diagonal((1, 1.9, 1, 1))); sl.append(bu)
            e = bane([(0, -.02, .37), (s * .28, -.3, .4), (s * .46, -.62, .37)], .08, b, 7); sl.append(e)
        ferdig([lo, K((0, 0, .16), (.38, 1.9, .36), b, fas=.01), K((0, 0, .16), (1.9, .38, .36), b, fas=.01), *sl, Q((0, -.02, .45), .17, b, seg=14)], f'lokk{i}')
    # --- Podiet: hvitt med gullkanter og stjerne, 1,1 høyt ---
    R = [drei([(0, 0), (1.42, 0), (1.42, .16), (1.3, .2), (1.22, .3), (1.18, .86), (1.26, .94), (1.36, .96), (1.36, 1.1), (0, 1.1)], '#f4ecff', 48), stjerne((0, -1.24, .57), .26, GULL, .06, 1.2)]
    for r, z in ((1.42, .08), (1.36, 1.03)): R.append(flytt(L.ring((0, 0, 0), r, .05, GULL, akse='Z', n=48, k=7, glod=12), (0, 0, z)))
    for k in range(18):
        a = (k + .5) / 18 * math.tau
        if abs(math.sin(a) + 1) > .06: R.append(R_((math.cos(a) * 1.2, math.sin(a) * 1.2, .26), (math.cos(a) * 1.18, math.sin(a) * 1.18, .9), .05, .05, '#d9cdf2', 6))
    ferdig(R, 'podie')

    # --- Pokalene ---
    Z = 1.2
    A = fot() + [Q((0, 0, Z), .56, GULL, seg=26, glod=1)]  # kjeltringen
    n = 24; ve = []
    for z, r in ((-.17, .57), (-.13, .595), (.13, .595), (.17, .57)):
        for i in range(n + 1): a = (i / n - .5) * 3.3; ve.append((math.sin(a) * r, -math.cos(a) * r, Z + .1 + z * (1 - .25 * math.cos(a * 2.4))))
    A.append(L.endre(L.objekt('m', ve, [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(3) for i in range(n)], '#171226'), ('SOLIDIFY', dict(thickness=.03, offset=0)))); L.mal(A[-1], '#171226')
    for s in (-1, 1): A += [Q((s * .2, -.53, Z + .1), .115, '#ffffff', seg=14, s=(1, .6, 1)), Q((s * .2 + .02, -.6, Z + .09), .052, '#171226', seg=10)]
    A += [bane([(-.2, -.5, Z - .2), (-.08, -.53, Z - .27), (.08, -.53, Z - .27), (.22, -.5, Z - .17)], .032, '#5a2c08', 7), Q((0, -.6, Z - .06), .08, '#ffd968', seg=12)]
    lue = drei([(.6, Z + .24), (.62, Z + .3), (.59, Z + .4), (.5, Z + .56), (.3, Z + .68), (0, Z + .72)], ROD, 28); A += [lue, flytt(L.ring((0, 0, 0), .57, .09, '#fff4e2', akse='Z', n=30, k=8), (0, 0, Z + .29)), Q((0, 0, Z + .78), .14, '#fff4e2', seg=12)]; ferdig(A, 'kjeltring')

    sky = L.slaa([Q((x, y, Z + z), r, '#fff', seg=16) for x, y, z, r in ((0, 0, .22, .42), (-.42, 0, .1, .32), (.42, .02, .12, .34), (-.2, -.08, .02, .3), (.2, -.08, .02, .3), (.18, .05, .38, .3))], 's'); L.endre(sky, ('REMESH', dict(mode='VOXEL', voxel_size=.045)), ('SMOOTH', dict(factor=.6, iterations=6)), ('DECIMATE', dict(ratio=.3))); sky.data.polygons.foreach_set('use_smooth', [True] * len(sky.data.polygons)); L.mal(sky, '#e6ecff')
    A = fot() + [sky]
    for s in (-1, 1): A += [Q((s * .17, -.4, Z + .16), .065, '#171226', seg=12), bane([(s * .27, -.41, Z + .29), (s * .18, -.43, Z + .33), (s * .1, -.42, Z + .35)], .024, '#4a5688', 6)]
    A.append(bane([(-.1, -.4, Z - .03), (0, -.42, Z + .02), (.1, -.4, Z - .03)], .026, '#171226', 6))
    for x, z in ((-.5, -.42), (-.27, -.3), (.27, -.3), (.5, -.42)): A.append(flytt(drei([(0, -.12), (.075, -.08), (.09, -.02), (.05, .08), (0, .19)], '#3fa8ff', 12, 1.6), (x, -.05, Z + z)))
    A.append(R_((0, 0, .6), (0, 0, Z - .1), .07, .07, GULL, 12)); ferdig(A, 'pech')

    ferdig(fot() + [plate([(.16, 2.1), (-.46, 1.2), (-.08, 1.24), (-.26, .62), (.5, 1.48), (.1, 1.45), (.5, 2.1)], .24, '#ffc21a', 1.12)], 'lyn')

    A = fot()  # bokormen
    for s in (-1, 1):
        for o in (K((s * .39, 0, 0), (.78, .1, 1.0), ROD, fas=.02), K((s * .37, -.09, 0), (.7, .12, .9), '#fffaf0', fas=.02), *[K((s * .37, -.158, .28 - j * .14), (.5, .01, .035), '#a9b3d6', fas=0) for j in range(5)]):
            o.data.transform(Matrix.Translation((0, .02, 1.14)) @ Matrix.Rotation(-.2, 4, 'X') @ Matrix.Rotation(-s * .32, 4, 'Z')); A.append(o)
    A.append(bane([(.05 * math.sin(u * 7), -.2 - .1 * math.sin(u * 3.1), .8 + .88 * u) for u in [q / 18 for q in range(19)]], lambda u: .13 + .018 * math.sin(u * 34), '#3fc466', 14)); A.append(Q((0, -.26, 1.76), .23, '#52d67a', seg=18))
    for s in (-1, 1): A += [Q((s * .1, -.44, 1.79), .075, '#ffffff', seg=12, s=(1, .5, 1)), Q((s * .1, -.482, 1.785), .034, '#171226', seg=8), flytt(L.ring((0, 0, 0), .1, .02, '#171226', n=18, k=5), (s * .105, -.47, 1.79)), bane([(s * .08, -.24, 1.96), (s * .13, -.24, 2.1)], .02, '#2b8f48', 6), Q((s * .13, -.24, 2.12), .045, GULL, seg=8)]
    A.append(bane([(-.08, -.46, 1.66), (0, -.48, 1.63), (.08, -.46, 1.66)], .018, '#171226', 6)); ferdig(A, 'bok')

    A = fot() + [flytt(L.ring((0, 0, 0), .15, .06, GULL, n=22, k=9, glod=1), (0, 0, 2.0)), R_((0, 0, 1.86), (0, 0, .74), .085, .1, GULL, 14, glod=1), R_((-.36, 0, 1.62), (.36, 0, 1.62), .075, .075, GULL, 12, glod=1), Q((-.38, 0, 1.62), .11, GULL, seg=12), Q((.38, 0, 1.62), .11, GULL, seg=12)]  # ankeret
    A.append(bane([(math.cos(a) * .66, 0, 1.36 + math.sin(a) * .6) for a in [math.pi + .08 + (math.pi - .16) * k / 20 for k in range(21)]], .095, GULL, 12))
    for s in (-1, 1): A.append(plate([(s * .66, 1.62), (s * .42, 1.3), (s * .88, 1.27)][::(1 if s < 0 else -1)], .2, GULL))
    ta = bane([(math.cos(a) * (.16 + .0 * a), math.sin(a) * .16, 1.75 - a * .062) for a in [k * .5 for k in range(29)]], .035, '#fff4e2', 7); A.append(ta); ferdig(A, 'bunn')

    me = drei([(0, -.09), (.46, -.09), (.54, -.05), (.56, 0), (.54, .05), (.46, .09), (.42, .05), (0, .05)], '#dfe7fa', 40, 1.08); me.data.transform(Matrix.Translation((0, 0, 1.2)) @ Matrix.Rotation(math.pi / 2, 4, 'X'))
    A = fot() + [me, bane([(-.17, -.1, 1.32), (-.13, -.1, 1.45), (0, -.1, 1.5), (.14, -.1, 1.44), (.15, -.1, 1.29), (0, -.1, 1.1), (-.17, -.1, .94), (0, -.1, .94), (.19, -.1, .94)], .055, '#2f4bb0', 9)]
    for s in (-1, 1): A.append(plate([(s * .08, 1.7), (s * .36, 2.12), (s * .02, 2.12), (-s * .16, 1.76)][::(1 if s > 0 else -1)], .06, ROD if s > 0 else '#f04a5e', 1, .01)); A[-1].data.transform(Matrix.Translation((0, .02 * s, 0)))
    ferdig(A, 'nesten')

    A = fot() + [R_((0, 0, .6), (0, 0, .86), .1, .1, '#7a4a20', 12)]  # midt på treet
    for z, r, h in ((.8, .62, .62), (1.16, .5, .56), (1.5, .37, .56)):
        m = 30; A.append(L.objekt('g', [(math.cos(k / m * math.tau) * r * (1 if k % 3 else .86), math.sin(k / m * math.tau) * r * (1 if k % 3 else .86), z - .05 * (k % 3 != 0)) for k in range(m)] + [(math.cos(k / m * math.tau) * r * .45, math.sin(k / m * math.tau) * r * .45, z + h * .5) for k in range(m)] + [(0, 0, z + h), (0, 0, z + .08)], [(k, (k + 1) % m, m + (k + 1) % m, m + k) for k in range(m)] + [(m + k, m + (k + 1) % m, 2 * m) for k in range(m)] + [((k + 1) % m, k, 2 * m + 1) for k in range(m)], '#23934f'))
    A += [stjerne((0, -.5, 1.3), .3, '#ffd21f', .1, 1.6)] + [Q((math.cos(a) * r, math.sin(a) * r, z), .06, f, seg=9, glod=1.3) for a, r, z, f in ((-2.3, .5, .92, ROD), (-.8, .5, .92, '#4fd0ff'), (-1.55, .55, .84, GULL), (-2.2, .32, 1.62, '#4fd0ff'), (-.9, .32, 1.62, ROD))]; ferdig(A, 'midt')

    A = fot() + [bane([(0, 0, .62), (.03, 0, .85), (-.02, .02, 1.05), (0, .03, 1.3)], .055, '#2b9c50', 9)]  # firkløveret
    for k in range(4):
        P = [(0, 0)] + [(16 * math.sin(t) ** 3 / 16 * .33, (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t) + 17) / 29 * .56) for t in [math.pi + (q + 1) * math.tau / 25 for q in range(24)]]
        o = plate([(x, z) for x, z in P[::-1]], .13, '#35c263', 1.12, .035); o.data.transform(Matrix.Translation((0, 0, 1.36)) @ Matrix.Rotation(math.pi / 4 + k * math.pi / 2, 4, 'Y') @ Matrix.Rotation(-.12, 4, 'X')); A.append(o)
    A.append(Q((0, -.08, 1.36), .09, GULL, seg=12, glod=1.3)); ferdig(A, 'flaks')

    for o in ut: o.hide_render = True
    for o in ut: o.hide_render = False; L.ao([o], .4, .75, samples=24); o.hide_render = True
    return ut
