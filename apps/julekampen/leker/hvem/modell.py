"""Rekvisittene til Hvem av oss?: amfiet i tre med granbar og lysende hjerter, den runde scenen, søylen med puta og krona, kongekappa, pekevottene, lyktestolpen og klemhjertet.
Blender har z opp, og kameraet ser fra -y. Amfiet har sentrum i origo og åpner seg mot kameraet: vinkel 0 er rett bak."""
import math, random
from mathutils import Vector, Matrix, noise
GULL, ROD, BLAA, GRONN = '#ffbf30', '#b8122e', '#233f9c', '#1c6a48'
TRE = ['#8f5a34', '#7d4a29', '#9a6238', '#865230', '#74432a']
SX, VM = 1.15, 1.34                       # hvor mye amfiet er strukket sidelengs, og halve buen i radianer
R0, DYBDE, H = 5.0, 1.75, (1.0, 2.1, 3.2)  # de samme tallene står i scene.js

def bygg(L):
    random.seed(12); V, K, Q, R_ = Vector, L.kasse, L.kule, L.ror; ut = []
    def ferdig(obs, navn): o = L.slaa(obs, 'hvem_' + navn); ut.append(o); return o
    def flytt(o, p=(0, 0, 0), r=0, akse='Z', s=1): o.data.transform(Matrix.Translation(p) @ Matrix.Rotation(r, 4, akse) @ Matrix.Scale(s, 4)); return o
    def drei(P, farge, n=32, glod=1, f=None, glatt=True):  # dreid form: P = [(radius, høyde)]
        ve = [(math.cos(k / n * math.tau) * r * (f(k / n * math.tau, j) if f else 1), math.sin(k / n * math.tau) * r * (f(k / n * math.tau, j) if f else 1), z) for j, (r, z) in enumerate(P) for k in range(n)]
        return L.objekt('d', ve, [(j * n + k, j * n + (k + 1) % n, (j + 1) * n + (k + 1) % n, (j + 1) * n + k) for j in range(len(P) - 1) for k in range(n)], farge, glod, glatt)
    def bane(P, r, farge, n=8, glod=1, f=None):  # rør langs en kurve. r kan være en funksjon av u, og f lager buler rundt
        P = [V(p) for p in P]; ve, fa, m = [], [], len(P)
        for i, p in enumerate(P):
            q = (P[min(m - 1, i + 1)] - P[max(0, i - 1)]).to_track_quat('Z', 'Y'); rr = r(i / (m - 1)) if callable(r) else r
            ve += [p + q @ V((math.cos(k / n * math.tau) * rr * (f(i, k) if f else 1), math.sin(k / n * math.tau) * rr * (f(i, k) if f else 1), 0)) for k in range(n)]
        for i in range(m - 1): fa += [(i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k) for k in range(n)]
        return L.objekt('b', ve, fa + [tuple(range(n))[::-1], tuple((m - 1) * n + k for k in range(n))], farge, glod)
    def myk(obs, vox, polys, farge, f=None, glatt=7):  # smelter flere former til én myk
        o = L.slaa(obs, 'm'); L.endre(o, ('REMESH', dict(mode='VOXEL', voxel_size=vox)), ('SMOOTH', dict(factor=.6, iterations=glatt))); L.endre(o, ('DECIMATE', dict(ratio=min(1, polys / max(1, len(o.data.polygons) * 2)))))
        o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); return L.mal(o, farge, f=f)
    def granbar(P, r=.15, n=7): return L.mal(bane(P, r, GRONN, n, f=lambda i, k: 1 + .42 * math.sin(i * 2.4 + k * 2.7) * (1 if k % 2 else -.6)), GRONN, f=lambda co, c: [q * (.75 + .7 * abs(noise.noise(co * 6))) for q in c])
    def flat(form, p, farge, glod=1, tykk=.03, s=1):  # flat figur mot kameraet
        n = len(form); ve = [(x * s, -tykk, z * s) for x, z in form] + [(x * s, 0, z * s) for x, z in form] + [(0, -tykk * 1.6, 0)]
        o = L.objekt('f', ve, [(2 * n, (k + 1) % n, k) for k in range(n)][::1] + [(k, (k + 1) % n, n + (k + 1) % n, n + k) for k in range(n)], farge, glod, False); L.endre(o, ('TRIANGULATE', {})); o.data.transform(Matrix.Translation(p)); return o
    hjerte = [(.5 * math.sin(t) ** 3, .42 * (.8125 * math.cos(t) - .3125 * math.cos(2 * t) - .125 * math.cos(3 * t) - .0625 * math.cos(4 * t)) + .02) for t in [k / 22 * math.tau for k in range(22)]]
    stjern = [(math.sin(q * math.pi / 5) * (.5 if q % 2 == 0 else .22), math.cos(q * math.pi / 5) * (.5 if q % 2 == 0 else .22)) for q in range(10)]
    selbu = [(math.sin(q * math.pi / 8) * r, math.cos(q * math.pi / 8) * r) for q in range(16) for r in [(.5 if q % 4 == 0 else .46) if q % 2 == 0 else .2]]

    # --- Amfiet: ett objekt for hvert trinn. Sitteplankene følger buen, og fronten er stående bord med lysende hjerter og stjerner ---
    def pol(v, r, z): return V((math.sin(v) * r * SX, math.cos(v) * r, z))
    def buet(v0, v1, r0, r1, z0, z1, farge, n, fas=.035):  # planke som følger buen, med avrundede kanter
        T_ = [(r0 + fas, z0), (r1 - fas, z0), (r1, z0 + fas), (r1, z1 - fas), (r1 - fas, z1), (r0 + fas, z1), (r0, z1 - fas), (r0, z0 + fas)]; m = len(T_)
        ve = [pol(v0 + (v1 - v0) * i / n, r, z) for i in range(n + 1) for r, z in T_]
        fa = [(i * m + k, i * m + (k + 1) % m, (i + 1) * m + (k + 1) % m, (i + 1) * m + k)[::-1] for i in range(n) for k in range(m)] + [tuple(range(m)), tuple(n * m + k for k in range(m))[::-1]]
        return L.objekt('p', ve, fa, farge, glatt=False)
    def bord(v0, v1, r0, r1, z0, z1, farge, fas=.03):
        o = L.objekt('q', [pol(v, r, z) for v in (v0, v1) for r in (r0, r1) for z in (z0, z1)], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], farge, glatt=False)
        return L.endre(o, ('BEVEL', dict(width=fas, segments=1)))
    def lys_(c, k): return tuple(min(1, q * k) for q in L.lin(c))
    for t, h in enumerate(H):
        r0 = R0 + t * DYBDE; r1 = r0 + DYBDE + .1; bunn = H[t - 1] - .05 if t else 0; O = []
        for j in range(4):  # fire planker i dybden, skjøtet på forskjellige steder
            a, b = r0 - .1 + j * (DYBDE + .2) / 4, r0 - .1 + (j + 1) * (DYBDE + .2) / 4 - .035; kutt = [-VM] + [-VM + 2 * VM * (q + 1 + (j % 2) * .5) / 5 for q in range(4)] + [VM]
            for q in range(5): O.append(buet(kutt[q] + .004, kutt[q + 1] - .004, a, b, h - .13, h + random.uniform(-.012, .012), lys_(TRE[(q * 2 + j * 3 + t) % 5], 1.12), 6))
        n = int(24 + t * 6)
        for q in range(n):
            a, b = -VM + 2 * VM * q / n, -VM + 2 * VM * (q + 1) / n; O.append(bord(a + .003, b - .003, r0 + .02, r0 + .13, bunn, h - .12, lys_(TRE[(q * 3 + t) % 5], .86 + .1 * (q % 2))))
            if q % 3 == 1:
                f = flat(hjerte if (q // 3 + t) % 2 else stjern, (0, 0, 0), '#ffa630', 2.5, .03, .46 if (q // 3 + t) % 2 else .52); v = (a + b) / 2; f.data.transform(Matrix.Translation(pol(v, r0 + .015, (bunn + h) / 2 - .02 - (.05 if t else 0))) @ Matrix.Rotation(-math.atan2(math.sin(v) * SX, math.cos(v) * 1), 4, 'Z')); O.append(f)
        O.append(buet(-VM - .01, VM + .01, r0 - .2, r0 - .06, h - .16, h + .035, GULL, 36, .045))  # messinglist på kanten
        ant = 9 + t * 2  # granbar i buer med sløyfer
        for q in range(ant):
            a, b = -VM + 2 * VM * q / ant, -VM + 2 * VM * (q + 1) / ant; O.append(granbar([pol(a + (b - a) * u / 12, r0 - .22 - .05 * math.sin(u / 12 * math.pi), h - .13 - .34 * math.sin(u / 12 * math.pi)) for u in range(13)], .115, 6))
            for u in (3, 6.5, 9.5): O.append(Q(pol(a + (b - a) * u / 12, r0 - .33, h - .13 - .34 * math.sin(u / 12 * math.pi) + .03), .05, '#e01f36', seg=6, glod=1.15))
        for s in (-1, 1):  # gavlene: stående bord, og en stolpe med gullkule og snø på toppen
            v = s * (VM + .012); e = V((math.cos(v) * SX, -math.sin(v) * 1, 0)).normalized() * s * .06
            for q in range(5):
                a, b = r0 + q * DYBDE / 5 + .02, r0 + (q + 1) * DYBDE / 5 - .01; p, d = pol(v, a, 0) + e, pol(v, b, 0) + e; m = (p + d) / 2; O.append(K((m.x, m.y, h / 2 - .06), ((d - p).length, .1, h - .12), lys_(TRE[(q * 2 + t) % 5], .8), r=math.atan2(d.y - p.y, d.x - p.x), fas=.02))
            p = pol(v, r0 - .1, 0) + e; O += [K((p.x, p.y, (h + .45) / 2), (.34, .34, h + .45), TRE[1], fas=.05), K((p.x, p.y, h + .47), (.44, .44, .1), GULL, fas=.03), Q((p.x, p.y, h + .68), .19, GULL, seg=16), Q((p.x, p.y, h + .82), .17, '#f4f8ff', seg=10, s=(1.05, 1.05, .5))]
        if t == 2:  # rekkverket øverst, med granbar og snø
            rr = r1 - .12; O += [buet(-VM, VM, rr - .1, rr + .1, h + .98, h + 1.12, TRE[0], 40), L.mal(bane([pol(-VM + 2 * VM * u / 40, rr, h + 1.15) for u in range(41)], .13, '#f4f8ff', 7, f=lambda i, k: 1 + .16 * math.sin(i * 1.9 + k)), '#f4f8ff')]
            for q in range(17): v = -VM + 2 * VM * q / 16; p = pol(v, rr, 0); O.append(R_((p.x, p.y, h), (p.x, p.y, h + 1.0), .075, .06, TRE[1], 8))
            for q in range(12): a, b = -VM + 2 * VM * q / 12, -VM + 2 * VM * (q + 1) / 12; O.append(granbar([pol(a + (b - a) * u / 10, rr - .16, h + 1.03 - .36 * math.sin(u / 10 * math.pi)) for u in range(11)], .12, 6))
        ferdig(O, f'trinn{t}')

    # --- Den runde scenen: planker, messingkant, rød filt med åttebladsrose i gull ---
    O, R1 = [], 2.8; bredde = .4
    for q in range(14):
        a, b = -R1 + q * bredde, min(R1 - .001, -R1 + (q + 1) * bredde) - .02; xs = [a + (b - a) * u / 5 for u in range(6)]; y = lambda x: math.sqrt(max(0, (R1 - .02) ** 2 - x * x)); P = [(x, -y(x)) for x in xs] + [(x, y(x)) for x in xs[::-1]]; n = len(P)
        O.append(L.endre(L.objekt('pl', [(x, w, z) for z in (.14, .26 + .008 * (q % 3)) for x, w in P], [tuple(range(n))[::-1], tuple(n + k for k in range(n))] + [(k, (k + 1) % n, n + (k + 1) % n, n + k) for k in range(n)], lys_(TRE[q * 3 % 5], 1.15), glatt=False), ('BEVEL', dict(width=.012, segments=1)), ('TRIANGULATE', {})))
    O += [drei([(2.86, 0), (2.86, .16)], '#7a1022', 64), L.ring((0, 0, .2), 2.86, .1, GULL, akse='Z', n=72, k=8), L.ring((0, 0, .03), 2.92, .06, GULL, akse='Z', n=72, k=6), drei([(1.98, .27), (1.98, .315), (1.93, .335), (0, .335)], '#a80f2a', 64), L.ring((0, 0, .335), 1.84, .035, GULL, akse='Z', n=64, k=6)]
    for q in range(16): a = q / 16 * math.tau; O.append(L.objekt('ro', [(math.cos(a) * 1.05, math.sin(a) * 1.05, .34), (math.cos(a - .13) * 1.32, math.sin(a - .13) * 1.32, .345), (math.cos(a) * (1.72 if q % 2 == 0 else 1.55), math.sin(a) * (1.72 if q % 2 == 0 else 1.55), .345), (math.cos(a + .13) * 1.32, math.sin(a + .13) * 1.32, .345), (math.cos(a) * 1.34, math.sin(a) * 1.34, .375)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], GULL if q % 2 == 0 else '#f0d9b0', glatt=False))
    ferdig(O, 'scene')
    # Løperen fra scenen og ut mot stua
    m, n = 40, 8; ve = [((j / n - .5) * 1.8, -2.7 - i / m * 11, .05 + .025 * math.sin(i * .9) + .02 * math.sin(j * 2.1 + i)) for i in range(m + 1) for j in range(n + 1)]; W = n + 1
    o = L.objekt('lo', ve, [(i * W + j, (i + 1) * W + j, (i + 1) * W + j + 1, i * W + j + 1) for i in range(m) for j in range(n)]); gl, ro = L.lin(GULL), L.lin('#a80f2a'); L.mal(o, ROD, f=lambda co, c: gl if .62 < abs(co.x) < .8 else ro); ferdig([o], 'loper')

    # --- Søylen: riflet og kongeblå, med gullringer, granbar og små stjerner. 0,95 høy, topp i radius 0,95 ---
    prof = [(.98, 0), (1.0, .05), (.98, .14), (.86, .2), (.74, .28), (.7, .36), (.7, .62), (.76, .7), (.9, .76)]
    O = [L.mal(drei(prof, BLAA, 72, f=lambda a, j: 1 + (.035 * math.sin(a * 24) if 4 <= j <= 6 else 0)), BLAA, f=lambda co, c: [q * (1 + .35 * math.sin(math.atan2(co.y, co.x) * 24)) if .26 < co.z < .68 else q for q in c]), drei([(.9, .76), (.98, .79), (1.0, .85), (.98, .92), (.93, .95), (0, .95)], '#2c4cb4', 64)]
    for r, z, t in ((1.0, .05, .045), (.86, .2, .04), (.72, .34, .035), (.74, .67, .035), (1.0, .855, .05)): O.append(L.ring((0, 0, z), r, t, GULL, akse='Z', n=48, k=6))
    O.append(granbar([(math.cos(a) * .94, math.sin(a) * .94, .7 + .1 * math.cos(a * 6)) for a in [k / 60 * math.tau for k in range(61)]], .095, 6))
    for q in range(6): a = (q + .5) / 6 * math.tau - math.pi / 2; O.append(Q((math.cos(a) * 1.02, math.sin(a) * 1.02, .62), .08, '#e01f36', seg=12, glod=1.15))
    for o in L.sloyfe(0, 0, 0, .42, '#c4142f'): o.data.transform(Matrix.Translation((0, -1.05, .76)) @ Matrix.Rotation(math.pi / 2 - .1, 4, 'X')); O.append(o)
    ferdig(O, 'soyle')

    # --- Puta: tykk fløyel med gullsnor og dusker. Toppen er 0,3 over søylen, med en grop til krona ---
    n = 22; ve, fa = [], []
    for sg in (1, -1):
        for i in range(n + 1):
            for j in range(n + 1):
                x, y = i / n * 2 - 1, j / n * 2 - 1; t = (max(0, 1 - x ** 4) * max(0, 1 - y ** 4)) ** .55; r = math.hypot(x, y); dra = 1 + .1 * (abs(x) * abs(y)) ** 2 - .05 * (1 - abs(x) ** 2) * abs(y) ** 3 - .05 * (1 - abs(y) ** 2) * abs(x) ** 3
                ve.append((x * .66 * dra, y * .66 * dra, .17 + sg * (.155 * t - (.05 * math.exp(-r * r * 9) if sg > 0 else 0) + .008 * math.sin(math.atan2(y, x) * 14) * r * t)))
    W = n + 1; fa = [(i * W + j, (i + 1) * W + j, (i + 1) * W + j + 1, i * W + j + 1) for i in range(n) for j in range(n)] + [tuple(W * W + q for q in (i * W + j, i * W + j + 1, (i + 1) * W + j + 1, (i + 1) * W + j)) for i in range(n) for j in range(n)]
    pt = L.mal(L.objekt('pu', ve, fa), '#c0122f', f=lambda co, c: [q * (.82 + .3 * min(1, max(0, (co.z - .1) / .2))) for q in c]); kant = [(i / n * 2 - 1, -1) for i in range(n)] + [(1, i / n * 2 - 1) for i in range(n)] + [(1 - i / n * 2, 1) for i in range(n)] + [(-1, 1 - i / n * 2) for i in range(n + 1)]
    def ut_(x, y): d = 1 + .1 * (abs(x) * abs(y)) ** 2 - .05 * (1 - abs(x) ** 2) * abs(y) ** 3 - .05 * (1 - abs(y) ** 2) * abs(x) ** 3; return (x * .67 * d, y * .67 * d, .17)
    O = [pt, bane([ut_(x, y) for x, y in kant], .032, GULL, 7, f=lambda i, k: 1 + .16 * math.sin(i * 2.1 + k * 1.6)), Q((0, 0, .27), .05, GULL, seg=12, s=(1, 1, .5))]
    for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1)): p = V(ut_(x, y)) * 1.0; d = V((x, y, 0)).normalized(); O += [Q(p + d * .06, .062, GULL, seg=10), drei([(.03, 0), (.055, -.03), (.05, -.06), (.085, -.24), (.075, -.27), (0, -.26)], GULL, 12, f=lambda a, j: 1 + .12 * math.sin(a * 6))]; flytt(O[-1], p + d * .09 + V((0, 0, .0)))
    ferdig(O, 'pute')

    # --- Krona. Bunnen er i z=0, indre radius 0,37, spissene når 0,62 ---
    n, S_ = 8, 12; N = n * S_; J = 6; ve = []
    def spiss(a): u = abs(((a * n / math.tau) % 1) * 2 - 1); return .2 + .33 * (1 - u) ** 1.7 + .05 * math.exp(-((1 - u) ** 2) * 30)  # høyden på gullet ved vinkelen a, topp midt på hver spiss
    for j in range(J):
        for k in range(N): a = k / N * math.tau; z = .06 + (spiss(a) - .06) * j / (J - 1); r = .395 + .11 * z + .16 * max(0, z - .2) ** 1.6; ve.append((math.cos(a) * r, math.sin(a) * r, z))
    g = L.objekt('kr', ve, [(j * N + k, j * N + (k + 1) % N, (j + 1) * N + (k + 1) % N, (j + 1) * N + k) for j in range(J - 1) for k in range(N)], GULL); L.endre(g, ('SOLIDIFY', dict(thickness=.032, offset=-1)), ('BEVEL', dict(width=.008, segments=1, limit_method='ANGLE'))); L.mal(g, GULL); O = [g]
    hermelin = lambda a, t: 1 + .1 * math.sin(a * 23) * math.cos(t * 3); O.append(L.ring((0, 0, .055), .43, .075, '#fbf6ee', akse='Z', n=44, k=9, f=hermelin))
    for q in range(11): a = q / 11 * math.tau + .2; O.append(Q((math.cos(a) * .5, math.sin(a) * .5, .05 + .02 * (q % 2)), .022, '#0d0a14', seg=6, s=(1, 1, 1.7)))
    for z, t in ((.135, .018), (.235, .015)): O.append(L.ring((0, 0, z), .422 + (z - .135) * .13, t, GULL, akse='Z', n=48, k=5))
    ST = ['#ff1f3d', '#1fae66', '#2f6bff']
    for q in range(n):
        a = (q + .5) / n * math.tau; d = V((math.cos(a), math.sin(a), 0)); h = spiss(a); rt = .395 + .11 * h + .16 * max(0, h - .2) ** 1.6; f = ST[q % 2 * 2]
        O += [Q(d * (rt - .012) + V((0, 0, h + .045)), .058, GULL, seg=14), Q(d * (rt + .036) + V((0, 0, h + .06)), .02, '#fff6e0', seg=6)]  # gullkule på hver spiss
        def stein(p, r, farge, s=(1, 1, 1)): o = Q((0, 0, 0), r, farge, seg=10, glod=1.2, s=(.55, s[1], s[2])); o.data.transform(Matrix.Translation(p) @ Matrix.Rotation(a, 4, 'Z')); return o
        O += [stein(d * .438 + V((0, 0, .185)), .05, f, (1, 1.25, .85)), stein(d * (.45) + V((0, 0, .33)), .042, ST[(q % 2) * 2 ^ 2], (1, .8, 1.35))]
        a = q / n * math.tau; d = V((math.cos(a), math.sin(a), 0)); O.append(stein(d * .436 + V((0, 0, .185)), .036, '#fff4e4')); O.append(Q(d * .436 + V((0, 0, .262)), .026, GULL, seg=8))
    O.append(L.mal(drei([(.385, .07), (.395, .2), (.385, .27), (.33, .31), (.2, .32), (0, .29)], '#a30d2a', 40, f=lambda a, j: 1 + (.03 * math.sin(a * 12) if 1 < j < 5 else 0)), '#a30d2a'))  # fløyelsfôr
    ferdig(O, 'krone')

    # --- Kongekappa: hermelinskjerf rundt halsen med to ender foran, gullspenne med rubin, og rød fløyel bak. Origo er ved figurens føtter ---
    n, m = 34, 10; ve = []
    for j in range(m + 1):
        u = j / m; z = .8 - .74 * u - .02 * math.sin(u * 3); r = .4 + .30 * u ** .8 + .05 * u * u
        for i in range(n + 1): a = math.radians(-22 + 224 * i / n); f = 1 + (.012 + .05 * u) * math.sin(a * 11 + .5); ve.append((math.cos(a) * r * f * 1.02, math.sin(a) * r * f * .98 + .02, z + .02 * math.cos(a * 11) * u))
    W = n + 1; kp = L.objekt('ka', ve, [(j * W + i, (j + 1) * W + i, (j + 1) * W + i + 1, j * W + i + 1) for j in range(m) for i in range(n)][::1]); L.endre(kp, ('SOLIDIFY', dict(thickness=.035, offset=0)))
    ro, mo = L.lin('#b3102c'), L.lin('#7a0a1e'); L.mal(kp, ROD, f=lambda co, c: [p * w + q * (1 - w) for p, q, w in zip(ro, mo, [.5 + .5 * math.sin(math.atan2(co.y, co.x) * 11 + .5)] * 3)])
    def pels(P, r, n=9): return bane(P, r, '#fbf6ee', n, f=lambda i, k: 1 + .13 * math.sin(i * 2.3 + k * 2.9))
    def kapp(i, j): return V(ve[j * W + i])
    O = [kp, pels([kapp(i, m) + V((0, 0, .02)) for i in range(0, n + 1)], .065), *[pels([kapp(i, j) for j in range(0, m + 1)], .055, 8) for i in (0, n)]]
    O.append(pels([(math.cos(a) * .405, math.sin(a) * .38, .81 + .03 * math.sin(a)) for a in [math.radians(-90 + k * 10) for k in range(37)]], .115, 11))
    for s in (-1, 1): O.append(pels([(s * .06, -.41, .78), (s * .12, -.47, .66), (s * .15, -.5, .52), (s * .17, -.5, .38)], lambda u: .1 + .015 * math.sin(u * 3), 10))
    for q in range(13): a = math.radians(-90 + (q + .5) * 27.7); O.append(Q((math.cos(a) * .52, math.sin(a) * .49, .82 + .03 * math.sin(q * 2.4)), .02, '#0d0a14', seg=6, s=(1, 1, 2)))
    for s in (-1, 1):
        for z in (.66, .5): O.append(Q((s * (.13 + .02 * (z < .6)), -.585, z), .019, '#0d0a14', seg=6, s=(1, 1, 2)))
        for i in range(4, n, 6): p = kapp(i, m); O.append(Q((p.x * 1.095, p.y * 1.095, p.z + .03), .017, '#0d0a14', seg=6, s=(1, 1, 1.9)))
    O += [flytt(L.ring((0, 0, 0), .1, .028, GULL, n=24, k=7), (0, -.56, .79)), Q((0, -.565, .79), .082, '#ff1f3d', seg=14, glod=1.2, s=(1, .6, 1))]
    ferdig(O, 'kappe')

    # --- Pekevotten: peker mot kameraet (-y), tommelen opp. Hvit, så spillet farger den. Pynten ligger for seg selv og forblir lys ---
    vt = [Q((0, -.46, -.01), .235, '#fff', seg=16, s=(.82, 1.0, .98)), R_((0, -.02, 0), (0, -.4, 0), .15, .19, '#fff', 14), R_((.0, -.5, .08), (0, -1.0, .13), .108, .1, '#fff', 14), Q((0, -1.02, .132), .104, '#fff', seg=12), R_((-.02, -.36, .1), (-.05, -.5, .34), .1, .085, '#fff', 12), Q((-.053, -.515, .36), .087, '#fff', seg=12)]
    vt += [Q((0, -.62, -.06 - k * .095 + .02), .1, '#fff', seg=12, s=(1.25, .95, .72)) for k in range(3)]
    def strikk(co, c): return [q * (.9 + .1 * math.sin(co.y * 46) * math.sin(math.atan2(co.z, co.x) * 9)) for q in c]
    ferdig([myk(vt, .03, 2600, '#ffffff', strikk, 4)], 'vott')
    mansj = drei([(.19, 0), (.21, .03), (.215, .1), (.2, .19), (.17, .2)], '#fff6ea', 32, f=lambda a, j: 1 + .05 * math.sin(a * 16)); mansj.data.transform(Matrix.Translation((0, .1, 0)) @ Matrix.Rotation(math.pi / 2, 4, 'X')); O = [mansj]
    for s in (-1, 1):  # selburose på begge sider av hånda
        o = flat(selbu, (0, 0, 0), '#fff6ea', 1, .02, .3); o.data.transform(Matrix.Translation((s * .188, -.44, -.03)) @ Matrix.Rotation(s * math.pi / 2, 4, 'Z')); O.append(o)
    O.append(flytt(L.ring((0, 0, 0), .168, .02, '#fff6ea', n=26, k=6), (0, -.2, 0))); ferdig(O, 'vottpynt')

    # --- Lyktestolpen (5,2 høy) og den lille lykta til trinnene ---
    def lykt(p, s, tak=GULL):
        g = [K((0, 0, .06), (.5, .5, .12), tak, fas=.03), K((0, 0, .38), (.38, .38, .52), '#ffb84a', glod=2.5, fas=0), K((0, 0, .68), (.52, .52, .09), tak, fas=.03), *[K((x, y, .37), (.055, .055, .56), tak, fas=.012) for x in (-.2, .2) for y in (-.2, .2)], R_((0, 0, .72), (0, 0, .92), .27, .06, tak, 4), Q((0, 0, .95), .07, tak, seg=10), R_((0, 0, .8), (0, 0, .99), .28, .07, '#f4f8ff', 9)]
        for o in g: o.data.transform(Matrix.Translation(p) @ Matrix.Scale(s, 4))
        return g
    O = [L.ror((0, 0, k * .6), (0, 0, (k + 1) * .6), .13, .13, '#c9142c' if k % 2 else '#f6efe4', 14) for k in range(8)]; O += [drei([(.5, 0), (.46, .12), (.3, .22), (.2, .4), (.16, .5)], TRE[1], 20), L.ring((0, 0, .48), .17, .05, GULL, akse='Z', n=22, k=7), L.ring((0, 0, 4.72), .18, .06, GULL, akse='Z', n=22, k=7), *lykt((0, 0, 4.78), .95)]
    O.append(granbar([(math.cos(u * .62) * .2, math.sin(u * .62) * .2, .55 + u * .063) for u in range(66)], .075, 6)); O += [L.snolag([Q((math.cos(a) * .5, math.sin(a) * .5, 0), .34, '#fff', s=(1.2, 1.2, .5), seg=8) for a in (0, 1.05, 2.1, 3.14, 4.2, 5.2)], .1, .13, 260, .04)]
    for o in L.sloyfe(0, 0, 0, .5, '#c4142f'): o.data.transform(Matrix.Translation((0, -.24, 4.5)) @ Matrix.Rotation(math.pi / 2 - .1, 4, 'X')); O.append(o)
    ferdig(O, 'stolpe'); ferdig(lykt((0, 0, 0), 1), 'lykt')

    O = []
    for o in L.sloyfe(0, 0, 0, .34, '#c4142f'): o.data.transform(Matrix.Rotation(math.pi / 2 - .15, 4, 'X')); O.append(o)
    ferdig(O, 'sloyfe')

    # --- Klemhjertet: stoppet filt med hvite sting ---
    n, J = 40, 7; ve = [(0, -.2, .03)]; form = [(16 * math.sin(t) ** 3 / 17 * .5, (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) / 17 * .5 + .03) for t in [k / n * math.tau for k in range(n)]]
    for j in range(1, 2 * J): u = j / J; s = min(1, math.sin(u * math.pi / 2) ** .8 if u < 1 else math.sin((2 - u) * math.pi / 2) ** .8); d = -.2 * math.cos(u * math.pi / 2); ve += [(x * s, d, z * s + .03 * (1 - s)) for x, z in form]
    ve.append((0, .2, .03)); m = 2 * J - 1; fa = [(0, 1 + (k + 1) % n, 1 + k) for k in range(n)] + [(1 + j * n + k, 1 + j * n + (k + 1) % n, 1 + (j + 1) * n + (k + 1) % n, 1 + (j + 1) * n + k) for j in range(m - 1) for k in range(n)] + [(len(ve) - 1, 1 + (m - 1) * n + k, 1 + (m - 1) * n + (k + 1) % n) for k in range(n)]
    O = [L.objekt('hj', ve, fa, '#e8213f')]
    for k in range(0, n, 2): (x, z), (x1, z1) = form[k], form[(k + 1) % n]; O.append(R_((x * .8, -.135, z * .8 + .006), (x1 * .8, -.135, z1 * .8 + .006), .014, .014, '#fff6ea', 5))
    ferdig(O, 'hjerte')

    for o in ut: o.hide_render = True
    for o in ut: o.hide_render = False; L.ao([o], .8 if 'trinn' in o.name else .3, .8, samples=24); o.hide_render = True
    return ut
