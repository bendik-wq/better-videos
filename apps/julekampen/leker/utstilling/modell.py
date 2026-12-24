"""Modellene til Dyreutstillingen: salongen, catwalken, dommerbordet, redskapene og pynten.
Blender har z opp og y inn i bildet. Pynten bygges i dyrets eget rom: x framover, z opp, y til siden. Den er laget så 1 er halve avstanden mellom øynene (brillene), bredden på hatten eller radien på halsen."""
import bpy, math, random, os, numpy as np
from mathutils import Vector as V, Matrix, noise
TAU = math.tau; GULL, GULL2, ROD, MORK, SNO, KREM = '#ffc93c', '#ffbe14', '#c4122e', '#171226', '#f4f8ff', '#fff0d6'
def bygg(L):
    R = random.Random(7); ut = []; sin, cos, pi = math.sin, math.cos, math.pi; K = L.kule; bare = [b for b in os.environ.get('UTST_BARE', '').split(',') if b]
    def snu(o, M): o.data.transform(M); return o
    def T(x, y, z): return Matrix.Translation((x, y, z))
    def S(x, y, z): return Matrix.Diagonal((x, y, z, 1))
    def Ro(a, akse): return Matrix.Rotation(a, 4, akse)
    def ferdig(navn, obs, avstand=.3, styrke=.8, samples=10, tri=None):
        o = L.slaa([q for q in obs if q], 'utstilling_' + navn)
        if tri: L.tynn(o, tri)
        L.ao([o], avstand, styrke, samples=samples); o.hide_render = True; ut.append(o); return o
    def dreid(P, farge, n=20, glod=1, glatt=True, bunn=False, topp=False, f=None):  # uten lokk med mindre man ber om det
        ve = [(cos(k / n * TAU) * r * (f(k / n * TAU, j) if f else 1), sin(k / n * TAU) * r * (f(k / n * TAU, j) if f else 1), z) for j, (r, z) in enumerate(P) for k in range(n)]; m = len(P)
        fa = [(j * n + k, j * n + (k + 1) % n, (j + 1) * n + (k + 1) % n, (j + 1) * n + k) for j in range(m - 1) for k in range(n)] + ([tuple(range(n))[::-1]] if bunn else []) + ([tuple((m - 1) * n + k for k in range(n))] if topp else [])
        return L.objekt('d', ve, fa, farge, glod, glatt)
    def flate(f, nu, nv, farge, tykk=0, col=None, glod=1):
        o = L.objekt('f', [f(i / nu, j / nv) for j in range(nv + 1) for i in range(nu + 1)], [(j * (nu + 1) + i, j * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i) for j in range(nv) for i in range(nu)], farge, glod)
        if col: C = iter([L.lin(col(i / nu, j / nv)) for j in range(nv + 1) for i in range(nu + 1)]); L.mal(o, farge, glod, f=lambda co, c: next(C))
        if tykk: L.endre(o, ('SOLIDIFY', dict(thickness=tykk, offset=0)))
        return o
    def ruter(l, glod=1):  # flate firkanter med hver sin farge: (hjørnene, farge)
        o = L.objekt('r', [p for h, _ in l for p in h], [(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 3) for i in range(len(l))], '#ffffff', glod, glatt=False); C = [L.lin(f) for _, f in l for _ in range(4)]; it = iter(C); return L.mal(o, '#ffffff', glod, f=lambda co, c: next(it))
    def plate(kant, z0, z1, farge, topp=None, fas=.03, glod=1):  # en form sett ovenfra, trukket opp
        n = len(kant); o = L.objekt('p', [(x, y, z0) for x, y in kant] + [(x, y, z1) for x, y in kant], [tuple(range(n))[::-1], tuple(n + i for i in range(n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], farge, glod, glatt=False)
        if fas: L.endre(o, ('BEVEL', dict(width=fas, segments=2, limit_method='ANGLE')))
        return L.mal(o, farge, glod)
    def hjerte(r, tykk, farge, glod=1.12, n=26):  # hjerte som står: x bredde, z høyde, buler mot -y og +y
        P = [(16 * sin(a) ** 3 / 16, (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a)) / 16) for a in [k / n * TAU for k in range(n)]]; ve = []; ringer = [(1, 0), (.93, .55), (.72, .86), (.38, 1)]
        for s in (-1, 1): ve += [(x * q * r, s * h * tykk, (z * q + (1 - q) * .05) * r) for q, h in ringer for x, z in P] + [(0, s * tykk * 1.02, .05 * r)]
        b = len(ringer) * n + 1; fa = []
        for s in (0, 1):
            for j in range(len(ringer) - 1):
                for k in range(n): f = (s * b + j * n + k, s * b + j * n + (k + 1) % n, s * b + (j + 1) * n + (k + 1) % n, s * b + (j + 1) * n + k); fa.append(f if s else f[::-1])
            for k in range(n): f = (s * b + (len(ringer) - 1) * n + k, s * b + (len(ringer) - 1) * n + (k + 1) % n, s * b + b - 1); fa.append(f if s else f[::-1])
        fa += [(k, (k + 1) % n, b + (k + 1) % n, b + k) for k in range(n)]; return L.objekt('h', ve, fa, farge, glod)
    def stjerne(p, r, farge, tykk=.06, glod=1, spiss=.46, n=5):
        m = n * 2; ve = [(0, -tykk, 0), (0, tykk, 0)] + [(sin(q * pi / n) * r * (1 if q % 2 == 0 else spiss), 0, cos(q * pi / n) * r * (1 if q % 2 == 0 else spiss)) for q in range(m)]
        return snu(L.objekt('st', ve, [(0, 2 + q, 2 + (q + 1) % m) for q in range(m)] + [(1, 2 + (q + 1) % m, 2 + q) for q in range(m)], farge, glod, glatt=False), T(*p))
    def pote(p, r, farge, glod=1, d=.5):  # poteavtrykk som vender mot -y
        q = lambda x, z, a, b: K((p[0] + x * r, p[1], p[2] + z * r), r, farge, glod, 8, (a, d * .3, b)); return [q(0, -.18, .40, .33), q(-.50, .12, .15, .21), q(-.20, .42, .15, .22), q(.20, .42, .15, .22), q(.50, .12, .15, .21)]
    def vil(n): return not bare or n in bare

    # ---------------------------------------------------------------- Stellet
    if vil('balje'):
        Z = '#a4b6cb'; b = dreid([(.80, .10), (.86, .12), (.90, .30), (.945, .31), (.945, .35), (.915, .37), (.96, .58), (1.0, .60), (1.0, .64), (.975, .66), (1.02, .80), (1.09, .83), (1.10, .87), (1.05, .90), (.98, .87), (.93, .66)], Z, 26, 1.1); vann = dreid([(.94, .70), (.02, .70)], '#bfe9f4', 26, 1.08)
        hank = [snu(L.ring((0, 0, 0), .17, .038, GULL, 'Y', 12, 6, bue=pi), T(s * 1.06, 0, .56) @ Ro(-s * pi / 2, 'Y')) for s in (-1, 1)]; bein = [K((cos(a) * .72, sin(a) * .72, .07), .12, GULL, seg=8, s=(1, 1, .75)) for a in (.7, 2.44, 3.84, 5.58)]
        ferdig('balje', [snu(q, S(1.22, .92, 1)) for q in [b, vann, *hank, *bein]], .35)
    if vil('skum'):
        P = []
        for i in range(30): a = i * 2.4; r = .97 if i < 17 else .34 + .5 * R.random(); s = R.uniform(.13, .25) * (1 if i < 17 else 1.15); P.append(L.klump((cos(a) * r * 1.2, sin(a) * r * .9, .86 + R.uniform(-.02, .07) + (0 if i < 17 else -.04)), s))
        o = L.klumper(P, 8, 6); L.mal(o, SNO); L.farg(o, lambda p, n, c: L.lin('#cfe9fb') if n.z < -.1 else L.lin('#ffffff')); ferdig('skum', [o], .3, .5)
    if vil('borste'):
        o = [K((0, 0, .02), 1, ROD, 1.12, 14, (.34, .20, .075)), L.snor([(.26, 0, .03), (.48, 0, .045), (.72, 0, .03), (.94, 0, .02)], [.075, .06, .075, .05], ROD, 9, 1.12), K((.96, 0, .02), .06, GULL, seg=8), L.ring((.36, 0, .035), .08, .018, GULL, 'Y', 10, 5)]
        o += [L.ror((x, y, -.03), (x * 1.06, y * 1.1, -.21), .017, .010, KREM, 4) for x in np.linspace(-.25, .25, 7) for y in (-.12, -.04, .04, .12) if (x / .31) ** 2 + (y / .18) ** 2 < 1]; ferdig('borste', o, .1)
    if vil('svamp'):
        k = L.kasse((0, 0, 0), (.62, .40, .26), '#ffc53a', fas=.07); k = L.slaa([k], 's'); L.endre(k, ('SUBSURF', dict(levels=2, subdivision_type='SIMPLE'))); m = k.data; N = [v.normal.copy() for v in m.vertices]; [setattr(v, 'co', v.co + n * .018 * noise.noise(v.co * 14)) for v, n in zip(m.vertices, N)]; L.mal(k, '#ffb92a')
        hull = [K((x, y, z), r, '#d98a10', seg=6, s=(1, 1, 1)) for x, y, z, r in ((-.2, -.19, .03, .04), (.05, -.195, -.05, .05), (.2, -.19, .05, .035), (-.08, -.19, .07, .03), (.12, .02, .12, .05), (-.16, .06, .12, .045), (.31, 0, 0, .04), (-.31, .05, .03, .04))]
        skum = L.klumper([L.klump((R.uniform(-.28, .28), R.uniform(-.17, .17), -.14 + R.uniform(-.03, .03)), R.uniform(.06, .12)) for _ in range(12)], 7, 5); L.mal(skum, '#ffffff'); ferdig('svamp', [k, *hull, skum], .1)
    if vil('kjeks'): ferdig('kjeks', [K((x, 0, z), .10, '#c98a4b', seg=9, s=(1, .62, 1)) for x in (-.17, .17) for z in (-.07, .07)] + [L.kasse((0, 0, 0), (.34, .11, .14), '#c98a4b', fas=.04)] + [K((x, -.06, 0), .016, '#8a5426', seg=5) for x in (-.09, 0, .09)], .1)

    # ---------------------------------------------------------------- Salongen: bakvegg og rutete gulv. Origo er midt på golvet foran veggen
    if vil('salong'):
        B, D = 15.0, 13.0; r = 1.25; o = [ruter([(((x, y, 0), (x, y - r, 0), (x + r, y - r, 0), (x + r, y, 0)), '#f6ecd9' if (i + j) % 2 else '#54b6bd') for i in range(24) for j in range(11) for x, y in [(-B + i * r, -j * r)]])]
        o.append(ruter([(((x, 0, 2.3), (x + .75, 0, 2.3), (x + .75, 0, 7.6), (x, 0, 7.6)), '#2f97a3' if i % 2 else '#3aa9b3') for i in range(40) for x in [-B + i * .75]]))
        o += [L.kasse((-B + .375 + i * .75, -.06, 1.12), (.70, .10, 2.1), '#fbf3e2', fas=.03) for i in range(40)] + [L.kasse((0, -.12, 2.30), (30, .26, .16), GULL2, fas=.04), L.kasse((0, -.10, .10), (30, .22, .20), '#e9d7b8', fas=.03), L.kasse((0, -.10, 7.5), (30, .3, .26), GULL2, fas=.05)]
        for x in (-8.4, 0, 8.4):  # speil med pærer
            o += [snu(dreid([(1.42, 0), (1.42, .10), (1.30, .16), (1.18, .10)], GULL, 30), T(x, -.02, 4.75) @ Ro(pi / 2, 'X')), snu(dreid([(1.20, .07), (.01, .09)], '#d4ecf7', 30, 1.1), T(x, -.02, 4.75) @ Ro(pi / 2, 'X'))] + [K((x + cos(a) * 1.36, -.24, 4.75 + sin(a) * 1.36), .10, '#ffe3a0', 2.5, 7) for a in np.linspace(0, TAU, 15)[:-1]]
        for x in (-4.2, 4.2):  # hyller med flasker og håndklær
            for z in (3.35, 4.75):
                o += [L.kasse((x, -.42, z), (4.0, .74, .10), '#fff6e6', fas=.03)] + [L.kasse((x + s * 1.6, -.36, z - .16), (.08, .5, .24), GULL, fas=.02) for s in (-1, 1)]
                for i in range(6):
                    f = ['#ff6fa8', '#ffd24a', '#7a5fd0', '#58c878', '#ff8a4a', '#4aa3ff'][(i + int(z)) % 6]; X = x - 1.6 + i * .64; h = .46 + .2 * ((i * 3) % 4) / 3
                    if (i + int(x)) % 5 == 2: o += [snu(L.ror((-.24, 0, 0), (.24, 0, 0), .17, .17, c, 12), T(X, -.42, z + .22 + j * .30)) for j, c in ((0, f), (1, '#fff4e0'))]
                    else: o += [snu(dreid([(.17, 0), (.19, .04), (.19, h * .7), (.07, h * .84), (.07, h)], f, 10, 1.1, bunn=True), T(X, -.42, z + .05)), K((X, -.42, z + .09 + h), .085, GULL, seg=7)]
        o += pote((0, -.10, 6.75), .62, GULL); ferdig('salong', o, .6, .8, 8)
    if vil('bord'):  # et lite stellebord til dem som ikke får badekar
        ferdig('bord', [dreid([(.98, .66), (1.02, .70), (1.02, .78), (.98, .82), (.01, .82)], '#ff8fb8', 24), dreid([(1.03, .69), (1.05, .72), (1.03, .75)], GULL, 24), L.ror((0, 0, 0), (0, 0, .68), .14, .10, GULL, 10), dreid([(.52, 0), (.50, .07), (.16, .12)], GULL, 18)], .4)

    # ---------------------------------------------------------------- Catwalken. Rampa er i midten, og den runde enden er mot kameraet
    if vil('catwalk'):
        def omriss(b, y0, y1): return [(b, y1), (-b, y1)] + [(-b, y0)] + [(-cos(a) * b, y0 - sin(a) * b * .8) for a in np.linspace(0, pi, 17)[1:-1]] + [(b, y0)]
        o = [plate(omriss(2.42, -2.6, 9), 0, .44, '#fff2dc', fas=.05), plate(omriss(2.50, -2.6, 9), .30, .42, GULL, fas=.03), plate(omriss(1.98, -2.7, 9), .42, .475, GULL2, fas=.01), plate(omriss(1.86, -2.72, 9), .44, .50, ROD, fas=.015)]
        ferdig('catwalk', o, .5)
    if vil('portal'):
        o = [ruter([(((x, .8, 0), (x + 1.2, .8, 0), (x + 1.2, .8, 8.4), (x, .8, 8.4)), '#2b1450' if i % 2 else '#351a60') for i in range(24) for x in [-14.4 + i * 1.2]])]
        for s in (-1, 1):  # fløyelsgardiner i folder, samlet med gullsnor
            def g(u, v, s=s): u = 1 - u if s > 0 else u; b = 2.9 - 1.55 * sin(min(1, (1 - v) * 1.35) * pi * .62) ** 1.6; x = 3.15 - u * b; return (s * x, .10 + .17 * sin(u * 30 + v * 1.5) * (1 - .4 * v), v * 6.6)
            q = flate(g, 34, 14, ROD, 0, lambda u, v: '#d41c3a' if sin(u * 30 + v * 1.5) < 0 else '#8a0c22'); o += [q, L.snor([(s * 3.2, -.12, 2.5), (s * 2.6, -.30, 2.3), (s * 1.9, -.32, 2.42), (s * 1.62, -.18, 2.55)], .09, GULL, 7), K((s * 3.25, -.12, 2.5), .20, GULL, seg=8)]
        o.append(flate(lambda u, v: ((u - .5) * 6.5, -.16 + .10 * sin(u * 62), 6.9 - (1 - v) * (.95 + .55 * abs(sin(u * pi * 3)))), 60, 4, ROD, 0, lambda u, v: '#d41c3a' if sin(u * 62) < 0 else '#950f27')); o.append(L.snor([((u - .5) * 6.5, -.24, 6.9 - (.95 + .55 * abs(sin(u * pi * 3)))) for u in np.linspace(0, 1, 49)], .055, GULL, 5))
        for s in (-1, 1): o += [snu(dreid([(.52, 0), (.52, .3), (.40, .38), (.36, .5), (.34, 6.3), (.40, 6.45), (.54, 6.55), (.54, 6.85)], KREM, 16), T(s * 3.62, 0, 0)), *[snu(L.ring((0, 0, 0), .38, .06, GULL, 'Z', 16, 5), T(s * 3.62, 0, z)) for z in (.5, 3.3, 6.35)]]
        o.append(snu(flate(lambda u, v: (cos(pi * u) * (3.5 + v * .85), 0, sin(pi * u) * (1.55 + v * .85)), 30, 2, GULL2, .5), T(0, -.02, 6.8))); o.append(flate(lambda u, v: (-cos(pi * u) * 3.55 * v, .12, 6.8 + sin(pi * u) * 1.6 * v), 24, 3, '#5a1a78')); o += [stjerne((0, -.40, 9.35), .85, '#ffd257', .28, 1.5)] + pote((0, -.1, 7.45), .62, '#ffd24a')
        for s in (-1, 1): o += [L.kasse((s * 9.2, .55, 4.1), (9.4, .3, 6.7), '#1d0d3c', fas=.08)] + [L.kasse((s * 9.2, .42, z), (9.7, .26, .2), GULL2, fas=.05) for z in (.7, 7.5)] + [L.kasse((s * (9.2 + q * 4.8), .42, 4.1), (.2, .26, 7.0), GULL2, fas=.05) for q in (-1, 1)]
        ferdig('portal', o, .6, .8, 8)
    if vil('pult'):  # dommerbordet, buet mot -y
        def bue(b, t): a = (t - .5) * 1.25; return (sin(a) * b, -cos(a) * b + 3.6)
        P = [bue(4.05, t) for t in np.linspace(0, 1, 15)] + [bue(3.10, t) for t in np.linspace(1, 0, 15)]; o = [plate(P, 1.06, 1.20, '#fff2dc', fas=.04), flate(lambda u, v: (*[q * (1 + .012 * sin(u * 80)) for q in bue(3.93, u)][:1], bue(3.93, u)[1] - .05 * sin(u * 80), .04 + v * 1.04), 60, 4, '#8a1030', 0, lambda u, v: '#c01a3c' if sin(u * 80) > 0 else '#7a0c26')]
        o += [L.snor([(*bue(4.07, t), 1.12) for t in np.linspace(0, 1, 18)], .05, GULL, 6), L.snor([(*bue(4.0, t), .84 - .16 * abs(sin(t * pi * 6))) for t in np.linspace(0, 1, 50)], .045, GULL, 5)] + [snu(stjerne((0, 0, 0), .27, GULL, .09), T(*bue(4.08, t), .50) @ Ro((t - .5) * 1.25, 'Z')) for t in (.18, .5, .82)]
        ferdig('pult', o, .4)
    if vil('tavle'): ferdig('tavle', [snu(dreid([(.64, -.06), (.70, -.03), (.70, .03), (.64, .06)], GULL, 28), Ro(pi / 2, 'X')), snu(dreid([(.61, .055), (.01, .06)], '#ffffff', 28), Ro(pi / 2, 'X')), snu(dreid([(.61, .055), (.01, .06)], ROD, 20), Ro(-pi / 2, 'X')), L.ror((0, 0, -.66), (0, 0, -1.25), .06, .075, '#8a5a34', 8)], .15)
    if vil('stolpe'):  # gullstolpe med et tau til den neste, 2 lenger mot høyre
        ferdig('stolpe', [dreid([(.26, 0), (.26, .05), (.10, .11), (.05, .16), (.045, .92), (.075, .95), (.075, 1.0), (.04, 1.03)], GULL, 12), K((0, 0, 1.10), .10, GULL, seg=9), L.snor([(.06 + t * 1.88, 0, .93 - .36 * sin(t * pi) ** 1.1) for t in np.linspace(0, 1, 13)], .052, '#a50f28', 7)], .2)
    if vil('kamera'):
        kr = dreid([(.17, 0), (.17, .16), (.21, .18), (.21, .30), (.17, .31)], '#22181c', 14); o = [L.kasse((0, 0, 1.55), (.62, .36, .42), '#2c2540', fas=.05), snu(kr, T(0, -.16, 1.55) @ Ro(pi / 2, 'X')), snu(dreid([(.16, .30), (.01, .33)], '#5a7ac8', 14, 1.12), T(0, -.16, 1.55) @ Ro(pi / 2, 'X')), L.kasse((0, .02, 1.82), (.26, .24, .14), '#2c2540', fas=.03), snu(dreid([(.05, 0), (.24, .13), (.25, .16)], '#d8dfea', 14), T(.28, -.06, 1.98) @ Ro(pi / 2, 'X')), K((.28, -.13, 1.98), .08, '#fff6d8', 1.9, 7), L.ror((.28, 0, 1.75), (.28, 0, 1.98), .03, .03, GULL, 6), K((.24, 0, 1.78), .045, '#e8364c', 1.2, 6)]
        o += [L.ror((0, 0, 1.36), (cos(a) * .52, sin(a) * .52, 0), .045, .03, '#c98a4b', 6) for a in (pi / 2, pi / 2 + TAU / 3, pi / 2 - TAU / 3)]; ferdig('kamera', o, .2)
    if vil('pall'):  # tre trinn: første er i midten
        def tall(t, h, x, y, z):
            c = bpy.data.curves.new('t', 'FONT'); c.body = t; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.size = h; c.extrude = .05; c.offset = .035 * h; c.resolution_u = 3; q = bpy.data.objects.new('t', c); L.C.scene.collection.objects.link(q); dg = L.C.evaluated_depsgraph_get(); m = bpy.data.meshes.new_from_object(q.evaluated_get(dg), depsgraph=dg); bpy.data.objects.remove(q); q = bpy.data.objects.new('t', m); L.C.scene.collection.objects.link(q); L.mal(q, '#c4122e'); return snu(q, T(x, y, z) @ Ro(pi / 2, 'X'))
        o = []
        for t, x, h, b in (('1', 0, 1.5, 2.6), ('2', -2.7, .95, 2.6), ('3', 2.7, .6, 2.6)): o += [L.kasse((x, 0, h / 2), (b, 2.4, h), '#fff2dc', fas=.06), L.kasse((x, 0, h - .06), (b + .1, 2.5, .15), GULL, fas=.04), L.kasse((x, 0, h + .02), (b - .2, 2.2, .06), ROD, fas=.02), tall(t, h * .62 if h > .7 else .46, x, -1.22, h * .45)]
        ferdig('pall', o, .4)
    if vil('vifte'):
        o = [L.ring((0, -.16, 0), .92, .045, GULL, 'Y', 28, 6), L.ring((0, .16, 0), .92, .045, GULL, 'Y', 28, 6), L.ring((0, -.20, 0), .50, .022, GULL, 'Y', 22, 5)] + [L.snor([(cos(a) * .12, -.26, sin(a) * .12), (cos(a) * .55, -.23, sin(a) * .55), (cos(a) * .92, -.16, sin(a) * .92), (cos(a) * .92, .16, sin(a) * .92), (cos(a) * .3, .28, sin(a) * .3)], .016, GULL, 4) for a in np.linspace(0, TAU, 17)[:-1]]
        o += [K((0, -.26, 0), .15, '#e8364c', 1.12, 10, (1, .5, 1)), snu(dreid([(.28, 0), (.30, .1), (.26, .42), (.1, .5)], '#38b0b8', 14, 1.1), T(0, .14, 0) @ Ro(-pi / 2, 'X')), L.ror((0, .3, -.1), (0, .3, -1.35), .07, .09, GULL, 8), dreid([(.55, -1.46), (.52, -1.38), (.12, -1.30)], '#38b0b8', 18, 1.1)]; ferdig('vifte', o, .3)
        bl = []
        for i in range(4): bl.append(snu(flate(lambda u, v: ((v - .5) * .46 * (.35 + u), .20 * (v - .5), .10 + u * .72), 6, 4, '#ff7ab0', .02, glod=1.1), Ro(i * pi / 2, 'Y')))
        ferdig('blad', bl, .15)
    if vil('klype'): ferdig('klype', [L.kasse((s * .055, -.12, 0), (.07, .52, .15), '#e2b071', r=s * .10, fas=.02) for s in (-1, 1)] + [L.ring((0, -.06, 0), .10, .022, '#c8d2de', 'Z', 12, 5)], .1)

    # ---------------------------------------------------------------- Det som kastes
    if vil('tomat'):
        t = dreid([(.02, -.30), (.20, -.29), (.33, -.16), (.36, .02), (.30, .19), (.16, .26), (.02, .23)], '#d8301f', 16, 1.1, f=lambda a, j: 1 + .05 * cos(a * 5)); ferdig('tomat', [t] + [snu(flate(lambda u, v: (u * .30, (v - .5) * .13 * (1 - u) * 2.2, .02 - .10 * u * u), 4, 2, '#3f8a3a', .02), T(0, 0, .25) @ Ro(i * TAU / 5, 'Z')) for i in range(5)] + [L.ror((0, 0, .22), (.05, 0, .38), .03, .022, '#3f8a3a', 6), K((.20, -.26, .02), .07, '#7a3a14', seg=6, s=(1, .5, .8))], .15)
    if vil('hjerte'): ferdig('hjerte', [hjerte(.40, .17, '#ff3d6e')], .1, .4)
    if vil('klatt'):
        o = L.smelt(L.klumper([L.klump((0, 0, 0), (.30, .30, .16))] + [L.klump((cos(a) * d, sin(a) * d, -.03), (s, s, s * .6)) for a, d, s in [(i * .9, .26 + .12 * R.random(), .07 + .08 * R.random()) for i in range(7)]], 10, 7), .035, 3, '#5a3a1e', .5, .03, 9); L.farg(o, lambda p, n, c: [q * (1 + .5 * noise.noise(p * 7)) for q in L.lin('#64401f')]); ferdig('klatt', [o], .12, .7, tri=420)
        o = L.kopi(ut[-1]); L.farg(o, lambda p, n, c: (*[q * (1 + .35 * noise.noise(p * 8)) for q in L.lin('#cf2a18')], 1 - .1 / 3)); o.name = o.data.name = 'utstilling_tomatklatt'; ut.append(o)

    # ---------------------------------------------------------------- Pynten, i hodets rom (x framover)
    fram = Ro(pi / 2, 'Z')  # det som er bygd mot -y, skal vende mot +x
    if vil('solbriller'):
        o = []
        for s in (-1, 1):
            P = [(cos(a) * .86 + (.16 if cos(a) > 0 else 0) * max(0, sin(a)), sin(a) * (.62 if sin(a) < 0 else .56) + .30 * max(0, cos(a)) * max(0, sin(a))) for a in np.linspace(0, TAU, 25)[:-1]]; n = len(P); X = lambda q, d: [(s * (x * q + 1.02), d + .10 * (abs(x * q + 1.02) - .4) ** 2, z * q) for x, z in P]
            G = L.objekt('gl', X(.80, -.10) + [(s * 1.02, -.16 + .04, .02)], [(k, (k + 1) % n, n) if s > 0 else ((k + 1) % n, k, n) for k in range(n)], '#2a1a5e', 1.12); L.farg(G, lambda p, nn, c: [a + (b - a) * min(1, max(0, .5 + p.z * .9)) for a, b in zip(L.lin('#ff4fa0'), L.lin('#3a1a8a'))]); o += [G, L.snor(X(.92, -.10), .115, GULL, 7, lukket=True), L.snor([(s * 1.80, .10, .34), (s * 2.05, .55, .32), (s * 2.05, 1.6, .22), (s * 1.95, 2.3, .1)], .075, GULL, 6), stjerne((s * 1.86, -.02, .50), .24, '#ffffff', .10, 1.3)]
        o.append(L.snor([(-.26, -.10, .18), (0, -.17, .27), (.26, -.10, .18)], .09, GULL, 7)); ferdig('solbriller', [snu(q, fram) for q in o], .3)
    if vil('vipper'):  # lange vipper: tre på hvert øye
        o = []
        for s in (-1, 1):
            for a, l in ((.35, .62), (.80, .74), (1.25, .66)): p = V((s * (1 + cos(a) * .66), -.12, sin(a) * .72)); d = V((s * cos(a * .8), -.35, sin(a * .8) + .25)).normalized(); o.append(L.snor([p, p + d * l * .5 + V((0, -.06, -.04)), p + d * l + V((s * .05, -.04, .12))], [.085, .06, .012], '#1a1024', 5))
        ferdig('vipper', [snu(q, fram) for q in o], .1, .2)
    if vil('lepper'):  # knallrød leppestift: 1 er halve bredden
        def lep(z0, h, opp):
            def f(u, v): x = (u - .5) * 2; k = (1 - x * x) ** .6 if abs(x) < 1 else 0; a = v * TAU; return (x, -(.34 * k * (.55 + .45 * cos(a)) + .10 * k) + .35 * x * x, z0 * (1 - .5 * x * x) + h * k * sin(a) * (1 - (.32 * math.exp(-(x * 5) ** 2) if opp and sin(a) > 0 else 0)) + .16 * x * x)
            return flate(f, 16, 9, '#e0102e', glod=1.12)
        ferdig('lepper', [snu(q, fram) for q in (lep(.20, .26, True), lep(-.20, .28, False))], .15, .5)
    if vil('sloyfe'):  # stor gavesløyfe, 1 er bredden på hodet mellom ørene
        o = [snu(q, Ro(pi / 2, 'X')) for q in L.sloyfe(0, 0, 0, 1.55, '#e8204a', 18)]; o = [snu(q, T(0, 0, .30)) for q in o]; prikk = [K((s * x, -.30, z), .07, '#fff2dc', seg=6, s=(1, .4, 1)) for s in (-1, 1) for x, z in ((.45, .62), (.78, .42), (.50, .20))]; ferdig('sloyfe', [snu(q, fram) for q in o], .2, .6)
    if vil('krone'):
        n = 40; ve = [(cos(k / n * TAU) * r, sin(k / n * TAU) * r, z) for r, z in ((.86, 0), (.90, .22)) for k in range(n)] + [(cos(k / n * TAU) * (.98 + .10 * q), sin(k / n * TAU) * (.98 + .10 * q), .34 + .66 * q) for k in range(n) for q in [abs(cos(k / n * TAU * 4)) ** 1.6]]
        kr = L.objekt('kr', ve, [(j * n + k, j * n + (k + 1) % n, (j + 1) * n + (k + 1) % n, (j + 1) * n + k) for j in range(2) for k in range(n)], GULL); L.endre(kr, ('SOLIDIFY', dict(thickness=.08, offset=0))); kr.data.polygons.foreach_set('use_smooth', [True] * len(kr.data.polygons))
        o = [kr, L.ring((0, 0, .06), .90, .09, GULL, 'Z', 28, 6), L.ring((0, 0, .26), .93, .05, GULL2, 'Z', 28, 5), K((0, 0, .18), .84, '#b0102e', seg=16, s=(1, 1, .72))] + [K((cos(a) * 1.10, sin(a) * 1.10, 1.06), .115, '#ffe9a8', 1.15, 8) for a in [k / 8 * TAU for k in range(8)]] + [K((cos(a) * .99, sin(a) * .99, .16), .105, f, 1.15, 7, (.8, .8, 1.1)) for a, f in [(k / 8 * TAU, ['#e01838', '#2f8aff', '#24b46a', '#e01838'][k % 4]) for k in range(8)]]; ferdig('krone', o, .25)
    if vil('flosshatt'):
        o = [dreid([(.74, .06), (.72, .2), (.70, .8), (.78, 1.28), (.80, 1.34), (.76, 1.38), (.01, 1.40)], '#241a38', 26), dreid([(1.30, .16), (1.34, .13), (1.25, .02), (.9, -.02), (.70, .02), (.72, .10), (.95, .06), (1.24, .12), (1.30, .16)], '#241a38', 30), dreid([(.735, .10), (.765, .14), (.755, .38), (.725, .42)], '#e8204a', 26)]; o[1] = snu(o[1], S(1, 1, 1)); o += [snu(stjerne((0, 0, 0), .22, GULL, .10), T(0, -.80, .28))]; ferdig('flosshatt', [snu(q, fram) for q in o], .25)
    if vil('boa'):  # fjærboa: 1 er radien på halsen. Ligger rundt halsen i planet x-y, med to ender som henger ned foran
        P = [(cos(a) * 1.10, sin(a) * 1.10, .05 * sin(a * 3)) for a in np.linspace(0, TAU, 24)[:-1]]; E = [[(1.25 + .14 * t, s * (.42 + .22 * t), -.35 - 2.0 * t * (1 if s < 0 else .72)) for t in np.linspace(0, 1, 8)] for s in (-1, 1)]; Q = P + E[0] + E[1]; kjerne = L.klumper([L.klump(p, .30) for p in Q], 7, 5); L.mal(kjerne, '#ff4fa4'); fj = []; ve, fa = [], []
        for p in Q:
            for j in range(12):  # hver fjær er to trekanter som synes fra begge sider
                d = V((R.gauss(0, 1), R.gauss(0, 1), R.gauss(0, 1))).normalized(); u = d.cross(V((R.gauss(0, 1), R.gauss(0, 1), R.gauss(0, 1)))).normalized(); l = R.uniform(.46, .68); b = len(ve); q = V(p); ve += [q + d * .10, q + d * l * .72 + u * .17, q + d * l * 1.06 + V((0, 0, -.05)), q + d * l * .72 - u * .17]; fa += [(b, b + 1, b + 2, b + 3), (b + 3, b + 2, b + 1, b)]
        f = L.objekt('fj', ve, fa, '#ff7ac0', glatt=False); L.farg(f, lambda p, n, c: L.lin('#ffb8dc') if noise.noise(p * 6) > .05 else L.lin('#ff5cae')); ferdig('boa', [kjerne, f], .3, .6)
    if vil('kjede'):  # tykt gullkjede med et stort poteavtrykk
        o = []; n = 22
        for k in range(n): a = k / n * TAU; o.append(snu(snu(L.ring((0, 0, 0), .145, .058, GULL, 'Z', 10, 6), S(1.35, 1, 1)), T(cos(a) * 1.14, sin(a) * 1.14, 0) @ Ro(a + pi / 2, 'Z') @ Ro(pi / 2 * (k % 2) + .3, 'X')))
        m = [snu(dreid([(.62, -.07), (.70, -.03), (.70, .03), (.62, .07), (.56, .05), (.01, .05)], GULL, 26), Ro(pi / 2, 'X')), *pote((0, -.10, .02), .46, '#a8101c', 1.1, .6), L.ring((0, 0, .78), .14, .05, GULL, 'Y', 10, 6)]; o += [snu(q, T(1.42, 0, -.92) @ Ro(-.12, 'Y') @ fram) for q in m]; ferdig('kjede', o, .2, .6)
    if vil('rosett'):
        n = 40; o = []
        for r0, r1, y, f in ((.30, 1.0, 0, '#c4122e'), (.26, .80, -.06, '#ffd24a'), (.2, .60, -.12, '#fff2dc')): o.append(flate(lambda u, v, r0=r0, r1=r1, y=y: (cos(u * TAU) * (r0 + (r1 - r0) * v), y - .05 * sin(u * TAU * 18) * v, -sin(u * TAU) * (r0 + (r1 - r0) * v)), 90, 2, f, 0))
        o += [snu(dreid([(.36, .16), (.38, .20), (.01, .24)], GULL, 20), Ro(pi / 2, 'X')), *pote((0, -.25, .0), .24, '#c4122e')] + [L.kasse((s * .30, .06, -1.15), (.34, .04, 1.4), c, r=s * .20, akse='Y', fas=0) for s, c in ((-1, '#c4122e'), (1, '#ffd24a'))]; ferdig('rosett', [snu(q, fram) for q in o], .2, .6)
    return ut
