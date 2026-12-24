"""Rekvisittene til Pakkeleken: fem slags pakker, det som ligger i dem, vekkerklokka, terningen og den lune kroken med bord, vindu, peis og tre.
Blender har z opp, og kameraet ser fra -y. Papir og bånd på pakkene er hvite og får farge i scene.js, så én modell holder til alle fargene."""
import math, random
from mathutils import Vector, Matrix, noise
GULL, HVIT, KREM, ROD, VIN, GRAN, TRE, TRE2, TRE3 = '#ffc93c', '#ffffff', '#fff2dc', '#c81c30', '#7b0a1d', '#1f7a4a', '#a8672f', '#7a4320', '#4e2812'
T = math.tau

def bygg(L):
    random.seed(24); V, K, Q, R_, D = Vector, L.kasse, L.kule, L.ror, L.D; ut = []; sin, cos = math.sin, math.cos
    def ferdig(obs, navn): o = L.slaa([q for q in obs if q], 'pakke_' + navn); ut.append(o); return o
    def flytt(o, p=(0, 0, 0), r=0, akse='Z', s=1): o.data.transform(Matrix.Translation(p) @ Matrix.Rotation(r, 4, akse) @ (Matrix.Diagonal((*s, 1)) if isinstance(s, tuple) else Matrix.Scale(s, 4))); return o
    def alle(obs, *a, **k): return [flytt(o, *a, **k) for o in obs]
    def drei(P, farge, n=32, akse='Z', glod=1, f=None, glatt=True):  # dreid form: P = [(radius, høyde)] eller [(radius, høyde, farge)]
        ve = [(cos(k / n * T) * p[0] * (f(k / n * T, j) if f else 1), sin(k / n * T) * p[0] * (f(k / n * T, j) if f else 1), p[1]) for j, p in enumerate(P) for k in range(n)]
        fa = [(j * n + k, j * n + (k + 1) % n, (j + 1) * n + (k + 1) % n, (j + 1) * n + k) for j in range(len(P) - 1) for k in range(n) if P[j][:2] != P[j + 1][:2]]
        o = L.objekt('d', ve, fa, farge, glod, glatt)
        if len(P[0]) > 2: C = iter([L.lin(p[2]) for p in P for _ in range(n)]); L.mal(o, farge, glod, f=lambda co, c: next(C))
        if akse == 'Y': o.data.transform(Matrix.Rotation(math.pi / 2, 4, 'X'))  # høyden peker mot kameraet
        if akse == 'X': o.data.transform(Matrix.Rotation(math.pi / 2, 4, 'Y'))
        return o
    def bane(P, r, farge, n=8, glod=1, f=None):
        P = [V(p) for p in P]; ve, fa, m = [], [], len(P)
        for i, p in enumerate(P):
            q = (P[min(m - 1, i + 1)] - P[max(0, i - 1)]).to_track_quat('Z', 'Y'); rr = r(i / (m - 1)) if callable(r) else r
            ve += [p + q @ V((cos(k / n * T) * rr, sin(k / n * T) * rr, 0)) for k in range(n)]
        for i in range(m - 1): fa += [(i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k) for k in range(n)]
        o = L.objekt('b', ve, fa + [tuple(range(n))[::-1], tuple((m - 1) * n + k for k in range(n))], farge if isinstance(farge, str) else HVIT, glod)
        if not isinstance(farge, str): C = iter([L.lin(farge(i / (m - 1))) for i in range(m) for _ in range(n)]); L.mal(o, HVIT, glod, f=lambda co, c: next(C))
        return o
    def myk(obs, vox, polys, farge, f=None, glatt=7):
        o = L.slaa(obs, 'm'); L.endre(o, ('REMESH', dict(mode='VOXEL', voxel_size=vox)), ('SMOOTH', dict(factor=.6, iterations=glatt))); L.endre(o, ('DECIMATE', dict(ratio=min(1, polys / max(1, len(o.data.polygons) * 2)))))
        o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); return L.mal(o, farge, f=f)
    def boks(p, s, farge, fas=.03, seg=3, biter=1, r=0, akse='Z', f=None, glod=1):  # eske med runde kanter og nok punkter til bakt skygge
        o = K((0, 0, 0), s, farge, fas=0); m = [('SUBSURF', dict(levels=biter, render_levels=biter, subdivision_type='SIMPLE'))] if biter else []; L.endre(o, *m, ('BEVEL', dict(width=fas, segments=seg, limit_method='ANGLE')))
        for q in o.data.polygons: q.use_smooth = min((o.data.vertices[a].co - o.data.vertices[b].co).length for a, b in q.edge_keys) < fas * .9
        L.mal(o, farge, glod, f=f); return flytt(o, p, r, akse)
    def stjerne(p, r, farge, tykk=.06, glod=1, akse='Y', spiss=.46, n=5):  # stjerne med rygg, vendt mot kameraet (Y) eller opp (Z)
        m = n * 2; ve = [(0, 0, tykk)] + [(sin(q * math.pi / n) * r * (1 if q % 2 == 0 else spiss), cos(q * math.pi / n) * r * (1 if q % 2 == 0 else spiss), 0) for q in range(m)]
        o = L.objekt('st', ve, [(0, 1 + (q + 1) % m, 1 + q) for q in range(m)], farge, glod, glatt=False)
        if akse == 'Y': o.data.transform(Matrix.Rotation(math.pi / 2, 4, 'X'))
        o.data.transform(Matrix.Translation(p)); return o
    def tekst(t, h, farge, tykk=.02, glod=1, fet=.012, akse='Y'):
        c = D.curves.new('t', 'FONT'); c.body = t; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.size = h; c.extrude = tykk; c.offset = fet * h; c.resolution_u = 2; o = D.objects.new('t', c); L.C.scene.collection.objects.link(o)
        dg = L.C.evaluated_depsgraph_get(); m = D.meshes.new_from_object(o.evaluated_get(dg), depsgraph=dg); D.objects.remove(o); q = D.objects.new('t', m); L.C.scene.collection.objects.link(q); L.mal(q, farge, glod)
        if akse == 'Y': q.data.transform(Matrix.Rotation(math.pi / 2, 4, 'X'))
        return q
    def flate(f, nu, nv, farge, tykk=0, col=None, glatt=True):  # rutenett: f(u, v) -> punkt
        ve = [f(i / nu, j / nv) for j in range(nv + 1) for i in range(nu + 1)]; fa = [(j * (nu + 1) + i, j * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i) for j in range(nv) for i in range(nu)]; o = L.objekt('f', ve, fa, farge, glatt=glatt)
        if col: C = iter([L.lin(col(i / nu, j / nv)) for j in range(nv + 1) for i in range(nu + 1)]); L.mal(o, farge, f=lambda co, c: next(C))
        if tykk: L.endre(o, ('SOLIDIFY', dict(thickness=tykk, offset=0)))
        return o

    # ------------------------------------------------------------ pakkene
    papir = lambda H: (lambda co, c: [q * (.8 + .2 * min(1, max(0, co.z / H + .5)) + .03 * noise.noise(co * 5)) for q in c])
    def lokke(R, b, h, vinkel, opp=0, n=11, tykk=.014):  # én løkke av silkebånd ut fra knuten
        ve = []
        for k in range(n + 1):
            t = k / n * T; x = (.03 + sin(t / 2) ** 1.15) * R; z = sin(t) * h * (1 if t < math.pi else .55) + .02; br = b * (.35 + .65 * sin(t / 2))
            for w in (-1, 0, 1): ve.append((x - .03 * R * abs(w), w * br / 2, z - (.02 * R if w == 0 else 0) * cos(t)))
        o = L.objekt('l', ve, [(k * 3 + j, k * 3 + 3 + j, k * 3 + 4 + j, k * 3 + 1 + j) for k in range(n) for j in range(2)], HVIT); L.endre(o, ('SOLIDIFY', dict(thickness=tykk, offset=0)))
        o.data.transform(Matrix.Rotation(vinkel, 4, 'Z') @ Matrix.Rotation(-opp, 4, 'Y')); L.mal(o, HVIT, f=lambda co, c: [q * (.72 + .28 * min(1, co.length / R)) for q in c]); return o
    def hale(R, b, vinkel, fall=0):  # båndende med svalehale
        P = [(.02, .03), (R * .3, .05), (R * .6, .012), (R * .85, .04), (R, .075 - fall)]; ve = []
        for k, (x, z) in enumerate(P): e = k == len(P) - 1; ve += [(x + (.06 if e else 0), -b / 2, z), (x - (.05 if e else 0), 0, z + .006), (x + (.06 if e else 0), b / 2, z)]
        o = L.objekt('h', ve, [(k * 3 + j, k * 3 + 3 + j, k * 3 + 4 + j, k * 3 + 1 + j) for k in range(len(P) - 1) for j in range(2)], HVIT); L.endre(o, ('SOLIDIFY', dict(thickness=.012, offset=0))); L.mal(o, '#ececec'); return flytt(o, r=vinkel)
    knute = lambda r: boks((0, 0, r * .75), (r * 1.7, r * 2, r * 1.5), HVIT, r * .5, 3, 0)
    def strek(s, W, Dy, H, b): return boks(((s * 0), -Dy / 2 - .006, H / 2), (b, .022, H), HVIT, .008, 1, 0, f=lambda co, c: [q * (1 if abs(co.x) < b * .36 else .8) for q in c])
    def kryss(W, H, b):  # bånd på alle fire sidene
        return [flytt(strek(0, W, W, H, b), r=k * T / 4) for k in range(4)]
    mork = lambda s, z, rund=False: drei([(s, z), (0, z)], '#241430', 28) if rund else K((0, 0, z - .01), (s, s, .02), '#241430', fas=0)
    # 0 eske: kvadratisk med stjerner og klassisk sløyfe
    W, H, LH = .8, .56, .17
    ferdig([boks((0, 0, H / 2), (W, W, H), HVIT, .03, 3, 2, f=papir(H)), mork(W - .1, H + .006)], 'p0')
    ferdig(kryss(W, H, .15) + [flytt(stjerne((x, -W / 2 - .002, z), .068, HVIT, .012), r=a * T / 4) for a in range(4) for x, z in ((-.25, .16), (.25, .16), (-.2, .39), (.29, .4))], 'b0')
    ferdig([boks((0, 0, LH / 2), (W + .07, W + .07, LH), HVIT, .035, 3, 2, f=papir(LH))], 'l0')
    ferdig(kryss(W + .07, LH + .006, .15) + [boks((0, 0, LH), (.15, W + .08, .018), HVIT, .006, 1, 0), boks((0, 0, LH + .001), (W + .08, .15, .018), HVIT, .006, 1, 0)], 'm0')
    ferdig([lokke(.36, .2, .2, .25, .25), lokke(.36, .2, .2, .25 + math.pi, .25), hale(.4, .12, -.55), hale(.42, .12, math.pi + .95), knute(.07)], 's0')
    # 1 hatteske: rund med loddrette striper og fire løkker
    r, H, LH = .44, .48, .15; bue = lambda a, b, rr, z0, z1: flate(lambda u, v: (cos(a + (u - .5) * b) * rr, sin(a + (u - .5) * b) * rr, z0 + (z1 - z0) * v), 3, 1, HVIT)
    ferdig([drei([(0, 0), (r - .03, 0), (r, .03), (r, .2), (r, .36), (r, H), (r - .03, H), (r - .05, H - .06)], HVIT, 40, f=None), mork(r - .02, H - .03, 1)], 'p1'); L.mal(ut[-1], HVIT, f=lambda co, c: L.lin('#241430') if co.z > H - .08 and math.hypot(co.x, co.y) < r - .04 else [.84 + .3 * co.z] * 3)
    ferdig([bue(k / 12 * T, .2, r + .006, .02, H) for k in range(12)], 'b1')
    ferdig([drei([(r + .035, 0), (r + .045, .012), (r + .045, LH - .03), (r + .02, LH), (.2, LH + .012), (0, LH + .014)], HVIT, 40), drei([(r - .02, .05), (0, .05)], '#dddddd', 24)], 'l1')
    ferdig([drei([(r + .05, .02), (r + .058, .03), (r + .058, .085), (r + .05, .095)], HVIT, 40), boks((0, 0, LH + .008), (.13, r * 2 + .08, .02), HVIT, .006, 1, 0), boks((0, 0, LH + .009), (r * 2 + .08, .13, .02), HVIT, .006, 1, 0)], 'm1')
    ferdig([lokke(.31, .17, .17, k * T / 4 + T / 8, .22) for k in range(4)] + [lokke(.2, .14, .14, k * T / 4, .75, 9) for k in range(2)] + [knute(.06)], 's1')
    # 2 lang eske med skrå striper
    Wx, Wy, H, LH = 1.25, .54, .33, .13
    ferdig([boks((0, 0, H / 2), (Wx, Wy, H), HVIT, .028, 3, 2, f=papir(H)), K((0, 0, H - .004), (Wx - .1, Wy - .1, .02), '#241430', fas=0)], 'p2')
    skraa = [L.objekt('s', [V((s * x + s * d, s * (-Wy / 2 - .006), z)) for d, z in ((-.05, .012), (.05, .012), (.18, H), (.08, H))], [(0, 1, 2, 3)], HVIT) for s in (-1, 1) for x in (-.5, -.3, .14, .34)]
    side = lambda LX, LY, HH, b: [boks((0, s * (LY / 2 + .006), HH / 2), (b, .022, HH), HVIT, .008, 1, 0) for s in (-1, 1)]
    ferdig(side(Wx, Wy, H, .16) + skraa, 'b2')
    ferdig([boks((0, 0, LH / 2), (Wx + .06, Wy + .06, LH), HVIT, .032, 3, 2, f=papir(LH))], 'l2')
    ferdig(side(Wx, Wy + .06, LH, .16) + [boks((0, 0, LH), (.16, Wy + .074, .02), HVIT, .006, 1, 0)], 'm2')
    ferdig([lokke(.33, .19, .18, .12, .2), lokke(.33, .19, .18, .12 + math.pi, .2), hale(.48, .12, -.3), hale(.5, .12, math.pi + .35), knute(.065)], 's2')
    # 3 gavepose med stjerne, hanker og silkepapir
    H = .74; lag = 5; omr = []
    for j in range(lag + 1):
        v = j / lag; bx, by, inn = .3 + .035 * v, .165 + .02 * v, .075 * v ** 1.5
        omr += [(-bx, -by, H * v), (-bx / 3, -by * 1.03, H * v), (bx / 3, -by * 1.03, H * v), (bx, -by, H * v), (bx - inn, 0, H * v), (bx, by, H * v), (bx / 3, by * 1.03, H * v), (-bx / 3, by * 1.03, H * v), (-bx, by, H * v), (-bx + inn, 0, H * v)]
    o = L.objekt('p', omr, [(j * 10 + k, j * 10 + (k + 1) % 10, (j + 1) * 10 + (k + 1) % 10, (j + 1) * 10 + k) for j in range(lag) for k in range(10)] + [tuple(range(10))[::-1]], HVIT, glatt=False); L.endre(o, ('SOLIDIFY', dict(thickness=.014, offset=-1))); ferdig([L.mal(o, HVIT, f=papir(H * 2)), K((0, 0, H * .72), (.52, .26, .01), '#3a2440', fas=0)], 'p3')
    hank = lambda s: bane([(-.13, s * .195, H - .12), (-.13, s * .2, H), *[(-.13 * cos(a), s * (.2 - .03 * sin(a)), H + .24 * sin(a)) for a in [math.pi * k / 10 for k in range(11)]], (.13, s * .2, H), (.13, s * .195, H - .12)], .017, HVIT, 6)
    ferdig([hank(-1), hank(1), stjerne((0, -.178, H * .42), .19, HVIT, .035), flytt(stjerne((0, -.178, H * .42), .19, HVIT, .035), r=math.pi)] + [boks((0, s * .186, H - .03), (.62, .012, .05), HVIT, .004, 1, 0) for s in (-1, 1)] + [L.ring((x, -s * .197, H - .12), .024, .008, HVIT, n=10, k=5) for s in (1, -1) for x in (-.13, .13)], 'b3')
    ve, fa, n = [], [], 16
    for lg in range(2):
        b0 = len(ve)
        for j, (rr, z) in enumerate(((.2, -.1), (.62, -.02), (.95, .08), (1.12, .2), (1.24, .27))):
            for k in range(n): a = (k + lg * .5) / n * T; ta = 1 + (.16 if k % 2 else -.12) * (j / 4) + .1 * sin(k * 2.7 + lg * 4) * (j > 1); ve.append((cos(a) * .24 * rr * ta * (1 - .25 * lg), sin(a) * .115 * rr * ta * (1 - .25 * lg), z + lg * .06 + (j > 2) * (.05 * sin(k * 1.9 + lg * 2) + (.05 if k % 2 else -.03))))
        fa += [(b0 + j * n + k, b0 + j * n + (k + 1) % n, b0 + (j + 1) * n + (k + 1) % n, b0 + (j + 1) * n + k) for j in range(4) for k in range(n)]
    o = L.objekt('t', ve, fa, HVIT, glatt=False); L.endre(o, ('SOLIDIFY', dict(thickness=.01, offset=0))); L.mal(o, HVIT, f=lambda co, c: [q * (.72 + .28 * min(1, max(0, co.z / .22))) for q in c]); ferdig([o], 'l3')
    # 4 stor pakke med prikker og pyntesløyfe med mange løkker
    W, H, LH = 1.04, .82, .2
    ferdig([boks((0, 0, H / 2), (W, W, H), HVIT, .035, 3, 2, f=papir(H)), mork(W - .12, H + .006)], 'p4')
    prikk = lambda x, z, rr: drei([(rr, W / 2 + .002), (0, W / 2 + .012)], HVIT, 9, 'Y')
    ferdig(kryss(W, H, .19) + [boks((0, 0, H * .5), (W + .026, W + .026, .15), HVIT, .008, 1, 0)] + [flytt(flytt(prikk(0, 0, rr), (x, 0, z)), r=a * T / 4) for a in range(4) for x, z, rr in ((-.34, .17, .06), (.34, .2, .05), (-.23, .28, .035), (-.36, .66, .05), (.32, .64, .06), (.2, .13, .035), (-.2, .68, .035))], 'b4')
    ferdig([boks((0, 0, LH / 2), (W + .08, W + .08, LH), HVIT, .04, 3, 2, f=papir(LH))], 'l4')
    ferdig(kryss(W + .08, LH + .006, .19) + [boks((0, 0, LH), (.19, W + .09, .02), HVIT, .006, 1, 0), boks((0, 0, LH + .001), (W + .09, .19, .02), HVIT, .006, 1, 0)], 'm4')
    ferdig([lokke(.4, .17, .16, k * T / 8, .12, 9) for k in range(8)] + [lokke(.31, .16, .15, (k + .5) * T / 6, .62, 9) for k in range(6)] + [lokke(.2, .13, .12, k * T / 3 + .3, 1.15, 8) for k in range(3)] + [hale(.62, .13, .4, .02), hale(.62, .13, math.pi - .5, .02)], 's4')

    # ------------------------------------------------------------ det som ligger i pakkene (bunnen i origo)
    # Gullbarre på fløyelspute
    pute = K((0, 0, 0), (1.5, 1.12, .34), VIN, fas=0); L.endre(pute, ('SUBSURF', dict(levels=3, render_levels=3, subdivision_type='SIMPLE')))
    for v in pute.data.vertices: x, y = v.co.x / .75, v.co.y / .56; k = max(0, 1 - x * x) ** .55 * max(0, 1 - y * y) ** .55; v.co.z = v.co.z / .17 * (.02 + .17 * k) + .03 * noise.noise(V((x * 3, y * 3, 0))) * (1 - k); v.co.x *= 1 - .12 * (1 - y * y); v.co.y *= 1 - .12 * (1 - x * x)
    pute.data.polygons.foreach_set('use_smooth', [True] * len(pute.data.polygons)); L.mal(pute, '#b0122c', f=lambda co, c: [q * (.75 + .5 * max(0, co.z / .2)) for q in c]); flytt(pute, (0, 0, .19))
    kant = [(sx * .75 * (1 - .12 * (1 - (t * 2 - 1) ** 2) * (ak == 1)), sy * .56 * (1 - .12 * (1 - (t * 2 - 1) ** 2) * (ak == 0)), .19) for ak, pr in ((0, lambda t: (t * 2 - 1, -1)), (1, lambda t: (1, t * 2 - 1)), (0, lambda t: (1 - t * 2, 1)), (1, lambda t: (-1, 1 - t * 2))) for t in [k / 7 for k in range(7)] for sx, sy in [pr(t)]]
    R = [pute, bane(kant + kant[:1], .024, GULL, 6)] + [q for sx in (-1, 1) for sy in (-1, 1) for q in (Q((sx * .77, sy * .575, .19), .055, GULL, seg=8), R_((sx * .79, sy * .59, .18), (sx * .88, sy * .66, .04), .03, .065, '#ffb92e', 8))]
    b0, b1, bh = (.56, .3), (.44, .19), .3; bar = L.objekt('b', [(sx * x, sy * y, z) for (x, y), z in ((b0, 0), (b1, bh)) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))], [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], GULL, glatt=False)
    L.endre(bar, ('SUBSURF', dict(levels=2, render_levels=2, subdivision_type='SIMPLE')), ('BEVEL', dict(width=.035, segments=3, limit_method='ANGLE'))); L.mal(bar, '#ffcf45')
    for p in bar.data.polygons: p.use_smooth = p.area < .008
    topp = [stjerne((0, 0, bh), .13, '#ffe07a', .05, akse='Z')] + [boks((0, s * .15, bh), (.8, .02, .03), '#ffe07a', .008, 1, 0) for s in (-1, 1)] + [boks((s * .39, 0, bh), (.02, .3, .03), '#ffe07a', .008, 1, 0) for s in (-1, 1)]
    hel = math.atan2(b0[1] - b1[1], bh); fr = flytt(tekst('1500', .24, '#fff0b0', .016), r=-hel, akse='X'); flytt(fr, (0, -(b0[1] + b1[1]) / 2 - .012, bh / 2 - .005))
    ferdig(R + alle([bar, *topp, fr], (0, 0, .33), .16), 'gull')
    # Julesjekken: et stort papirark med bølge, tall og lakksegl
    boy = lambda o: (o.data.transform(Matrix.Identity(4)), [setattr(v, 'co', V((v.co.x, v.co.y - .09 * sin(v.co.x * 3.2 + .6), v.co.z + .03 * sin(v.co.x * 3.2)))) for v in o.data.vertices], o)[2]
    ark = lambda b, h, y, farge, tykk: flate(lambda u, v: ((u - .5) * b, y, (v - .5) * h), 22, 2, farge, tykk)
    R = [ark(1.62, .84, 0, '#fff4da', .024), ark(1.62, .1, -.016, '#1f8a55', .004)] + [ark(1.52, .022, -.016, GULL, .006) for _ in range(2)]; flytt(R[1], (0, 0, .33)); flytt(R[2], (0, 0, .25)); flytt(R[3], (0, 0, -.37))
    R += [flytt(tekst('JULESJEKK', .1, HVIT, .004), (0, -.022, .33)), flytt(tekst('1000', .42, '#c81c30', .016, fet=.03), (-.1, -.024, -.02)), ark(.7, .012, -.018, '#5a4a6a', .004)]; flytt(R[-1], (-.34, 0, -.28))
    R += [bane([(-.6 + k * .03, -.022, -.24 + .05 * sin(k * 1.4) * (1 - k / 26)) for k in range(18)], .008, '#1c3f9a', 5)]
    segl = drei([(.15, 0), (.17, .02), (.14, .045), (.1, .03), (0, .03)], '#d21f35', 22, 'Y', f=lambda a, j: 1 + (.06 * sin(a * 5) + .03 * sin(a * 9) if j < 3 else 0)); R += [flytt(segl, (.58, -.012, -.16)), stjerne((.58, -.045, -.16), .075, GULL, .03)] + [L.objekt('b', [(.53 + d, -.02, -.24), (.6 + d, -.02, -.24), (.6 + d * 2.4, -.02, -.47), (.565 + d * 2.4, -.02, -.43), (.53 + d * 2.4, -.02, -.47)], [(0, 1, 2, 3, 4)], '#a5122a', glatt=False) for d in (-.03, .05)]
    ferdig(alle([boy(o) for o in R], (0, 0, .5), -.16, 'X'), 'sjekk')
    # Sekk full av mynter
    def mynt(p, a, b, s=1):
        n = 10; o = drei([(.112, -.018), (.118, .01), (.1, .018), (.086, .011), (0, .011)], '#ffc93c', n); q = stjerne((0, 0, .012), .06, '#ffe07a', .014, akse='Z'); u = L.objekt('u', [(cos(k / n * T) * .112, sin(k / n * T) * .112, -.018) for k in range(n)], [tuple(range(n))[::-1]], '#e8a51e')
        o = L.slaa([o, q, u], 'm'); o.data.transform(Matrix.Translation(p) @ Matrix.Rotation(b, 4, 'Z') @ Matrix.Rotation(a, 4, 'X') @ Matrix.Scale(s, 4)); return o
    ringer = [(0, 0), (.42, .01), (.56, .12), (.6, .32), (.54, .52), (.44, .66), (.42, .72), (.5, .79), (.53, .83), (.49, .85), (.4, .78), (.38, .7)]; br = L.lin('#c89352')
    s = drei(ringer, '#c89352', 28, f=lambda a, j: 1 + (.035 * sin(a * 5 + j * .7) + .02 * sin(a * 11) if j > 0 else 0)); L.mal(s, '#c89352', f=lambda co, c: [q * (.82 + .22 * noise.noise(co * 5) + .1 * sin(co.z * 90) * .4) for q in br])
    lapp = stjerne((0, -.6, .36), .2, '#d21f35', .03); R = [s, lapp, L.ring((0, 0, .69), .45, .028, ROD, akse='Z', n=30, k=6)] + [Q((0, 0, .62), .36, '#c47a10', seg=14, s=(1, 1, .7))]
    for k in range(22): a = k * 2.39996; u = math.sqrt((k + .5) / 22); R.append(mynt((cos(a) * u * .35, sin(a) * u * .35, .72 + .2 * math.sqrt(max(0, 1 - u * u)) + .02), .5 * sin(k * 1.7) + .2, a))
    for k, (x, y, a, b) in enumerate(((-.5, -.42, .1, 0), (-.68, -.3, .06, 1), (.52, -.45, .08, 2), (.66, -.28, .1, .4), (.3, -.62, .05, 1.3), (-.25, -.66, .1, 2.2), (.6, -.47, 1.2, .5))): R.append(mynt((x, y, .02 + (.03 if k == 6 else 0)), a, b, 1.15))
    ferdig(R, 'mynt')
    # Sølvtøy: tekanne på fat, helt i sølv (får eget metall i scene.js)
    rif = lambda a, j: 1 + (.035 * abs(sin(a * 6)) if 1 < j < 8 else 0); S1, S2 = '#eef2fb', '#c9d2e6'
    R = [drei([(0, .02), (.7, .02), (.78, .05), (.84, .09), (.86, .08), (.8, .03), (.7, 0), (0, 0)][::-1], S1, 40, f=lambda a, j: 1 + .015 * sin(a * 20)), L.ring((0, 0, .085), .845, .022, S1, akse='Z', n=48, k=4, f=lambda a, t: 1 + .35 * sin(a * 24)), drei([(.2, .02), (.25, .05), (.16, .1), (.26, .16), (.4, .27), (.46, .42), (.43, .56), (.31, .68), (.24, .72), (.25, .75), (.2, .76)], S1, 42, f=rif), drei([(.235, .75), (.22, .8), (.13, .86), (.05, .88), (.045, .91), (.075, .95), (.05, 1.0), (0, 1.01)], S1, 30),
         bane([(-.38, 0, .36), (-.55, 0, .42), (-.62, 0, .56), (-.68, 0, .7), (-.76, 0, .76)], lambda u: .1 - .06 * u, S1, 14), bane([(.38, 0, .58), (.52, 0, .7), (.66, 0, .68), (.72, 0, .54), (.66, 0, .38), (.5, 0, .3), (.4, 0, .33)], lambda u: .03 + .014 * sin(u * math.pi), S1, 9), L.ring((0, 0, .43), .475, .014, S2, akse='Z', n=48, k=5)] + [stjerne((0, -.47, .48), .1, S1, .05)]
    kopp = lambda x, y: alle([drei([(.06, 0), (.07, .02), (.05, .04), (.1, .1), (.13, .2), (.14, .24), (.125, .235), (.1, .12), (0, .1)], S1, 22), L.ring((.15, 0, .15), .05, .013, S1, n=14, k=5)], (x, y, .04)); ferdig(R + kopp(-.42, -.45) + kopp(.45, -.42), 'solv')
    # Marsipangris med rød sløyfe
    ro = L.lin('#ffb1bd'); kr = [Q((0, .1, .46), .4, HVIT, seg=18, s=(.98, 1.2, .95)), Q((0, -.34, .62), .29, HVIT, seg=16)] + [R_((sx * .2, y, .0), (sx * .19, y * .8, .35), .1, .15, HVIT, 12) for sx in (-1, 1) for y in (-.2, .38)] + [R_((0, -.5, .56), (0, -.69, .55), .15, .13, HVIT, 14)]
    ore = lambda s: flytt(myk([Q((0, 0, 0), .13, HVIT, seg=10, s=(1, .45, 1.15))], .03, 260, '#ff9fb0', glatt=3), (s * .2, -.32, .87), s * .5, 'Y')
    R = [myk(kr, .035, 1850, '#ffb1bd', lambda co, c: [q * (.95 + .08 * noise.noise(co * 6)) for q in ro], 6), ore(-1), ore(1), drei([(0, 0), (.115, 0), (.125, .02), (.1, .04), (0, .035)], '#ff93a8', 20, 'Y')]; flytt(R[-1], (0, -.675, .55))
    R += [Q((s * .042, -.712, .555), .022, '#8a3048', seg=8, s=(1, .5, 1.4)) for s in (-1, 1)] + [Q((s * .115, -.58, .72), .042, '#171226', seg=12) for s in (-1, 1)] + [Q((s * .115 + .012, -.618, .738), .013, HVIT, seg=6) for s in (-1, 1)] + [Q((s * .2, -.53, .6), .05, '#ff8098', seg=10, s=(1, .4, .7)) for s in (-1, 1)]
    R += [bane([(0, .54 + .1 * k / 16, .55 + .02 * k / 16) if k < 2 else (.055 * sin(k * .9), .55 + .012 * k, .56 + .055 * cos(k * .9)) for k in range(16)], .022, '#ff9fb0', 7), bane([(-.05, -.695, .47), (0, -.7, .455), (.05, -.695, .47)], .011, '#8a3048', 5)]
    baand = flate(lambda u, v: (cos(u * T) * (.405 + .006), .07 + (v - .5) * .13, .46 + sin(u * T) * (.392 + .004)), 36, 1, '#d21f35', .012); R += [baand, *alle([lokke(.24, .13, .12, .1, .3), lokke(.24, .13, .12, math.pi + .1, .3), hale(.27, .09, -.7), hale(.27, .09, math.pi + .7), knute(.045)], (0, .07, .855))]
    for o in R[-5:]: L.mal(o, '#d21f35')
    ferdig(R + [drei([(0, 0), (.62, 0), (.62, .015), (0, .02)], '#fff4e4', 48, f=lambda a, j: 1 + .05 * abs(sin(a * 9)))], 'gris')
    # Et par stripete ullsokker
    def sokk(c1, c2, c3):
        P = [(0, 0, .98), (0, 0, .84), (0, 0, .7), (0, 0, .56), (0, .01, .42), (0, .02, .3), (.0, -.02, .19), (0, -.12, .12), (0, -.26, .1), (0, -.4, .1), (0, -.5, .11), (0, -.55, .12)]; P = [V(p) for p in P]; F = []
        for i in range(len(P) - 1): F += [P[i].lerp(P[i + 1], w) for w in (0, .34, .67)]
        F.append(P[-1]); m = len(F); f = lambda u: c3 if u < .13 or u > .86 or .5 < u < .6 else (c1 if int(u * 24) % 2 else c2)
        return [bane(F, lambda u: (.14 if u < .5 else .135) * (1 if u < .92 else math.sqrt(max(.02, 1 - ((u - .92) / .085) ** 2))) * (1 + .035 * sin(u * 150)), f, 14), L.ring((0, 0, .96), .125, .036, c3, akse='Z', n=24, k=5, f=lambda a, t: 1 + .16 * sin(a * 12))]
    ferdig(alle(sokk('#d21f35', '#fff4e4', '#fff4e4'), (.2, -.1, 0), .5) + alle(sokk('#1f8a55', '#ffd9a0', '#d21f35'), (-.28, .12, .02), -.55), 'sokk')
    # Kull med rampete fjes og glør
    def klump(p, r, s): L.bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2 if r > .25 else 1, radius=r); o = L.C.object; [setattr(v, 'co', v.co * (1 + .34 * noise.noise(v.co * (2.1 / r) + V((s, s * 2, 0))))) for v in o.data.vertices]; o.data.transform(Matrix.Translation(p)); o.data.polygons.foreach_set('use_smooth', [False] * len(o.data.polygons)); return L.mal(o, '#262034', f=lambda co, c: [q * (.7 + .9 * abs(noise.noise(co * 6))) for q in c])
    ku = [klump(p, r, i * 3.1) for i, (p, r) in enumerate((((-.36, .02, .26), .3), ((.38, .06, .25), .29), ((.02, .3, .28), .3), ((-.12, -.34, .16), .19), ((.3, -.32, .14), .17), ((-.62, -.2, .12), .14), ((.62, -.18, .13), .15), ((0, 0, .66), .37)))]
    ku += [Q(p, r, '#ff5a14', seg=7, glod=2.6) for p, r in (((-.05, -.12, .3), .1), ((.17, -.14, .28), .08), ((-.26, -.16, .3), .06), ((.02, .02, .36), .15))]
    ku += [q for s in (-1, 1) for q in (Q((s * .135, -.31, .74), .098, HVIT, seg=14), Q((s * .125, -.395, .73), .048, '#171226', seg=10), Q((s * .125 + .02, -.436, .75), .014, HVIT, seg=6), bane([(s * .25, -.36, .9), (s * .14, -.39, .88), (s * .05, -.4, .83)], .024, '#0d0a14', 6))] + [bane([(-.15, -.34, .56), (-.08, -.375, .515), (0, -.385, .5), (.09, -.375, .52), (.17, -.33, .59)], lambda u: .012 + .022 * sin(u * math.pi), '#ff8a5a', 6), K((.045, -.392, .5), (.05, .03, .055), HVIT, fas=.008)]
    ferdig(ku, 'kull')
    # Gullklokka som dobler: lommeur med kjede
    R = [drei([(0, -.09), (.4, -.09), (.52, -.05), (.56, 0), (.56, .05), (.53, .09), (.48, .1), (.46, .07)], '#ffcf45', 48, 'Y'), drei([(.47, .062), (0, .07)], '#fff6e0', 40, 'Y'), L.ring((0, -.09, 0), .5, .03, '#ffe07a', n=54, k=5, f=lambda a, t: 1 + .25 * sin(a * 27))]
    R += [flytt(boks((0, -.066, .39), (.022 if k % 3 else .036, .012, .05 if k % 3 else .08), '#c81c30' if k % 3 == 0 else '#b8860b', .004, 1, 0), r=k * T / 12, akse='Y') for k in range(12)] + [flytt(tekst('x2', .5, '#d21f35', .022, fet=.04), (0, -.085, -.02))]
    R += [R_((0, 0, .54), (0, 0, .66), .06, .05, '#ffcf45', 12), drei([(.05, .66), (.085, .68), (.085, .74), (.05, .76), (0, .765)], '#ffe07a', 16), L.ring((0, 0, .86), .12, .022, '#ffcf45', n=22, k=6)]
    kj = [V((.1 + .5 * sin(u * 2.2), -.02 - .1 * sin(u * 3), .95 - 1.42 * u - .04 * sin(u * 9))) for u in [k / 12 for k in range(13)]]
    for k, p in enumerate(kj): o = L.ring((0, 0, 0), .05, .014, '#ffcf45', n=10, k=4); o.data.transform(Matrix.Translation(p) @ (kj[min(12, k + 1)] - kj[max(0, k - 1)]).to_track_quat('Z', 'Y').to_matrix().to_4x4() @ Matrix.Rotation(k % 2 * math.pi / 2, 4, 'Z') @ Matrix.Diagonal((.95, 1.15, 1.65, 1))); R.append(o)
    ferdig(alle(R, (0, 0, .62), .14, 'Z'), 'dobbel')
    # Troll i eske: et lite fjelltroll på fjær, med busk på hodet og svær nese
    fj = [(cos(k * .62) * .16, sin(k * .62) * .16, .02 + k * .0088) for k in range(64)]; hud = L.lin('#8fa05a')
    ho = [Q((0, 0, 1.0), .36, HVIT, seg=18, s=(1.05, .95, .95)), Q((-.17, -.2, .86), .2, HVIT, seg=12), Q((.17, -.2, .86), .2, HVIT, seg=12), Q((0, -.18, .76), .2, HVIT, seg=12, s=(1.3, 1, .8)), Q((0, -.46, .93), .16, HVIT, seg=12, s=(.9, 1.35, .95))] + [Q((s * .44, .02, .98), .15, HVIT, seg=10, s=(.95, .4, 1.25)) for s in (-1, 1)]
    R = [bane(fj, .024, '#dfe6f7', 7), drei([(.2, 0), (.24, .02), (.2, .05), (0, .05)], ROD, 24), drei([(.1, .57), (.34, .56), (.36, .6), (.14, .7)], '#d21f35', 30, f=lambda a, j: 1 + (.1 * sin(a * 9) if j in (1, 2) else 0))]
    R += [myk(ho, .035, 1900, HVIT, lambda co, c: [q * (.9 + .25 * noise.noise(co * 7)) * (1, .82, .8)[k if co.y < -.5 else 0] for k, q in enumerate(hud)] if co.y > -.5 else [q * f for q, f in zip(hud, (1.5, .8, .8))], 5)]
    R += [q for s in (-1, 1) for q in (Q((s * .15, -.31, 1.09), .092, '#ffeaa0', seg=14), Q((s * .14, -.392, 1.085), .042, '#171226', seg=10), Q((s * .14 + .016, -.43, 1.1), .013, HVIT, seg=6), bane([(s * .28, -.31, 1.19), (s * .15, -.38, 1.225), (s * .03, -.36, 1.16)], .035, '#3a2414', 7))]
    R += [bane([(-.22, -.33, .79), (-.1, -.4, .74), (.06, -.4, .73), (.24, -.32, .82)], lambda u: .014 + .03 * sin(u * math.pi), '#5a1420', 7), K((-.06, -.425, .765), (.06, .035, .07), KREM, fas=.012), K((.1, -.41, .7), (.05, .035, .06), KREM, fas=.012), Q((.06, -.6, 1.0), .03, '#6a7a3a', seg=8)]
    for k in range(38): a = k * 2.39996; u = math.sqrt((k + .5) / 38); d = V((cos(a) * u, sin(a) * u * .9 + .12, 0)); p = V((d.x * .34, d.y * .32, 1.0 + .32 * math.sqrt(max(.05, 1 - u * u)))); e = (V((d.x * .5, d.y * .4, .42)) + V((random.uniform(-.2, .2), random.uniform(-.1, .2), random.uniform(-.1, .12)))).normalized() * random.uniform(.24, .4); R.append(bane([p, p + e * .55 + V((.03 * sin(k), 0, 0)), p + e], lambda w: .055 * (1 - w) + .004, '#3a2414' if k % 3 else '#4e3018', 4))
    ferdig(R, 'troll')

    # ------------------------------------------------------------ vekkerklokka (midten av skiva i origo)
    M1, M2 = '#ffc53a', '#ffdf80'
    R = [drei([(0, -.36), (.7, -.36), (.9, -.28), (1.0, -.12), (1.02, .02), (1.0, .12), (.95, .17), (.97, .2), (1.07, .23), (1.11, .3), (1.09, .38), (1.02, .42), (.93, .41), (.9, .34), (.89, .28)], M1, 54, 'Y'), drei([(.9, .285), (.5, .3), (0, .31)], '#fff0cc', 60, 'Y', 1.43), L.ring((0, -.4, 0), 1.0, .035, M2, n=72, k=5, f=lambda a, t: 1 + .3 * sin(a * 36))]
    R += [flytt(boks((0, -.292, .77), (.05 if k % 3 == 0 else .026, .018, .16 if k % 3 == 0 else .09), ROD if k % 3 == 0 else '#c98a1a', .006, 1, 0), r=k * T / 12, akse='Y') for k in range(12)]
    skaal = lambda s: (lambda q: q)(alle([drei([(0, .5), (.12, .485), (.3, .42), (.43, .28), (.49, .1), (.5, .02), (.53, 0), (.53, -.04), (.47, -.03)][::-1], M1, 28), L.ring((0, 0, .1), .5, .016, M2, akse='Z', n=32, k=4), R_((0, 0, -.32), (0, 0, .5), .05, .05, '#e09a1c', 10), Q((0, 0, .54), .085, ROD, seg=14), L.ring((0, 0, .49), .08, .02, M2, akse='Z', n=16, k=6)], (s * .66, 0, 1.06), s * .62, 'Y'))
    R += skaal(-1) + skaal(1) + [bane([(-.3, 0, 1.26), (-.3, 0, 1.55), *[(-.3 * cos(a), 0, 1.6 + .28 * sin(a)) for a in [math.pi * k / 12 for k in range(13)]], (.3, 0, 1.55), (.3, 0, 1.26)], .05, M1, 10), R_((0, 0, .98), (0, 0, 1.12), .12, .08, M1, 16)]
    for s in (-1, 1): R += [bane([(s * .58, 0, -.72), (s * .72, 0, -.92), (s * .8, -.02, -1.12)], lambda u: .1 - .02 * u, M1, 12), Q((s * .83, -.02, -1.18), .13, ROD, seg=14), L.ring((s * .6, 0, -.76), .11, .03, M2, akse='Z', n=16, k=6)]
    R += [Q((0, -.47, -.02), .115, '#e0283c', seg=18, glod=1.1)]  # nesa midt i skiva, viserne er barten
    ferdig(R, 'klokke')
    # Pynt over klokka: granbar, kristtornbær og stor rød sløyfe
    tau = [(.035 * cos(k * .9), .035 * sin(k * .9), 1.86 + k * .09) for k in range(52)]; tau2 = [(-x, -y, z) for x, y, z in tau]; bo = alle([lokke(.55, .3, .26, .05, .28), lokke(.55, .3, .26, math.pi - .05, .28), hale(.62, .18, -1.05), hale(.62, .18, math.pi + 1.05), knute(.1)], (0, -.1, 1.95), math.pi / 2 * .8, 'X')
    for o in bo: L.mal(o, '#d21f35')
    ferdig([bane(tau, .04, '#d21f35', 6), bane(tau2, .04, '#fff4e4', 6), *bo], 'oppheng')
    ferdig([R_((0, 0, 0), (0, 0, .3), .028, .028, '#8b96b8', 8), boks((0, 0, .36), (.34, .16, .15), M1, .05, 3, 0), *[R_((s * .15, 0, .36), (s * .21, 0, .36), .085, .085, ROD, 14) for s in (-1, 1)]], 'hammer')
    ferdig([R_((0, 0, 0), (.34, 0, 0), .05, .05, '#e09a1c', 10), L.ring((.3, 0, 0), .07, .025, M2, akse='Z', n=14, k=6)] + [q for s in (-1, 1) for q in (flytt(L.ring((0, 0, 0), .17, .055, M1, n=26, k=8), (.45, 0, s * .2)),)] + [boks((.42, 0, 0), (.16, .09, .2), M1, .03, 2, 0)], 'nokkel')
    ferdig([Q((0, 0, 0), .215, HVIT, seg=22), Q((0, -.128, 0), .125, '#171226', seg=18, s=(1, .85, 1)), Q((.045, -.22, .05), .034, HVIT, seg=8), Q((-.04, -.225, -.04), .017, HVIT, seg=6)], 'oye')
    lk = Q((0, 0, 0), .232, '#eeb040', seg=22); bm = [p for p in lk.data.polygons]; lo = L.objekt('k', [v.co.copy() for v in lk.data.vertices], [tuple(p.vertices) for p in bm if p.center.z > -.02], '#e8a848'); D.objects.remove(lk); L.endre(lo, ('SOLIDIFY', dict(thickness=.012, offset=-1))); L.mal(lo, '#d9983a'); ferdig([lo, L.ring((0, 0, 0), .234, .012, '#8a5a20', akse='Z', n=30, k=5)], 'oyelokk')
    bart = [(.0, 0, .0), (.1, 0, .045), (.22, 0, .04), (.35, 0, -.02), (.46, 0, -.03), (.56, 0, .03), (.61, 0, .12), (.58, 0, .18)]; o = bane(bart, lambda u: .02 + .085 * max(0, sin(min(1, u * 1.15 + .12) * math.pi)) ** .8, '#241a30', 12); ferdig([flytt(o, s=(1, .5, 1))], 'viser')
    mu = [(-.27, .0), (-.24, -.12), (-.14, -.23), (0, -.27), (.14, -.23), (.24, -.12), (.27, 0), (.14, -.012), (0, -.02), (-.14, -.012)]; sk = lambda P, y, c, g=1: L.objekt('m', [(0, y, sum(p[1] for p in P) / len(P))] + [(x, y, z) for x, z in P], [(0, 1 + k, 1 + (k + 1) % len(P)) for k in range(len(P))], c, g, glatt=False)
    ferdig([sk(mu, 0, '#4a0a18'), bane([(x, 0, z) for x, z in mu + mu[:2]], .022, '#7a1424', 6), Q((0, .005, -.2), .13, '#ff7f93', seg=14, s=(1, .1, .5)), boks((0, -.008, -.045), (.36, .02, .07), HVIT, .01, 1, 0)], 'munn')

    # ------------------------------------------------------------ terningen: hvit og prikker hver for seg, så gull og rødt blir riktig
    o = boks((0, 0, 0), (1, 1, 1), HVIT, .17, 5, 1); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); ferdig([o], 'terning')
    pr = lambda x, y: flytt(drei([(.115, .497), (.1, .507), (0, .507)], HVIT, 16), (x, y, 0)); g = .25; O = {1: [(0, 0)], 2: [(-g, g), (g, -g)], 3: [(-g, g), (0, 0), (g, -g)], 4: [(a, b) for a in (-g, g) for b in (-g, g)], 6: [(a, b) for a in (-g, g) for b in (-g, 0, g)]}; O[5] = O[4] + [(0, 0)]; vei = {1: (0, 'X'), 6: (math.pi, 'X'), 2: (math.pi / 2, 'X'), 5: (-math.pi / 2, 'X'), 3: (math.pi / 2, 'Y'), 4: (-math.pi / 2, 'Y')}
    ferdig([flytt(pr(x, y), r=vei[n][0], akse=vei[n][1]) for n in range(1, 7) for x, y in O[n]], 'prikker')  # 1 opp, 6 ned, 2 mot kamera, 5 bak, 3 høyre, 4 venstre

    # ------------------------------------------------------------ kroken
    ved = lambda a, b, s=1: (lambda co, c: [q0 + (q1 - q0) * min(1, max(0, .5 + .9 * noise.noise(V((co.x * .55 * s, co.y * 5 * s, co.z * 5 * s))) + .25 * noise.noise(co * 9))) for q0, q1 in zip(L.lin(a), L.lin(b))])
    # Bordet: rund kant med gullstrek, sarg og dreide bein. Selve plata med treverk lages i stue.js, og ligger i z = 0,745
    A, B, F = 7.2, 2.55, 1.75; oval = lambda k, n, d=0: (cos(k / n * T) * (A + d), sin(k / n * T) * ((B if sin(k / n * T) > 0 else F) + d)); R = []
    n = 84; R += [bane([(*oval(k, n, .02), .665) for k in range(n + 1)], .09, '#7e4720', 8), bane([(*oval(k, n, .112), .68) for k in range(n + 1)], .02, GULL, 5), L.objekt('u', [(*oval(k, n, -.05), .64) for k in range(n)], [tuple(range(n))[::-1]], '#3a1c0c')]
    ve = [(*oval(k, n, -.35), z) for z in (.66, .42) for k in range(n)]; R.append(L.mal(L.objekt('s', ve, [(k, n + k, n + (k + 1) % n, (k + 1) % n) for k in range(n)], '#7a4320'), '#7a4320', f=ved('#7a4320', '#5a2e14'))); R += [bane([(*oval(k, n, -.335), .45) for k in range(n + 1)], .02, GULL, 4)]
    bein = lambda x, y: flytt(drei([(.1, 0), (.17, .02), (.18, .1), (.1, .16), (.08, .2), (.14, .3), (.16, .38), (.1, .46), (.12, .5), (.15, .66)], '#8a4e22', 12), (x, y, 0)); R += [bein(*oval(k, 96, -.7)) for k in (4, 14, 34, 44, 56, 66, 78, 90)]
    ferdig(R, 'bord')
    # Kvist til girlandere: en liten dusk med barnåler
    R = [];
    for k in range(13): a = k * 2.39996; u = .25 + .75 * (k / 13); d = V((cos(a) * u, sin(a) * u * .8, .75 - .55 * u)).normalized() * (.32 + .08 * sin(k * 3)); R.append(bane([V((0, 0, 0)), d * .55 + V((0, 0, .02)), d], lambda w: .045 * (1 - w) + .004, ['#1f7a4a', '#2a9159', '#17603a'][k % 3], 3))
    ferdig(R, 'kvist')
    # Lysestake med levende lys
    ferdig([drei([(.3, 0), (.34, .03), (.3, .08), (.12, .12), (.07, .2), (.12, .28), (.07, .36), (.06, .52), (.13, .58), (.19, .6), (.2, .64), (.12, .66)], M1, 28), drei([(.095, .64), (.1, .9), (.1, 1.34), (.085, 1.38), (.04, 1.36), (0, 1.35)], '#fff4e0', 18, f=lambda a, j: 1 + .05 * sin(a * 3 + j)), bane([(.09, -.02, 1.33), (.108, -.03, 1.2), (.11, -.03, 1.08)], lambda u: .02 + .012 * u, '#fff4e0', 6), R_((0, 0, 1.34), (.01, 0, 1.43), .012, .01, '#2a1a20', 5)], 'stake')
    ferdig([drei([(0, 0), (.05, .03), (.075, .1), (.06, .19), (.028, .29), (0, .36)], '#ffb040', 12, glod=2.3)], 'flamme')
    # Tømmervegg med vindusåpning. Forsiden ligger i y = 0
    R = []; hw, z0, z1 = 3.35, 2.35, 7.25
    for k in range(13):
        z = .4 + k * .78; f0 = ['#7d4a26', '#70401f', '#875229', '#764522'][k % 4]
        for x0, x1 in ([(-15, -hw - .35), (hw + .35, 15)] if z0 - .3 < z < z1 + .3 else [(-15, 15)]):
            m = 12 if x1 - x0 > 20 else 6; q = 6; P = [(x0 + (x1 - x0) * i / m, .1 - cos((j / (q - 1) - .5) * 2.7) * .36 * (1 + .03 * noise.noise(V((i * .7, k * 3, j)))), z + sin((j / (q - 1) - .5) * 2.7) * .4) for i in range(m + 1) for j in range(q)]
            o = L.objekt('t', P, [(i * q + j, (i + 1) * q + j, (i + 1) * q + j + 1, i * q + j + 1) for i in range(m) for j in range(q - 1)], f0); L.mal(o, f0, f=ved(f0, '#4e2a13')); R.append(o)
    R += [K((0, .16, z + .39), (30, .1, .16), '#b79c74', fas=0) for z in [.4 + k * .78 for k in range(12)] if not z0 - .6 < z < z1] + [K((s * (15 + hw) / 2, .16, z + .39), (15 - hw, .1, .16), '#b79c74', fas=0) for s in (-1, 1) for z in [.4 + k * .78 for k in range(12)] if z0 - .6 < z < z1]
    ferdig(R, 'vegg')
    # Vinduet: karm, sprosser, snø i hjørnene, gardiner på gullstang
    H1, H2 = '#f6ead2', '#e6d3b0'; R = [boks((s * (hw + .1), -.05, (z0 + z1) / 2), (.42, .62, z1 - z0 + .5), H1, .05, 2, 1) for s in (-1, 1)] + [boks((0, -.05, z), (hw * 2 + .62, .62, .42), H1, .05, 2, 1) for z in (z0 - .05, z1 + .05)] + [boks((0, -.42, z0 - .22), (hw * 2 + 1.3, .8, .16), H1, .05, 2, 1), boks((0, -.35, z1 + .42), (hw * 2 + 1.1, .5, .22), H2, .06, 2, 1)]
    R += [boks((x, .06, (z0 + z1) / 2), (.12, .2, z1 - z0), H1, .03, 2, 0) for x in (-1.12, 1.12)] + [boks((0, .06, z), (hw * 2, .2, .12), H1, .03, 2, 0) for z in (z0 + (z1 - z0) * .36, z0 + (z1 - z0) * .69)]
    R.append(L.snolag([Q((x, .3, z0 + .12 + .1 * abs(x) / hw), .3, HVIT, s=(1.4, .5, .55 + .25 * abs(x) / hw), seg=8) for x in [-3 + k * .5 for k in range(13)]], .2, .16, 420, .05)); R += [stjerne((s * hw * 1.03, -.4, z1 + .42), .22, GULL, .08) for s in (-1, 1)]
    ferdig(R, 'vindu')
    def gardin(s):  # tung fløyel som er knyttet inn til siden
        def f(u, v): z = 7.55 - v * 5.6; bind = math.exp(-((v - .62) / .2) ** 2); br = 1.75 * (1 - .55 * bind) + .15 * v; x = hw + 1.35 - u * br - .35 * bind * (1 - u); return (s * x, -.62 - .13 * sin(u * 31) * (1 - .5 * bind) - .1 * bind, z)
        o = flate(f if s > 0 else (lambda u, v: f(1 - u, v)), 28, 8, '#a5122a'); L.mal(o, '#a5122a', f=lambda co, c: [q * (.72 + 2.6 * max(-.12, min(.14, -(co.y + .62)))) for q in L.lin('#b3182f')]); return o
    R = [gardin(-1), gardin(1), R_((-hw - 1.7, -.62, 7.62), (hw + 1.7, -.62, 7.62), .07, .07, GULL, 12)] + [Q((s * (hw + 1.75), -.62, 7.62), .17, GULL, seg=14) for s in (-1, 1)] + [L.ring((s * (hw + 1.35 - k * .22), -.62, 7.62), .11, .022, GULL, n=9, k=3) for s in (-1, 1) for k in range(7)] + [boks((s * (hw + .72), -.86, 4.08), (.95, .3, .16), GULL, .05, 2, 0) for s in (-1, 1)] + [boks((s * (hw + .5), -.66, 1.98), (2.0, .34, .1), GULL, .03, 1, 0) for s in (-1, 1)]
    ferdig(R, 'gardin')
    # Peisen: runde steiner, bjelke, sokker på snor. Ilden kommer i scene.js
    R = []; st = ['#8d8794', '#a39ba6', '#78727f', '#968e90', '#857a78']
    for k in range(7):
        z = .3 + k * .56; x = -2.05 + (.25 if k % 2 else 0)
        while x < 2.05:
            b = random.uniform(.55, .95); b = min(b, 2.15 - x); m = x + b / 2; hull = abs(m) < 1.18 + .1 and z < 2.35
            if not hull and b > .2: c = random.choice(st); q = boks((m, 0, z), (b - .05, 1.1 + random.uniform(-.06, .1), .52), c, .1, 1, 0, f=lambda co, cc: [w * (.9 + .3 * noise.noise(co * 3)) for w in cc]); q.data.polygons.foreach_set('use_smooth', [True] * len(q.data.polygons)); R.append(q)
            x += b
    R += [K((0, .4, 1.3), (2.8, .1, 2.6), '#14101c', fas=0), K((0, .1, .06), (2.6, 1, .1), '#241a24', fas=0), *[K((s * 1.32, .1, 1.2), (.1, .9, 2.4), '#1c1520', fas=0) for s in (-1, 1)], boks((0, -.1, 4.2), (5.0, 1.55, .3), '#7a4320', .07, 3, 1, f=ved('#8a4e22', '#5a2e14')), boks((0, -.25, .06), (5.0, 1.9, .16), '#6f6976', .06, 2, 1), boks((0, .15, 6.4), (3.2, .9, 4.3), '#8d8794', .1, 1, 2, f=lambda co, c: [q * (.85 + .35 * noise.noise(co * 2.2)) for q in c])]
    R += [boks((math.sin(a) * 1.42, -.6, 1.35 + math.cos(a) * 1.25), (.42, .34, .5), '#b3a9ab', .08, 1, 0, r=a, akse='Y') for a in [(-.5 + k / 8) * 2.5 for k in range(9)]]
    for k, (x, c, d) in enumerate(((-1.75, '#d21f35', HVIT), (-.95, '#1f8a55', '#fff2dc'), (.95, '#1c55c8', HVIT), (1.75, '#d21f35', '#fff2dc'))): R += alle([bane([(0, 0, .78), (0, 0, .5), (0, 0, .28), (.05, 0, .1), (.2, 0, .02), (.38, 0, .03)], lambda u: .15 * (1 if u < .9 else .7), c, 9), L.ring((0, 0, .8), .13, .06, d, akse='Z', n=12, k=5), Q((.38, 0, .03), .12, d, seg=8)], (x, -.95, 3.05), .1 * (k - 1.5), 'Y')
    R += [R_((x, .05, .16 + h), (x + .9 * d, -.05, .2 + h), .11, .1, '#4a2c18', 8) for x, d, h in ((-.6, 1, 0), (.55, -1, .02), (-.4, .9, .2), (0, .5, .1))] + [Q((x, .0, .16), .1, '#ff5a14', seg=6, glod=2.6) for x in (-.5, -.2, .1, .4)]
    ferdig(R, 'peis')
    ferdig([drei([(0, 0), (.24, .06), (.33, .22), (.27, .5), (.12, .85), (0, 1.1)], '#ff7a1a', 12, glod=1.75, f=lambda a, j: 1 + .2 * sin(a * 3 + j)), drei([(0, .02), (.14, .08), (.2, .2), (.13, .42), (0, .66)], '#ffc24a', 10, glod=2.1)], 'ild')
    # Treet i kroken: drypende greiner i lag, kuler, kurver og gullstjerne. Lysene settes i scene.js
    R = [R_((0, 0, 0), (0, 0, 1.2), .28, .24, '#5a3826', 10), drei([(.62, 0), (.72, .1), (.78, .62), (.84, .7), (.76, .72)], '#b8733a', 24)]; Lg = 9; gc = L.lin('#1c7347'); krok = []
    for i in range(Lg):
        u = i / Lg; r0 = 2.5 * (1 - u) ** .9 + .3; z = 1.1 + u * 5.1; h = 1.25 * (1 - u * .35); n = 32; ve = [(0, 0, z + h)]
        for q, (rk, zk) in enumerate(((.3, .74), (.66, .34), (1, 0))): ve += [(cos(a) * r0 * rk * t, sin(a) * r0 * rk * t, z + h * zk - (.24 if q == 2 and k % 2 else 0) + .05 * sin(k * 2.1 + i)) for k in range(n) for a in [(k + i * .5) / n * T] for t in [(1.1 if k % 2 else .84) * (1 + .07 * sin(k * 2.3 + i * 2)) if q == 2 else 1]]
        fa = [(0, 1 + k, 1 + (k + 1) % n) for k in range(n)] + [(1 + q * n + k, 1 + (q + 1) * n + k, 1 + (q + 1) * n + (k + 1) % n, 1 + q * n + (k + 1) % n) for q in range(2) for k in range(n)]
        R.append(L.mal(L.objekt('l', ve, fa, GRAN), GRAN, f=lambda co, c: [q * (.4 + .95 * min(1, math.hypot(co.x, co.y) / r0) ** 1.6) for q in gc]))
        for k in range(max(3, int(11 * (1 - u)))): a = k * T / max(3, int(11 * (1 - u))) + i * .8; R.append(Q((cos(a) * r0 * .98, sin(a) * r0 * .98, z - .16), .17 - u * .05, ['#e02038', '#ffc93c', '#2f6fd6', '#fff2dc', '#8a4bc4'][(k * 2 + i) % 5], glod=1.14, seg=8))
    R += [stjerne((0, -.02, 7.75), .55, GULL, .2, 1.7), flytt(stjerne((0, -.02, 0), .55, GULL, .2, 1.7), (0, 0, 7.75), math.pi)]; ferdig(R, 'tre')
    for o in ut: o.hide_render = True
    for o in ut:
        stor = o.name in ('pakke_vegg', 'pakke_peis', 'pakke_tre', 'pakke_bord', 'pakke_vindu', 'pakke_gardin', 'pakke_gardin'); o.hide_render = False; L.ao([o], .8 if stor else .28, .85 if stor else .8, samples=20); o.hide_render = True
    print('lek-tall', *[f'{o.name[6:]}:{sum(len(p.vertices) - 2 for p in o.data.polygons)}' for o in ut])
    return ut
