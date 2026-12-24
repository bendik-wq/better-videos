"""Dukkehuset til «Del eller stjel»: rom med forheng, gavler, gullkiste på fløyelssokkel, skiltene som snus, hengelås og maske.
Blender har z opp, og kameraet ser fra -y. Rommets nullpunkt er midt på gulvet. Innvendig er det 7,6 bredt, 4,5 høyt og 4,6 dypt."""
import math, random
from mathutils import Vector, Matrix, noise
GULL, TRE, TRE2, KREM, ROD, GRONN, NATT = '#ffc93c', '#8a4c27', '#6d3a1e', '#e4d0a8', '#b3122c', '#1f8a4c', '#171226'
BX, BY, IW, IH, ID = 8.3, 5.15, 7.6, 4.5, 4.6

def bygg(L):
    random.seed(12); V, K, Q, R_ = Vector, L.kasse, L.kule, L.ror; ut = []; hx, fr, bak = IW / 2, -ID / 2, ID / 2
    def ferdig(obs, navn): o = L.slaa(obs, 'delstjel_' + navn); ut.append(o); return o
    def flytt(o, p=(0, 0, 0), r=0, akse='Z', s=1): o.data.transform(Matrix.Translation(p) @ Matrix.Rotation(r, 4, akse) @ (Matrix.Scale(s, 4) if not isinstance(s, tuple) else Matrix.Diagonal((*s, 1)))); return o
    def drei(P, farge, n=32, akse='Z', glod=1, f=None, glatt=True, mf=None):  # dreid form: P = [(radius, høyde)]
        ve = [(math.cos(k / n * math.tau) * r * (f(k / n * math.tau, j) if f else 1), math.sin(k / n * math.tau) * r * (f(k / n * math.tau, j) if f else 1), z) for j, (r, z) in enumerate(P) for k in range(n)]
        o = L.objekt('d', ve, [(j * n + k, j * n + (k + 1) % n, (j + 1) * n + (k + 1) % n, (j + 1) * n + k) for j in range(len(P) - 1) for k in range(n)], farge, glod, glatt)
        if mf: L.mal(o, farge, glod, mf)
        mi = sum((v.co for v in o.data.vertices), V()) / len(o.data.vertices)
        if sum(q.normal.dot(q.center - mi) * q.area for q in o.data.polygons) < 0: o.data.flip_normals()
        if akse == 'Y': o.data.transform(Matrix.Rotation(math.pi / 2, 4, 'X'))
        return o
    def bane(P, r, farge, n=8, glod=1):
        P = [V(p) for p in P]; ve, fa, m = [], [], len(P)
        for i, p in enumerate(P):
            q = (P[min(m - 1, i + 1)] - P[max(0, i - 1)]).to_track_quat('Z', 'Y'); rr = r(i / (m - 1)) if callable(r) else r
            ve += [p + q @ V((math.cos(k / n * math.tau) * rr, math.sin(k / n * math.tau) * rr, 0)) for k in range(n)]
        for i in range(m - 1): fa += [(i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k) for k in range(n)]
        return L.objekt('b', ve, fa + [tuple(range(n))[::-1], tuple((m - 1) * n + k for k in range(n))], farge, glod)
    def myk(obs, vox, polys, farge, f=None, glatt=7):
        o = L.slaa(obs, 'm'); L.endre(o, ('REMESH', dict(mode='VOXEL', voxel_size=vox)), ('SMOOTH', dict(factor=.6, iterations=glatt))); L.endre(o, ('DECIMATE', dict(ratio=min(1, polys / max(1, len(o.data.polygons) * 2)))))
        o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); return L.mal(o, farge, f=f)
    def stjerne(p, r, farge, tykk=.06, glod=1, bak_=False):
        ve = [(0, -tykk, 0)] + [(math.sin(q * math.pi / 5) * r * (1 if q % 2 == 0 else .46), 0, math.cos(q * math.pi / 5) * r * (1 if q % 2 == 0 else .46)) for q in range(10)] + ([(0, tykk, 0)] if bak_ else [])
        o = L.objekt('st', ve, [(0, 1 + (q + 1) % 10, 1 + q) for q in range(10)] + ([(11, 1 + q, 1 + (q + 1) % 10) for q in range(10)] if bak_ else []), farge, glod, glatt=False); o.data.transform(Matrix.Translation(p)); return o
    def rute(u0, u1, v0, v1, nu, nv, p, farge, f=None, glatt=False):  # flate med mange ruter, p(u, v) gir punktet
        ve = [p(u0 + (u1 - u0) * i / nu, v0 + (v1 - v0) * j / nv) for j in range(nv + 1) for i in range(nu + 1)]
        o = L.objekt('f', ve, [(j * (nu + 1) + i, j * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i) for j in range(nv) for i in range(nu)], farge, 1, glatt); return L.mal(o, farge, f=f) if f else o
    def kuppel(P, lag, farge, glod=1, y=0, f=None):  # puffet form: omrisset P krymper innover mot midten mens det buler ut
        n = len(P); ve, fa = [], []
        for s, h in lag: ve += [(x * s, y - h, z * s) for x, z in P]
        for j in range(len(lag) - 1): fa += [(j * n + k, j * n + (k + 1) % n, (j + 1) * n + (k + 1) % n, (j + 1) * n + k) for k in range(n)]
        o = L.objekt('p', ve, fa + [tuple((len(lag) - 1) * n + k for k in range(n))], farge, glod); m = o.data
        if sum((q.normal.y * q.area for q in m.polygons)) > 0: m.flip_normals()
        return L.mal(o, farge, glod, f) if f else o
    def hjerte(s, n=36): return [(16 * math.sin(t) ** 3 / 16 * s, (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t) + 2.5) / 16 * s) for t in [k / n * math.tau for k in range(n)]]
    PUFF = [(1, 0), (.985, .05), (.93, .1), (.8, .145), (.55, .175), (.25, .187)]
    # Lampelyset i rommet er malt inn: varmt og lyst midt på veggen, mørkere mot hjørnene
    def lampe(co, a=.42, b=.74): return a + b * math.exp(-((co.x / 3.3) ** 2 + ((co.z - 2.7) / 2.3) ** 2 + ((co.y - 1.6) / 3.0) ** 2))
    def lyst(co, c, a=.42, b=.74, varm=.06): k = lampe(co, a, b); return [min(.86, c[0] * k * (1 + varm)), min(.86, c[1] * k), min(.86, c[2] * k * (1 - varm))]

    # --- Rommet: gulvplanker, brystpanel, lister og tak ---
    R = []
    for i in range(12):
        b = IW / 12; x0 = -hx + i * b; c = L.lin(('#a0602f', '#8f5228', '#ab6a38', '#975830')[(i * 7) % 4]); P = [(0, -.02), (.018, 0), (b - .018, 0), (b, -.02)]; ve, fa = [], []; m = 8
        for j in range(m + 1): ve += [(x0 + x, fr - .02 + (ID + .02) * j / m, z) for x, z in P]
        for j in range(m): fa += [(j * 4 + q, j * 4 + q + 1, (j + 1) * 4 + q + 1, (j + 1) * 4 + q) for q in range(3)]
        o = L.objekt('g', ve, fa, '#fff', glatt=False); L.mal(o, '#fff', f=lambda co, _, c=c: lyst(co, [q * (.92 + .16 * noise.noise(V((co.x * 3, co.y * .8, 1)))) for q in c], .55, .75)); R.append(o)
    def panel(n, punkt):  # stående bord med spor mellom
        ve, fa = [], []; Z = [.16, .5, .85, 1.18]
        for i in range(n):
            for z in Z: ve += [punkt((i + u) / n, d, z) for u, d in ((0, .0), (.07, .035), (.93, .035), (1, .0))]
        for i in range(n):
            for j in range(3): a = i * 16 + j * 4; fa += [(a + q, a + q + 1, a + 5 + q, a + 4 + q) for q in range(3)]
        o = L.objekt('v', ve, fa, KREM, glatt=False); return L.mal(o, KREM, f=lambda co, c: lyst(co, c, .5, .62))
    kr = L.lin(KREM)
    R += [panel(20, lambda u, d, z: (-hx + u * IW, bak - d, z)), panel(12, lambda u, d, z: (-hx + d, fr + u * ID, z)), panel(12, lambda u, d, z: (hx - d, bak - u * ID, z))]
    def list_(z, h, t, farge, glod=1, y0=fr + .5):
        o = [K((0, bak - t / 2, z), (IW, t, h), farge, fas=min(h, t) * .35, glod=glod)] + [K((s * (hx - t / 2), (bak + y0) / 2, z), (t, bak - y0, h), farge, fas=min(h, t) * .35, glod=glod) for s in (-1, 1)]
        if farge != GULL:
            for q in o: L.mal(q, farge, f=lambda co, c: lyst(co, c, .55, .6))
        return o
    R += list_(.09, .19, .1, '#d8c194') + list_(1.24, .13, .13, '#ead9b4') + list_(IH - .13, .26, .2, '#e6d2a6') + list_(IH - .29, .055, .1, GULL) + list_(1.335, .045, .08, GULL)
    tak = rute(-hx, hx, fr, bak, 8, 5, lambda x, y: (x, y, IH), '#b98a55', lambda co, c: [q * (.5 + .5 * math.exp(-(co.x / 3) ** 2)) for q in c]); tak.data.flip_normals(); R.append(tak)
    for x in (-2.4, 0, 2.4): R.append(K((x, 0, IH - .1), (.3, ID, .22), TRE, fas=.04))
    # Gullstjerner på tapetet, spredt som i et gammelt barnerom
    for j, z in enumerate((1.85, 2.5, 3.15, 3.8)):
        for i in range(-4, 5):
            x = (i + (.5 if j % 2 else 0)) * .86
            if abs(x) < 3.6: R.append(stjerne((x, bak - .012, z), .085, GULL, .02))
    rom = ferdig(R, 'rom')
    # Tapetet er lyst og fargeløst her. Spillet gir hvert rom sin farge.
    R = []
    def stripe(n):
        ve = []
        def f(co, c, akse): u = ((co.x if akse == 'x' else co.y) + 20) * n; s = .80 if math.floor(u + 1e-4) % 2 else .62; return lyst(co, [s, s, s], .46, .86, .05)
        return f
    for i in range(19): R.append(rute(-hx + i * IW / 19, -hx + (i + 1) * IW / 19, 1.24, IH, 1, 9, lambda x, z: (x, bak, z), '#fff', lambda co, c, i=i: lyst(co, [(.80, .60)[i % 2]] * 3, .46, .84, .05)))
    for s in (-1, 1):
        for i in range(11): o = rute(fr + i * ID / 11, fr + (i + 1) * ID / 11, 1.24, IH, 1, 7, lambda y, z, s=s: (s * hx, y, z), '#fff', lambda co, c, i=i: lyst(co, [(.80, .60)[i % 2]] * 3, .40, .84, .05)); (o.data.flip_normals() if s < 0 else None); R.append(o)
    for o in R:  # alt skal vende innover i rommet
        n = o.data.polygons[0].normal; m = V((0, 0, 2.5)) - o.data.vertices[0].co
        if n.dot(m) < 0: o.data.flip_normals()
    tapet = ferdig(R, 'tapet')
    for o in (rom,): pass

    # --- Bjelken mellom etasjene med snøkant og istapper. Snøen går rett ut i endene, så rommene kan stå på rekke ---
    R = [K((0, fr - .16, -.33), (BX, .62, .62), TRE, fas=.07), K((0, fr - .47, -.33), (BX, .06, .4), TRE2, fas=.02), K((0, 0, -.33), (BX, ID + .3, .58), TRE2, fas=0)]
    for z in (-.075, -.585): R.append(R_((-BX / 2, fr - .48, z), (BX / 2, fr - .48, z), .035, .035, GULL, 8))
    sn = [R_((-BX / 2 - .3, fr - .3, .0), (BX / 2 + .3, fr - .3, .0), .13, .13, '#fff', 14)] + [Q((x, fr - .32 + random.uniform(-.05, .05), random.uniform(-.02, .03)), random.uniform(.12, .2), '#fff', seg=12, s=(1.7, 1, .8)) for x in [-3.6 + q * .62 for q in range(12)]]
    sno = myk(sn, .055, 1500, '#e9efff', lambda co, c: [q * (.86 + .16 * (co.z + .1) / .25) for q in L.lin('#e9efff')], 5)
    bm = [v for v in sno.data.vertices if abs(v.co.x) > BX / 2]
    for v in bm: v.co.x = math.copysign(BX / 2, v.co.x)
    R.append(sno)
    for i in range(13):
        x = -3.7 + i * .62 + random.uniform(-.15, .15); h = random.choice((.12, .2, .3, .42)); R.append(R_((x, fr - .4, -.6), (x + .01, fr - .4, -.62 - h), .05 + h * .06, .006, '#cfe3ff', 7, glod=1.14, ringer=2))
    R.append(bane([(-BX / 2 + u * BX, fr - .47, -.645 - .13 * abs(math.sin(u * math.pi * 3))) for u in [q / 36 for q in range(37)]], .022, '#1d4a30', 5))
    ferdig(R, 'bjelke')

    # --- Søylen mellom rommene: dreid tre, gullringer og en granslynge med små lys ---
    c0 = L.lin('#e0cba0')
    R = [drei([(.3, 0), (.34, .02), (.34, .2), (.27, .27), (.23, .36), (.21, .5), (.235, 1.2), (.235, 2.4), (.2, 3.9), (.23, 4.0), (.27, 4.1), (.35, 4.2), (.35, 4.52), (0, 4.52)], '#e0cba0', 22, mf=lambda co, c: [q * (.8 + .2 * math.sin(co.z / 4.5 * 3.14)) for q in c0])]
    for z, r in ((.29, .27), (.45, .23), (3.93, .215), (4.14, .3)): R.append(flytt(L.ring((0, 0, 0), r, .035, GULL, akse='Z', n=22, k=6), (0, 0, z)))
    P = [(math.cos(t) * .29, math.sin(t) * .29, .5 + t / 17.6 * 3.35) for t in [q * 17.6 / 74 for q in range(75)]]
    gr = bane(P, lambda u: .085, '#1f6b3a', 7)
    for v in gr.data.vertices: v.co += v.normal * 0 + V((random.uniform(-1, 1), random.uniform(-1, 1), random.uniform(-1, 1))) * .035
    L.mal(gr, '#1f6b3a', f=lambda co, c: [q * (.8 + .7 * random.random()) for q in c]); gr.data.polygons.foreach_set('use_smooth', [False] * len(gr.data.polygons)); R.append(gr)
    for q in range(3, 75, 6): p = V(P[q]); p2 = p + V((p.x, p.y, 0)).normalized() * .1; R.append(Q(p2, .052, ('#ffb040', '#ff6a4a', '#ffd070')[q % 3], seg=7, glod=2.6))
    ferdig(R, 'soyle')

    # --- Forhenget: én halvdel, midten i x=0. Fløyel med dype folder og gullfrynser ---
    B, F = 4.1, 9; r0 = L.lin('#c01530')
    def fold(x, z): return math.cos((x / B + .5) * F * math.tau + math.sin(x * 1.7) * .5 + (z - 2) * .06) * (.105 + .035 * (1 - z / IH))
    def vfarge(co, c): f = fold(co.x, co.z) / .13; k = (.46 + .42 * -f + .16 * (co.z / IH)); return [r0[0] * k * 1.25, r0[1] * k, r0[2] * k]
    R = [rute(-B / 2, B / 2, .16, IH, F * 9, 6, lambda x, z: (x, fold(x, z), z), '#fff', vfarge, True)]
    g = L.lin(GULL); R.append(rute(-B / 2, B / 2, .12, .3, F * 9, 1, lambda x, z: (x, fold(x, z) - .02, z), GULL, None, True))
    ve, fa = [], []; n = F * 12
    for i in range(n): x = -B / 2 + (i + .5) * B / n; w = B / n * .36; y = fold(x, .1) - .02; h = .0 if i % 2 else .025; b = len(ve); ve += [(x - w, y, .13), (x + w, y, .13), (x + w * .7, y - .01, h), (x - w * .7, y - .01, h)]; fa.append((b + 3, b + 2, b + 1, b))
    R.append(L.objekt('fr', ve, fa, GULL, glatt=False)); forheng = ferdig(R, 'forheng')
    for o in (forheng,):
        s = sum(p.normal.y * p.area for p in o.data.polygons)
        if s > 0: o.data.flip_normals()

    # --- Kappa øverst: fem buer av fløyel med gullfrynser og dusker ---
    N_ = 5; bw = IW / N_
    def bue(x): return abs(math.sin((x + hx) / bw * math.pi))
    def kap(x, v): u = bue(x); return (x, fr + .16 - .13 * math.sin(v * 3.1) * (.4 + u) - .05 * math.cos(v * 14) * u, IH + .02 - v * (.42 + .42 * u))
    R = [rute(-hx, hx, 0, 1, 80, 9, kap, '#fff', lambda co, c: [q * (.62 + .5 * bue(co.x)) * (.75 + .35 * math.cos((IH - co.z) * 17)) for q in L.lin('#c81934')], True)]
    ve, fa = [], []; n = 130
    for i in range(n): x = -hx + (i + .5) * IW / n; w = IW / n * .4; p = kap(x, 1); h = .13 if i % 2 else .105; b = len(ve); ve += [(x - w, p[1] - .02, p[2] + .05), (x + w, p[1] - .02, p[2] + .05), (x + w * .75, p[1] - .03, p[2] - h), (x - w * .75, p[1] - .03, p[2] - h)]; fa.append((b, b + 1, b + 2, b + 3))
    R.append(L.objekt('fr', ve, fa, GULL, glatt=False)); R.append(bane([(x, kap(x, 1)[1] - .035, kap(x, 1)[2] + .05) for x in [-hx + q * IW / 60 for q in range(61)]], .028, GULL, 6))
    for i in range(1, N_): x = -hx + i * bw; R += [Q((x, fr + .02, IH - .46), .09, GULL, seg=12), drei([(.0, .02), (.05, 0), (.085, -.1), (.1, -.26), (0, -.26)], GULL, 12)]; flytt(R[-1], (x, fr + .02, IH - .5))
    for o in R:
        if sum(p.normal.y * p.area for p in o.data.polygons) > .05: o.data.flip_normals()
    kappe = ferdig(R, 'kappe')

    # --- Gavlen over hver kolonne, som på gamle bryggehus. Veggen farges av spillet ---
    GH = 4.1; hb = BX / 2; R = []; n = 18
    for i in range(n):
        x0, x1 = -hb + i * BX / n, -hb + (i + 1) * BX / n; z0, z1 = GH * (1 - abs(x0) / hb), GH * (1 - abs(x1) / hb); s = .72 + .16 * ((i * 5) % 3) / 2; g_ = .022
        ve, fa = [], []; m = 5
        for j in range(m + 1): ve += [(x0 + g_, fr - .1, z0 * j / m), (x1 - g_, fr - .1, z1 * j / m)]
        for j in range(m): fa.append((j * 2, j * 2 + 1, j * 2 + 3, j * 2 + 2))
        o = L.objekt('gv', ve, fa, '#fff', glatt=False); R.append(L.mal(o, '#fff', f=lambda co, c, s=s: [min(.8, s * (.62 + .1 * co.z / GH + .5 * math.exp(-(co.x ** 2 + (co.z - 1.55) ** 2) / 2.2)))] * 3))
        R.append(K(((x0), fr - .13, z0 / 2), (.07, .05, z0), '#b8b8b8', fas=0) if z0 > .1 else L.objekt('t', [], [], '#fff'))
    ferdig(R, 'gavl')
    R = [K((0, fr + .4, .0), (BX, 1.0, .12), TRE2, fas=0)]
    for s in (-1, 1):  # vindskier med snø
        a = math.atan2(GH, hb); l = math.hypot(GH, hb) + .5; mi = V((s * hb / 2, fr - .32, GH / 2 + .1)); b_ = K((0, 0, 0), (l, .3, .34), '#e6d2a6', fas=.06); b_.data.transform(Matrix.Translation(mi) @ Matrix.Rotation(s * a, 4, 'Y')); R.append(b_)
        for q in range(9): u = (q + .5) / 9; R.append(Q((s * hb * u, fr - .49, GH * (1 - u) + .1), .07, GULL, seg=9))
    sn = [bane([(s * (hb + .12) * u, fr - .3, GH * (1 - u) + .36 + .05 * math.sin(u * 19 + s)) for u in [q / 16 for q in range(17)]], lambda u: .2 + .035 * math.sin(u * 23), '#fff', 12) for s in (-1, 1)] + [Q((0, fr - .3, GH + .36), .3, '#fff', seg=14)] + [Q((s * hb * u, fr - .36, GH * (1 - u) + .3), .23, '#fff', seg=10, s=(1.3, 1, .9)) for s in (-1, 1) for u in (.2, .42, .61, .83)] + [Q((s * hb, fr - .25, .2), .36, '#fff', seg=12, s=(1, 1, .9)) for s in (-1, 1)]
    R.append(myk(sn, .075, 2200, '#e9efff', None, 6))
    R += [drei([(1.0, 0), (1.0, .16), (.9, .22), (.76, .22), (.76, .02)], '#e6d2a6', 36, 'Y'), drei([(0, .03), (.4, .03), (.78, .03)], '#ffbe62', 28, 'Y', glod=2.1), K((0, -.1, 0), (.09, .1, 1.6), '#e6d2a6', fas=.02), K((0, -.1, 0), (1.6, .1, .09), '#e6d2a6', fas=.02)]
    for o in R[-4:]: flytt(o, (0, fr - .12, 1.55))
    R.append(myk([Q((x, fr - .42, .78), .17, '#fff', seg=10, s=(1.3, .9, .7)) for x in (-.6, -.3, 0, .3, .6)], .05, 260, '#e9efff')); R.append(R_((0, fr - .1, GH - .62), (0, fr - .75, GH - .62), .05, .05, TRE2, 8))
    ferdig(R, 'gavlpynt')
    # Adventsstjerna på toppen lyser
    R = []
    for k in range(7):
        a = k / 7 * math.tau + math.pi / 2; d = V((math.cos(a), 0, math.sin(a))); t = V((-math.sin(a), 0, math.cos(a))); b_ = .2; ve = [tuple(d * .8), tuple(d * .2 + t * b_), tuple(d * .2 + V((0, -.17, 0))), tuple(d * .2 - t * b_), tuple(d * .2 + V((0, .17, 0)))]
        R.append(L.objekt('as', ve, [(0, 2, 1), (0, 3, 2), (0, 4, 3), (0, 1, 4)], '#ffcf6a', 2.0 + .5 * (k % 2), glatt=False))
    for o in R:
        for p in o.data.polygons:
            if p.normal.dot(p.center) < 0: p.flip()
    ferdig(R, 'stjerne')

    # --- Grunnmuren med snøfonn foran ---
    R = [K((0, fr + .1, -.75), (BX, .9, 1.7), '#4a5078', fas=0)]
    for j in range(3):
        x = -BX / 2 + (.0 if j % 2 else -.35)
        while x < BX / 2 - .1:
            b_ = random.uniform(.75, 1.25); b0, b1 = max(-BX / 2, x), min(BX / 2, x + b_); x += b_
            if b1 - b0 > .2: o = L.endre(K(((b0 + b1) / 2, fr - .36, -.22 - j * .5), (b1 - b0 - .05, .3, .45), '#fff', fas=0), ('BEVEL', dict(width=.09, segments=2))); L.mal(o, '#fff', f=lambda co, c, q=random.uniform(.75, 1.15): [w * q for w in L.lin('#7f86ad')]); R.append(o)
    sn = [Q((x, fr - 1.0 + random.uniform(-.2, .2), -1.5), random.uniform(.75, 1.05), '#fff', seg=14, s=(1.5, 1.15, .62)) for x in [-BX / 2 + q * BX / 7 for q in range(8)]]
    R.append(myk(sn, .11, 900, '#dfe7ff', None, 8)); ferdig(R, 'mur')

    # --- Sokkelen: fløyel i folder over et podium, med gullsnor og frynser ---
    gf = L.lin('#1c7a4a'); n = 72
    def drap(a, j): return 1 + (0, 0, .004, .02, .034, .05, .062)[min(6, j)] * math.sin(a * 16 + math.sin(a * 3)) + .05 * abs(math.cos(a * 2)) ** 3
    s = drei([(0, .72), (1.0, .72), (1.12, .7), (1.16, .62), (1.2, .42), (1.25, .2), (1.3, .045)], '#1c7a4a', n, f=drap)
    L.mal(s, '#1c7a4a', f=lambda co, c: [q * (.72 + .5 * (math.hypot(co.x, co.y) / (1 + 0) - (1.16 + (.72 - co.z) * .2)) * 6 + .25 * (co.z > .6)) if co.z < .69 else q for q in gf])
    sk = Matrix.Diagonal((1.14, .82, 1, 1)); s.data.transform(sk)
    if sum(p.normal.z * p.area for p in s.data.polygons if p.center.z > .7) < 0: s.data.flip_normals()
    fry = drei([(1.32, .1), (1.34, .06), (1.35, 0)], GULL, n * 2, f=lambda a, j: drap(a, 6) * (1 + (.012 if int(a * n * 2 / math.tau + .5) % 2 else -.006))); fry.data.transform(sk); fry.data.flip_normals() if sum((p.normal.x * p.center.x + p.normal.y * p.center.y) for p in fry.data.polygons) < 0 else None
    sn = bane([(math.cos(a) * 1.15 * 1.14, math.sin(a) * 1.15 * .82, .66) for a in [k / 48 * math.tau for k in range(49)]], .045, GULL, 7)
    R = [s, fry, sn]
    for a in (-2.2, -1.57 - .33, -1.57 + .33, -.94): p = V((math.cos(a) * 1.2 * 1.14, math.sin(a) * 1.22 * .82, .6)); R += [Q(p, .065, GULL, seg=9), flytt(drei([(.03, 0), (.06, -.07), (.075, -.22), (0, -.22)], GULL, 9), p)]
    ferdig(R, 'sokkel')

    # --- Kista: rød lakk, gullbeslag, nagler og et hjerteformet nøkkelhull. Bunnen i z=0, 2,0 bred, 1,24 dyp og 0,86 høy ---
    KB, KD, KH = 1.0, .62, .86; ro, rl = L.lin('#a81330'), L.lin('#c21d3a')
    def plank(co, c, z0=0): i = math.floor(co.z / (KH / 4) + 1e-4); return [q * ((.86, 1, .92, 1.04)[i % 4]) for q in ro]
    R = []
    for i in range(4):  # planker rundt, litt skrå vegger
        h = KH / 4; t = .035 * i
        for (p, s_) in (((0, -KD + .05 - t * .5, h * (i + .5)), (KB * 2 - .06 + t, .1, h - .012)), ((0, KD - .05 + t * .5, h * (i + .5)), (KB * 2 - .06 + t, .1, h - .012)), ((-KB + .05 - t * .5, 0, h * (i + .5)), (.1, KD * 2 - .12, h - .012)), ((KB - .05 + t * .5, 0, h * (i + .5)), (.1, KD * 2 - .12, h - .012))):
            o = K(p, s_, '#a81330', fas=.02, glod=1.1); R.append(L.mal(o, '#a81330', 1.1, lambda co, c, i=i: [q * (.9, 1.04, .94, 1.08)[i] for q in ro]))
    R += [K((0, 0, .03), (KB * 2 - .1, KD * 2 - .1, .06), TRE2, fas=0), K((0, 0, .42), (KB * 2 - .22, KD * 2 - .22, .03), '#5c1020', fas=0)]
    for sx in (-1, 1):
        for sy in (-1, 1): R += [K((sx * (KB - .02), sy * (KD - .01), KH / 2), (.17, .17, KH + .01), GULL, fas=.035), Q((sx * (KB - .1), sy * (KD - .1), -.03), .12, GULL, seg=12, s=(1, 1, .8))]
        R += [K((sx * .5, -KD - .035, KH / 2), (.2, .06, KH), GULL, fas=.02), K((sx * .5, KD + .035, KH / 2), (.2, .06, KH), GULL, fas=.02)]
        for z in (.12, .43, .74): R.append(Q((sx * .5, -KD - .07, z), .045, '#ffdf7a', seg=9, s=(1, .6, 1)))
        R.append(flytt(L.ring((0, 0, 0), .16, .035, GULL, n=20, k=7), (sx * (KB + .1), 0, .5), math.pi / 2)); R.append(Q((sx * (KB + .06), 0, .64), .07, GULL, seg=9))
    for z, h in ((.05, .1), (KH - .045, .1)): R += [K((0, s * (KD + .02), z), (KB * 2 + .06, .06, h), GULL, fas=.018) for s in (-1, 1)] + [K((s * (KB + .02), 0, z), (.06, KD * 2 + .04, h), GULL, fas=.018) for s in (-1, 1)]
    skj = [(-.2, .2), (-.23, .02), (-.15, -.17), (0, -.27), (.15, -.17), (.23, .02), (.2, .2), (0, .24)]
    R += [flytt(kuppel(skj, [(1, 0), (.95, .035), (.8, .05)], GULL), (0, -KD - .06, .55)), flytt(kuppel(hjerte(.075, 16), [(1, 0), (.9, .012)], NATT), (0, -KD - .112, .57)), K((0, -KD - .118, .5), (.035, .02, .12), NATT, fas=0)]
    kiste = ferdig(R, 'kiste')
    # Lokket: buet, hengslet bak. Nullpunktet er hengselet, og lokket stikker fram mot kameraet (-y).
    R = []; Lh = .5; m = 10
    def buep(u, r=1): a = math.pi * u; return (-(KD) + math.cos(a) * KD * r * -1, math.sin(a) * Lh * r)  # u 0 (foran) .. 1 (bak)
    def skall(x0, x1, r0, r1, farge, glod, f=None, seg=m):
        ve, fa = [], []
        for j in range(seg + 1):
            u = j / seg; a = math.pi * u; y0, z0 = -KD - math.cos(a) * (KD + r0), math.sin(a) * (Lh + r0); y1, z1 = -KD - math.cos(a) * (KD + r1), math.sin(a) * (Lh + r1); ve += [(x0, y1, z1), (x1, y1, z1), (x1, y0, z0), (x0, y0, z0)]
        for j in range(seg): a = j * 4; fa += [(a, a + 1, a + 5, a + 4), (a + 1, a + 2, a + 6, a + 5), (a + 2, a + 3, a + 7, a + 6), (a + 3, a, a + 4, a + 7)]
        e = seg * 4; fa += [(0, 3, 2, 1), (e, e + 1, e + 2, e + 3)]; o = L.objekt('sk', ve, fa, farge, glod, glatt=False)
        return L.mal(o, farge, glod, f) if f else o
    n = 7
    for j in range(n):  # planker på langs av buen
        u0, u1 = j / n, (j + 1) / n; ve, fa = [], []; g_ = .012
        for u in (u0 + g_, (u0 + u1) / 2, u1 - g_):
            a = math.pi * u
            for r_, x in ((0, -KB), (0, KB), (-.09, KB), (-.09, -KB)): ve.append((x, -KD - math.cos(a) * (KD + r_), math.sin(a) * (Lh + r_)))
        for q in range(2): a = q * 4; fa += [(a, a + 1, a + 5, a + 4), (a + 1, a + 2, a + 6, a + 5), (a + 2, a + 3, a + 7, a + 6), (a + 3, a, a + 4, a + 7)]
        fa += [(3, 2, 1, 0), (8, 9, 10, 11)]; o = L.objekt('lp', ve, fa, '#a81330', 1.1); L.endre(o, ('BEVEL', dict(width=.016, segments=1, limit_method='ANGLE'))); R.append(L.mal(o, '#a81330', 1.1, lambda co, c, j=j: [q * (1.0, .9, 1.06)[j % 3] for q in rl]))
    for s in (-1, 1):  # endestykker
        ve = [(s * (KB - .05), -KD, 0)] + [(s * (KB - .05), -KD - math.cos(math.pi * q / 14) * (KD - .04), math.sin(math.pi * q / 14) * (Lh - .04)) for q in range(15)]; ve2 = [(x - s * .06, y, z) for x, y, z in ve]
        o = L.objekt('e', ve + ve2, [(0, q + 1, q + 2) for q in range(14)] + [(16, 16 + q + 2, 16 + q + 1) for q in range(14)], '#a81330', 1.1, glatt=False)
        for p in o.data.polygons:
            if p.normal.x * (p.center.x - s * (KB - .08)) < 0: p.flip()
        R.append(o); R.append(skall(s * KB - .09, s * KB + .035, -.02, .045, GULL, 1)); R.append(skall(s * .5 - .1, s * .5 + .1, -.02, .05, GULL, 1))
        for u in (.12, .3, .5, .7, .88): a = math.pi * u; R.append(Q((s * .5, -KD - math.cos(a) * (KD + .055), math.sin(a) * (Lh + .055)), .042, '#ffdf7a', seg=8))
    R += [K((0, -KD * 2 - .02, .04), (KB * 2 + .07, .07, .1), GULL, fas=.02), K((0, .02, .04), (KB * 2 + .07, .07, .1), GULL, fas=.02), *[K((s * (KB + .02), -KD, .04), (.07, KD * 2 + .04, .1), GULL, fas=.02) for s in (-1, 1)]]
    R += [K((0, -KD * 2 - .06, -.0), (.2, .06, .22), GULL, fas=.03), stjerne((0, -KD * 2 + .06, .33), .0001, GULL)]
    inne = skall(-KB + .08, KB - .08, -.1, -.13, '#7a1428', 1); R.append(inne); lokk = ferdig(R, 'lokk')

    # Gullet i kista: en haug av mynter, noen edelstener og et perlekjede
    R = [Q((0, 0, .42), 1, '#d98a14', seg=20, s=(.86, .5, .42))]; L.mal(R[0], '#c9820f')
    def mynt(p, n_, r=.165, farge='#ffc93c'):
        k = 12; q = V(n_).normalized().to_track_quat('Z', 'Y'); M = Matrix.Translation(p) @ q.to_matrix().to_4x4(); P = [(r * .74, .036), (r * .78, .05), (r * .96, .05), (r, .03), (r, 0)]
        ve = [(0, 0, .036)] + [(math.cos(a / k * math.tau) * rr, math.sin(a / k * math.tau) * rr, z) for rr, z in P for a in range(k)]; fa = [(0, 1 + a, 1 + (a + 1) % k) for a in range(k)] + [(1 + j * k + a, 1 + (j + 1) * k + a, 1 + (j + 1) * k + (a + 1) % k, 1 + j * k + (a + 1) % k) for j in range(4) for a in range(k)]
        o = L.objekt('my', ve, fa, farge, 1, glatt=False); o.data.transform(M); return o
    for i in range(44):
        a = i * 2.39996; r = math.sqrt((i + .5) / 44); x, y = math.cos(a) * r * .84, math.sin(a) * r * .48; z = .42 + .42 * math.sqrt(max(0, 1 - r * r * .92)) + random.uniform(-.02, .03); nn = V((x * .9, y * 1.6, .55)) + V((random.uniform(-.35, .35), random.uniform(-.45, .25), 0)); R.append(mynt((x, y, z), nn, random.uniform(.14, .185), ('#ffc93c', '#ffd24a', '#ffbe14')[i % 3]))
    for x, y, z, r, f in ((-.42, -.3, .78, .1, '#e0182f'), (.34, -.34, .76, .09, '#1f9fe0'), (.05, -.2, .9, .11, '#1fae5a'), (.58, -.1, .72, .075, '#e0182f'), (-.16, -.4, .66, .07, '#8a4bd8')):
        o = drei([(0, -r), (r * .75, -r * .2), (r, r * .1), (r * .62, r * .55), (0, r * .55)], f, 8, glod=1.2, glatt=False); o.data.transform(Matrix.Translation((x, y, z)) @ Matrix.Rotation(.5, 4, 'X')); R.append(o)
    for q in range(15): u = q / 14; R.append(Q((-.72 + u * .62, -.5 - .1 * math.sin(u * 3.14), .74 - .13 * math.sin(u * 3.14) + .1 * u), .045, '#f4ecdf', seg=8, glod=1.1))
    gull = ferdig(R, 'gull')

    # --- Skiltene: like bak (gullspørsmålstegn på lilla), hjerte eller tyvemaske foran. Skaftet står i z=0, midten av skiva er 1,45 opp ---
    SR = .82
    def skilt(forside, felt):
        R = [R_((0, 0, -.12), (0, 0, .75), .062, .07, '#a86a34', 12, ringer=2), Q((0, 0, -.13), .09, GULL, seg=12), drei([(.1, .56), (.13, .6), (.13, .68), (.09, .72)], GULL, 14)]
        S = [drei([(0, .075), (SR * .55, .075), (SR * .93, .07), (SR, .03), (SR, -.03), (SR * .93, -.07), (SR * .55, -.075), (0, -.075)], felt, 48, 'Y')]; f0, f1 = L.lin(felt), L.lin('#6a2fa8')
        L.mal(S[0], felt, f=lambda co, c: [q * (1.05 - .35 * (math.hypot(co.x, co.z) / SR) ** 2) for q in (f0 if co.y < 0 else f1)])
        S.append(L.ring((0, 0, 0), SR + .01, .085, GULL, n=48, k=10))
        for k in range(16): a = (k + .5) / 16 * math.tau; S.append(Q((math.cos(a) * (SR + .015), 0, math.sin(a) * (SR + .015)), .1, '#ffd24a', seg=8, s=(1, 1.02, 1)) if k % 2 == 0 else L.objekt('t', [], [], '#fff'))
        S += forside
        q = bane([(math.cos(a) * .21, .11, .17 + math.sin(a) * .21) for a in [math.pi * .98 - t * math.pi * 1.32 / 14 for t in range(15)]] + [(.05, .11, -.1), (0, .11, -.2), (0, .11, -.27)], .075, GULL, 10); S += [q, Q((0, .11, -.45), .1, GULL, seg=14)]  # spørsmålstegnet på baksiden (speilvendt her, rett vei når det sees bakfra)
        for o in S[-2:]: o.data.transform(Matrix.Diagonal((-1, 1, 1, 1))); o.data.flip_normals()
        for o in S: flytt(o, (0, 0, 1.45))
        return R + S
    ferdig(skilt([kuppel(hjerte(.56), PUFF, '#17a34e', 1.13, -.06, lambda co, c: [q * (.92 + .3 * co.z) for q in L.lin('#17a34e')]), Q((-.25, -.2, .3), .085, '#c8ffd8', seg=10, s=(1.2, .35, .8), glod=1.12)], '#f1e8d2'), 'hjerteskilt')
    def maskeform(b, h, n=40):  # omrisset av en tyvemaske
        P = []
        for k in range(n):
            a = k / n * math.tau; c, s = math.cos(a), math.sin(a); r = 1 / ((abs(c) / b) ** 2.6 + (abs(s) / h) ** 2.6) ** (1 / 2.6)
            if s < 0: r *= 1 - .62 * math.exp(-((c) / .2) ** 2)
            else: r *= 1 - .2 * math.exp(-((c) / .22) ** 2)
            P.append((c * r, s * r + .1 * abs(c) ** 2 * (1 if s > -.3 else .4)))
        return P
    def oye(s, b, h, y, farge, glod=1): o = kuppel([(math.cos(a) * b, math.sin(a) * h * (1 if math.sin(a) > 0 else .8)) for a in [k / 18 * math.tau for k in range(18)]], [(1, 0), (.9, .02), (.5, .028)], farge, glod); o.data.transform(Matrix.Translation((s[0], y, s[1])) @ Matrix.Rotation(s[2], 4, 'Y')); return o
    F = [kuppel(maskeform(.68, .31), [(1, 0), (.985, .045), (.93, .085), (.8, .12), (.55, .14), (.25, .148)], '#1a1230', 1, -.06)]
    for s in (-1, 1): F += [oye((s * .3, .015, s * .24), .215, .15, -.196, '#fff8ec', 1.1), Q((s * .27 + .05, -.236, .0), .075, NATT, seg=10, s=(1, .4, 1.15)), Q((s * .27 + .078, -.266, .03), .022, '#ffffff', seg=6), bane([(s * .62, -.1, .12), (s * .74, -.13, .06), (s * .72, -.13, -.14), (s * .8, -.11, -.32)], lambda u: .062 * (1.2 - u * .55), '#1a1230', 7)]
    ferdig(skilt(F, '#d3122c'), 'maskeskilt')

    # Hjertet for seg selv (kastes og svever), og snøballen
    h1 = kuppel(hjerte(.5, 26), [(1, 0), (.97, .06), (.86, .12), (.6, .17), (.25, .19)], '#17a34e', 1.13); h2 = kuppel(hjerte(.5, 26), [(1, 0), (.97, .06), (.86, .12), (.6, .17), (.25, .19)], '#17a34e', 1.13); h2.data.transform(Matrix.Diagonal((1, -1, 1, 1))); h2.data.flip_normals(); ferdig([h1, h2], 'hjerte')
    b_ = Q((0, 0, 0), .3, '#e9efff', seg=12)
    for v in b_.data.vertices: v.co *= 1 + .09 * noise.noise(v.co * 7)
    ferdig([b_], 'ball')
    b_ = Q((0, 0, 0), .3, '#2a2433', seg=9)
    for v in b_.data.vertices: v.co *= 1 + .42 * noise.noise(v.co * 4.5)
    b_.data.polygons.foreach_set('use_smooth', [False] * len(b_.data.polygons)); L.mal(b_, '#2a2433', f=lambda co, c: L.lin('#ff6a1e') if noise.noise(co * 6 + V((3, 1, 2))) > .33 else L.lin('#1b1626')); ferdig([b_], 'kull')

    # --- Hengelåsen: rund og god, i gull med mørkt nøkkelhull ---
    kr_ = L.endre(K((0, 0, 0), (.56, .26, .48), GULL, fas=0), ('BEVEL', dict(width=.1, segments=3))); L.mal(kr_, GULL); kr_.data.polygons.foreach_set('use_smooth', [True] * len(kr_.data.polygons))
    ferdig([kr_, bane([(-.17, 0, .18), (-.17, 0, .36), *[(-math.cos(a) * .17, 0, .38 + math.sin(a) * .19) for a in [q * math.pi / 10 for q in range(11)]], (.17, 0, .36), (.17, 0, .18)], .052, '#cdd7f2', 9), Q((0, -.135, .04), .07, NATT, seg=12, s=(1, .4, 1)), K((0, -.135, -.07), (.05, .04, .16), NATT, fas=0), flytt(L.ring((0, 0, 0), .115, .018, '#ffdf7a', n=20, k=6), (0, -.132, .04))], 'laas')

    # --- Masken tyvene får på. Krummer rundt ansiktet, midt mellom øynene i origo ---
    P = maskeform(.5, .19, 44); ve, fa = [], []; HUL = [[(s * .215 + math.cos(a) * .115, .012 + math.sin(a) * .082) for a in [k / 16 * math.tau for k in range(16)]] for s in (-1, 1)]
    o = kuppel(P, [(1, 0), (.96, .03), (.8, .045), (.4, .05)], '#1c1430', 1); L.mal(o, '#241a3c'); hu = []
    for s in (-1, 1): hu.append(oye((s * .215, .012, s * .18), .125, .085, -.045, '#fffaf0'))
    for s in (-1, 1): hu.append(Q((s * .2, -.075, .005), .045, NATT, seg=9, s=(1, .4, 1)))
    b2 = bane([(math.cos(a) * .47, math.sin(a) * .47 * -1 + .42, .02) for a in [-.35 - q * (math.pi - .7) / 14 * -1 + math.pi for q in range(1)]] + [(0, .5, 0), (.01, .5, 0)], .01, '#241a3c', 5)
    for q in [o, *hu]:
        for v in q.data.vertices: v.co.y += .55 * (1 - math.sqrt(max(.02, 1 - (v.co.x / .62) ** 2)))
    L.D.objects.remove(b2); ferdig([o, *hu], 'maske')

    # --- Innredningen bakerst i rommene, midt på veggen: peis, juletre, vindu og hylle ---
    R = [K((0, bak - .28, .62), (2.6, .56, 1.24), '#c9b189', fas=.03), K((0, bak - .3, .08), (2.9, .75, .16), '#9c8a78', fas=.04)]; R[0].hide_render = False
    ste = [K((x, bak - .32, z), (.42, .56, .2), ('#b5573a', '#a34a30', '#c26a48')[(i + j) % 3], fas=.03) for j, z in enumerate((.28, .51, .74, .97, 1.2, 1.43, 1.66)) for i, x in enumerate((-1.2, 1.2)) ] + [K((x + (.2 if j % 2 else 0) - .1, bak - .32, z), (.4, .56, .2), ('#b5573a', '#a34a30', '#c26a48')[(i * 2 + j) % 3], fas=.03) for j, z in enumerate((1.43, 1.66)) for i, x in enumerate((-.8, -.38, .04, .46, .88))]
    R = [K((0, bak - .06, .9), (2.7, .12, 1.8), '#5a2a1c', fas=0), K((0, bak - .34, .08), (3.0, .8, .16), '#8d7f86', fas=.05), *ste, K((0, bak - .38, 1.86), (3.1, .86, .18), TRE, fas=.05), K((0, bak - .16, .7), (1.9, .14, 1.2), '#2a1520', fas=0)]
    for x, h, w in ((-.36, .75, .3), (0, 1.0, .36), (.34, .68, .28)):
        o = drei([(0, 0), (w * .7, .1), (w, .28), (w * .6, .28 + (h - .28) * .5), (0, h)], '#ff9a2a', 10, glod=3); R.append(flytt(o, (x, bak - .34, .3))); o = drei([(0, 0), (w * .4, .08), (w * .55, .2), (0, h * .62)], '#ffe08a', 8, glod=3.6); R.append(flytt(o, (x, bak - .5, .3)))
    R += [R_((-.6, bak - .45, .25), (.55, bak - .35, .3), .1, .1, '#5a3418', 9), R_((-.5, bak - .3, .3), (.6, bak - .5, .25), .09, .09, '#6b4020', 9)]
    for i, (x, f) in enumerate(((-1.12, '#c8182f'), (-.68, '#2c8a58'), (.68, '#c8182f'), (1.12, '#e6c25a'))):  # strømper
        o = myk([R_((x, bak - .86, 1.62), (x, bak - .86, 1.25), .13, .12, '#fff', 12), Q((x + .06, bak - .86, 1.2), .14, '#fff', seg=12, s=(1.3, .9, .85)), Q((x + .16, bak - .86, 1.18), .1, '#fff', seg=10)], .035, 420, f if i < 3 else '#3d6fc4'); R += [o, R_((x, bak - .86, 1.58), (x, bak - .86, 1.72), .155, .155, '#f0ead8', 12)]
    for x in (-1.25, -1.0, 1.25): R += [R_((x, bak - .4, 1.95), (x, bak - .4, 2.25 + .1 * (x > 0)), .065, .06, '#f3e6c8', 9), flytt(drei([(0, 0), (.035, .05), (.028, .11), (0, .2)], '#ffc45a', 8, glod=3.6), (x, bak - .4, 2.27 + .1 * (x > 0)))]
    gr = bane([(-1.5 + q * .125, bak - .74 - .05 * math.sin(q), 1.99 + .05 * math.sin(q * 1.3)) for q in range(25)], .11, '#1f6b3a', 7)
    for v in gr.data.vertices: v.co += V((random.uniform(-1, 1), random.uniform(-1, 1), random.uniform(-1, 1))) * .05
    L.mal(gr, '#1f6b3a', f=lambda co, c: [q * (.7 + .8 * random.random()) for q in c]); gr.data.polygons.foreach_set('use_smooth', [False] * len(gr.data.polygons)); R.append(gr)
    for q in range(8): R.append(Q((-1.4 + q * .4, bak - .86, 1.97), .06, ('#ffb040', '#e0182f')[q % 2], seg=8, glod=2.4 if q % 2 == 0 else 1.12))
    R += [flytt(L.ring((0, 0, 0), .42, .13, '#1f6b3a', n=22, k=6, f=lambda a, t: 1 + .3 * math.sin(a * 13 + t * 3)), (0, bak - .16, 3.0)), stjerne((0, bak - .32, 3.42), .16, GULL, .05), Q((-.3, bak - .32, 2.75), .07, '#e0182f', seg=9, glod=1.13), Q((.34, bak - .32, 2.86), .07, '#e0182f', seg=9, glod=1.13), Q((.02, bak - .32, 2.6), .08, GULL, seg=9)]
    ferdig(R, 'peis')

    R = [R_((0, 0, 0), (0, 0, .5), .13, .12, '#6b4020', 9), flytt(drei([(0, 0), (.42, 0), (.5, .1), (.46, .34), (0, .34)], '#b5342c', 18), (0, 0, 0))]
    for j, (z, r, h) in enumerate(((.42, 1.12, 1.15), (1.0, .95, 1.1), (1.6, .75, 1.0), (2.2, .53, .9), (2.75, .32, .72))):
        n = 34; ve = [(math.cos((k + j * .5) / n * math.tau) * r * (1 if k % 2 else .8), math.sin((k + j * .5) / n * math.tau) * r * (1 if k % 2 else .8), z - (.1 if k % 2 else 0)) for k in range(n)] + [(math.cos((k + j * .5) / n * math.tau) * r * .5, math.sin((k + j * .5) / n * math.tau) * r * .5, z + h * .42) for k in range(n)] + [(0, 0, z + h), (0, 0, z + .12)]
        o = L.objekt('g', ve, [(k, (k + 1) % n, n + (k + 1) % n, n + k) for k in range(n)] + [(n + k, n + (k + 1) % n, 2 * n) for k in range(n)] + [((k + 1) % n, k, 2 * n + 1) for k in range(n)], '#1f7a42', glatt=False); R.append(L.mal(o, '#1f7a42', f=lambda co, c, z=z, h=h, r=r: [q * (.55 + .75 * min(1, math.hypot(co.x, co.y) / r)) for q in c]))
        for q in range(7 - j): a = q / (7 - j) * math.tau + j * .7; rr = r * .86; R.append(Q((math.cos(a) * rr, math.sin(a) * rr, z + .02), .085, ('#e0182f', GULL, '#3f8fe0', '#f1e8d2')[(q + j) % 4], seg=10, glod=1.13 if (q + j) % 4 != 1 else 1))
        for q in range(9 - j): a = q / (9 - j) * math.tau + j * 1.3 + .2; rr = r * .72; R.append(Q((math.cos(a) * rr, math.sin(a) * rr, z + .2), .04, '#ffc060', seg=6, glod=3.2))
    R += [flytt(stjerne((0, 0, 0), .3, '#ffd24a', .09, 1.7, True), (0, 0, 3.62))]
    for x, y, s, f, b_ in ((-.75, -.35, .5, '#c8182f', GULL), (.72, -.3, .42, '#3d6fc4', '#f1e8d2'), (.3, -.62, .3, '#e6c9a0', '#c8182f')): R += [K((x, y, s / 2), (s, s, s), f, fas=.04), K((x, y, s / 2), (s * .2, s * 1.03, s * 1.03), b_, fas=.01), K((x, y, s / 2), (s * 1.03, s * .2, s * 1.03), b_, fas=.01)]
    o = ferdig(R, 'tre'); o.data.transform(Matrix.Translation((0, bak - 1.12, 0)))

    WZ, WB, WH = 2.72, 1.25, 1.12; R = [rute(-WB, WB, -WH, WH, 8, 8, lambda x, z: (x, bak - .03, WZ + z), '#fff', lambda co, c: [a + (b_ - a) * max(0, min(1, (co.z - WZ + WH) / (2 * WH))) for a, b_ in zip(L.lin('#5a78d8'), L.lin('#1a2a78'))])]; L.mal(R[0], '#fff', 1.9, lambda co, c: [a + (b_ - a) * max(0, min(1, (co.z - WZ + WH) / (2 * WH))) for a, b_ in zip(L.lin('#5a78d8'), L.lin('#1c2c80'))])
    if R[0].data.polygons[0].normal.y > 0: R[0].data.flip_normals()
    R += [Q((.55, bak - .05, WZ + .55), .24, '#fff3cf', seg=18, glod=2.4, s=(1, .15, 1)), myk([Q((x, bak - .1, WZ - WH + .05), .42, '#fff', seg=12, s=(1.3, .22, h)) for x, h in ((-.9, .8), (-.2, .5), (.5, .9), (1.0, .6))], .06, 300, '#cfdcff')]
    for x in (-.75, .3): R.append(flytt(drei([(.34, 0), (.2, .38), (.24, .36), (.1, .7), (.14, .68), (0, 1.05)], '#20406a', 9, glatt=False), (x, bak - .12, WZ - WH + .3), s=(1, .3, 1)))
    R += [K((s * (WB + .06), bak - .1, WZ), (.2, .24, WH * 2 + .3), '#ead9b4', fas=.04) for s in (-1, 1)] + [K((0, bak - .1, WZ + s * (WH + .06)), (WB * 2 + .32, .24, .2), '#ead9b4', fas=.04) for s in (-1, 1)] + [K((0, bak - .12, WZ), (.08, .1, WH * 2), '#ead9b4', fas=.02), K((0, bak - .12, WZ), (WB * 2, .1, .08), '#ead9b4', fas=.02), K((0, bak - .24, WZ - WH - .14), (WB * 2 + .7, .5, .12), '#ead9b4', fas=.04)]
    for s in (-1, 1): o = rute(-.42, .42, -1.45, 1.3, 28, 4, lambda x, z: (x * (1 - .25 * max(0, .6 - abs(z + .5))), -.05 * math.cos(x * 30), z), '#fff', lambda co, c: [q * (.75 - .4 * math.cos(co.x * 30) * 1) for q in L.lin('#2f6a8a')], True); (o.data.flip_normals() if sum(p.normal.y for p in o.data.polygons) > 0 else None); R.append(flytt(o, (s * (WB + .42), bak - .22, WZ + .05)))
    R += [R_((-WB - 1.0, bak - .24, WZ + 1.4), (WB + 1.0, bak - .24, WZ + 1.4), .05, .05, GULL, 8), Q((-WB - 1.02, bak - .24, WZ + 1.4), .1, GULL, seg=10), Q((WB + 1.02, bak - .24, WZ + 1.4), .1, GULL, seg=10)]
    for i, x in enumerate((-.8, -.4, 0, .4, .8)): h = .3 + .14 * (2 - abs(i - 2)); R += [R_((x, bak - .3, WZ - WH - .08), (x, bak - .3, WZ - WH - .08 + h), .045, .04, '#f3e6c8', 8), flytt(drei([(0, 0), (.035, .05), (.028, .11), (0, .2)], '#ffc45a', 8, glod=3.6), (x, bak - .3, WZ - WH - .07 + h))]
    ferdig(R, 'vindu')

    R = [K((s * 1.32, bak - .22, 2.62), (.1, .44, 2.3), TRE, fas=.03) for s in (-1, 1)] + [K((0, bak - .22, z), (2.72, .46, .09), TRE, fas=.02) for z in (1.5, 2.25, 3.0)] + [K((0, bak - .03, 2.62), (2.6, .05, 2.25), TRE2, fas=0), K((0, bak - .24, 3.78), (2.95, .56, .14), TRE, fas=.05)]
    BF = ('#b8342c', '#2f6fb0', '#2c8a58', '#7a4aa8', '#d8c194', '#b5573a', '#2a6a78')
    for z, a, b_ in ((1.55, -1.22, -.1), (2.3, .1, 1.22), (3.05, -1.22, .35)):
        x = a; i = 0
        while x < b_ - .1: w = random.uniform(.09, .17); h = random.uniform(.42, .6); R += [K((x + w / 2, bak - .24, z + h / 2), (w - .012, .32, h), BF[(i * 3 + int(z * 7)) % 7], fas=.015), K((x + w / 2, bak - .405, z + h * .75), (w - .03, .012, .03), GULL, fas=0)]; x += w; i += 1
    for x, z, f in ((.3, 1.55, '#e0182f'), (-.85, 2.3, '#2c8a58'), (.75, 3.05, '#3d6fc4')): R += [K((x, bak - .26, z + .19), (.38, .34, .38), f, fas=.03), K((x, bak - .26, z + .19), (.07, .355, .395), GULL, fas=0), Q((x, bak - .26, z + .42), .07, GULL, seg=8)]
    R += [drei([(0, 0), (.2, 0), (.22, .1), (.1, .2), (.06, .3), (.18, .42), (.19, .52), (0, .6)], '#c8182f', 14, glod=1.1)]; flytt(R[-1], (.85, bak - .26, 1.55)); R += [flytt(drei([(0, 0), (.24, 0), (.24, .06), (.05, .1), (.05, .34), (.17, .4), (.19, .5), (0, .5)], GULL, 14), (-.35, bak - .26, 2.3))]
    for q in range(10): u = q / 9; R.append(Q((-1.35 + 2.7 * u, bak - .54, 3.7 - .16 * math.sin(u * math.pi * 3) ** 2), .05, ('#ffb040', '#ff6a4a', '#ffd070')[q % 3], seg=7, glod=2.8))
    ferdig(R, 'hylle')

    # Tavla med potten på: mørk lakk i gullramme med to kroker. Midten i origo, bredde 2,3 og høyde 0,86
    t_ = L.endre(K((0, 0, 0), (2.3, .14, .86), '#3a0d1c', fas=0), ('BEVEL', dict(width=.06, segments=2))); L.mal(t_, '#4a1020', 1.1, lambda co, c: [q * (1.1 - .5 * (abs(co.x) / 1.15) ** 2) for q in L.lin('#5a1226')])
    om_ = [(sx * (1.15 - .13) + math.cos(a) * .16, -.05, sz * (.43 - .13) + math.sin(a) * .16) for sx, sz, a0 in ((1, 1, 0), (-1, 1, .5), (-1, -1, 1), (1, -1, 1.5)) for a in [(a0 + q / 10) * math.pi for q in range(6)]]
    R = [t_, bane(om_ + om_[:2], .055, GULL, 8)] + [Q((sx * 1.05, -.09, sz * .33), .06, '#ffdf7a', seg=9) for sx in (-1, 1) for sz in (-1, 1)] + [flytt(L.ring((0, 0, 0), .07, .022, GULL, n=14, k=6), (sx * .8, 0, .52)) for sx in (-1, 1)]
    ferdig(R, 'tavle')

    # Den runde matta under sokkelen farges også av spillet
    n = 48; ve, fa = [], []; ringer = [0, .5, .52, 1.05, 1.07, 1.6, 1.62, 2.0, 2.02, 2.3]; ff = [.8, .8, .5, .5, .8, .8, .45, .45, .85, .85]
    for r in ringer: ve += [(math.cos(k / n * math.tau) * r * 1.2, math.sin(k / n * math.tau) * r * .78, .02 if r < 2.29 else .0) for k in range(n)]
    for j in range(len(ringer) - 1): fa += [(j * n + k, j * n + (k + 1) % n, (j + 1) * n + (k + 1) % n, (j + 1) * n + k) for k in range(n)]
    o = L.objekt('mt', ve, fa, '#fff', glatt=False)
    if o.data.polygons[60].normal.z < 0: o.data.flip_normals()
    L.mal(o, '#fff', f=lambda co, c: [ff[min(range(10), key=lambda q: abs(ringer[q] - math.hypot(co.x / 1.2, co.y / .78)))]] * 3); ferdig([o], 'matte')

    # Bakt skygge. Rommet, tapetet og kappa skygger for hverandre, resten står for seg selv.
    for o in ut: o.hide_render = True
    navn = {o.name[9:]: o for o in ut}; sammen = [navn['rom'], navn['tapet']]
    for o in sammen: o.hide_render = False
    L.ao(sammen, .9, .8, samples=24)
    for o in sammen: o.hide_render = True
    for n_, o in navn.items():
        if n_ in ('rom', 'tapet', 'stjerne', 'matte'): continue
        o.hide_render = False; L.ao([o], .35, .78, samples=20); o.hide_render = True
    return ut
