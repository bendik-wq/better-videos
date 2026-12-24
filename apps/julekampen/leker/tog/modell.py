"""Modellene til Dyretoget. Bygges med node leker/benk.mjs modell tog. Alt måles i spillets akser (x langs brua, y opp, z mot kameraet) og snus til Blender av b().
Deler: tog_lok og tog_lokfarge (hvit, farges per spiller), tog_vogn og tog_vognfarge, tog_hjul, de tre bruene tog_tre, tog_gull og tog_is (hver planke og blokk er en egen øy, så de kan ramle),
tog_juv (terrenget), tog_tunnel, tog_foss, tog_stasjon, tog_skilt, tog_lykt, tog_flak og tog_puff."""
import math, random, os
import numpy as np
import bpy
from mathutils import Vector, Matrix, noise
PI = math.pi
RASK = os.environ.get('RASK')  # RASK=1: uten skygger, bare for å se formene

def bygg(L):
    b = L.b; rnd = random.Random(7); ut = []; SNO = L.SNO
    def boks(w, h, d, f, p, vri=0, glod=1, fas=.03, akse='z'):  # vri om z er i brua sitt plan, om y er sett ovenfra
        o = L.kasse(b(p), (w, d, h), f, -vri if akse == 'z' else vri, glod, fas, 'Y' if akse == 'z' else 'Z')
        if fas:  # normalene følger de store flatene, så kanten ser rund ut og kassa trenger bare 24 hjørner
            m = o.data; N = [None] * len(m.vertices); A = [0] * len(N); m.polygons.foreach_set('use_smooth', [True] * len(m.polygons))
            for q in m.polygons:
                for i in q.vertices:
                    if q.area > A[i]: A[i] = q.area; N[i] = q.normal.copy()
            m.normals_split_custom_set_from_vertices(N)
        return o
    def stang(p0, p1, r0, f, n=8, r1=None, glod=1, ringer=1): return L.ror(b(p0), b(p1), r0, r0 if r1 is None else r1, f, n, glod, ringer)
    def kule(p, r, f, s=(1, 1, 1), glod=1, seg=12): return L.kule(b(p), r, f, glod, seg, (s[0], s[2], s[1]))
    def dreid(P, f, p, n=16, glod=1): return L.dreid(P, f, n, b(p), glod)
    def ringx(p, R, r, f, n=22, k=7, glod=1):  # en ring med aksen langs x
        o = L.ring((0, 0, 0), R, r, f, 'Z', n, k, glod); o.data.transform(Matrix.Translation(b(p)) @ Matrix.Rotation(PI / 2, 4, 'Y')); return o
    def runding(o, w=.04, seg=2): L.endre(o, ('BEVEL', dict(width=w, segments=seg, limit_method='ANGLE', angle_limit=.6))); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); return o
    def glatt(o): o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); return o
    def ferdig(obs, navn, skygge=.5, styrke=.85, samples=14, sky=(.30, .20, .42)):
        o = L.slaa(obs, 'tog_' + navn)
        if not RASK: L.ao([o], skygge, styrke, sky, samples)
        ut.append(o); return o
    def par(A, B, navnA, navnB, skygge=.5, styrke=.85, sky=(.30, .20, .42)):  # to deler som står inntil hverandre og skygger for hverandre
        a = L.slaa(A, 'tog_' + navnA); c = L.slaa(B, 'tog_' + navnB)
        if not RASK: L.ao([a, c], skygge, styrke, sky, 18)
        ut.extend([a, c])
    PLOMME, GULL, ROD, KREM = '#4a3b78', '#ffc93c', '#e3203a', '#fff3dc'

    # ------------------------------------------------------------ lokomotivet
    def rundkasse(w, h, d, r, p, f, tykk=None, n=5):  # kasse med runde hjørner sett ovenfra. tykk: åpen på toppen med så tykke vegger
        def kant(e): return [(sx * (w / 2 - r) + math.cos(a) * (r - e), sz * (d / 2 - r) + math.sin(a) * (r - e)) for sx, sz, a0 in ((1, 1, 0), (-1, 1, PI / 2), (-1, -1, PI), (1, -1, 3 * PI / 2)) for a in [a0 + i / n * PI / 2 for i in range(n + 1)]]
        U = kant(0); N = len(U); V = [(x, y, z) for y in (0, .05, h - .04, h) for x, z in (kant(.05) if y in (0,) else U)]; Fa = [(j * N + i, j * N + (i + 1) % N, (j + 1) * N + (i + 1) % N, (j + 1) * N + i) for j in range(3) for i in range(N)]
        if tykk:
            for y in (h, h - .04, .1): V += [(x, y, z) for x, z in kant(tykk)]
            Fa += [(j * N + i, j * N + (i + 1) % N, (j + 1) * N + (i + 1) % N, (j + 1) * N + i) for j in (3, 4, 5) for i in range(N)]; Fa.append(tuple(6 * N + i for i in range(N)))
        else: Fa.append(tuple(3 * N + i for i in range(N)))
        Fa.append(tuple(range(N))[::-1]); o = L.objekt('k', [b((x + p[0], y + p[1], z + p[2])) for x, y, z in V], Fa, f); L.endre(o, ('EDGE_SPLIT', dict(split_angle=.9))); return glatt(o)
    fast, farge = [], []
    fast += [boks(2.06, .13, .74, PLOMME, (.02, .40, 0), fas=.03), boks(2.16, .05, .90, GULL, (.02, .485, 0), fas=.015)]
    kjele = dreid([(.0, 0), (.36, 0), (.405, .05), (.405, 1.0), (.36, 1.06), (0, 1.06)], '#ffffff', (0, 0, 0), 24); L.endre(kjele, ('EDGE_SPLIT', dict(split_angle=.7))); glatt(kjele); kjele.data.transform(Matrix.Translation(b((.02, .90, 0))) @ Matrix.Rotation(PI / 2, 4, 'Y')); farge.append(kjele)
    for x in (.18, .56, .94): fast.append(ringx((x, .90, 0), .41, .034, GULL, 20, 4))
    front = dreid([(0, 0), (.33, 0), (.33, .05), (.27, .10), (0, .13)], '#6a55a8', (0, 0, 0), 24); L.endre(front, ('EDGE_SPLIT', dict(split_angle=.8))); glatt(front); front.data.transform(Matrix.Translation(b((1.07, .90, 0))) @ Matrix.Rotation(PI / 2, 4, 'Y')); fast.append(front)
    fast += [ringx((1.09, .90, 0), .33, .045, GULL, 20, 5), kule((1.22, .90, 0), .075, GULL, (.7, 1, 1)), stang((1.0, 1.26, 0), (1.12, 1.26, 0), .17, GULL, 16), kule((1.13, 1.26, 0), .135, '#fff3c0', (.55, 1, 1), 1.75, 14)]
    fast.append(glatt(dreid([(.135, 0), (.115, .10), (.115, .34), (.21, .46), (.235, .50), (.235, .57), (.17, .57), (.15, .50)], GULL, (.70, 1.24, 0), 14)))
    fast.append(ringx((.70, 1.30, 0), .001, .001, GULL, 4, 3)); fast.pop()
    fast += [glatt(dreid([(.17, 0), (.17, .10), (.14, .18), (.07, .235), (0, .25)], GULL, (.34, 1.27, 0), 14)), stang((.34, 1.50, 0), (.34, 1.58, 0), .03, ROD, 8), kule((.34, 1.60, 0), .055, ROD)]
    farge.append(rundkasse(1.10, .70, 1.02, .22, (-.52, .50, 0), '#ffffff', .085)); fast.append(rundkasse(.95, .03, .87, .17, (-.52, .60, 0), '#7a1830'))
    P = [b((-.52 + sx * (.55 - .22) + math.cos(a) * .185, 1.205, sz * (.51 - .22) + math.sin(a) * .185)) for sx, sz, a0 in ((1, 1, 0), (-1, 1, PI / 2), (-1, -1, PI), (1, -1, 3 * PI / 2)) for a in [a0 + i / 6 * PI / 2 for i in range(7)]]; fast.append(L.snor(P, .055, GULL, 6, 1, True))
    for z in (-.515, .515):  # stjerne på siden av karet
        V = [b((-.52 + math.cos(PI / 2 + i * PI / 5) * (.19 if i % 2 == 0 else .085), .85 + math.sin(PI / 2 + i * PI / 5) * (.19 if i % 2 == 0 else .085), z)) for i in range(10)] + [b((-.52, .85, z + math.copysign(.05, z)))]; Fa = [((i, (i + 1) % 10, 10) if z > 0 else ((i + 1) % 10, i, 10)) for i in range(10)]; fast.append(L.objekt('st', V, Fa, GULL, 1.05, False))
        fast += [boks(.36, .17, .15, ROD, (.74, .60, z * .92), fas=.05), stang((.92, .60, z * .92), (1.0, .60, z * .92), .055, GULL, 10)]
    for i in range(5):  # snøplogen foran
        z = (i - 2) * .19; fast.append(L.objekt('p', [b(q) for q in ((1.04, .50, z - .085), (1.04, .50, z + .085), (1.04, .12, z - .085), (1.04, .12, z + .085), (1.40 - abs(z) * .5, .12, z - .085), (1.40 - abs(z) * .5, .12, z + .085))], [(0, 1, 5, 4), (0, 4, 2), (1, 3, 5), (2, 4, 5, 3), (0, 2, 3, 1)], ROD if i % 2 == 0 else KREM, 1, False)); None
    fast += [boks(.10, .15, .98, ROD, (1.05, .50, 0), fas=.04), kule((-1.12, .42, 0), .07, GULL), stang((-1.05, .42, 0), (-1.22, .42, 0), .035, PLOMME)]
    fast.append(L.smelt([kule((-.93, 1.24, .30), .13, SNO, (1.1, .5, 1)), kule((-.98, 1.23, .08), .12, SNO, (.9, .45, 1.3)), kule((-.90, 1.24, -.30), .11, SNO, (1.2, .45, 1))], .035, 3)); L.tynn(fast[-1], 180)
    for o in fast + farge: pass
    par(fast, farge, 'lok', 'lokfarge')

    # ------------------------------------------------------------ vogna med gaver
    fast, farge = [], []
    fast += [boks(1.46, .13, .74, PLOMME, (0, .40, 0)), boks(1.56, .05, .92, GULL, (0, .485, 0), fas=.015), kule((.80, .42, 0), .06, GULL), kule((-.80, .42, 0), .06, GULL)]
    farge.append(rundkasse(1.46, .40, .90, .14, (0, .50, 0), '#ffffff', .075)); P = [b((sx * (.73 - .14) + math.cos(a) * .105, .905, sz * (.45 - .14) + math.sin(a) * .105)) for sx, sz, a0 in ((1, 1, 0), (-1, 1, PI / 2), (-1, -1, PI), (1, -1, 3 * PI / 2)) for a in [a0 + i / 5 * PI / 2 for i in range(6)]]; fast.append(L.snor(P, .045, GULL, 5, 1, True))
    def gave(p, s, f, band, vri):
        w, h, d = s; o = [boks(w, h, d, f, (0, h / 2, 0), fas=.045), boks(w + .02, h + .02, .10, band, (0, h / 2, 0), fas=.01), boks(.10, h + .02, d + .02, band, (0, h / 2, 0), fas=.01)]
        for sg in (-1, 1): o.append(L.snor([b((math.cos(a) * .10 * sg + .10 * sg, h + .06 + math.sin(a) * .075, math.sin(a) * .03)) for a in [i / 8 * 2 * PI for i in range(8)]], .032, band, 6, 1, True))
        o.append(kule((0, h + .05, 0), .055, band)); q = L.slaa(o, 'g'); q.data.transform(Matrix.Translation(b(p)) @ Matrix.Rotation(vri, 4, 'Z')); return q
    fast += [gave((-.36, .58, .10), (.50, .52, .50), ROD, GULL, .2), gave((.30, .58, -.10), (.46, .70, .44), '#2fae5a', KREM, -.25), gave((.02, .58, .26), (.30, .40, .28), '#4a8dff', '#ffffff', .6), gave((.50, .58, .22), (.26, .34, .26), '#ffd257', ROD, .1)]
    fast += L.stripet([b(q) for q in [(-.08, .7, -.24), (-.07, 1.15, -.24), (-.07, 1.38, -.24), (-.02, 1.50, -.24), (.07, 1.53, -.24), (.15, 1.47, -.24), (.17, 1.38, -.24)]], .055, ['#ffffff', ROD], 9, 8)
    par(fast, farge, 'vogn', 'vognfarge')

    # ------------------------------------------------------------ hjulene, ett par på en aksel
    H = [stang((0, 0, -.5), (0, 0, .5), .05, PLOMME, 8)]
    for s in (-1, 1):
        dekk = L.ring((0, 0, 0), .235, .052, GULL, 'Y', 16, 5); dekk.data.transform(Matrix.Translation((0, -s * .47, 0))); H.append(dekk); skive = L.dreid([(0, -.03), (.20, -.03), (.20, .03), (0, .03)], ROD, 14); skive.data.transform(Matrix.Translation((0, -s * .47, 0)) @ Matrix.Rotation(PI / 2, 4, 'X')); L.endre(skive, ('EDGE_SPLIT', dict(split_angle=.8))); H.append(skive)
        for i in range(3): a = i / 3 * PI; H.append(boks(.40, .055, .05, KREM, (0, 0, s * .505), a, fas=0))
        H.append(kule((0, 0, s * .52), .065, GULL, (1, 1, .7), 1, 7))
    ferdig(H, 'hjul', .2, .6)

    # ------------------------------------------------------------ trebrua: kjørebanen har toppen på y = 0
    B = 15.2
    def skinner(f, sv=None, n=8):
        o = []
        for z in (-1.22, -.38, .38, 1.22):
            for i in range(n): o.append(boks(B / n - .025, .10, .085, f, (-B / 2 + B / n * (i + .5), .055, z), fas=0))
        return o
    O = []; brun = ['#c98a4b', '#b87a3e', '#d9a162', '#a96d35']
    for i in range(30): O.append(boks(B / 30 - .05, .15, 3.42 + rnd.random() * .22, brun[rnd.randrange(4)], (-B / 2 + B / 30 * (i + .5), -.085 + rnd.random() * .02, (rnd.random() - .5) * .1), (rnd.random() - .5) * .03, fas=.03, akse='y'))
    for z in (-1.28, 1.28):
        for i in range(6):
            a = -B / 2 + B / 6 * i; c = a + B / 6; m = (a + c) / 2; O += [boks(B / 6 - .02, .27, .24, '#8a4f22', (m, -.31, z), fas=.04), boks(B / 6 - .02, .22, .22, '#8a4f22', (m, -2.02, z), fas=.04)]
            for s in (-1, 1): d = math.atan2(1.5, B / 6 - .3) * s; O.append(boks(math.hypot(1.5, B / 6 - .3), .17, .13, '#9a5b2a', (m, -1.17, z + s * .06), d, fas=0))
        for i in range(7): O += [boks(.22, 1.95, .24, '#7a451c', (-B / 2 + B / 6 * i, -1.17, z), fas=0), kule((-B / 2 + B / 6 * i, -.31, z + math.copysign(.13, z)), .05, '#8f97b8', seg=6), kule((-B / 2 + B / 6 * i, -2.02, z + math.copysign(.12, z)), .05, '#8f97b8', seg=6)]
        for s in (-1, 1): O += [stang((s * 7.5, -7.2, z), (s * 2.5, -2.14, z), .17, '#7a451c', 8, .14), stang((s * 7.5, -4.8, z), (s * 5.0, -2.14, z), .14, '#7a451c', 8, .12)]
        for i in range(8): x = -7.0 + i * 2.0; O += [boks(.14, .92, .14, '#a5652f', (x, .36, z * 1.27), fas=0), kule((x, .87, z * 1.27), .11, SNO, (1, .6, 1), seg=8)]
        for i in range(7): x = -6.0 + i * 2.0; O += [boks(1.98, .10, .09, '#d9a162', (x, .70, z * 1.27), (rnd.random() - .5) * .03, fas=0), boks(1.98, .09, .08, '#c98a4b', (x, .36, z * 1.27), (rnd.random() - .5) * .04, fas=0)]
    for i in range(6): O.append(boks(.18, .18, 2.7, '#7a451c', (-B / 2 + B / 6 * (i + .5), -2.02, 0), fas=.04))
    for i in range(9): O.append(kule((-6.6 + i * 1.62 + rnd.random() * .5, .0, (-1.52, 1.5)[i % 2]), .26, SNO, (1.6, .30, .7), seg=8))
    ferdig(O + skinner('#99a2c6'), 'tre', .9, .9)

    # ------------------------------------------------------------ gullbrua: høy bue bak, lav bue foran, kuler med lys
    O = []; h = lambda x: 2.45 * (1 - (x / 7.5) ** 2); n = 14
    for i in range(12): x = -B / 2 + B / 12 * (i + .5); O += [boks(B / 12 - .03, .24, 3.5, ('#ffc93c', '#ffd96a')[i % 2], (x, -.13, 0), fas=.05), boks(B / 12 - .18, .05, 2.9, '#a8172c', (x, .005, 0), fas=.02), boks(B / 12 - .05, .30, .20, '#ffb81f', (x, -.36, 1.62), fas=.06), boks(B / 12 - .05, .30, .20, '#ffb81f', (x, -.36, -1.62), fas=.06)]
    for z in (-1.72, 1.72):
        m = .34 if z > 0 else 1
        for i in range(n):
            a = -7.5 + 15 / n * i; c = a + 15 / n; O.append(stang((a, h(a) * m + .06, z), (c, h(c) * m + .06, z), .17 if z < 0 else .12, '#ffd24a', 12))
            if i: O.append(stang((a, 0, z), (a, h(a) * m, z), .05, '#ffe9a0', 8))
            if i % 2 == 0 and i: O.append(kule((a, h(a) * m + .26, z), .15 if z < 0 else .12, '#fff0b0', glod=1.6, seg=10))
        for s in (-1, 1): O += [boks(.60, 1.1, .60, '#ffb81f', (s * 7.4, .45, z), fas=.10), kule((s * 7.4, 1.18, z), .30, '#ffd96a', seg=14)]
    for i in range(6): x = -B / 2 + B / 6 * (i + .5); O += [stang((x - 1.2, -.42, 0), (x, -1.25, 0), .12, '#d99a10', 8), stang((x, -1.25, 0), (x + 1.2, -.42, 0), .12, '#d99a10', 8), kule((x, -1.28, 0), .20, '#ffd96a', seg=10)]
    ferdig(O + skinner('#fff3c8'), 'gull', .8, .75, sky=(.42, .22, .10))

    # ------------------------------------------------------------ isbrua: en bue av isblokker med snø på toppen og istapper under
    O = []; n = 12
    for i in range(n):
        x = -B / 2 + B / n * (i + .5); hh = .75 + 3.1 * (x / 7.6) ** 2
        for z in (-.87, .87):
            q = boks(B / n - .05, hh * (.94 + rnd.random() * .1), 1.68, ('#9adcff', '#84d0fa', '#b4e8ff')[rnd.randrange(3)], (x, -hh / 2 - .12, z), x * .014, 1.10, .13); m = q.data; N = [v.normal.copy() for v in m.vertices]
            for v, nn in zip(m.vertices, N): v.co += nn * .05 * noise.noise(v.co * 1.7)
            L.farg(q, lambda p, nn, c: c[:3] * (.72 + .5 * max(0, min(1, (p.z + 3.6) / 3.6)))); O.append(q)
        O.append(boks(B / n + .01, .17, 3.62 + rnd.random() * .16, SNO, (x, -.07, 0), fas=.06)); g = rnd.random()
        for z in (1.45, -.2 + g, -1.3):
            l = .5 + rnd.random() * .9; O.append(stang((x + g * .5 - .2, -hh - .05, z), (x + g * .5 - .2, -hh - l, z), .11, '#d6f3ff', 7, .012, 1.12))
    for z in (-1.70, 1.70):
        for i in range(10): q = boks(.62 + rnd.random() * .3, .42 + rnd.random() * .30, .34, '#c4edff', (-6.7 + i * 1.49, .20, z), (rnd.random() - .5) * .3, 1.08, .10, 'y'); O += [q, kule((-6.7 + i * 1.49, .46 + rnd.random() * .1, z), .30, SNO, (1.05, .36, .66), seg=8)]
    ferdig(O + skinner('#6f9fd0'), 'is', .8, .75, sky=(.20, .45, .75))

    # ------------------------------------------------------------ terrenget: hyllene, veggene i juvet og fjellet bak
    HALV = 7.0; VANN = -12.0; sy = lambda i: 2.8 * i; sz = lambda i: -5.6 * i
    def bakke(z):  # høyden på hylla langs z
        if z > 2.8: return -.52 - max(0, z - 2) * .2
        i = max(0, min(3, math.floor((-z + 2.8) / 5.6))); return sy(i)
    BL, GRA, LYS_, DYP = np.array(L.lin('#5d6aae')), np.array(L.lin('#7580bd')), np.array(L.lin('#939dd2')), np.array(L.lin('#26397c'))
    snofarge = np.array(L.lin('#f1f5ff'))
    def stein(p, nn, c):  # snø på det som vender opp, lag på lag med stein ellers
        y = p.z; lag = noise.noise(Vector((p.x * .12, p.y * .12, y * 1.5))); f = BL * .82 * (1 - max(0, lag)) + LYS_ * .9 * max(0, lag); f = f * (1 + .35 * noise.noise(Vector((p.x * .5, p.y * .5, y * 3.2)))); dy = max(0, min(1, (-1 - y) / 10)); f = f * (1 - dy * .72) + DYP * dy * .72
        u = max(0, min(1, (nn.z - .50 + .16 * noise.noise(p * .9)) / .16)); return f * (1 - u) + snofarge * u
    G = []
    for s in (-1, 1):
        X = np.concatenate([[0, .35, .8, 1.5, 2.6, 4.2, 6.5, 9.5, 13, 17, 22, 28, 36]]); Y = np.arange(-21.0, 17.01, .62); V = []; nx = 0
        # Profilen for hver z: fra ytterst på hylla, inn til kanten og ned veggen til under vannet
        ned = np.concatenate([[0, .22], np.arange(.75, 1.0 + 24, .78)]); rader = []
        for z in Y:
            i_ = max(0, min(3, math.floor((-z + 2.8) / 5.6))) if z <= 2.8 else 0; topp = bakke(z); rad = []
            for x in X[::-1]:
                v = noise.noise(Vector((x * .16 * s, z * .19, 3.1 + s))) * .5; fri = min(1, max(0, (abs(z - sz(i_)) - 1.75) / .7)) if z <= 2.8 else max(0, min(1, (x - 17) / 6)); rad.append((s * (HALV + .12 + x), topp + max(0, v + .12) * 1.3 * fri * min(1, x / 1.5), z))
            for d in ned[1:]:
                y = topp - d; 
                if y < VANN - 1.6: y = VANN - 1.6
                dd = topp - y; st = .5 + .5 * math.sin(y * 2.5 + 1.4 * noise.noise(Vector((z * .3, y * .3, s * 5.0)))); inn = (.10 + min(1, dd / 5) * .75) * (st * .9) + 1.15 * noise.noise(Vector((z * .23, y * .16, s * 7.7))) * min(1, dd / 3) - .45 * min(1, dd / 9); rad.append((s * (HALV + .12 - max(-1.2, min(1.35, inn))), y, z))
            rader.append(rad)
        m = len(rader[0]); V = [b(q) for r in rader for q in r]; Fa = [(j * m + i, j * m + i + 1, (j + 1) * m + i + 1, (j + 1) * m + i) for j in range(len(Y) - 1) for i in range(m - 1)]
        if s < 0: Fa = [f[::-1] for f in Fa]
        o = L.objekt('side', V, Fa, '#ffffff'); G.append(o)
    for s in (-1, 1):
        for i in range(3):
            z0 = sz(i) - 2.55; X = np.arange(0, 31.1, .62); H_ = [-.25, .12, .55, 1.0, 1.45, 1.9, 2.3, 2.62, 2.86, 2.92, 2.8]; V = []; m = len(X)
            for j, h in enumerate(H_):
                for x in X:
                    n1 = noise.noise(Vector((x * .42 * s, h * .55, 11.3 + i * 3 + s))); n2 = noise.noise(Vector((x * 1.1 * s, h * 1.3, 4.3 + i))); inn = .10 + .42 * n1 + .16 * n2 + .16 * math.sin(h * 3.4 + n1 * 3)
                    if j >= 9: inn = -(j - 8) * .55
                    V.append(b((s * (HALV - .05 + x), sy(i) + h + (.10 * n1 if 4 < j < 10 else 0), z0 + inn * min(1, x / .8 + .25) - .12 * h * (j < 9))))
            Fa = [(j * m + k, j * m + k + 1, (j + 1) * m + k + 1, (j + 1) * m + k) for j in range(len(H_) - 1) for k in range(m - 1)]
            if s < 0: Fa = [f[::-1] for f in Fa]
            G.append(L.objekt('trinn', V, Fa, '#ffffff'))
    # Midtpartiet bak fossen, og fjellet over tunnelen
    X = np.arange(-9.0, 9.01, .6); V = []; Hh = np.concatenate([np.arange(-13.6, 8.0, .8), [8.05, 8.35]]); m = len(X)
    for y in Hh:
        for x in X: k = min(1, (8.4 - y) / 3); V.append(b((x, y, -14.15 + k * (.55 * math.sin(y * 2.3 + noise.noise(Vector((x * .3, y * .3, 9))) * 1.5) * .5 + .9 * noise.noise(Vector((x * .28, y * .2, 4.4)))) + max(0, abs(x) - 6.2) * .5)))
    V += [b((x, 8.4, -14.6)) for x in X] + [b((x, 8.4, -20)) for x in X]; Fa = [(j * m + i, j * m + i + 1, (j + 1) * m + i + 1, (j + 1) * m + i) for j in range(len(V) // m - 1) for i in range(m - 1)]; G.append(L.objekt('bak', V, Fa, '#ffffff'))
    X = np.arange(-46, 46.01, 1.35); Z = np.arange(0, 1.001, 1 / 17); V = []; m = len(X)
    for u in Z:
        for x in X:
            nd = noise.noise(Vector((x * .11, u * 2.2, 1.7))); kam = 5.2 + 6.2 * abs(noise.noise(Vector((x * .062 + 3, 0, 2.2)))) * 2 + 3.2 * abs(noise.noise(Vector((x * .17, 0, 8.1)))) * 2 - 2.6 * math.exp(-(x / 9) ** 2); y = 8.3 + kam * min(1, u * 1.25) ** .8; z = -20.4 - 13 * u ** 1.3 + 2.4 * nd * u + (.8 * math.sin(y * 1.6 + nd * 3)) * min(1, u * 4); V.append(b((x, y, z)))
    Fa = [(j * m + i, j * m + i + 1, (j + 1) * m + i + 1, (j + 1) * m + i) for j in range(len(Z) - 1) for i in range(m - 1)]; G.append(L.objekt('fjell', V, Fa, '#ffffff'))
    o = L.slaa(G, 'tog_juv'); L.farg(o, stein)
    if not RASK: L.ao([o], 2.6, .85, (.16, .20, .52), 14)
    ut.append(o)

    # ------------------------------------------------------------ tunnelen: en vegg av stein med fem buer, og varmt lys innenfor
    v = L.kasse(b((0, 11.35, -15.2)), (18.6, 2.3, 6.1), '#6b78b8', 0, 1, 0)
    for i in range(5):
        x = -6.7 + i * 3.35; k = L.ror(b((x, 10.35, -13)), b((x, 10.35, -18)), 1.32, 1.32, '#000000', 20); k2 = L.kasse(b((x, 9.0, -15.5)), (2.64, 5, 2.7), '#000000', 0, 1, 0)
        for q in (k, k2): L.endre(v, ('BOOLEAN', dict(object=q, operation='DIFFERENCE', solver='EXACT'))); bpy.data.objects.remove(q)
    for q in (kule((-7.6, 14.2, -15.3), 1.5, '#fff', (1.5, .8, .8)), kule((-3.6, 14.5, -15.2), 1.6, '#fff', (1.8, .75, .8)), kule((1.4, 14.7, -15.2), 1.7, '#fff', (1.8, .8, .8)), kule((6.4, 14.3, -15.3), 1.6, '#fff', (1.7, .8, .8)), kule((9.6, 12, -15.4), 1.6, '#fff', (.8, 1.7, .9)), kule((-9.7, 11.8, -15.4), 1.6, '#fff', (.8, 1.7, .9))): v = L.slaa([v, q], 'v')
    v = L.smelt([v], .20, 5, '#6b78b8', .5, .16, 1.1); L.farg(v, stein); L.tynn(v, 3400); T_ = [v]
    for i in range(5):
        x = -6.7 + i * 3.35
        for j in range(9): a = PI * j / 8; T_.append(boks(.40, .30, .34, ('#aab4e2', '#8f9bd2')[j % 2], (x + math.cos(a) * 1.46, 10.35 + math.sin(a) * 1.46, -13.98), a + PI / 2, fas=.05))
        T_ += [boks(.30, 1.72, .34, '#9aa5da', (x - 1.46, 9.35, -13.98), fas=.05), boks(.30, 1.72, .34, '#9aa5da', (x + 1.46, 9.35, -13.98), fas=.05), kule((x, 11.35, -16.6), .17, '#ffdf9a', glod=1.9, seg=10), stang((x, 11.45, -16.6), (x, 12.2, -16.6), .025, PLOMME, 5)]
    vegg = L.objekt('vegg', [b(q) for q in ((-9.2, 8.3, -18.8), (9.2, 8.3, -18.8), (9.2, 13.6, -18.8), (-9.2, 13.6, -18.8))], [(0, 1, 2, 3)], '#ff9a3d', 1.12, False); L.endre(vegg, ('SUBSURF', dict(levels=5, render_levels=5, subdivision_type='SIMPLE')))
    L.farg(vegg, lambda p, nn, c: np.array(L.lin('#ffb257')) * (.10 + .95 * max(math.exp(-(((p.x - (-6.7 + i * 3.35)) / 1.0) ** 2 + ((p.z - 10.9) / 1.2) ** 2)) for i in range(5)))); T_.append(vegg)
    ferdig(T_, 'tunnel', 1.2, .8, 14, (.20, .20, .50))

    # ------------------------------------------------------------ den frosne fossen under tunnelen
    F = []
    for i in range(34):
        u = i / 33; x = -3.1 + 6.2 * u + (rnd.random() - .5) * .3; bunn = VANN - .3 + rnd.random() * (2.5 if abs(u - .5) > .3 else .4); topp = 8.1 - abs(u - .5) * 2.4 - rnd.random() * .5; r = .30 + rnd.random() * .26; zz = -14.25 + .5 * math.cos((u - .5) * PI) + rnd.random() * .3; F.append(L.ror(b((x * 1.18, bunn, zz + .55)), b((x * .86, topp, zz)), r * 1.5, r * .8, '#fff', 7))
        if i % 3 == 0: F.append(kule((x, 8.0 - abs(u - .5) * 2, zz - .2), .6, '#fff', (1.2, .7, 1.1), seg=8))
    for i in range(12): F.append(kule((-4.6 + i * .84, VANN + .1, -13.0 + rnd.random() * .7), .7 + rnd.random() * .5, '#fff', (1.1, .7, 1), seg=8))
    f = L.smelt(F, .17, 3, '#9fe4ff', .5, .07, 1.6); I0, I1, I2 = (np.array(L.lin(q)) for q in ('#2f9fe0', '#a8ecff', '#f4fbff'))
    def isf(p, nn, c): u = max(0, min(1, (p.z + 12) / 20)); r = .5 + .5 * noise.noise(Vector((p.x * 2.6, p.y * 2, p.z * .35))); f_ = I0 * (1 - r) + I1 * r; f_ = f_ * (.55 + .55 * u); t = max(0, min(1, (nn.z - .55) / .2)); return f_ * (1 - t) + I2 * t
    L.farg(f, isf); L.tynn(f, 4600); L.mal(f, np.array([[*v.color[:3]] for v in f.data.color_attributes['Col'].data], np.float32), 1.14)
    if not RASK: L.ao([f], 1.2, .7, (.10, .40, .75), 20)
    f.name = f.data.name = 'tog_foss'; ut.append(f)

    # ------------------------------------------------------------ stasjonen: lang rød trebygning med lysende vinduer, klokke og tak over perrongen
    O = []; ROD2 = '#b3202f'
    O += [boks(8.0, .30, 3.4, '#8d7a8f', (0, .02, 0), fas=.06), boks(7.0, 2.6, 2.3, ROD2, (0, 1.45, -.35), fas=.05)]
    for i in range(29): O.append(boks(.05, 2.5, .06, '#8f1626', (-3.4 + i * .243, 1.45, .81), fas=.01))
    for x in (-3.5, 3.5): O += [boks(.22, 2.6, .22, KREM, (x, 1.45, .80), fas=.04)]
    for x in (-2.55, -1.25, 1.25, 2.55): O += [boks(.86, 1.10, .10, KREM, (x, 1.62, .84), fas=.03), boks(.66, .90, .06, '#ffce73', (x, 1.62, .89), 0, 1.75, .01), boks(.05, .90, .05, KREM, (x, 1.62, .93), fas=.01), boks(.66, .05, .05, KREM, (x, 1.70, .93), fas=.01), kule((x, 1.10, .96), .20, SNO, (2.3, .45, .7), seg=8)]
    O += [boks(1.02, 1.84, .12, KREM, (0, 1.24, .84), fas=.03), boks(.82, 1.66, .08, '#2f7a52', (0, 1.20, .90), fas=.03), boks(.50, .50, .05, '#ffce73', (0, 1.62, .95), 0, 1.7, .01), kule((.28, 1.12, .98), .05, GULL)]
    for s in (-1, 1):
        a = .60 * s; V = [b(q) for q in ((-4.0, 2.62, s * 1.75 - .35), (4.0, 2.62, s * 1.75 - .35), (4.0, 4.05, -.35), (-4.0, 4.05, -.35))]; t = L.objekt('t', V, [(0, 1, 2, 3) if s > 0 else (3, 2, 1, 0)], '#51406e', 1, False); L.endre(t, ('SOLIDIFY', dict(thickness=.14, offset=0))); O.append(t)
    snoo = [L.klump(b((-3.9 + i * .60, 2.78 + (1 - abs(z)) * 1.38, -.35 + z * 1.62)), (.62, .52, .20), (0, 0, 0)) for i in range(14) for z in (-.92, -.62, -.3, 0, .3, .62, .92)]; q = L.smelt([L.klumper(snoo)], .11, 5, SNO, .5, .10, 1.5); L.tynn(q, 1500); O.append(q)
    O += [boks(7.8, .10, 1.7, '#51406e', (0, 2.42, 1.62), fas=.03)]; q = L.smelt([L.klumper([L.klump(b((-3.7 + i * .57, 2.55, 1.55 + z)), (.5, .42, .16)) for i in range(14) for z in (-.4, .1, .5)])], .10, 4, SNO, .5, .08, 1.5); L.tynn(q, 900); O.append(q)
    for x in (-3.6, -1.2, 1.2, 3.6): O += [boks(.16, 2.25, .16, KREM, (x, 1.28, 2.30), fas=.03), boks(.70, .10, .10, KREM, (x, 2.22, 2.30), fas=.02)]
    for i in range(13): O += [kule((-3.6 + i * .6, 2.30 - .10 * abs(math.sin(i / 4 * PI)), 2.46), .085, ('#ffd27a', '#ff6a5e', '#7dffb0', '#7ad0ff')[i % 4], glod=1.8, seg=7)]
    O += [boks(1.9, 1.5, .7, ROD2, (0, 3.55, .55), fas=.05), stang((0, 3.72, .90), (0, 3.72, .98), .52, GULL, 24), stang((0, 3.72, .94), (0, 3.72, 1.01), .43, '#fff6dc', 24, glod=1.35), boks(.06, .30, .04, '#2a2150', (0, 3.85, 1.03), fas=.01), boks(.24, .06, .04, '#2a2150', (.10, 3.72, 1.03), fas=.01)]
    for s in (-1, 1): O.append(boks(1.35, .14, 1.0, '#51406e', (s * .55, 4.52, .55), -s * .55, fas=.03)); 
    q = L.smelt([kule((-.55, 4.68, .55), .62, SNO, (1.05, .42, .9)), kule((.55, 4.68, .55), .62, SNO, (1.05, .42, .9)), kule((0, 4.95, .55), .5, SNO, (1, .45, 1.1))], .09, 4); L.tynn(q, 420); O.append(q)
    O += [boks(.62, 1.5, .62, '#8d5a4a', (2.2, 4.0, -.7), fas=.05), kule((2.2, 4.80, -.7), .42, SNO, (1, .4, 1), seg=10), boks(1.5, .10, .46, '#9a5b2a', (-1.9, .62, 1.35), fas=.03), boks(1.5, .46, .08, '#9a5b2a', (-1.9, .92, 1.14), .0, fas=.03), boks(.08, .40, .40, PLOMME, (-2.5, .38, 1.35), fas=.02), boks(.08, .40, .40, PLOMME, (-1.3, .38, 1.35), fas=.02)]
    ferdig(O, 'stasjon', .9, .9, 14)

    # ------------------------------------------------------------ skiltet, lykta, flaket og røyken
    O = [boks(5.94, .30, .30, '#a8642c', (0, 1.56, -.17), fas=.07), boks(5.94, .30, .30, '#a8642c', (0, -1.56, -.17), fas=.07), boks(.30, 3.2, .30, '#a8642c', (-2.84, 0, -.17), fas=.07), boks(.30, 3.2, .30, '#a8642c', (2.84, 0, -.17), fas=.07), boks(5.6, 3.0, .10, '#5a3216', (0, 0, -.22), fas=.02)]
    for x in (-2.1, 2.1): O += [boks(.28, 2.2, .28, '#7a451c', (x, -2.5, -.20), fas=.05)]
    for x in (-2.84, 2.84):
        for y in (-1.56, 1.56): O.append(kule((x, y, 0), .11, GULL, seg=8))
    for x in (-1.6, 1.6): O += [stang((x, 1.7, -.17), (x, 2.02, .22), .045, PLOMME, 6), kule((x, 1.98, .30), .16, '#ffdf9a', glod=1.8, seg=10), dreid([(.24, 0), (.10, .16), (0, .18)], GULL, (x, 2.02, .30), 12)]
    q = L.smelt([kule((-2.5 + i * .5, 1.78 + .05 * math.sin(i * 2), -.17), .34, SNO, (1.1, .5, .62), seg=8) for i in range(11)], .09, 4); L.tynn(q, 420); O.append(q); ferdig(O, 'skilt', .5, .8)
    O = [glatt(dreid([(.17, 0), (.17, .10), (.08, .20), (.055, .30), (.05, 1.62), (.10, 1.68), (.10, 1.74)], PLOMME, (0, 0, 0), 10)), boks(.30, .38, .30, '#ffd58a', (0, 1.94, 0), 0, 1.8, .03), dreid([(.30, 0), (.28, .05), (.06, .24), (0, .26)], PLOMME, (0, 2.13, 0), 8), kule((0, 2.24, 0), .24, SNO, (1.1, .5, 1.1), seg=10), L.ring(b((0, 1.52, .0)), .13, .035, '#2f8f52', 'Z', 12, 6), kule((0, 1.50, .15), .05, ROD, seg=7)]
    for x, z in ((.15, .15), (-.15, .15), (.15, -.15), (-.15, -.15)): O.append(stang((x, 1.75, z), (x, 2.13, z), .02, PLOMME, 5))
    ferdig(O, 'lykt', .4, .7)
    def flak():
        V, n = [], 26; r = lambda a: 1 + .11 * math.sin(a * 3 + 1) + .07 * math.sin(a * 5 + 2) + .03 * math.sin(a * 9)
        for rr, y in ((0, .20), (.55, .20), (.90, .17), (1.0, .08), (1.0, -.02), (.93, -.22), (.6, -.34), (0, -.36)): V += [b((math.cos(i / n * 2 * PI) * rr * r(i / n * 2 * PI), y + (.03 * noise.noise(Vector((math.cos(i / n * 2 * PI) * rr * 2, math.sin(i / n * 2 * PI) * rr * 2, 0))) if y > .1 else 0), -math.sin(i / n * 2 * PI) * rr * r(i / n * 2 * PI))) for i in range(n)]
        o = L.objekt('f', V, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i)[::-1] for j in range(7) for i in range(n)], SNO); a, c = np.array(L.lin('#f4faff')), np.array(L.lin('#7fd6ff')); return L.farg(o, lambda p, nn, k: a if p.z > .10 else c)
    f = flak(); f.name = f.data.name = 'tog_flak'; ut.append(f)
    q = L.smelt([kule((0, 0, 0), .8, '#fbf8ff'), kule((.42, .18, .1), .5, '#fbf8ff'), kule((-.4, .1, .2), .52, '#fbf8ff'), kule((.05, .42, -.1), .5, '#fbf8ff'), kule((.1, -.1, .42), .5, '#fbf8ff')], .12, 3, '#fbf8ff'); L.tynn(q, 170); q.name = q.data.name = 'tog_puff'; ut.append(q)
    for o in ut: print(o.name, sum(len(p.vertices) - 2 for p in o.data.polygons), len(o.data.vertices), flush=True)
    return ut
