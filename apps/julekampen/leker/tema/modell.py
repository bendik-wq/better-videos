"""Karusellen og de tolv temaene. Hver ting står på gulvet i origo, er rundt 2,2 høy og ser mot -y. Vinge og lokk er løse, så de kan røre på seg."""
import math, random
from mathutils import Vector, Matrix, noise
ROD, GULL, HVIT, KREM = '#cf1a32', '#ffc63a', '#ffffff', '#fff1d6'

def bygg(L):
    random.seed(7); V = Vector; TAU = math.tau
    def flytt(o, p=(0, 0, 0), r=0, akse='Z', s=1): o.data.transform(Matrix.Translation(p) @ Matrix.Rotation(r, 4, akse) @ Matrix.Scale(s, 4)); return o
    def alle(l, *a, **k): return [flytt(o, *a, **k) for o in l]
    def drei(prof, farge, n=32, p=(0, 0, 0), glod=1, f=None):
        """Dreier (radius, høyde) rundt den loddrette aksen. f(k, j) kan gi egen farge per rute."""
        ve = [(math.cos(k / n * TAU) * r, math.sin(k / n * TAU) * r, z) for r, z in prof for k in range(n)]
        fa = [(j * n + k, j * n + (k + 1) % n, (j + 1) * n + (k + 1) % n, (j + 1) * n + k) for j in range(len(prof) - 1) for k in range(n)]
        o = L.objekt('d', ve, fa, farge, glod); return flytt(o, p)
    def bane(P, r, farge, n=9, glod=1):
        P = [V(p) for p in P]; ve, fa, a = [], [], None
        for i, p in enumerate(P):
            t = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized()
            if a is None: a = t.orthogonal().normalized()
            a = (a - t * a.dot(t)).normalized(); b = t.cross(a); rr = r(i / (len(P) - 1)) if callable(r) else r
            ve += [p + (a * math.cos(k / n * TAU) + b * math.sin(k / n * TAU)) * rr for k in range(n)]
        for i in range(len(P) - 1): fa += [(i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k) for k in range(n)]
        return L.objekt('b', ve, fa + [tuple(range(n))[::-1], tuple((len(P) - 1) * n + k for k in range(n))], farge, glod)
    def plate(P, y0, y1, farge, fas=.03, glod=1):
        """En flat form i xz-planet med tykkelse fra y0 (foran) til y1."""
        n = len(P); o = L.objekt('p', [(x, y, z) for y in (y0, y1) for x, z in P], [tuple(range(n)), tuple(range(n, 2 * n))[::-1]] + [(k, k + n, (k + 1) % n + n, (k + 1) % n) for k in range(n)], glatt=False)
        L.bpy.context.view_layer.objects.active = o; bm = L.bmesh.new(); bm.from_mesh(o.data); L.bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free()
        if fas: L.endre(o, ('BEVEL', dict(width=fas, segments=2, limit_method='ANGLE')))
        return L.mal(o, farge, glod)
    def bue(cx, cz, r, a0, a1, m): return [(cx + math.cos(a0 + (a1 - a0) * k / m) * r, cz + math.sin(a0 + (a1 - a0) * k / m) * r) for k in range(m + 1)]
    def rundrekt(x0, z0, x1, z1, r, m=5): return bue(x1 - r, z0 + r, r, -math.pi / 2, 0, m) + bue(x1 - r, z1 - r, r, 0, math.pi / 2, m) + bue(x0 + r, z1 - r, r, math.pi / 2, math.pi, m) + bue(x0 + r, z0 + r, r, math.pi, 1.5 * math.pi, m)
    def stjerne(c, R, y, t, farge=GULL, glod=1.3, inn=.48, fas=.02): return plate([(c[0] + math.sin(q * math.pi / 5) * R * (1 if q % 2 == 0 else inn), c[1] + math.cos(q * math.pi / 5) * R * (1 if q % 2 == 0 else inn)) for q in range(10)], y - t, y + t, farge, fas, glod)
    def smelt(l, vox, farge, ratio, it=6): o = L.slaa(l, 's'); L.endre(o, ('REMESH', dict(mode='VOXEL', voxel_size=vox)), ('SMOOTH', dict(factor=.6, iterations=it)), ('DECIMATE', dict(ratio=ratio))); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); return L.mal(o, farge)
    ut = []; ferdig = lambda l, navn: ut.append(L.slaa(l, 'tema_' + navn))

    # --- Mat: rød emaljegryte med løst lokk ---
    R = [drei([(0, .05), (.95, .05), (1.08, .12), (1.14, .3), (1.14, 1.25), (1.2, 1.3), (1.2, 1.36), (1.06, 1.36), (1.04, 1.2), (1.02, .3), (0, .25)], ROD, 44), drei([(1.15, .62), (1.165, .64), (1.165, .82), (1.15, .84)], KREM, 44), drei([(1.03, 1.12), (0, 1.12)], '#e8872a', 32)]
    for s in (-1, 1): R.append(bane([(s * 1.1, -.3, 1.05), (s * 1.38, -.3, 1.1), (s * 1.5, -.16, 1.12), (s * 1.5, .16, 1.12), (s * 1.38, .3, 1.1), (s * 1.1, .3, 1.05)], .085, '#2a1a24'))
    for k in range(9): a = k * 2.4; r = .25 + .08 * k; R.append(L.kule((math.cos(a) * r, math.sin(a) * r, 1.12), .15, ['#ff9a2e', '#5cb84a', '#ffe08a'][k % 3], seg=8, s=(1, 1, .7)))
    ferdig(R, 'mat')
    ferdig([drei([(1.17, 0), (1.17, .06), (1.0, .2), (.6, .34), (.2, .4), (0, .41)], ROD, 44), drei([(1.19, -.03), (1.22, .01), (1.19, .06)], '#d9dcea', 44), drei([(.09, .38), (.09, .5), (.2, .54), (.22, .62), (.14, .7), (0, .72)], '#2a1a24', 20)], 'lokk')

    # --- Dyr: sommerfugl. Kroppen her, og én vinge som speiles og slår ---
    R = [bane([(0, 0, .35 + k * .17) for k in range(9)], lambda u: .05 + .13 * math.sin(math.pi * min(1, u * 1.25 + .05)) * (1 - .25 * u), '#3b2333', 12), L.kule((0, -.02, 1.86), .2, '#3b2333', seg=14)]
    for k in range(4): R.append(L.ring((0, 0, .55 + k * .17), .125 + .01 * k, .035, GULL, akse='Z', n=14, k=5))
    for s in (-1, 1): R += [L.kule((s * .11, -.15, 1.9), .07, '#ffffff', seg=8), L.kule((s * .12, -.21, 1.9), .038, '#120a14', seg=7), bane([(s * .07, 0, 2.0), (s * .16, -.02, 2.2), (s * .34, -.04, 2.38), (s * .5, -.06, 2.42)], .025, '#3b2333', 6), L.kule((s * .53, -.06, 2.42), .07, GULL, seg=8, glod=1.4)]
    ferdig(R, 'dyr')
    ovre = [(.06, 1.35), (.3, 1.75), (.75, 2.2), (1.25, 2.42), (1.62, 2.36), (1.72, 2.05), (1.6, 1.65), (1.35, 1.32), (.9, 1.12), (.4, 1.12)]; nedre = [(.06, 1.2), (.45, 1.14), (.95, 1.08), (1.28, .86), (1.32, .52), (1.12, .2), (.84, .12), (.62, .32), (.38, .66), (.16, .95)]
    def myk(P):
        n = len(P); Q = []
        for k in range(n):
            a, b, c, d = (P[(k + q) % n] for q in (-1, 0, 1, 2)); Q += [tuple(((2 * b[i]) + (c[i] - a[i]) * u + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * u * u + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * u ** 3) * .5 for i in (0, 1)) for u in (0, .33, .67)]
        return Q
    R = []
    for P, F in ((ovre, ('#ffd23a', '#ff9a1e', '#ff5e1a', '#25141f')), (nedre, ('#ffe27a', '#ff8ab8', '#e8408a', '#25141f'))):
        Q = myk(P); cx, cz = (sum(q[i] for q in Q) / len(Q) for i in (0, 1)); cx *= .8; ringer = [(0, .28, F[0]), (.28, .56, F[1]), (.56, .82, F[2]), (.82, 1, F[3])]
        for a, b, f in ringer:
            for y in (-.022, .022):
                n = len(Q); ve = [(cx + (x - cx) * s, y, cz + (z - cz) * s) for s in (max(a, .001), b) for x, z in Q]; fa = [(k, (k + 1) % n, (k + 1) % n + n, k + n) if y < 0 else (k, k + n, (k + 1) % n + n, (k + 1) % n) for k in range(n)]; R.append(L.objekt('v', ve, fa, f, 1.12 if b < 1 else 1))
        for k in range(4, len(Q) - 6, 3): x, z = cx + (Q[k][0] - cx) * .91, cz + (Q[k][1] - cz) * .91; R.append(L.kule((x, 0, z), .045, HVIT, seg=6, s=(1, .8, 1)))
    ferdig(R, 'vinge')

    # --- Sport: fotball av tolv femkanter og tjue sekskanter ---
    bm = L.bmesh.new(); L.bmesh.ops.create_icosphere(bm, subdivisions=1, radius=1); L.bmesh.ops.bevel(bm, geom=bm.verts[:], offset=100 / 3, offset_type='PERCENT', affect='VERTICES', segments=1, profile=.5); R = [L.kule((0, 0, 0), .975, '#5a566e', seg=28)]
    for fl in bm.faces:
        P = [v.co.copy() for v in fl.verts]; c = sum(P, V()) / len(P); kant = [P[i].lerp(P[(i + 1) % len(P)], u / 4) for i in range(len(P)) for u in range(4)]; n = len(kant); ve = [c.normalized() * 1.012]
        for s, h in ((.4, 1.012), (.75, 1.01), (.93, 1.0), (.965, .96)): ve += [c.lerp(p, s).normalized() * h for p in kant]
        fa = [(0, 1 + k, 1 + (k + 1) % n) for k in range(n)] + [(1 + j * n + k, 1 + (j + 1) * n + k, 1 + (j + 1) * n + (k + 1) % n, 1 + j * n + (k + 1) % n) for j in range(3) for k in range(n)]; R.append(L.objekt('f', ve, fa, '#1d1a2c' if len(P) == 5 else '#ffffff'))
    bm.free(); ferdig(alle(R, (0, 0, 1.12), .35, 'X', 1.1), 'sport')

    # --- Musikk: trompet ---
    G2 = '#ffb91f'; R = [bane([(-1.75 + .14 * k, 0, 1.55) for k in range(12)] + [(-.1 + .1 * k, 0, 1.55) for k in range(14)] + [(1.3 + .08 * k, 0, 1.55) for k in range(8)], lambda u: .075 + .62 * max(0, (u - .55) / .45) ** 3.4, G2, 26)]
    R[0].data.polygons[-1].select = False
    R += [L.ring((0, 0, 0), .69, .04, '#ffd978', akse='Z', n=30, k=6)]; flytt(R[-1], (0, 0, 0), math.pi / 2, 'Y'); flytt(R[-1], (1.86, 0, 1.55)); k_ = drei([(.02, 0), (.3, -.02), (.62, .03)], '#7a3d0a', 26); flytt(k_, (0, 0, 0), math.pi / 2, 'Y'); flytt(k_, (1.84, 0, 1.55)); R.append(k_)
    R += [bane([(1.0, 0, 1.52)] + [(1.0 + math.cos(a) * .36, .0, 1.16 + math.sin(a) * .36) for a in [math.pi / 2 - k * math.pi / 8 for k in range(9)]] + [(.6, 0, .8), (-.6, 0, .8)] + [(-.8 + math.cos(a) * .3, 0, 1.1 + math.sin(a) * .3) for a in [-math.pi / 2 - k * math.pi / 8 for k in range(5)]] + [(-1.1, 0, 1.4), (-1.1, 0, 1.55)], .072, G2, 10)]
    for k in range(3): x = -.22 + k * .3; R += [L.ror((x, 0, .72), (x, 0, 1.72), .125, .125, '#ffd257', 14), L.ror((x, 0, 1.72), (x, 0, 1.78), .14, .14, G2, 14), L.ror((x, 0, 1.78), (x, 0, 1.98), .04, .04, '#e8ecf6', 8), L.ror((x, 0, 1.96), (x, 0, 2.03), .11, .12, '#f7f3ff', 14), L.ror((x, 0, .64), (x, 0, .72), .1, .14, G2, 14)]
    m = drei([(.06, 0), (.07, .16), (.16, .3), (.17, .34), (.12, .33), (.03, .2)], '#e8ecf6', 16); flytt(m, (0, 0, 0), -math.pi / 2, 'Y'); R.append(flytt(m, (-1.72, 0, 1.55))); ferdig(alle(R, (-.08, 0, -.35), -.16, 'Y'), 'musikk')

    # --- Fortid: vikinghjelm uten horn, med rundt skjold bak ---
    S = '#aab4c8'; R = [drei([(.9, .62), (.9, .95), (.84, 1.3), (.66, 1.62), (.38, 1.84), (.08, 1.93), (0, 1.94)], S, 36), drei([(.93, .6), (.98, .64), (.98, .84), (.93, .88)], GULL, 36), L.kule((0, 0, 1.97), .11, GULL, seg=12)]
    for a in (0, math.pi / 2, math.pi, 1.5 * math.pi): R.append(bane([(math.cos(a - math.pi / 2) * r, math.sin(a - math.pi / 2) * r, z) for r, z in ((.95, .86), (.93, 1.0), (.87, 1.3), (.69, 1.64), (.4, 1.87), (.05, 1.97))], .06, GULL, 6))
    for k in range(20): a = k / 20 * TAU; R.append(L.kule((math.cos(a) * .985, math.sin(a) * .985, .74), .05, '#fff0b8', seg=6))
    for s in (-1, 1): R.append(flytt(L.ring((0, 0, 0), .3, .075, GULL, n=22, k=7), (s * .36, -.93, .55), s * .34))
    R += [bane([(0, -1.0, .78), (0, -1.09, .5), (0, -1.1, .22)], lambda u: .1 + .04 * u, GULL, 8)]
    mork = drei([(.86, .62), (.84, .2), (.7, .04), (0, .04)], '#4b4660', 36); R.append(mork)
    for j in range(4):
        for k in range(26): a = (k + j % 2 * .5) / 26 * TAU; R.append(flytt(L.ring((0, 0, 0), .1, .026, '#8a90a8', n=7, k=3), (math.cos(a) * .9, math.sin(a) * .9, .52 - j * .13), a + math.pi / 2)) if math.sin(a) < .25 else None
    for k in range(4):
        P = [(0, 1.15)] + bue(0, 1.15, 1.2, k * math.pi / 2, (k + 1) * math.pi / 2, 9); R.append(plate(P, .98, 1.08, ROD if k % 2 else KREM, 0))
    R += [flytt(L.ring((0, 0, 0), 1.2, .07, '#8a5a2c', n=44, k=6), (0, 1.03, 1.15))]; ferdig(R, 'fortid')

    # --- Kropp: hjerte med plaster ---
    R = []
    for s in (-1, 1):
        for k in range(9): u = k / 8; R.append(L.kule((s * .56 * (1 - u) ** .8, 0, 1.55 - 1.3 * u), .64 - .56 * u, ROD, seg=18, s=(1, .82, 1)))
    o = smelt([*R, L.kule((0, 0, 1.15), .6, ROD, seg=16, s=(1, .85, 1))], .055, '#e8203f', .3, 10); c0 = L.lin('#ee2344'); L.mal(o, '#ee2344', f=lambda co, c: [q * (.62 + .5 * min(1, max(0, co.z / 2))) for q in c0])
    def boyd(l):
        for q in l:
            for v in q.data.vertices: v.co.y += -.57 + .5 * v.co.x ** 2 + .16 * v.co.z ** 2
        return l
    pl = plate(rundrekt(-.52, -.17, .52, .17, .17, 5), -.05, .03, '#ffcf9e', .02); L.endre(pl, ('TRIANGULATE', {})); pute = plate(rundrekt(-.17, -.13, .17, .13, .03, 3), -.08, .0, '#fff0dc', .01); pr = [L.kule((s * x, -.06, z), .022, '#d99a62', seg=5) for s in (-1, 1) for x in (.27, .37) for z in (-.06, .06)]
    R = boyd([pl, pute, *pr]); ferdig([o, *alle(R, (.42, .03, 1.32), .55, 'Y')], 'kropp')

    # --- Verktøy: hammer foran et tannhjul ---
    tann = []
    for k in range(12): a = k / 12 * TAU; tann += [(math.cos(a + d) * r, math.sin(a + d) * r) for d, r in ((-.15, .78), (-.1, 1.0), (.1, 1.0), (.15, .78))]
    hj = plate(tann, .12, .42, '#4aa3ff', .035); navet = [flytt(L.ring((0, 0, 0), .46, .07, '#9ccbff', n=26, k=6), (0, .12, 0)), flytt(drei([(.0, 0), (.24, 0), (.26, .05), (.26, .34)], '#1c2c58', 22), (0, .06, 0), -math.pi / 2, 'X')]
    skaft = bane([(0, 0, -1.2), (0, 0, -1.0), (0, 0, -.5), (0, 0, .1), (0, 0, .75)], lambda u: [.13, .16, .13, .105, .1][round(u * 4)], '#d98f42', 14); grep = [L.ring((0, 0, -1.02 + k * .13), .155, .03, '#b0142c', akse='Z', n=16, k=5) for k in range(5)]
    hode = [L.endre(L.kasse((0, 0, .82), (.5, .34, .34), '#c9d2e4', fas=0), ('BEVEL', dict(width=.05, segments=2))), flytt(drei([(.0, .62), (.21, .62), (.24, .56), (.24, .42), (.15, .36), (.15, .2)], '#dfe6f4', 18), (0, 0, .82), -math.pi / 2, 'Y')]; L.mal(hode[0], '#c9d2e4')
    for s in (-1, 1): hode.append(bane([(.2, s * .07, .84), (.45, s * .09, .84), (.66, s * .11, .76), (.8, s * .13, .6)], lambda u: .13 * (1 - u * .75), '#dfe6f4', 8))
    ferdig([*alle([hj, *navet], (.35, .1, 1.05)), *alle([skaft, *grep, *hode], (-.1, -.14, 1.28), -.5, 'Y')], 'verktoy')

    # --- Rommet: rakett på en månebit ---
    R = [drei([(.3, .55), (.5, .62), (.6, 1.0), (.6, 1.45), (.5, 1.85)], HVIT, 28), drei([(.5, 1.85), (.36, 2.13), (.16, 2.36), (.05, 2.46), (0, 2.47)], ROD, 28), drei([(.515, 1.82), (.545, 1.86), (.515, 1.9)], GULL, 28), drei([(.27, .57), (.35, .38), (.31, .36), (.2, .5)], '#5b6078', 22), flytt(L.ring((0, 0, 0), .22, .055, GULL, n=24, k=7), (0, -.6, 1.45)), L.kule((0, -.5, 1.45), .21, '#58c8ff', glod=1.5, seg=16, s=(1, .6, 1)), drei([(.6, .9), (.62, .92), (.62, 1.0), (.6, 1.02)], ROD, 28)]
    for k in range(3): a = -math.pi / 2 + (k + .5) * TAU / 3; R.append(flytt(plate([(.45, .72), (.55, 1.1), (.86, .84), (.98, .3), (.8, .38)], -.05, .05, ROD, .025), r=a))
    m = L.kule((0, 0, -.62), 1.0, '#c9cfe0', seg=26, s=(1.15, 1.15, 1))
    for v in m.data.vertices:
        for c, r in ((V((-.6, -.7, .1)), .26), (V((.55, -.85, -.05)), .2), (V((.05, -1.0, -.25)), .16), (V((.8, -.1, .15)), .24)): d = (v.co - c).length / r; v.co.z -= .09 * max(0, 1 - d) - (.03 if 1 < d < 1.35 else 0)
        v.co.z = max(v.co.z, .02) if v.co.z > -.2 else .02
        v.co += V((0, 0, .03 * noise.noise(v.co * 4)))
    R.append(m); ferdig(R, 'rom')

    # --- Språk: snakkeboble med Å ---
    P = rundrekt(-1.15, .62, 1.15, 2.4, .42, 7); hale = [(-.1, .62), (-.75, .02), (-.62, .62)]; P = P[:0] + [(-.05, .62)] + [p for p in P if True][1:] ; P = [p for p in P if not (-.7 < p[0] < 0 and p[1] < .63)] ; P.append((-.62, .62)); P.append((-.8, .04)); P.append((-.1, .62)); R = [plate(P, -.2, .2, '#8a4be0', .07)]
    R += [plate(rundrekt(-1.0, .77, 1.0, 2.25, .32, 6), -.235, -.15, '#f4ecff', .02)]
    for s in (-1, 1): R.append(plate([(s * .1, 1.83), (s * -.1, 1.83), (s * .33, .93), (s * .55, .93)], -.31, -.22, ROD, .02))
    R += [plate([(-.33, 1.12), (.33, 1.12), (.27, 1.29), (-.27, 1.29)], -.3, -.22, ROD, .02), flytt(L.ring((0, 0, 0), .125, .05, ROD, n=20, k=6), (0, -.27, 2.0))]; ferdig(R, 'sprak')

    # --- Eventyr: oppslagsbok der et slott reiser seg fra sidene ---
    B = []
    for s in (-1, 1):
        side = [(s * x, z) for x, z in ((0, .1), (.35, .27), (.8, .3), (1.42, .2), (1.42, .06), (0, .0))]; B.append(plate(side if s > 0 else side[::-1], -.85, .85, '#fff6e0', .015)); om = [(s * 0, -.02), (s * 1.52, .02), (s * 1.52, .09), (s * 0, .05)]; B.append(plate(om, -.95, .95, '#1f5fae', .02))
        for k in range(4): B.append(L.kasse((s * .8, -.68 + .13 * k, .305), (.8, .035, .012), '#b9a88a', fas=0))
    def taarn(x, y, r, h, f, tak): return [L.ror((x, y, .2), (x, y, h), r, r * .94, f, 14), drei([(r * 1.35, h - .02), (r * 1.3, h + .03), (r * .5, h + r * 2.1), (0, h + r * 3.4)], tak, 14, (x, y, 0)), L.kule((x, y, h + r * 3.45), .05, GULL, seg=7, glod=1.5), *[L.kasse((x + math.cos(a) * r, y + math.sin(a) * r, h - .3), (.09, .09, .18), '#ffc04a', r=a, glod=2, fas=0) for a in (-1.57, -.8, -2.3)]]
    B += taarn(0, .2, .3, 1.75, '#ffe3ec', ROD) + taarn(-.62, .1, .23, 1.2, '#ffd6e2', '#7a4be0') + taarn(.62, .1, .23, 1.35, '#ffd6e2', '#7a4be0') + [L.kasse((0, .1, .62), (1.3, .4, .75), '#ffe9f0', fas=.03)]
    B += [L.kasse((x, -.1, 1.04), (.15, .1, .14), '#ffd6e2', fas=.01) for x in (-.42, -.2, .2, .42)] + [plate([(-.17, .3), (.17, .3)] + bue(0, .62, .17, 0, math.pi, 8), -.13, -.08, '#7a4020', .01), stjerne((.98, 1.95), .2, -.1, .04, glod=1.8), stjerne((-1.0, 1.7), .14, -.1, .035, glod=1.8), stjerne((-.62, 2.3), .1, -.1, .03, glod=1.8)]; ferdig(alle(B, (0, 0, .06), .12, 'X'), 'film')

    # --- Barn: bamse med sløyfe ---
    BR, LY = '#b8743a', '#f0cf9a'; kr = [L.kule((0, 0, .72), .66, BR, seg=20, s=(1, .85, 1)), L.kule((0, -.03, 1.62), .56, BR, seg=20, s=(1.06, .92, .95))]
    for s in (-1, 1): kr += [L.kule((s * .45, 0, 2.05), .22, BR, seg=14, s=(1, .6, 1)), bane([(s * .5, -.05, 1.08), (s * .72, -.25, .86), (s * .66, -.5, .66)], lambda u: .2 - .01 * u, BR, 12), L.kule((s * .66, -.5, .66), .19, BR, seg=12), bane([(s * .35, -.2, .3), (s * .55, -.6, .24), (s * .62, -.85, .26)], .25, BR, 12), L.kule((s * .62, -.88, .27), .26, BR, seg=14)]
    o = smelt(kr, .045, BR, .1, 5); c0 = L.lin(BR)
    for v in o.data.vertices: v.co += v.normal * .02 * noise.noise(v.co * 11)
    L.mal(o, BR, f=lambda co, c: [q * (.85 + .25 * co.z / 2 + .22 * noise.noise(co * 9)) for q in c0])
    R = [o, L.kule((0, -.46, 1.48), .26, LY, seg=16, s=(1.1, .7, .85)), L.kule((0, -.44, .72), .42, LY, seg=16, s=(1, .4, 1.05)), L.kule((0, -.65, 1.57), .09, '#2a1420', seg=10, s=(1.3, .8, .9)), bane([(x / 60, -.665 + .32 * (x / 60) ** 2, 1.385 + 2.6 * (x / 60) ** 2) for x in range(-9, 10)], .017, '#2a1420', 6), bane([(0, -.655, 1.53), (0, -.665, 1.385)], .015, '#2a1420', 6)]
    for s in (-1, 1): R += [L.kule((s * .21, -.48, 1.76), .075, '#1a0d14', seg=10), L.kule((s * .19, -.54, 1.79), .024, HVIT, seg=6, glod=1.5), L.kule((s * .45, -.12, 2.05), .13, LY, seg=10, s=(1, .4, 1)), L.kule((s * .62, -1.1, .3), .16, LY, seg=12, s=(1, .35, 1)), L.kule((s * .22, -.55, 1.14), .2, ROD, seg=12, s=(1.1, .45, .75))]
    R.append(L.kule((0, -.6, 1.14), .1, '#ff5a6a', seg=10)); ferdig(R, 'barn')

    # --- Hjem: lite rødt hus med lys i vinduene ---
    R = [L.kasse((0, .1, .75), (1.9, 1.5, 1.2), '#b8202e', fas=.02), L.kasse((0, .1, .12), (2.0, 1.6, .16), '#7d7a92', fas=.03), plate([(-.95, 1.34), (.95, 1.34), (0, 2.12)], -.63, .83, '#b8202e', 0)]
    for z in [.35 + .16 * k for k in range(7)]: R.append(L.kasse((0, -.655, z), (1.88, .02, .025), '#8c1222', fas=0))
    for s in (-1, 1):
        R += [L.kasse((s * .95, -.62, .76), (.13, .13, 1.2), HVIT, fas=.01)]; t = L.kasse((0, 0, 0), (1.5, 1.86, .13), '#4b3c5c', fas=.02); flytt(t, (s * .56, .1, 1.72), s * .69, 'Y'); R.append(t); t = L.kasse((0, 0, 0), (1.42, 1.94, .12), HVIT, fas=.05); flytt(t, (s * .57, .1, 1.82), s * .69, 'Y'); R.append(t)
        R += [L.kasse((s * .56, -.67, .86), (.46, .06, .5), HVIT, fas=.01), L.kasse((s * .56, -.69, .86), (.36, .05, .4), '#ffbf4a', glod=2.1, fas=0), L.kasse((s * .56, -.72, .86), (.035, .03, .42), HVIT, fas=0), L.kasse((s * .56, -.72, .86), (.38, .03, .035), HVIT, fas=0)]
    R += [L.kasse((0, -.67, .6), (.42, .08, .82), '#1f6a4a', fas=.02), L.kule((.13, -.73, .58), .035, GULL, seg=7), flytt(L.ring((0, 0, 0), .12, .045, '#2f8a4a', n=16, k=6, f=lambda a, t: 1 + .25 * math.sin(a * 9)), (0, -.74, .82)), L.kasse((0, -.85, .12), (.6, .4, .12), '#a7a3bc', fas=.03), L.kule((0, -.66, 1.6), .13, '#ffbf4a', glod=2.1, seg=12, s=(1, .3, 1)), L.kasse((.55, .3, 2.05), (.28, .28, .7), '#8f5a4c', fas=.03), L.kasse((.55, .3, 2.43), (.36, .36, .1), HVIT, fas=.04)]
    ferdig(R, 'hjem')

    # --- Karusellen: gulv, tak og midtsøyle. Alt dreier sammen ---
    n = 48; R = [drei([(7.7, 0), (7.75, .1), (7.75, .3), (7.5, .34)], ROD, 72), drei([(7.5, .34), (7.5, .55), (7.42, .6)], GULL, 72)]
    for r0, r1, f in ((7.42, 5.0, '#f7e2bd'), (5.0, 4.6, GULL), (4.6, 0, '#a81430')): R.append(drei([(r0, .6), (r1, .6)], f, 72))
    R += [L.kule((math.cos(k / n * TAU) * 7.77, math.sin(k / n * TAU) * 7.77, .2), .1, '#fff0b0', glod=3 if k % 2 else 2.2, seg=5) for k in range(n)]
    R.append(drei([(1.9, .6), (2.0, .8), (1.7, .95), (1.62, 1.1), (1.62, 5.6), (1.9, 5.8), (2.3, 6.1)], '#f7e2bd', 24))
    for k in range(12): a = (k + .5) / 12 * TAU; R += [flytt(plate(rundrekt(-.31, 1.5, .31, 5.1, .28, 5), -.05, .05, '#2f6fd6' if k % 2 else ROD, 0), (math.cos(a) * 1.64, math.sin(a) * 1.64, 0), a + math.pi / 2), flytt(stjerne((0, 3.3), .24, -.07, .03, glod=1.6, fas=0), (math.cos(a) * 1.64, math.sin(a) * 1.64, 0), a + math.pi / 2)]
    for k in range(12): # tvinnede gullstenger
        a = (k + .5) / 12 * TAU; x, y = math.cos(a) * 4.8, math.sin(a) * 4.8; R += [bane([(x, y, .6 + j * .36) for j in (0, 16)], .09, GULL, 7)] + [L.kule((x, y, z), .17, '#ffe9a8', seg=8) for z in (.75, 5.9)]
    ferdig(R, 'gulv')
    R = []; m = 24
    for k in range(m):
        a0, a1 = k / m * TAU, (k + 1) / m * TAU; f = ROD if k % 2 else KREM; prof = [(8.2, 6.0), (6.2, 6.75), (4.0, 7.35), (1.8, 8.1), (.5, 9.0)]; N = 3; ve, fa = [], []
        for r, z in prof:
            for j in range(N + 1): u = j / N; a = a0 + (a1 - a0) * u; b = 1 + .02 * math.sin(math.pi * u); ve.append((math.cos(a) * r, math.sin(a) * r, z * b))
        fa = [(i * (N + 1) + j, i * (N + 1) + j + 1, (i + 1) * (N + 1) + j + 1, (i + 1) * (N + 1) + j) for i in range(4) for j in range(N)]; R.append(L.objekt('t', ve, fa, f)); 
        ve = [(math.cos(a0 + (a1 - a0) * j / 6) * 8.22, math.sin(a0 + (a1 - a0) * j / 6) * 8.22, 6.05 - (0 if i else .35 + .38 * math.sin(math.pi * j / 6))) for i in (0, 1) for j in range(7)]; R.append(L.endre(L.objekt('k', ve, [(j, j + 1, j + 8, j + 7) for j in range(6)], KREM if k % 2 else ROD), ('SOLIDIFY', dict(thickness=.08)))); L.mal(R[-1], KREM if k % 2 else ROD)
        a = (a0 + a1) / 2; R.append(L.kule((math.cos(a) * 8.3, math.sin(a) * 8.3, 5.28), .13, GULL, glod=1.5, seg=7)); R += [L.kule((math.cos(q) * 8.33, math.sin(q) * 8.33, 6.08), .12, '#fff0b0', glod=3, seg=6) for q in (a0, a)]
    R += [L.ring((0, 0, 6.08), 8.2, .13, GULL, akse='Z', n=72, k=6), drei([(8.1, 5.95), (4.9, 6.0), (2.2, 6.05)], '#7a1230', 48), L.kule((0, 0, 9.1), .5, GULL, seg=16), flytt(stjerne((0, 10.1), .85, 0, .13, glod=1.9), (0, 0, 0))]
    ferdig(R, 'tak')
    ferdig([drei([(1.05, 0), (1.05, .1), (.92, .16), (.86, .3), (.92, .42), (1.0, .46), (1.0, .52), (0, .52)], ROD, 32), L.ring((0, 0, .47), 1.0, .06, GULL, akse='Z', n=36, k=6), L.ring((0, 0, .12), 1.04, .05, GULL, akse='Z', n=36, k=6)], 'sokkel')
    # Gullramma rundt lerretet: 6 bred og 4 høy inni
    RR = [bane([(x, 0, z) for x, z in [*bue(2.95, -1.95, .12, -math.pi / 2, 0, 3), *bue(2.95, 1.95, .12, 0, math.pi / 2, 3), *bue(-2.95, 1.95, .12, math.pi / 2, math.pi, 3), *bue(-2.95, -1.95, .12, math.pi, 1.5 * math.pi, 3), (2.95, -2.07)]], .13, GULL, 10), plate(rundrekt(-3, -2, 3, 2, .1, 2), .06, .14, '#5a2030', 0), stjerne((0, 2.22), .36, -.1, .07, glod=1.5)]
    for x in (-3.02, 3.02):
        for z in (-2.02, 2.02): RR.append(L.kule((x, -.02, z), .22, '#ffd766', seg=12))
    ferdig(RR, 'ramme')
    for o in ut: o.hide_render = True
    for o in ut: o.hide_render = False; L.ao([o], 1.2 if o.name in ('tema_gulv', 'tema_tak') else .45, .75, samples=24); o.hide_render = True
    return ut
