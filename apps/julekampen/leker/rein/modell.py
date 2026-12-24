"""Alt som er bygget i Blender til Reinsdyrløpet: seks reinsdyr med hver sin personlighet, stallen med oddstavla, heietoget, målportalen og småting.
Blender har z opp. Dyrene løper mot +x (som i spillet), og TV-kameraet ser fra -y. Hodet og beina er egne deler med origo i leddet, så de kan røre seg.
REIN_BARE=kropp0,hode0 bygger bare noen deler, og REIN_BILDE=<mappe> tegner portretter og prøvebilder (begge brukes bare under arbeidet)."""
import bmesh, math, os, random, numpy as np
from mathutils import Vector as V, Matrix, noise
from mathutils.bvhtree import BVHTree
GULL, MORK, HVIT, SNO = '#ffc93c', '#1a1226', '#f1ece2', '#f4f8ff'
FARGE = ['#e0322f', '#8a4bc4', '#2f6fd6', '#1d8a5b', '#ee7420', '#1fb9b4']  # dekkenet, samme rekkefølge og farger som i dyr.js
NAKKE = V((.56, 0, 1.22))  # leddet mellom kropp og hode
OYE = V((.625, .148, .865)); OR = .138  # høyre og venstre øye, og størrelsen, før hodet er gjort større
HM = Matrix.Translation((.33, 0, .66)) @ Matrix.Scale(1.2, 4) @ Matrix.Translation((-.42, 0, -.80))  # hodet tegnes rundt (0,42, 0, 0,80) og gjøres stort og flyttes ned mot kroppen til slutt

def bygg(L):
    random.seed(12); K, Q, R_ = L.kasse, L.kule, L.ror; ut = []; bare = [b for b in os.environ.get('REIN_BARE', '').split(',') if b]
    vil = lambda n: not bare or any(n.startswith(b) for b in bare)
    def ferdig(obs, navn): o = L.slaa(obs, 'rein_' + navn); ut.append(o); return o
    def flytt(o, p=(0, 0, 0), r=0, akse='Z', s=1): o.data.transform(Matrix.Translation(p) @ Matrix.Rotation(r, 4, akse) @ (Matrix.Diagonal((*s, 1)) if isinstance(s, tuple) else Matrix.Scale(s, 4))); return o
    def snu(o, M): o.data.transform(M); return o
    def lerp(a, b, u): return a + (b - a) * u
    def trinn(a, b, x): x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x)
    def bland(a, b, u): return [x + (y - x) * u for x, y in zip(a, b)]
    def kurv(P, m=5):  # myk kurve gjennom punktene
        P = [V(p) for p in P]; ut_ = []
        for i in range(len(P) - 1):
            a, b, c, d = P[max(0, i - 1)], P[i], P[i + 1], P[min(len(P) - 1, i + 2)]
            for k in range(m): f = k / m; ut_.append(b + (c - a) * (.5 * f) + (a * 2 - b * 5 + c * 4 - d) * (.5 * f * f) + (b * 3 - c * 3 + d - a) * (.5 * f ** 3))
        return ut_ + [P[-1]]
    def bane(P, r, farge, n=8, glod=1, s=1):  # rør langs punkter. r er et tall eller en funksjon av hvor langt vi er kommet
        P = [V(p) for p in P]; ve, fa, m = [], [], len(P); q0 = None
        for i, p in enumerate(P):
            t = (P[min(m - 1, i + 1)] - P[max(0, i - 1)]).normalized()
            if q0 is None: x = t.orthogonal().normalized()
            else: x = (q0 - t * q0.dot(t)).normalized()
            q0 = x; y = t.cross(x); rr = r(i / (m - 1)) if callable(r) else r
            ve += [p + x * (math.cos(k / n * math.tau) * rr) + y * (math.sin(k / n * math.tau) * rr * s) for k in range(n)]
        for i in range(m - 1): fa += [(i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k) for k in range(n)]
        return L.objekt('b', ve, fa + [tuple(range(n))[::-1], tuple((m - 1) * n + k for k in range(n))], farge, glod)
    def ende(u, r, sp=.16): return r * (max(.02, 1 - max(0, u - 1 + sp) ** 2 / sp ** 2) ** .5) * (max(.02, 1 - max(0, sp - u) ** 2 / sp ** 2) ** .5)  # avrundede ender på et rør
    def drei(P, farge, n=32, glod=1, f=None, glatt=True):  # dreid form: P = [(radius, høyde)]
        ve = [(math.cos(k / n * math.tau) * r * (f(k / n * math.tau, j) if f else 1), math.sin(k / n * math.tau) * r * (f(k / n * math.tau, j) if f else 1), z) for j, (r, z) in enumerate(P) for k in range(n)]
        fa = [(j * n + k, j * n + (k + 1) % n, (j + 1) * n + (k + 1) % n, (j + 1) * n + k) for j in range(len(P) - 1) for k in range(n)]
        if sum((P[j + 1][1] - P[j][1]) * (P[j][0] + P[j + 1][0]) for j in range(len(P) - 1)) < 0: fa = [q[::-1] for q in fa]  # skrevet ovenfra og ned: snu flatene så de peker utover
        return L.objekt('d', ve, fa, farge, glod, glatt)
    def myk(obs, vox, polys, farge, f=None, glatt=7, pels=0, frek=14):  # smelter klumper sammen til én myk form. pels: små ujevnheter langs overflaten
        polys = polys if polys < 160 else 160 + (polys - 160) * .60  # fila skal være under 900 kB, og forskjellen synes ikke på TV-en
        o = L.slaa(obs, 'm'); L.endre(o, ('REMESH', dict(mode='VOXEL', voxel_size=vox)), ('SMOOTH', dict(factor=.6, iterations=glatt)))
        if pels:
            m = o.data; N = [v.normal.copy() for v in m.vertices]
            for v, n in zip(m.vertices, N): v.co += n * pels * (noise.noise(v.co * frek) + .5 * noise.noise(v.co * frek * 2.3))
        L.endre(o, ('DECIMATE', dict(ratio=min(1, polys / max(1, len(o.data.polygons) * 2)))))
        o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); return L.mal(o, farge, f=f)
    def stjerne(p, r, farge, tykk=.06, glod=1, akse='Y'):
        ve = [(0, 0, tykk)] + [(math.sin(q * math.pi / 5) * r * (1 if q % 2 == 0 else .46), math.cos(q * math.pi / 5) * r * (1 if q % 2 == 0 else .46), 0) for q in range(10)] + [(0, 0, -tykk)]
        o = L.objekt('st', ve, [(0, 1 + (q + 1) % 10, 1 + q) for q in range(10)] + [(11, 1 + q, 1 + (q + 1) % 10) for q in range(10)], farge, glod, glatt=False)
        if akse == 'Y': o.data.transform(Matrix.Rotation(math.pi / 2, 4, 'X'))
        o.data.transform(Matrix.Translation(p)); return o
    def bar(p, r, farge, glod=1):
        f = (1 + 5 ** .5) / 2; v = [V(q).normalized() * r + V(p) for q in ((-1, f, 0), (1, f, 0), (-1, -f, 0), (1, -f, 0), (0, -1, f), (0, 1, f), (0, -1, -f), (0, 1, -f), (f, 0, -1), (f, 0, 1), (-f, 0, -1), (-f, 0, 1))]
        return L.objekt('ba', v, [(0, 11, 5), (0, 5, 1), (0, 1, 7), (0, 7, 10), (0, 10, 11), (1, 5, 9), (5, 11, 4), (11, 10, 2), (10, 7, 6), (7, 1, 8), (3, 9, 4), (3, 4, 2), (3, 2, 6), (3, 6, 8), (3, 8, 9), (4, 9, 5), (2, 4, 11), (6, 2, 10), (8, 6, 7), (9, 8, 1)], farge, glod)
    def tapp(p, q, r, farge, n=4, glod=1):  # spiss kjegle uten bunn: istapper, strå og frynser
        p, q = V(p), V(q); M = (q - p).to_track_quat('Z', 'Y'); return L.objekt('ta', [p + M @ V((math.cos(k / n * math.tau) * r, math.sin(k / n * math.tau) * r, 0)) for k in range(n)] + [q], [(k, (k + 1) % n, n) for k in range(n)], farge, glod)
    def rett(o): bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); return o  # snur flatene så de peker utover
    def treet(o): return BVHTree.FromPolygons([v.co.copy() for v in o.data.vertices], [tuple(p.vertices) for p in o.data.polygons])

    NAL = ('#2f7a4c', '#174a30')  # fargene på barnålene
    kuler = [V((math.cos(k * 2.39996) * (1 - z * z) ** .5, math.sin(k * 2.39996) * (1 - z * z) ** .5, z)) for k in range(44) for z in [1 - 2 * (k + .5) / 44]]
    def rens(o, langt=.9):  # fjerner flater som ligger helt inne i noe annet. Ser vi ingen vei ut fra en flate, ser heller ingen den
        tr = treet(o); m = o.data; vekk = []
        for p in m.polygons:
            n = p.normal; h = [m.vertices[k].co for k in p.vertices]; c = p.center; ut_ = [d for d in kuler if d.dot(n) > .1]
            if not any(tr.ray_cast(q + n * .003, d, langt)[0] is None for q in [c, *[c + (v - c) * .93 for v in h], *[c + ((a + b) / 2 - c) * .9 for a, b in zip(h, h[1:] + h[:1])]] for d in ut_): vekk.append(p.index)
        if vekk: bm = bmesh.new(); bm.from_mesh(m); bm.faces.ensure_lookup_table(); bmesh.ops.delete(bm, geom=[bm.faces[k] for k in vekk], context='FACES'); bm.to_mesh(m); bm.free()
        return o

    def jevn(o, vinkel=50):  # avfasede kanter får runde normaler mens flatene forblir flate. Bare virkelig skarpe kanter deler punktene
        m = o.data; m.polygons.foreach_set('use_smooth', [True] * len(m.polygons)); m.set_sharp_from_angle(angle=math.radians(vinkel))
        c = np.empty(len(m.vertices) * 4, np.float32); m.color_attributes['Col'].data.foreach_get('color', c); c = c.reshape(-1, 4)[:, :3]; nal = np.minimum(*[np.abs(c - np.array(L.lin(h)[:3])).max(1) for h in NAL]) < .004; ka = np.empty(len(m.edges) * 2, np.int32); m.edges.foreach_get('vertices', ka); ka = ka.reshape(-1, 2)
        if 'sharp_edge' in m.attributes: sk = np.empty(len(m.edges), bool); m.attributes['sharp_edge'].data.foreach_get('value', sk); sk &= ~(nal[ka[:, 0]] & nal[ka[:, 1]]); m.attributes['sharp_edge'].data.foreach_set('value', sk)  # barnålene deler ikke punktene sine
        L.endre(o, ('WEIGHTED_NORMAL', dict(keep_sharp=True, weight=60, mode='FACE_AREA_WITH_ANGLE'))); return o

    # ================================================================ Reinsdyrene
    PELS = [  # pels, lys pels (mule, mage, krage), mørk pels (rygg), klovfarge
        ('#b9783f', '#ecd2a8', '#8a5228', '#2a1a22'), ('#9c8d8a', '#e6dcd6', '#73645f', '#2a1a22'), ('#6b4630', '#b89a78', '#44291b', '#1a1226'),
        ('#a9642c', '#e8cda2', '#7a431b', '#2a1a22'), ('#b06a34', '#f0d6ae', '#8b4d20', '#3a1f16'), ('#e6cfa6', '#f6ead2', '#c9a878', '#4a3038')]
    BREDDE = [.86, 1.02, 1.08, .96, 1.24, .98]
    TALL = [[([(-.24, .24), (-.12, .34), (.02, .5)], 0), ([(.03, .5), (.03, .16), (.03, -.16), (.03, -.5)], 0)], [([(-.3, .22), (-.2, .43), (.02, .5), (.25, .40), (.28, .18), (.08, -.1), (-.3, -.47)], 3), ([(-.3, -.48), (.0, -.48), (.33, -.48)], 0)],
            [([(-.28, .40), (0, .5), (.26, .38), (.24, .14), (-.02, .04)], 3), ([(-.02, .03), (.26, -.08), (.30, -.34), (.04, -.5), (-.3, -.40)], 3)], [([(.10, .5), (-.12, .16), (-.34, -.18)], 0), ([(-.36, -.2), (.0, -.2), (.36, -.2)], 0), ([(.12, .5), (.12, .1), (.12, -.5)], 0)],
            [([(.28, .47), (.0, .47), (-.24, .47)], 0), ([(-.24, .47), (-.25, .25), (-.27, .06)], 0), ([(-.27, .05), (.02, .14), (.28, -.04), (.28, -.34), (.02, -.5), (-.3, -.40)], 3)], [([(.2, .47), (-.1, .34), (-.28, .02), (-.28, -.26), (-.06, -.49), (.2, -.43), (.29, -.22), (.18, -.02), (-.04, .02), (-.26, -.14)], 3)]]  # strekene i tallene 1 til 6

    def pelsfarge(i):
        f, l, m = (L.lin(h) for h in PELS[i][:3])
        def farge(co, c):
            u = trinn(.98, .62, co.z + .06 * noise.noise(co * 5)); r = trinn(1.18, 1.42, co.z + .05 * noise.noise(co * 6)); q = bland(bland(f, l, u * .85), m, r * .75)
            b = trinn(.16, .05, math.hypot((co.x + .93) * .9, co.y * .8, (co.z - 1.08) * .8) - .12); q = bland(q, l, b * .9)  # lys bakende
            if i == 5 and co.z > .95: q = bland(q, L.lin('#ffffff'), trinn(.33, .42, noise.noise(co * 5.5 + V((3, 1, 2)))) * .9)  # hvite flekker
            return [x * (1 + .13 * noise.noise(co * 11) + .07 * noise.noise(V((co.x * 6, co.y * 26, co.z * 26)))) for x in q]
        return farge

    def kropp(i):
        b = BREDDE[i]; kl = [Q((-.52, 0, 1.03), .40, '#fff', seg=18, s=(1.05, .95 * b, 1)), Q((-.05, 0, .97 - .03 * (b - 1)), .42, '#fff', seg=18, s=(1.35, .96 * b, .97 + .25 * (b - 1))), Q((.40, 0, 1.06), .40, '#fff', seg=18, s=(1, .92 * b, 1.08)), Q((.62, 0, 1.25), .27, '#fff', seg=14, s=(1, .95, 1.15))]
        for s in (-1, 1): kl += [Q((-.55, s * .21 * b, .84), .25, '#fff', seg=12, s=(1.05, .85, 1.2)), Q((.40, s * .2 * b, .86), .23, '#fff', seg=12, s=(1, .85, 1.2))]
        o = myk(kl, .038, 1150, '#fff', pelsfarge(i), glatt=8, pels=.010); tre = treet(o); D = [o]
        lys = L.lin(PELS[i][1])
        D.append(myk([flytt(Q((0, 0, 0), .13, '#fff', seg=10, s=(.75, .8, 1.5)), (-.97, 0, 1.2), -.55, 'Y'), Q((-1.02, 0, 1.30), .1, '#fff', seg=8)], .028, 120, '#fff', lambda co, c: bland(lys, L.lin(PELS[i][2]), trinn(1.18, 1.34, co.z) * .8), pels=.02, frek=22))  # hale
        # Krage av lang, lys pels som skjuler skjøten mot hodet
        kr = []
        for ring_, (r, z, n, lg) in enumerate(((.24, .10, 11, .20), (.31, -.02, 13, .25), (.33, -.16, 13, .27), (.29, -.27, 10, .22))):
            for k in range(n):  # hver tust er en dråpe som peker nedover og litt ut
                a = (k + ring_ * .5) / n * math.tau; T = Matrix.Translation(NAKKE + V((.03, 0, .02))) @ Matrix.Rotation(.62, 4, 'Y') @ Matrix.Rotation(a, 4, 'Z') @ Matrix.Translation((r, 0, z)) @ Matrix.Rotation(-.42 - .1 * (k % 2), 4, 'Y')
                kr.append(snu(drei([(0, .10), (.07, .085), (.105, .03), (.10, -.04), (.07, -.11), (.035, -.17), (0, -lg)], '#fff', 7), T @ Matrix.Diagonal((.7, 1, 1, 1))))
        kr.append(Q(NAKKE + V((-.02, 0, .0)), .27, '#fff', seg=12))
        D.append(myk(kr, .029, 850, '#fff', lambda co, c: [x * (.80 + .16 * noise.noise(co * 9) + .24 * trinn(.75, 1.35, co.z + .1 * noise.noise(co * 14))) for x in lys], glatt=3))
        # Dekkenet følger kroppen: stråler ut fra midten finner overflaten
        x0, x1, A = -.60, .20, 2.05; rute = lambda l, m, br: [0, br, br + .012] + [lerp(br + .012, l - br - .012, k / m) for k in range(1, m)] + [l - br - .012, l - br, l]
        ux, ua = rute(x1 - x0, 5, .06), rute(2 * A, 14, .15); nx, na = len(ux) - 1, len(ua) - 1; ve, info = [], []
        for ix, u in enumerate(ux):
            for ia, w in enumerate(ua):
                x = x0 + u; a = w - A; d = V((0, math.sin(a), math.cos(a))); h = tre.ray_cast(V((x, 0, 1.0)), d, 2); r = (h[0] - V((x, 0, 1.0))).length if h[0] else .4
                ve.append(V((x, 0, 1.0)) + d * (r + .04 + .02 * abs(a / A) ** 6 + .012 * noise.noise(V((x * 5, a * 2, i))))); info.append(ix < 2 or ix > nx - 2 or ia < 2 or ia > na - 2)
        dk = L.objekt('dk', ve, [(ix * (na + 1) + ia, ix * (na + 1) + ia + 1, (ix + 1) * (na + 1) + ia + 1, (ix + 1) * (na + 1) + ia) for ix in range(nx) for ia in range(na)], FARGE[i]); hoved, bord = L.lin(FARGE[i]), L.lin('#fff4e2'); a = dk.data.color_attributes['Col'].data
        for q, kant in enumerate(info): a[q].color = (*[x * (1 + .1 * noise.noise(ve[q] * 13)) for x in (bord if kant else hoved)], 1)
        L.endre(dk, ('SOLIDIFY', dict(thickness=.04, offset=-1))); dt = treet(dk); D.append(dk)
        for s in (-1, 1):  # frynser, hvit rundel og tallet på begge sider
            for k in range(9):
                x = lerp(x0 + .04, x1 - .04, k / 8); d = V((0, math.sin(s * A * .97), math.cos(s * A * .97))); p = dt.ray_cast(V((x, 0, 1.0)) + d * 1.2, -d, 2)[0]
                if p: D.append(tapp(p + V((0, 0, -.01)), p + V((0, s * .006, -.14)), .034, GULL if k % 2 else '#fff4e2'))
            def paa(x, z, y0):  # punktet på dekkenets utside
                h = dt.ray_cast(V((x, s * 2, z)), V((0, -s, 0)), 3)[0]; return V((x, (h.y if h else s * .4) + s * y0, z))
            mx, mz = -.2, 1.08; n = 20; rv, rf = [V((mx, 0, mz))], []
            for rr in (.12, .205, .228): rv += [V((mx + math.cos(k / n * math.tau) * rr, 0, mz + math.sin(k / n * math.tau) * rr)) for k in range(n)]
            rf = [(0, 1 + k, 1 + (k + 1) % n) for k in range(n)] + [(1 + j * n + k, 1 + (j + 1) * n + k, 1 + (j + 1) * n + (k + 1) % n, 1 + j * n + (k + 1) % n) for j in range(2) for k in range(n)]
            if s > 0: rf = [f[::-1] for f in rf]
            D.append(L.objekt('ru', [paa(p.x, p.z, .012 if (p - V((mx, 0, mz))).length < .22 else .001) for p in rv], rf, '#fff7ea'))
            for P, m in TALL[i]:  # tallet er sydd på med tykk snor
                D.append(bane([paa(mx - s * x * .36 * .92, mz + z * .36, .026) for x, z in ([(q.x, q.y) for q in kurv([(x, z, 0) for x, z in P], m)] if m else P)], lambda u: ende(u, .044, .10), FARGE[i] if i != 1 else '#7a35ba', 6, s=.8))
        # Seletøy: reim rundt bringa og magen med gullspenne
        def reim(x, a0, a1, br, farge, m=12, x2=None):
            P = [];
            for k in range(m + 1): a = lerp(a0, a1, k / m); xx = x if x2 is None else lerp(x, x2, abs(k / m * 2 - 1)); d = V((0, math.sin(a), math.cos(a))); h = tre.ray_cast(V((xx, 0, 1.0)), d, 2)[0]; P.append((h if h else V((xx, 0, 1)) + d * .4) + d * .012)
            return bane(P, br, farge, 5, s=.45)
        D.append(reim(-.2, A - .05, math.tau - A + .05, .036, '#5a2f1c'))
        if i == 0: D += [flytt(L.ring((0, 0, 0), .27, .095, '#e0322f', akse='Z', n=20, k=7, f=lambda a, t: 1 + .1 * math.sin(a * 5 + t * 2)), NAKKE + V((.10, 0, .19)), .5, 'Y')]
        if i == 2: D += [flytt(L.ring((0, 0, 0), .27, .095, '#3f6fb5', akse='Z', n=24, k=7, f=lambda a, t: 1 + .12 * math.sin(a * 8)), NAKKE + V((.10, 0, .19)), .5, 'Y'), bane(kurv([(.86, -.12, 1.12), (.95, -.16, .92), (.93, -.18, .72)]), lambda u: ende(u, .085, .12), '#3f6fb5', 8, s=.45), *[L.ror((.93, -.235 + k * .037, .73), (.94, -.24 + k * .04, .63), .018, .012, '#fff4e2', 4) for k in range(4)]]
        if i == 4:  # pepperkakehjerte med melisglasur på rød silkesnor
            hj = [(16 * math.sin(t) ** 3 / 17, (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) / 17) for t in [k / 24 * math.tau for k in range(24)]]
            def hjerte(r, tykk, farge): o = L.objekt('h', [(x * r, y0, z * r) for y0 in (-tykk / 2, tykk / 2) for x, z in hj], [tuple(range(24)), tuple(range(47, 23, -1))] + [(k, 24 + k, 24 + (k + 1) % 24, (k + 1) % 24) for k in range(24)], farge, glatt=False); return rett(L.endre(o, ('BEVEL', dict(width=tykk * .3, segments=1, limit_method='ANGLE'))))
            kake = [L.mal(hjerte(.24, .07, '#8a4a20'), '#8a4a20', f=lambda co, c: [x * (1 + .25 * noise.noise(co * 16)) for x in L.lin('#9a5526')]), bane([V((x * .2, -.045, z * .2)) for x, z in hj] + [V((hj[0][0] * .2, -.045, hj[0][1] * .2))], .017, '#fff7ea', 5), *[Q((x, -.05, z), .026, f, glod=1.12, seg=8) for x, z, f in ((-.08, .06, '#e0322f'), (.08, .06, '#1d8a5b'), (0, -.03, '#e0322f'), (0, .09, '#ffd24a'))], stjerne((0, -.035, -.115), .045, '#fff7ea', .02)]
            D += [snu(o, Matrix.Translation((.99, 0, .92)) @ Matrix.Rotation(math.pi / 2, 4, 'Z') @ Matrix.Rotation(-.12, 4, 'X')) for o in kake] + [bane(kurv([(.95, 0, 1.1), (.84, s * .2, 1.22), (.62, s * .34, 1.36), (.42, s * .24, 1.46)]), .026, '#d8202f', 6) for s in (-1, 1)]
        if i == 5:  # bjella er halve dyret
            D += [flytt(L.ring((0, 0, 0), .27, .055, FARGE[5], akse='Z', n=26, k=8), NAKKE + V((.10, 0, .17)), .5, 'Y')] + [snu(o, Matrix.Translation((.98, 0, .93)) @ Matrix.Rotation(-.12, 4, 'Y')) for o in (drei([(0, .2), (.06, .2), (.1, .17), (.17, .08), (.2, -.04), (.235, -.14), (.255, -.18), (.235, -.2), (.2, -.16), (0, -.1)], GULL, 20), L.ring((0, 0, .225), .05, .02, GULL, n=10, k=5), Q((0, 0, -.2), .065, '#c98a1a', seg=8), L.ring((0, 0, -.07), .21, .014, '#fff0b0', akse='Z', n=20, k=4))]
        return ferdig(D, f'kropp{i}')

    # ---------------- Hodet: origo er nakkeleddet, mulen peker mot +x
    def gevir(i, s):
        G = []; ben, spiss = L.lin(['#e2c79c', '#cdb7a4', '#8d6a4a', '#b99a68', '#fff7ea', '#d9b98a'][i]), L.lin('#fff1d8')
        def gren(P, r0, r1, n=9, m=4, f=None): return bane(kurv(P, m), lambda u: ende(u, lerp(r0, r1, u), .1), '#fff', n)
        if i == 0: G = [gren([(.36, s * .11, .98), (.22, s * .2, 1.16), (-.06, s * .27, 1.30), (-.40, s * .28, 1.36)], .062, .03), gren([(.20, s * .2, 1.17), (.25, s * .25, 1.36), (.16, s * .27, 1.48)], .042, .022, 7), gren([(-.02, s * .27, 1.28), (.0, s * .33, 1.46), (-.10, s * .35, 1.57)], .038, .02, 7), gren([(-.22, s * .28, 1.33), (-.24, s * .35, 1.48)], .032, .018, 7)]
        if i == 1: G = [gren([(.34, s * .15, 1.02), (.30, s * .27, 1.2), (.34, s * .33, 1.42)], .068, .055), gren([(.30, s * .27, 1.21), (.40, s * .38, 1.3)], .05, .045, 8), gren([(.31, s * .28, 1.24), (.18, s * .36, 1.36)], .048, .042, 8)]
        if i == 3: G = [gren([(.34, s * .12, 1.0), (.20, s * .3, 1.22), (.12, s * .42, 1.5), (.22, s * .5, 1.82)], .066, .03), gren([(.24, s * .25, 1.15), (.42, s * .3, 1.28), (.54, s * .28, 1.44)], .046, .024, 7), gren([(.14, s * .38, 1.42), (-.06, s * .46, 1.52), (-.12, s * .46, 1.7)], .042, .022, 7), gren([(.15, s * .46, 1.62), (.34, s * .56, 1.7)], .036, .02, 7), gren([(.13, s * .44, 1.56), (.06, s * .62, 1.7)], .034, .02, 7)]
        if i == 5: G = [gren([(.36, s * .11, .98), (.34, s * .17, 1.12), (.36, s * .2, 1.22)], .055, .05), gren([(.34, s * .17, 1.12), (.28, s * .25, 1.19)], .04, .038, 7)]
        if i == 2:  # skuffelgevir
            P = [(0, 0), (.10, .02), (.26, -.02), (.40, .06), (.56, .02), (.50, .16), (.68, .20), (.55, .30), (.66, .42), (.48, .44), (.48, .58), (.34, .50), (.24, .60), (.18, .44), (.06, .34), (.0, .16)]
            o = L.objekt('sk', [(0, y, z) for y, z in P] + [(.07, y, z) for y, z in P], [tuple(range(len(P))), tuple(range(2 * len(P) - 1, len(P) - 1, -1))] + [(k, len(P) + k, len(P) + (k + 1) % len(P), (k + 1) % len(P)) for k in range(len(P))], '#fff', glatt=False)
            for v in o.data.vertices: v.co.x += .32 * v.co.y ** 2 * 1.2 - .1 * v.co.z
            snu(o, Matrix.Translation((.24, s * .22, 1.10)) @ Matrix.Diagonal((1, s, 1, 1)) @ Matrix.Rotation(.18, 4, 'X'));
            if s < 0: [p.flip() for p in o.data.polygons]
            return [myk([o, gren([(.34, s * .1, .98), (.30, s * .2, 1.08), (.28, s * .32, 1.2)], .075, .06)], .024, 420, '#fff', lambda co, c: [x * (1 + .2 * noise.noise(co * 12)) for x in bland(ben, spiss, trinn(.35, .85, abs(co.y)) * .55)], glatt=4)]
        if i == 4:  # polkagriser
            for P, r in (([(.34, s * .11, .98), (.30, s * .24, 1.2), (.32, s * .32, 1.46), (.30, s * .46, 1.6), (.28, s * .58, 1.52)], .066), ([(.30, s * .25, 1.22), (.44, s * .33, 1.32), (.50, s * .35, 1.46)], .05)):
                o = bane(kurv(P, 7 if r > .06 else 6), lambda u, r=r: ende(u, r, .08), '#fff', 10); a = o.data.color_attributes['Col'].data; m = len(o.data.vertices) // 10; r1, r2 = L.lin('#e0202f'), L.lin('#fff7ea')
                for k in range(m):
                    for q in range(10): a[k * 10 + q].color = (*(r1 if ((k * 2.5 + q) / 10) % 1 < .5 else r2), 1)
                G.append(o)
            return G
        o = myk(G, .019, 430 if i in (0, 3) else 240, '#fff', lambda co, c: [x * (1 + .22 * noise.noise(V((co.x * 9, co.y * 9, co.z * 24)))) for x in bland(ben, spiss, trinn(1.1, 1.6, co.z) * .7)], glatt=3); return [o]

    OYNE = {}
    def oye(i, s, lokk, skjev=0, se=(.35, .0), r=1, bare=False):  # øyeeplet, blank pupill, glimt og øyelokk. lokk: 0 vidåpent, 1 lukket. se: blikket ut til siden og opp. bare: bare øyelokket
        OYNE[i, s] = (skjev, se, r)
        c = V((OYE.x, s * OYE.y, OYE.z)); ut_ = V((.80, s * .52, .22)).normalized(); R = OR * r; D = [Q(c, R, '#f4efe6', seg=12, s=(1, 1, 1.12))]
        blikk = (V((1, s * se[0], se[1] + .1))).normalized(); BM = Matrix.Translation(c + blikk * R * .70) @ blikk.to_track_quat('Z', 'Y').to_matrix().to_4x4() @ Matrix.Scale(R, 4)
        D += [snu(drei([(.50, .325), (.62, .22), (.73, .03), (.74, -.2)], ['#3f86c9', '#6b8f4e', '#7a5230', '#8a6a1e', '#8a4a1c', '#6a4fc0'][i], 14), BM), snu(drei([(0, .40), (.26, .375), (.46, .30), (.55, .2)], MORK, 14), BM)]  # iris og pupill
        op = V((0, 0, 1)); side = blikk.cross(op).normalized(); D += [Q(c + blikk * R * 1.0 + op * R * .34 - side * R * .22, R * .2, '#ffffff', glod=1.5, seg=7), Q(c + blikk * R * 1.0 - op * R * .26 + side * R * .24, R * .095, '#ffffff', glod=1.3, seg=5)]
        if bare: [L.D.objects.remove(o) for o in D]; D = []
        f, m = L.lin(PELS[i][0]), L.lin(PELS[i][2]); n = 10 if bare else 14; ve, fa = [], []
        for j in range(6):  # øyelokket er et stykke av en kule som er dratt ned over øyet, med en brettet kant
            th = min(j, 4) / 4 * lerp(1.12, 2.4, lokk)
            for k in range(n): a = k / n * math.tau; ve.append(V((math.sin(th) * math.cos(a), math.sin(th) * math.sin(a), math.cos(th))) * (R * ((1.1 if j < 5 else 1.0) + .1 * bare)))
        fa = [(j * n + k, (j + 1) * n + k, (j + 1) * n + (k + 1) % n, j * n + (k + 1) % n) for j in range(5) for k in range(n)]; lo = L.objekt('lo', ve, fa, PELS[i][0])
        akse = (op * 1.0 - ut_ * .42 + V((0, s * skjev, 0))).normalized(); snu(lo, Matrix.Translation(c) @ akse.to_track_quat('Z', 'Y').to_matrix().to_4x4() @ Matrix.Diagonal((1, 1, 1.12, 1))); L.mal(lo, '#fff', f=lambda co, _: [x * (1 + .1 * noise.noise(co * 20)) for x in bland(f, m, .35)]); D.append(lo); return D

    def hode(i):
        f, l, m = (L.lin(h) for h in PELS[i][:3]); D = []; kinn = L.lin('#e8736a')
        bred = [.94, 1.04, 1.08, 1.0, 1.12, 1.02][i]
        kl = [snu(o, HM.inverted()) for o in (Q((.02, 0, .0), .27, '#fff', seg=14), Q((.11, 0, .18), .25, '#fff', seg=14), Q((.2, 0, .38), .255, '#fff', seg=14))] + [Q((.42, 0, .80), .315, '#fff', seg=18, s=(1, 1.02 * bred, .98)), Q((.64, 0, .68), .235, '#fff', seg=16, s=(1.1, 1.0 * bred, .9)), Q((.88, 0, .62), .228, '#fff', seg=16, s=(1, 1.06 * bred, .86)), Q((.70, 0, .54), .17, '#fff', seg=12, s=(1.5, .95 * bred, .7))]
        for s in (-1, 1): kl += [Q((.60, s * .17 * bred, .62), .15, '#fff', seg=12), Q((.96, s * .12 * bred, .63), .125, '#fff', seg=12)]
        def farge(co, c):
            u = trinn(.60, .84, co.x + .25 * (.66 - co.z) + .03 * noise.noise(co * 9)); r = trinn(.98, 1.10, co.z + .03 * noise.noise(co * 8)) * trinn(.75, .5, co.x); q = bland(bland(f, l, u), m, r * .6)
            h = trinn(.30, .02, math.hypot(co.x - .2, co.z - .1)) * 0; q = bland(q, l, trinn(.36, .1, co.z) * trinn(-.1, .2, co.x) * .8)
            k = min(((co - V((.66, s * .27 * bred, .66))).length for s in (-1, 1))); q = bland(q, kinn, trinn(.15, .03, k) * (.62 if i in (1, 4, 5) else .28))
            if i == 5 and co.x < .55: q = bland(q, L.lin('#ffffff'), trinn(.3, .4, noise.noise(co * 6 + V((9, 1, 4)))) * .8)
            return [x * (1 + .10 * noise.noise(co * 12) + .06 * noise.noise(V((co.x * 7, co.y * 28, co.z * 28)))) for x in q]
        hm = myk(kl, .027, 1650, '#fff', farge, glatt=8, pels=.005, frek=18); D.append(hm); tre = treet(hm)
        nese = ['#2a1822', '#4a2c34', '#1a1226', '#2a1a16', '#3a1c14', '#f07f92'][i]; D.append(myk([Q((1.07, 0, .74), .095, '#fff', seg=14, s=(.85, 1.45, .95)), Q((1.10, 0, .69), .06, '#fff', seg=10, s=(.8, 1.1, 1))], .016, 170, nese, glatt=3)); D += [Q((1.135, s * .062, .73), .02, '#0f0a14', seg=5, s=(.6, 1, .8)) for s in (-1, 1)]
        D.append(Q((1.12, -.03, .80), .02, '#ffffff', seg=5, glod=1.25, s=(.6, 1.6, .7)))
        # Munnen: et smil rundt mulen
        def smil(b, lft, z=.535, tykk=.015, skjev=0):  # b: hvor langt munnen går rundt mulen (radianer), lft: hvor mye munnvikene løftes
            P = []
            for k in range(15):
                u = k / 7 - 1; a = u * b; d = V((math.cos(a), math.sin(a), 0)); zz = z + lft * (abs(u) ** 2.2) + skjev * u; h = tre.ray_cast(V((.80, 0, zz)) + d * 1.2, -d, 2)[0]
                if h: P.append(h + d * tykk * .25)
            return bane(P, lambda u: ende(u, tykk, .1), '#2a1220', 5)
        # Ører
        for s in (-1, 1):
            st = [.95, 1.0, 1.0, 1.05, 1.0, 1.42][i]; ned = [-.1, -.55, -.25, .05, -.2, .1][i]; M = Matrix.Translation((.30, s * .25, .93)) @ Matrix.Rotation(s * -(1.12 - ned), 4, 'X') @ Matrix.Rotation(-.25, 4, 'Y') @ Matrix.Scale(st, 4)
            yt = snu(Q((0, 0, .17), .13, '#fff', seg=9, s=(.42, .8, 1.5)), M); inn = snu(Q((.032, 0, .17), .1, '#fff', seg=8, s=(.36, .72, 1.45)), M); D += [L.mal(yt, '#fff', f=lambda co, c: [x * (1 + .15 * noise.noise(co * 14)) for x in f]), L.mal(inn, '#e8a99a')]
        for s in (-1, 1): D += gevir(i, s)
        def bryn(s, P, r, farge): return bane(kurv([(x, s * y, z) for x, y, z in P], 3), lambda u: ende(u, r, .3), farge, 6)
        def strek(P, r, farge, n=7, m=4, glod=1): return bane(kurv(P, m), lambda u: ende(u, r, .2), farge, n, glod)

        if i == 0:  # Lyn-Lasse: racingbriller i panna, skrått smil med gulltann
            for s in (-1, 1): D += oye(i, s, .30, -.5, (.2, .0)); D.append(bryn(s, [(.66, .06, .985), (.68, .16, 1.03), (.60, .27, 1.05)], .026, PELS[i][2]))
            D += [smil(1.5, .085, skjev=-.02)] + [Q((1.03, -.115, .515), .03, GULL, seg=8, s=(.6, 1, 1.1))]
            for s in (-1, 1): g = V((.54, s * .125, 1.115)); r = V((.75, s * .16, .72)).normalized().to_track_quat('Z', 'Y').to_matrix().to_4x4(); D += [snu(L.ring((0, 0, 0), .118, .034, GULL, akse='Z', n=18, k=6), Matrix.Translation(g) @ r), snu(drei([(0, .045), (.06, .036), (.1, .012), (.112, -.02)], '#58b8ff', 14, 1.14), Matrix.Translation(g) @ r), snu(drei([(.135, .0), (.15, -.03), (.13, -.08)], '#3a2018', 14), Matrix.Translation(g) @ r)]
            D += [bane(kurv([(.45, s * .24, 1.05), (.34, s * .32, .98), (.18, s * .24, .93), (.12, 0, .92)], 5), .034, '#3a2018', 6, s=.5) for s in (-1, 1)] + [bane([(.60, -.03, 1.15), (.60, .03, 1.15)], .022, GULL, 7)]
        if i == 1:  # Tante Klumpfot: prikkete skaut, runde briller og to digre fortenner
            for s in (-1, 1): D += oye(i, s, .14, .15, (.18, -.05)); D.append(bryn(s, [(.68, .09, 1.01), (.67, .18, 1.035), (.60, .26, .99)], .018, PELS[i][2])); D.append(snu(L.ring((0, 0, 0), .152, .019, GULL, akse='Z', n=20, k=5), Matrix.Translation(V((OYE.x + .085, s * (OYE.y + .035), OYE.z - .012))) @ V((.94, s * .34, .02)).to_track_quat('Z', 'Y').to_matrix().to_4x4()))
            D += [strek([(.80, -.055, .87), (.815, 0, .885), (.80, .055, .87)], .017, GULL), smil(1.45, .07)] + [L.endre(K((1.075, s * .036, .487), (.03, .06, .085), '#fff7ea', fas=0), ('BEVEL', dict(width=.012, segments=2))) for s in (-1, 1)]
            # skautet: en hette rundt hodet med åpning foran
            n, mm = 28, 9; ve, inf = [], []
            for j in range(mm + 1):
                for k in range(n):
                    a = k / n * math.tau; th = j / mm * 2.02; ov = .372 * (1 + .03 * math.sin(a * 9) * (j > 6)); p = V((-math.cos(th), math.sin(th) * math.cos(a), math.sin(th) * math.sin(a))); ve.append(V((.385, 0, .79)) + V((p.x * .34, p.y * ov * bred, p.z * .375 - (.02 if p.z < 0 else 0)))); inf.append((j, a))
            sk = L.objekt('sk', ve, [(j * n + k, (j + 1) * n + k, (j + 1) * n + (k + 1) % n, j * n + (k + 1) % n) for j in range(mm) for k in range(n)], '#8a4bc4'); L.endre(sk, ('SOLIDIFY', dict(thickness=.022, offset=1, use_rim_only=False))); lilla = L.lin('#8a3fc8')
            L.mal(sk, '#8a4bc4', f=lambda co, c: [x * (1 + .14 * noise.noise(co * 10)) for x in lilla]); st_ = treet(sk); D.append(sk); mid = V((.385, 0, .79))
            for q in range(58):
                z_ = 1 - 2 * (q + .5) / 58; d = V((math.cos(q * 2.4) * (1 - z_ * z_) ** .5, math.sin(q * 2.4) * (1 - z_ * z_) ** .5, z_)); h = st_.ray_cast(mid + d * .7, -d, .5)
                if h[0] and (h[0] - mid).length > .28 and h[0].x < .53 and h[1].dot(d) > .5: D.append(snu(drei([(.036, -.004), (.030, .009), (0, .013)], '#fff4e8', 7), Matrix.Translation(h[0]) @ h[1].to_track_quat('Z', 'Y').to_matrix().to_4x4()))
            D += [myk([Q((.52, 0, .395), .07, '#fff', seg=10)] + [bane(kurv([(.53, 0, .39), (.60, s * .10, .35), (.60, s * .20, .25)], 4), lambda u: .035 + .04 * u, '#fff', 8, s=.5) for s in (-1, 1)], .02, 240, '#8a3fc8', glatt=3)]
        if i == 2:  # Sindige Sverre: sixpence, buskete bryn, halvlukkede øyne og svær bart
            for s in (-1, 1): D += oye(i, s, .60, .12, (.12, -.12)); D.append(myk([bryn(s, [(.72, .05, .985), (.73, .16, 1.0), (.64, .29, .955)], .042, '#fff')], .016, 150, '#efe8da', glatt=2, pels=.016, frek=40))
            D.append(myk([bane(kurv([(1.07, s * .01, .615), (1.05, s * .11, .59), (.97, s * .23, .53), (.90, s * .31, .44), (.90, s * .37, .36), (.92, s * .43, .37)], 4), lambda u: ende(u, .098 * (1 - .72 * u), .1) + .004, '#fff', 9) for s in (-1, 1)], .018, 460, '#fff', lambda co, c: [x * (.92 + .3 * noise.noise(V((co.x * 20, co.y * 9, co.z * 40)))) for x in L.lin('#f2ebdd')], glatt=2, pels=.008, frek=30))
            pute = drei([(.30, -.045), (.335, .0), (.365, .06), (.345, .115), (.24, .155), (.10, .168), (0, .17)], '#fff', 32, f=lambda a, j: 1 + .025 * math.cos(a * 8) * (j < 5)); r1, r2 = L.lin('#5a739c'), L.lin('#40557c')
            L.mal(pute, '#fff', f=lambda co, c: [x * (1 + .3 * noise.noise(co * 38)) for x in (r1 if int((math.atan2(co.y, co.x) + math.pi + .001) / math.tau * 8) % 2 else r2)]); D += [snu(o, Matrix.Translation((.40, 0, 1.035)) @ Matrix.Rotation(.13, 4, 'Y') @ Matrix.Diagonal((1.12, 1.06, 1, 1))) for o in (pute, Q((0, 0, .172), .04, '#40557c', seg=8, s=(1, 1, .6)))]
            n = 12; br = L.objekt('br', [(.56 + math.cos(a) * rr * .72, math.sin(a) * rr, 1.045 - (rr - .2) * .35) for rr in (.2, .28, .35) for a in [(k / n - .5) * 2.5 for k in range(n + 1)]], [(j * (n + 1) + k, (j + 1) * (n + 1) + k, (j + 1) * (n + 1) + k + 1, j * (n + 1) + k + 1) for j in range(2) for k in range(n)], '#34445f'); L.endre(br, ('SOLIDIFY', dict(thickness=.04, offset=0))); D.append(L.mal(br, '#34445f'))
        if i == 3:  # Mosefnys: mose i geviret, fluesopp på hodet, lang lugg og en munn full av mat
            for s in (-1, 1): D += oye(i, s, .2, .3, (.05, .30), 1.04); D.append(bryn(s, [(.67, .08, 1.02), (.66, .18, 1.07), (.58, .28, 1.03)], .024, PELS[i][2]))
            D += [smil(1.4, .06), myk([Q((1.0 + random.uniform(-.03, .05), random.uniform(-.13, .13), .50 + random.uniform(-.07, .03)), random.uniform(.03, .055), '#fff', seg=7) for _ in range(12)], .018, 220, '#fff', lambda co, c: [x * (.9 + .8 * noise.noise(co * 25)) for x in L.lin('#7da832')], glatt=1, pels=.02, frek=40)]
            mo = [];
            for s in (-1, 1):
                for x, y, z, r in ((.20, .3, 1.24, .075), (.13, .41, 1.48, .085), (.28, .29, 1.18, .06), (.18, .49, 1.7, .065), (-.02, .46, 1.53, .06), (.44, .3, 1.32, .055)):
                    mo += [Q((x + random.uniform(-.03, .03), s * y, z + .02), r, '#fff', seg=8, s=(1.25, 1.1, .75))] + [bane([(x + q * .05, s * y, z), (x + q * .06, s * (y + .01), z - .10 - .1 * random.random()), (x + q * .055, s * y, z - .17 - .14 * random.random())], lambda u: .026 * (1 - .8 * u) + .003, '#fff', 5) for q in (-1, 0, 1)]
            D.append(myk(mo, .021, 950, '#fff', lambda co, c: [x * (.85 + .75 * noise.noise(co * 17)) for x in bland(L.lin('#86ad36'), L.lin('#4f7a24'), trinn(.1, -.1, noise.noise(co * 5)))], glatt=1, pels=.022, frek=30))
            D.append(myk([bane(kurv([(.34 + q * .02, q * .055, 1.09), (.55, q * .075, 1.12), (.70, q * .085 + .02, 1.02), (.73, q * .09 + .03, .93 + abs(q) * .03)], 4), lambda u: ende(u, .055 * (1 - .5 * u), .2), '#fff', 7) for q in (-2, -1, 0, 1, 2)], .02, 380, '#fff', lambda co, c: [x * (.95 + .3 * noise.noise(V((co.x * 6, co.y * 40, co.z * 6)))) for x in L.lin('#8a4d1e')], glatt=2))
            D += [snu(o, Matrix.Translation((.24, .06, 1.10)) @ Matrix.Rotation(-.3, 4, 'X')) for o in (drei([(.035, -.04), (.034, .13)], '#fff4e2', 8), drei([(0, .12), (.10, .115), (.135, .135), (.125, .175), (.08, .225), (.03, .245), (0, .247)], '#e0202f', 14, 1.1), *[Q((math.cos(a) * r, math.sin(a) * r, z), .02, '#fff7ea', seg=5, s=(1, 1, .6)) for a, r, z in ((0, .085, .222), (1.3, .1, .205), (2.5, .09, .218), (3.7, .108, .197), (5, .095, .212), (.6, .02, .247))])]
        if i == 4:  # Kakemons: melisglasur med strøssel og et kirsebær på toppen, tunga ute
            for s in (-1, 1): D += oye(i, s, .08, .2, (.12, .12), 1.06); D.append(bryn(s, [(.70, .09, 1.03), (.68, .19, 1.075), (.60, .28, 1.04)], .022, PELS[i][2]))
            D += [smil(1.6, .10), myk([Q((1.05, -.08, .515), .06, '#fff', seg=10, s=(1, .9, .5)), Q((1.10, -.09, .455), .05, '#fff', seg=10, s=(.55, .9, 1.1))], .018, 110, '#f0707e', glatt=3)]
            gl = [Q((.36, 0, 1.035), .3, '#fff', seg=18, s=(1, 1.02, .34)), Q((.40, 0, 1.12), .17, '#fff', seg=14, s=(1, 1, .6))]
            for k in range(13): a = k / 13 * math.tau; r = .285; lg = .07 + .1 * abs(math.sin(k * 2.7)); x, y = .36 + math.cos(a) * r, math.sin(a) * r * 1.04; (abs(a - math.pi) > .3) and gl.append(bane([(x, y, 1.05), (x + math.cos(a) * .035, y + math.sin(a) * .04, 1.0), (x + math.cos(a) * .04, y + math.sin(a) * .05, 1.0 - lg)], lambda u: ende(u, .05, .3), '#fff', 8))
            D.append(myk(gl, .024, 640, '#fff8ee', glatt=5)); D += [Q((.42, 0, 1.245), .066, '#e0142c', seg=10, glod=1.14), strek([(.42, 0, 1.29), (.44, .03, 1.37), (.49, .05, 1.41)], .01, '#4f7a24', 5)]
            for k in range(26): a = k * 2.399; r = .09 + .185 * (k / 26) ** .5; z = 1.128 + .10 * trinn(.2, .02, r) - .05 * trinn(.16, .29, r); D.append(snu(L.ror((-.024, 0, 0), (.024, 0, 0), .011, .011, ['#e0322f', '#1fb9b4', '#8a4bc4', '#1d8a5b', '#ee7420', '#ff6fa5'][k % 6], 4), Matrix.Translation((.37 + math.cos(a) * r, math.sin(a) * r, z + .012)) @ Matrix.Rotation(k * 1.7, 4, 'Z')))
        if i == 5:  # Bitte Bjelle: digre øyne med vipper, sløyfe og fregner
            for s in (-1, 1):
                D += oye(i, s, .02, .1, (.22, .08), 1.2)
                c = V((OYE.x, s * OYE.y, OYE.z)); ut_ = V((.80, s * .52, .22)).normalized(); si = V((-.545, s * .838, 0))
                for a in (.25, .72, 1.18): r = (si * math.cos(a) + V((0, 0, 1)) * math.sin(a)); b = c + ut_ * .07 + r * .172; D.append(strek([b, b + r * .055 + ut_ * .02, b + r * .10 + ut_ * .015 + V((0, 0, .03))], .013, '#2a1622', 5, 2))
                D.append(bryn(s, [(.67, .1, 1.075), (.65, .19, 1.105), (.58, .27, 1.075)], .015, PELS[i][2])); D += [Q((.83 + dx, s * (.205 + dy), .69 + dz), .011, '#b98a58', seg=5) for dx, dy, dz in ((0, .012, .02), (-.04, .022, -.01), (.035, .0, -.02))]
            D.append(smil(1.35, .075))
            D += [snu(o, Matrix.Translation((.30, 0, 1.13)) @ Matrix.Rotation(math.pi / 2, 4, 'Z') @ Matrix.Rotation(-.15, 4, 'X')) for o in (myk([bane(kurv([(0, 0, 0), (s * .12, -.01, .09), (s * .24, 0, .08), (s * .25, 0, -.05), (s * .12, -.01, -.05), (0, 0, 0)], 4), .05, '#fff', 8, s=.9) for s in (-1, 1)] + [Q((s * .15, 0, .01), .085, '#fff', seg=10, s=(1, .4, .7)) for s in (-1, 1)] + [bane(kurv([(0, 0, -.02), (s * .09, .0, -.10), (s * .15, .02, -.16)], 4), lambda u: .035 + .025 * u, '#fff', 7, s=.5) for s in (-1, 1)], .021, 420, FARGE[5], glatt=3), Q((0, -.03, 0), .06, FARGE[5], seg=8))]
            D += [myk([Q((.44 + random.uniform(-.04, .05), s * (.29 + random.uniform(-.01, .03)), .60 + k * .05), .07, '#fff', seg=8, s=(1, .6, 1.2)) for k in range(4)], .025, 120, '#fff6e4', glatt=3, pels=.02, frek=20) for s in (-1, 1)]
        snu(ferdig(D, f'hode{i}'), HM)
        lu = [x for s in (-1, 1) for x in oye(i, s, .82, 0, (.2, 0), OYNE[i, s][2], True)]; vip = [strek([V((OYE.x + .135 * OYNE[i, s][2], s * (OYE.y - .035), OYE.z - .055)), V((OYE.x + .15 * OYNE[i, s][2], s * (OYE.y + .06), OYE.z - .085)), V((OYE.x + .09 * OYNE[i, s][2], s * (OYE.y + .15), OYE.z - .05))], .011, '#2a1622', 5, 3) for s in (-1, 1)]
        return snu(ferdig(lu + vip, f'lokk{i}'), HM)

    # ---------------- Beina: lår med origo i hofta, og legg med origo i kneet. Rette ned.
    def bein(i):
        f, l, m = (L.lin(h) for h in PELS[i][:3]); klov = PELS[i][3]; t = [1.06, 1.26, 1.3, 1.14, 1.3, 1.08][i]
        ferdig([myk([Q((0, 0, -.02), .165 * t, '#fff', seg=12, s=(1, .8, 1.15)), R_((0, 0, -.05), (.0, 0, -.36), .135 * t, .09 * t, '#fff', 12), Q((0, 0, -.37), .098 * t, '#fff', seg=10)], .028, 170, '#fff', lambda co, c: f, glatt=5)], f'laar{i}')
        D = [myk([Q((0, 0, 0), .094 * t, '#fff', seg=10), R_((0, 0, 0), (0, 0, -.30), .08 * t, .07 * t, '#fff', 10), Q((0, 0, -.31), .088 * t, '#fff', seg=10, s=(1.05, 1, .8))], .024, 130, '#fff', lambda co, c: bland(f, l, trinn(-.2, -.32, co.z) * .8), glatt=4)]
        if i == 1:  # store, stripete ragger og digre tresko
            D = [D[0], bane([(0, 0, -.02), (0, 0, -.06), (0, 0, -.12), (0, 0, -.18), (0, 0, -.24), (0, 0, -.3), (0, 0, -.33)], lambda u: .108 + .01 * math.sin(u * 40), '#fff', 10)]; a = D[1].data.color_attributes['Col'].data; c1, c2 = L.lin('#8a4bc4'), L.lin('#fff4e2')
            for q, v in enumerate(D[1].data.vertices): a[q].color = (*(c1 if int((-v.co.z + .005) / .06) % 2 else c2), 1)
            D += [L.ring((0, 0, -.02), .1, .03, '#fff4e2', akse='Z', n=12, k=5), myk([Q((.05, 0, -.39), .13, '#fff', seg=14, s=(1.35, .95, .62)), Q((.17, 0, -.385), .1, '#fff', seg=12, s=(1, 1, .72))], .024, 200, '#fff', lambda co, c: [x * (1 + .2 * noise.noise(V((co.x * 4, co.y * 30, co.z * 30)))) for x in L.lin('#a8622a')], glatt=4)]
        else:
            D += [myk([Q((.03, s * .042 * t, -.40), .066 * t, '#fff', seg=10, s=(1.35, .78, .95)) for s in (-1, 1)] + [Q((.0, 0, -.37), .068 * t, '#fff', seg=10, s=(1, 1.1, .7))], .02, 150, klov, glatt=3)]
            ba = drei([(.07 * t, -.05), (.1 * t, -.06), (.1 * t, -.09), (.096 * t, -.095), (.1 * t, -.14), (.096 * t, -.195), (.1 * t, -.2), (.1 * t, -.23), (.07 * t, -.24)], '#fff4e2', 10); c1, c2 = L.lin(FARGE[i]), L.lin('#fff4e2'); D.append(L.mal(ba, '#fff', f=lambda co, c: c1 if -.2 < co.z < -.092 else c2))  # bandasjer i dyrets farge
        ferdig(D, f'legg{i}')

    for i in range(6):
        if vil(f'kropp{i}'): kropp(i)
        if vil(f'hode{i}'): hode(i)
        if vil(f'bein{i}'): bein(i)

    # ================================================================ Stallen, tavla, toget, portalen og småting
    TRE, TRE2, TREM, ROD, GRONN, GRAN = '#a8642f', '#c98a4e', '#5a3218', '#c81e2c', '#1f6b48', '#1f5a3c'
    def fjol(p, s, farge, r=.02, var=.12, akse=0):  # en planke med årringer
        o = K(p, s, farge, fas=r); f = L.lin(farge); fro = random.random() * 50; t = 1 + (random.random() - .5) * var * 2
        def ff(co, c): q = V((co.x * (2 if akse == 0 else 22), co.y * 22, co.z * (2 if akse == 2 else 22))) + V((fro, 0, 0)); return [x * t * (1 + .22 * noise.noise(q)) for x in f]
        return L.mal(o, farge, f=ff)
    def kile(p, r, farge=GULL, akse='Y', glod=1, n=10):  # rund nagle eller knott som stikker ut mot -y
        o = drei([(0, .5), (.55, .42), (.9, .15), (1, -.2)], farge, n, glod); return snu(o, Matrix.Translation(p) @ (Matrix.Rotation(math.pi / 2, 4, 'X') if akse == 'Y' else Matrix.Identity(4)) @ Matrix.Scale(r, 4))
    def guirlande(P, r, farge=GRAN, baer=True, tett=9):  # granbar med røde bær og gullkuler
        P = kurv(P, 5); P2 = P[::2] + ([P[-1]] if len(P) % 2 == 0 else []); D = [bane(P2, lambda u: r * (.62 + .1 * math.sin(u * 60)), farge, 5)]; lengde = sum((P[i + 1] - P[i]).length for i in range(len(P) - 1)); n = int(lengde * tett / max(.5, r * 7))
        ve, fa, fg = [], [], []; f1, f2 = L.lin(NAL[0]), L.lin(NAL[1])
        for k in range(n * 3):
            u = (k + random.random()) / (n * 3) * (len(P) - 1); i = min(len(P) - 2, int(u)); t = (P[i + 1] - P[i]).normalized(); p = P[i].lerp(P[i + 1], u - i); q = t.orthogonal().normalized(); q.rotate(Matrix.Rotation(random.random() * math.tau, 3, t)); a = p + q * r * .3; b = p + q * r * 1.4 + t * r * random.uniform(-.2, .9); w = t.cross(q) * r * .27; j = len(ve)
            ve += [a - w, a + w, b, a + t * r * .15]; fa += [(j, j + 1, j + 2), (j + 1, j + 3, j + 2), (j + 3, j, j + 2)]; c = f1 if random.random() < .6 else f2; fg += [c] * 4
        o = L.objekt('nal', ve, fa, '#fff', glatt=False); a = o.data.color_attributes['Col'].data
        for k, c in enumerate(fg): a[k].color = (*c, 1)
        D.append(o)
        if baer:
            for k in range(n): u = (k + .5) / n * (len(P) - 1); i = min(len(P) - 2, int(u)); p = P[i].lerp(P[i + 1], u - i); D.append(bar(p + V((random.uniform(-.4, .4) * r, -r * .95, random.uniform(-.5, .5) * r)), r * (.36 if k % 2 else .46), '#d8202f' if k % 2 else GULL, 1.12 if k % 2 else 1))
        return D
    def istapper(x0, x1, y, z, n, lmax=.42): return [tapp((lerp(x0, x1, (k + .5) / n), y, z + .03), (lerp(x0, x1, (k + .5) / n), y, z - lmax * (.35 + .65 * abs(math.sin(k * 2.3 + 1)))), .055, '#cfe4ff', 4, 1.1) for k in range(n)]
    def snokappe(P, h, farge=SNO, vox=.07, polys=500, glatt=5): return myk([Q(p, r, '#fff', seg=9, s=(1, 1, h)) for p, r in P], vox, polys, farge, glatt=glatt)
    def sloyfe(p, s, farge=ROD): return [snu(o, Matrix.Translation(p) @ Matrix.Scale(s, 4)) for o in [myk([bane(kurv([(0, 0, 0), (q * .5, -.06, .34), (q * .98, 0, .3), (q * 1.0, 0, -.2), (q * .5, -.06, -.2), (0, 0, 0)], 4), .17, '#fff', 7, s=.8) for q in (-1, 1)] + [Q((q * .6, 0, .04), .34, '#fff', seg=9, s=(1, .35, .7)) for q in (-1, 1)] + [bane(kurv([(0, 0, -.05), (q * .3, -.03, -.5), (q * .52, .02, -.95)], 4), lambda u: .13 + .09 * u, '#fff', 7, s=.35) for q in (-1, 1)], .075, 330, farge, glatt=3), Q((0, -.08, .02), .2, farge, seg=8)]]

    def boks():  # ett rom i stallen, 1,95 m bredt. Døråpningen står i y = 0, dyret står bak den
        D = []; b = 1.95; varm = lambda co, c: [x * lerp(1.25, .35, min(1, math.hypot((co.x) * .8, co.z - 1.9) / 1.9)) for x in c]
        for k in range(6): D.append(L.mal(fjol((-b / 2 + (k + .5) * b / 6, 1.75, 1.6), (b / 6 - .02, .08, 3.2), '#c47a34', r=.01, akse=2), '#d08238', 1.5, f=varm))
        for k in range(5): D.append(fjol((-b / 2 + .05, .9, .32 + k * .62), (.09, 1.75, .56), '#7a4420', r=.015))
        D.append(fjol((0, .8, -.02), (b, 1.9, .06), '#6a3a1a', r=.01))
        hs = []  # høy
        for k in range(42): x, y = random.uniform(-.85, .85), random.uniform(.25, 1.6); a = random.random() * math.tau; p = V((x, y, .06 + .5 * random.random() * (1 - abs(x)) + .2 * y)); d = V((math.cos(a), math.sin(a), random.uniform(-.1, .5))) * .3; hs.append(tapp(p, p + d * 1.3, .034, '#d9b566', 3))
        D += [L.mal(o, ['#d9b566', '#c49a50', '#ead08e'][k % 3]) for k, o in enumerate(hs)]
        D += [L.ror((0, .55, 3.05), (0, .55, 2.95), .012, .012, MORK, 5)]
        return ferdig(D, 'boks')
    def dor():  # halvdør, hvit så den kan farges for hvert dyr
        D = [fjol((-.89 + (k + .5) * 1.78 / 7, 0, .52), (1.78 / 7 - .015, .07, .98), '#f4efe6', r=.02, var=.05, akse=2) for k in range(7)]; return ferdig(D, 'dor')
    def dorpynt():  # beslagene på døra: hvite lister, gullspiker og hyllekant på toppen
        D = [fjol((0, -.055, z), (1.8, .05, .14), '#fff3e0', r=.02, var=.03) for z in (.12, .92)] + [flytt(fjol((0, 0, 0), (1.72, .045, .12), '#fff3e0', r=.02, var=.03), (0, -.05 - .012 * s, .52), s * .42, 'Y') for s in (-1, 1)]
        D += [fjol((0, -.02, 1.045), (1.88, .26, .07), TRE2, r=.025)] + [kile((x, -.085, z), .032) for x in (-.8, -.4, .4, .8) for z in (.12, .92)]
        D += [snokappe([(V((-.86 + k * .19 + random.uniform(-.03, .03), -.04, 1.085)), random.uniform(.09, .14)) for k in range(10) if k not in (4, 5)], .42, vox=.035, polys=300, glatt=4)]
        return ferdig(D, 'dorpynt')
    def stolpe():  # stolpen mellom rommene, med lykt
        D = [L.endre(K((0, -.06, 1.6), (.17, .22, 3.3), TREM, fas=0), ('BEVEL', dict(width=.03, segments=2))), fjol((0, -.08, .16), (.26, .3, .34), TRE2, r=.03), fjol((0, -.08, 3.02), (.27, .3, .2), TRE2, r=.03)]
        rn = bane([(0, -.17 + .0, .4)] + [V((math.sin(a) * .1, -.075 - math.cos(a) * .125, .4 + a / math.tau * .62)) for a in [k * .55 for k in range(1, 46)]][:26], .028, ROD, 5); D.append(rn)
        for q in (-1, 1): D.append(L.ror((q * .05, -.2, 2.72), (0, -.34, 2.78), .02, .016, GULL, 6))
        D += [snu(o, Matrix.Translation((0, -.36, 2.34))) for o in (drei([(0, .34), (.02, .33), (.1, .27), (.135, .23), (.12, .21)], GULL, 8), drei([(.13, .03), (.14, .0), (.1, -.04), (0, -.05)], GULL, 8), drei([(.1, .21), (.105, .03)], '#ffb648', 8, 2.6), *[L.ror((math.cos(a) * .115, math.sin(a) * .115, .21), (math.cos(a) * .115, math.sin(a) * .115, .02), .012, .012, GULL, 4) for a in [k / 4 * math.tau + .785 for k in range(4)]])]
        return ferdig(D, 'stolpe')
    def sokkel():  # stokker og snø under stallen, 0,55 m høy
        D = [snu(L.ror((-6.25, 0, 0), (6.25, 0, 0), .15, .15, ['#8a5028', '#7a4420', '#96592e'][k], 9), Matrix.Translation((0, -.02 * k, .12 + k * .19))) for k in range(3)] + [snu(drei([(0, .03), (.13, .03), (.15, 0)], '#d8a468', 9), Matrix.Translation((s * 6.25, -.02 * k, .12 + k * .19)) @ Matrix.Rotation(s * math.pi / 2, 4, 'Y')) for k in range(3) for s in (-1, 1)]
        return ferdig(D + [snokappe([(V((-6.2 + k * .5 + random.uniform(-.1, .1), -.24, .02)), random.uniform(.24, .4)) for k in range(26)], .6, vox=.1, polys=420), snokappe([(V((-6.1 + k * .42 + random.uniform(-.1, .1), -.13, .56)), random.uniform(.09, .15)) for k in range(30) if k % 7 not in (2, 3)], .5, vox=.05, polys=420)], 'sokkel')
    def tavle():  # oddstavla: planker i ramme med gullhjørner. Flaten til tekst ligger på y = -0,115
        B, H = 12.0, 1.86; D = [fjol((0, 0, z), (B - .1, .1, H / 6 - .012), '#4a2816', r=.012, var=.1) for z in [-H / 2 + (k + .5) * H / 6 for k in range(6)]]
        for z in (-H / 2, H / 2): D.append(L.endre(fjol((0, -.08, z), (B + .3, .26, .24), TRE, r=.05), ('BEVEL', dict(width=.03, segments=2, limit_method='ANGLE'))))
        for x in (-B / 2, B / 2): D.append(fjol((x, -.08, 0), (.24, .27, H + .3), TRE, r=.05, akse=2))
        for k in range(1, 6): D.append(fjol((-B / 2 + k * B / 6, -.07, 0), (.12, .2, H - .1), TRE2, r=.035, akse=2))
        for x in (-1, 1):
            for z in (-1, 1): D += [L.endre(K((x * B / 2, -.1, z * H / 2), (.4, .3, .4), GULL, fas=0), ('BEVEL', dict(width=.05, segments=2))), kile((x * B / 2, -.27, z * H / 2), .1, ROD, glod=1.12)]
        return ferdig(D, 'tavle')
    def tak():  # taket med snø, istapper og bjelker. Framkanten ligger på y = -1,15
        B = 13.2; D = []
        for k in range(2): D.append(flytt(fjol((0, 0, 0), (B, .42, .07), '#8a3a24' if k % 2 else '#9a4630', r=.015), (0, -1.05 + k * .33, .12 + k * .17), .47, 'X'))
        for x in [-B / 2 + .3 + k * (B - .6) / 6 for k in range(7)]: D += [flytt(fjol((0, 0, 0), (.16, 2.9, .2), TREM, r=.03), (x, .1, .52 - .02), .47, 'X'), bar((x, -1.22, -.17), .11, GULL)]
        D.append(fjol((0, -1.2, -.02), (B + .2, .12, .26), TRE2, r=.04))
        # snølaget
        nx, ny = 34, 5; ve = []; rnd_ = lambda x, y: noise.noise(V((x * .9, y * 1.7, 3)))
        for i in range(nx + 1):
            for j in range(ny + 1): x = -B / 2 - .1 + i / nx * (B + .2); v = j / ny; y = lerp(-1.34 - .10 * rnd_(x * 2, 0), 1.42, v); z = .24 + (y + 1.05) * .515 + .20 * math.sin(min(1, v * 3.4) * math.pi / 2) * min(1, (i + .4) / 1.6) * min(1, (nx - i + .4) / 1.6) + .09 * rnd_(x, y) - (.13 + .07 * rnd_(x * 2.4, 1)) * (j == 0); ve.append((x, y, z))
        sn = L.objekt('sn', ve, [(i * (ny + 1) + j, (i + 1) * (ny + 1) + j, (i + 1) * (ny + 1) + j + 1, i * (ny + 1) + j + 1) for i in range(nx) for j in range(ny)], SNO); D.append(sn)
        D += istapper(-B / 2 + .1, B / 2 - .1, -1.3, .02, 34)
        return ferdig(D, 'tak')

    def lok():  # leketog som drar tribunen. Kjører mot +x, hjulene ligger for seg
        D = []; rr = lambda x0, x1, r, f, n=16: snu(drei([(0, 0), (r * .93, 0), (r, .05), (r, x1 - x0 - .05), (r * .93, x1 - x0), (0, x1 - x0)], f, n), Matrix.Translation((x0, 0, 0)) @ Matrix.Rotation(math.pi / 2, 4, 'Y'))
        D += [flytt(rr(-.2, 1.72, .56, ROD), (0, 0, 1.28)), flytt(rr(1.62, 1.9, .60, '#22181c'), (0, 0, 1.28)), *[flytt(rr(x, x + .09, .585, GULL), (0, 0, 1.28)) for x in (.2, .85, 1.45)]]
        D += [L.endre(K((.35, 0, .66), (3.3, 1.16, .2), '#22181c', fas=0), ('BEVEL', dict(width=.05, segments=2))), L.endre(K((.35, 0, .775), (3.36, 1.24, .05), GULL, fas=0), ('BEVEL', dict(width=.02, segments=1)))]
        # førerhuset
        for s in (-1, 1): D += [L.endre(K((-.78, s * .60, 1.22), (1.12, .09, .84), GRONN, fas=0), ('BEVEL', dict(width=.03, segments=2))), *[L.endre(K((x, s * .60, 1.98), (.11, .1, .76), GRONN, fas=0), ('BEVEL', dict(width=.025, segments=1))) for x in (-1.28, -.28)], L.ring((-.78, s * .655, 1.24), .24, .03, GULL, akse='Y', n=16, k=4), stjerne((-.78, s * .67, 1.24), .19, GULL, .04)]
        D += [L.endre(K((-.26, 0, 1.22), (.09, 1.2, .84), GRONN, fas=0), ('BEVEL', dict(width=.03, segments=2))), flytt(K((0, 0, 0), (1.5, 1.52, .1), ROD, fas=.03), (-.78, 0, 2.42)), snokappe([(V((-.78 + x * .28, y * .3, 2.5)), .36) for x in (-2, -1, 0, 1, 2) for y in (-2, -1, 0, 1, 2)], .36, vox=.07, polys=220)]
        # pipe, dom, lykt, krans og plog
        D += [flytt(drei([(.17, 0), (.15, .1), (.15, .52), (.25, .78), (.28, .82), (.27, .87), (.2, .87), (.18, .7)], '#22181c', 18), (1.38, 0, 1.78)), flytt(L.ring((0, 0, 0), .27, .035, GULL, akse='Z', n=20, k=6), (1.38, 0, 2.63)), flytt(drei([(.27, 0), (.25, .1), (.23, .22), (.15, .32), (0, .36)], GULL, 18), (.55, 0, 1.78)), L.ror((.55, 0, 2.12), (.55, 0, 2.24), .035, .05, GULL, 8)]
        D += [snu(o, Matrix.Translation((1.93, 0, 1.30)) @ Matrix.Rotation(math.pi / 2, 4, 'Z')) for o in guirlande([(math.cos(a) * .40, 0, math.sin(a) * .40) for a in [k / 12 * math.tau for k in range(13)]], .13, tett=6) + sloyfe((0, -.12, -.42), .24)] + [snu(drei([(0, .13), (.14, .10), (.17, .02), (.17, -.12)], '#ffe2a0', 16, 2.8), Matrix.Translation((1.98, 0, 1.30)) @ Matrix.Rotation(math.pi / 2, 4, 'Y')), snu(L.ring((0, 0, .02), .175, .03, GULL, akse='Z', n=18, k=6), Matrix.Translation((1.98, 0, 1.30)) @ Matrix.Rotation(math.pi / 2, 4, 'Y'))]
        for k in range(7): y = -.62 + k * .207; D.append(bane(kurv([(1.95, y * .72, .62), (2.12 + .16 * (1 - abs(y) / .62), y * .86, .36), (2.3 + .34 * (1 - abs(y) / .62), y, .08)], 2), .035, GULL if k % 2 else ROD, 4))
        D += [snokappe([(V((.45 + k * .26, y, 1.80 - .5 * abs(y))), .16) for k in range(4) for y in (-.12, .12) if k != 0 and k != 3], .5, vox=.05, polys=160)]
        return ferdig(D, 'lok')
    def vogn():  # tribunevogn, 4,7 m lang. Figurene står på gulvet (z = 0,95) og på trinnet bak (z = 1,45)
        D = [L.endre(K((0, 0, .78), (4.7, 1.9, .2), '#22181c', fas=0), ('BEVEL', dict(width=.05, segments=2))), L.endre(K((0, 0, .9), (4.78, 1.98, .06), GULL, fas=0), ('BEVEL', dict(width=.02, segments=1))), L.endre(K((0, .52, 1.18), (4.6, .9, .52), TRE, fas=0), ('BEVEL', dict(width=.03, segments=1)))]
        for k in range(10): D.append(fjol((-2.3 + (k + .5) * .46, -.93, 1.17), (.445, .07, .5), ROD if k % 2 else '#f4e8d2', r=.02, var=.04, akse=2))
        D += [fjol((0, -.95, 1.45), (4.74, .16, .09), GULL, r=.03, var=0), fjol((0, .95, 1.62), (4.7, .08, 1.4), GRONN, r=.03, var=.05), fjol((0, .93, 2.34), (4.74, .14, .09), GULL, r=.03, var=0)]
        for x in (-2.33, 2.33): D += [fjol((x, 0, 1.2), (.08, 1.86, .56), GRONN, r=.03, var=.05), *[L.ror((x, y, .95), (x, y, 2.45 if y > 0 else 1.6), .05, .05, GULL, 8) for y in (-.92, .92)], *[bar((x, y, 2.5 if y > 0 else 1.65), .095, ROD, 1.12) for y in (-.92, .92)]]
        for k in range(4): x = -2.33 + k * 4.66 / 4; D += guirlande([(x, -1.02, 1.42), (x + .29, -1.05, 1.2), (x + .58, -1.06, 1.13), (x + .87, -1.05, 1.2), (x + 1.165, -1.02, 1.42)], .085, tett=5)
        for k in range(5): D += [kile((-2.33 + k * 4.66 / 4, -1.05, 1.42), .075, GULL)]
        D.append(L.ror((2.3, 0, .72), (2.62, 0, .72), .05, .05, '#22181c', 7)); return ferdig(D, 'vogn')
    def hjul():  # origo i navet, r = 0,4, akslingen langs y
        D = [L.ring((0, 0, 0), .36, .05, '#22181c', akse='Y', n=18, k=5), L.ring((0, -.02, 0), .31, .025, GULL, akse='Y', n=18, k=4), kile((0, -.06, 0), .1, GULL, n=8)] + [flytt(K((0, 0, .17), (.06, .05, .3), ROD, fas=0), (0, 0, 0), k / 8 * math.tau, 'Y') for k in range(8)]; return ferdig(D, 'hjul')
    def sville(): return ferdig([fjol((0, 0, .06), (.24, 1.7, .11), '#5a3a26', r=.025, akse=1), snokappe([(V((random.uniform(-.03, .03), y, .11)), .13) for y in (-.72, -.55, 0, .1, .62)], .35, vox=.045, polys=110)], 'sville')

    def portal():  # halve målportalen: en diger sukkerstang som bøyer seg inn over løypa. Speiles i y. Banen er 15 m bred
        P = kurv([(0, 8.5, -.3), (0, 8.5, 2), (0, 8.5, 4.6), (0, 8.1, 6.7), (0, 6.9, 8.3), (0, 5.1, 9.1), (0, 3.2, 8.9), (0, 2.1, 7.9)], 8); m, n = len(P), 14; o = bane(P, lambda u: ende(u, .5, .04), '#fff', n); a = o.data.color_attributes['Col'].data; r1, r2, r3 = L.lin('#d8142a'), L.lin('#fff7ea'), L.lin('#1d8a5b')
        for k in range(m):
            for q in range(n): f = (k * .27 + q / n) % 1; a[k * n + q].color = (*(r1 if f < .5 else r2), 1)
        D = [o, snokappe([(P[k] + V((0, 0, .36)), .42) for k in range(20, 45, 3)], .55, vox=.12, polys=260), snokappe([(V((math.cos(t) * .55, 8.5 + math.sin(t) * .6, .1)), .5) for t in [k / 7 * math.tau for k in range(7)]], .8, vox=.14, polys=150)]
        D += guirlande([(.0 + math.sin(t) * .56, 8.5 - math.cos(t) * .56 * 1, 1.0 + t * .30) for t in [k * .7 for k in range(16)]], .17, tett=6); return ferdig(D, 'portal')
    def skilt():  # skiltet midt i portalen. Teksten står på en flate ved y = -0,16, og på baksiden ved y = 0,16
        B, H = 5.2, 1.7; D = [L.endre(K((0, 0, 0), (B, .24, H), ROD, fas=0), ('BEVEL', dict(width=.09, segments=2))), *[L.endre(K((0, y, 0), (B - .5, .06, H - .5), '#7c1022', fas=0), ('BEVEL', dict(width=.02, segments=1))) for y in (-.115, .115)]]
        ra = kurv([(-B / 2 + .1, 0, -H / 2 + .1), (-B / 2 + .1, 0, 0), (-B / 2 + .1, 0, H / 2 - .1), (0, 0, H / 2 - .1), (B / 2 - .1, 0, H / 2 - .1), (B / 2 - .1, 0, 0), (B / 2 - .1, 0, -H / 2 + .1), (0, 0, -H / 2 + .1), (-B / 2 + .1, 0, -H / 2 + .1)], 1)
        for y in (-.14, .14): D.append(bane([p + V((0, y, 0)) for p in ra], .055, GULL, 6))
        D += [snokappe([(V((-B / 2 + .2 + k * .4, 0, H / 2 + .04)), .24 + .06 * math.sin(k * 2)) for k in range(13)], .6, vox=.08, polys=240), *[L.ror((x, 0, H / 2), (x * 1.0, 0, H / 2 + 1.0), .05, .05, GULL, 6) for x in (-1.9, 1.9)]]
        D += guirlande([(-B / 2, -.1, -H / 2), (-B / 4, -.16, -H / 2 - .32), (0, -.18, -H / 2 - .42), (B / 4, -.16, -H / 2 - .32), (B / 2, -.1, -H / 2)], .16, tett=6) + [o for s in (-1, 1) for o in sloyfe((s * B / 2, -.2, -H / 2 + .05), .38)]; return ferdig(D, 'skilt')
    def fakkel():  # fakkel på stang, flammen for seg
        D = [L.ror((0, 0, -.2), (0, 0, 1.75), .055, .045, TREM, 7), *[bane([(math.sin(a) * .06, -math.cos(a) * .06, .3 + a * .06) for a in [k * .6 for k in range(16)]], .02, ROD, 4)], drei([(.05, 1.7), (.16, 1.78), (.19, 1.95), (.17, 1.96), (.1, 1.84)], GULL, 10), snokappe([(V((math.cos(t) * .13, math.sin(t) * .13, .02)), .17) for t in (0, 1.6, 3.1, 4.7)], .7, vox=.06, polys=100)]; return ferdig(D, 'fakkel')
    def flamme(): o = myk([Q((0, 0, .1), .15, '#fff', seg=9), Q((.02, 0, .27), .12, '#fff', seg=8), Q((-.02, 0, .43), .075, '#fff', seg=7), Q((.01, 0, .56), .035, '#fff', seg=6)], .03, 160, '#ff9a2a', glatt=3); return ferdig([L.mal(o, '#fff', 3.4, f=lambda co, c: bland(L.lin('#ffe27a'), L.lin('#ff6a18'), trinn(.12, .5, co.z)))], 'flamme')
    def vimpel():  # fire meter snor med vimpler i dyrenes farger
        P = [V((k / 16 * 4, 0, -.42 * math.sin(k / 16 * math.pi))) for k in range(17)]; D = [bane(P, .016, '#fff4e2', 4)]
        for k in range(6): u = (k + .6) / 6.2; p = V((u * 4, 0, -.42 * math.sin(u * math.pi) - .01)); o = L.objekt('v', [p + V((-.23, 0, 0)), p + V((.23, 0, 0)), p + V((0, .05, -.56)), p + V((0, -.045, -.2))], [(0, 3, 1), (0, 2, 3), (3, 2, 1)], FARGE[k], glatt=False); L.endre(o, ('SOLIDIFY', dict(thickness=.03, offset=0))); D.append(o)
        return ferdig(D, 'vimpel')
    def mose():  # en fristende tue
        kl = [Q((random.uniform(-.55, .55), random.uniform(-.38, .38), random.uniform(.0, .2)), random.uniform(.16, .3), '#fff', seg=9, s=(1.1, 1, .85)) for _ in range(16)]; o = myk(kl, .04, 620, '#fff', lambda co, c: [x * (.85 + .7 * noise.noise(co * 13)) for x in bland(L.lin('#4f7a24'), L.lin('#a8c94a'), trinn(.05, .45, co.z + .12 * noise.noise(co * 7)))], glatt=2, pels=.05, frek=16); D = [o]
        for x, y, h, r in ((-.28, -.24, .55, .15), (-.05, -.34, .4, .1), (.42, -.12, .62, .17)): D += [flytt(o2, (x, y, h - .18), (x * .5), 'Y') for o2 in (drei([(.05, -.3), (.042, .1), (.05, .14)], '#fff4e2', 8), drei([(0, r * .75), (r * .5, r * .66), (r * .92, r * .25), (r, 0), (r * .85, -.02), (0, .02)], '#e0202f', 14, 1.1), *[Q((math.cos(a) * r * q, math.sin(a) * r * q, r * (.72 - .45 * q * q)), r * .14, '#fff7ea', seg=5) for a, q in ((0, .6), (1.4, .7), (2.7, .55), (3.9, .72), (5.1, .62), (.5, .05))])]
        D += [bar((x, y, z), .04, '#e0202f', 1.12) for x, y, z in ((.1, -.38, .28), (.18, -.36, .33), (-.5, -.2, .25), (.62, -.2, .2), (.05, -.2, .45))]
        # skilt på pinne
        D += [L.ror((.1, .42, 0), (.1, .42, 1.35), .045, .04, TREM, 7), fjol((.1, .36, 1.4), (1.5, .07, .52), TRE2, r=.03), snokappe([(V((-.55 + k * .22, .36, 1.68)), .11) for k in range(7)], .5, vox=.04, polys=130)]; return ferdig(D, 'mose')
    def gulrot():
        D = [bane(kurv([(-.02, 0, .46), (0, 0, .30), (.01, 0, 0), (0, 0, -.3), (.03, 0, -.62)], 4), lambda u: ende(u, lerp(.19, .035, u ** 1.25), .12) * (1 + .05 * math.sin(u * 46)), '#ff7a1c', 9)]
        D += [bane(kurv([(0, 0, .42), (math.cos(a) * .1, math.sin(a) * .1, .62), (math.cos(a) * .24, math.sin(a) * .24, .84)], 2), lambda u: ende(u, .06, .4), '#3fae3a' if k % 2 else '#5cc24a', 5, s=.6) for k, a in enumerate([j / 6 * math.tau for j in range(6)])] + sloyfe((0, -.17, .32), .2); return ferdig(D, 'gulrot')
    def snoball(): return ferdig([myk([Q((random.uniform(-.09, .09), random.uniform(-.09, .09), random.uniform(-.09, .09)), .27, '#fff', seg=10) for _ in range(5)], .045, 240, SNO, glatt=2, pels=.03, frek=9)], 'snoball')
    def klatt(): return ferdig([myk([Q((0, 0, 0), .26, '#fff', seg=10, s=(.5, 1, 1))] + [Q((0, math.cos(a) * .3, math.sin(a) * .28), .1, '#fff', seg=7, s=(.6, 1, 1)) for a in [k / 7 * math.tau for k in range(7)]] + [bane([(0, y, -.1), (.03, y * 1.1, -.42 - abs(y) * .4)], lambda u: ende(u, .06, .3), '#fff', 7) for y in (-.14, .06)], .035, 300, SNO, glatt=3)], 'klatt')
    def krans():  # vinnerkransen rundt halsen: origo i midten, henger i xz-planet når den er rett
        P = [(math.cos(a) * .52, 0, math.sin(a) * .58) for a in [k / 16 * math.tau - math.pi / 2 for k in range(17)]]; return ferdig(guirlande(P, .19, tett=9) + sloyfe((0, -.24, -.60), .40) + [snu(o, Matrix.Translation((0, -.32, -.86)) @ Matrix.Rotation(math.pi / 2, 4, 'X')) for o in (drei([(0, .06), (.2, .06), (.23, .04), (.23, -.04), (.2, -.06)], GULL, 16),)] + [flytt(o, (0, -.39, -.86)) for o in (stjerne((0, 0, 0), .15, '#fff0b0', .035),)], 'krans')
    def podium():  # seierspallen: tre trinn av tre og gull med rød løper
        D = []
        for r, h, z in ((2.6, .34, 0), (2.0, .34, .34)): D += [drei([(r - .02, z), (r, z + .04), (r, z + h - .07)], '#8a4a24', 26), drei([(r, z + h - .08), (r + .05, z + h - .05), (r + .04, z + h), (r - .08, z + h + .01)], GULL, 26), drei([(r - .07, z + h + .005), (0, z + h + .008)], ROD, 26)]
        for k in range(9): a = k / 9 * math.tau; D.append(snu(stjerne((0, 0, 0), .15, GULL, .04), Matrix.Rotation(a, 4, 'Z') @ Matrix.Translation((0, -2.62, .15))))
        D.append(snokappe([(V((math.cos(t) * 2.75, math.sin(t) * 2.75, .02)), random.uniform(.2, .32)) for t in [k / 26 * math.tau for k in range(26)]], .55, vox=.12, polys=260)); return ferdig(D, 'podium')
    def apparat():  # gammeldags fotoapparat på stativ, til målfotoet
        D = [L.endre(K((0, .12, 1.72), (.9, .52, .74), TRE, fas=0), ('BEVEL', dict(width=.05, segments=2))), *[L.endre(K((x, -.16, z), (.12, .06, .12), GULL, fas=0), ('BEVEL', dict(width=.02, segments=1))) for x in (-.4, .4) for z in (1.4, 2.04)]]
        for k in range(5): D.append(L.endre(K((0, -.18 - k * .085, 1.72), (.66 - k * .035, .05, .58 - k * .03), '#22181c' if k % 2 else ROD, fas=0), ('BEVEL', dict(width=.02, segments=1))))
        D += [snu(o, Matrix.Translation((0, -.62, 1.72)) @ Matrix.Rotation(math.pi / 2, 4, 'X')) for o in (drei([(.26, -.06), (.26, .1), (.21, .12), (.19, .04)], GULL, 20), drei([(.2, .03), (.12, .07), (0, .085)], '#1a1226', 16))]
        for a in (-.5, .5, math.pi): D.append(L.ror((0, .1, 1.4), (math.sin(a) * .8, .1 - math.cos(a) * .8, 0), .05, .04, TREM, 6))
        D += [L.ror((.52, 0, 1.9), (.52, 0, 2.5), .03, .03, GULL, 6), snu(drei([(0, -.12), (.12, -.1), (.3, .06), (.32, .1), (.28, .08), (.1, -.05), (0, -.06)], GULL, 20), Matrix.Translation((.52, -.1, 2.62)) @ Matrix.Rotation(math.pi / 2, 4, 'X')), Q((.52, -.2, 2.62), .085, '#fff6d8', glod=2.4, seg=8), snokappe([(V((x, .12, 2.1)), .2) for x in (-.3, -.1, .1, .3)], .4, vox=.05, polys=130)]; return ferdig(D, 'apparat')
    for f in (boks, dor, dorpynt, stolpe, sokkel, tavle, tak, lok, vogn, hjul, sville, portal, skilt, fakkel, flamme, vimpel, mose, gulrot, snoball, klatt, krans, podium, apparat):
        if vil(f.__name__): f()

    for o in ut: o.hide_render = True
    for o in ut:
        rens(o); jevn(o, 115 if o.name[5:-1] in ('kropp', 'hode', 'laar', 'legg', 'lokk') or o.name[5:] in ('mose', 'gulrot', 'klatt', 'snoball', 'flamme') else 50)
    for o in ut: o.hide_render = False; L.ao([o], .35, .8, samples=20); o.hide_render = True
    for o in ut:
        print(o.name, 'punkter', len(o.data.vertices)); a = o.data.color_attributes['Col'].data; q = np.empty(len(a) * 4, np.float32); a.foreach_get('color', q); q = q.reshape(-1, 4); q[:, :3] = (np.round(np.clip(q[:, :3], 0, 1) ** (1 / 2.2) * 44) / 44) ** 2.2; a.foreach_set('color', q.ravel())
    if os.environ.get('REIN_BILDE'): tegn(L, ut, os.environ['REIN_BILDE'])
    return ut


def tegn(L, ut, mappe):
    """Prøvebilder og portretter med Cycles. Materialet leser hjørnefargene, som i spillet."""
    bpy, D, C = L.bpy, L.D, L.C; s = C.scene; os.makedirs(mappe, exist_ok=True); alle = {o.name[5:]: o for o in ut}; bilder = os.environ.get('REIN_HVA', 'ark').split(',')
    m = D.materials.new('vis'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; a = nt.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'Col'; nt.links.new(a.outputs['Color'], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .6
    # gull er metall, mørkt er blankt, resten er filt: samme regler som i scene/stoff.js
    sep = nt.nodes.new('ShaderNodeSeparateColor'); nt.links.new(a.outputs['Color'], sep.inputs[0])
    def matte(op, x, y=None, y2=None): n = nt.nodes.new('ShaderNodeMath'); n.operation = op; nt.links.new(x, n.inputs[0]); (nt.links.new(y, n.inputs[1]) if y is not None else None); n.inputs[1].default_value = y2 if y is None else n.inputs[1].default_value; return n.outputs[0]
    gr = matte('DIVIDE', sep.outputs[1], sep.outputs[0]); br = matte('DIVIDE', sep.outputs[2], sep.outputs[0]); g1 = matte('GREATER_THAN', gr, y2=.45); g2 = matte('LESS_THAN', gr, y2=.88); g3 = matte('LESS_THAN', br, y2=.12); g4 = matte('GREATER_THAN', sep.outputs[0], y2=.4); gull = matte('MULTIPLY', matte('MULTIPLY', g1, g2), matte('MULTIPLY', g3, g4)); nt.links.new(gull, b.inputs['Metallic'])
    mx = matte('MAXIMUM', sep.outputs[0], matte('MAXIMUM', sep.outputs[1], sep.outputs[2])); mork = matte('LESS_THAN', mx, y2=.03); ru = nt.nodes.new('ShaderNodeMath'); ru.operation = 'SUBTRACT'; ru.inputs[0].default_value = .72; nt.links.new(matte('MULTIPLY', matte('MAXIMUM', gull, mork), y2=.55), ru.inputs[1]); nt.links.new(ru.outputs[0], b.inputs['Roughness'])
    b.inputs['Sheen Weight'].default_value = .5; b.inputs['Sheen Roughness'].default_value = .4
    lys = nt.nodes.new('ShaderNodeMath'); lys.operation = 'SUBTRACT'; lys.inputs[0].default_value = 1; nt.links.new(a.outputs['Alpha'], lys.inputs[1]); nt.links.new(a.outputs['Color'], b.inputs['Emission Color']); nt.links.new(matte('MULTIPLY', lys.outputs[0], y2=1.6), b.inputs['Emission Strength'])
    for o in ut: o.data.materials.clear(); o.data.materials.append(m)
    s.render.engine = 'CYCLES'; s.cycles.samples = int(os.environ.get('REIN_SAMPLES', '20')); s.cycles.use_denoising = True; s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; s.render.film_transparent = True; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
    w = s.world; w.use_nodes = True; bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (.20, .24, .42, 1); bg.inputs[1].default_value = .8
    def lampe(p, e, f, r): l = D.lights.new('l', 'AREA'); l.energy = e; l.color = f; l.size = r; o = D.objects.new('l', l); o.location = p; o.rotation_euler = (V((.3, 0, 1.1)) - V(p)).to_track_quat('-Z', 'Y').to_euler(); s.collection.objects.link(o); return o
    kam = D.objects.new('k', D.cameras.new('k')); s.collection.objects.link(kam); s.camera = kam
    def bilde(navn, fra, mot, mm, b_, h_): kam.location = fra; kam.rotation_euler = (V(mot) - V(fra)).to_track_quat('-Z', 'Y').to_euler(); kam.data.lens = mm; s.render.resolution_x, s.render.resolution_y = b_, h_; s.render.filepath = f'{mappe}/{navn}.png'; bpy.ops.render.render(write_still=True)
    pos = []
    def sett(navn, M):
        o = alle.get(navn)
        if o: q = D.objects.new('v', o.data); q.matrix_world = M; s.collection.objects.link(q); pos.append(q); return q
    def rydd(): [D.objects.remove(q) for q in pos]; pos.clear()
    def dyr(i, M=Matrix(), hr=0, bein=(0, 0, 0, 0, 0, 0, 0, 0), kr=0):
        Mk = M @ Matrix.Translation((0, 0, .9)) @ Matrix.Rotation(kr, 4, 'Y') @ Matrix.Translation((0, 0, -.9)); sett(f'kropp{i}', Mk); sett(f'hode{i}', Mk @ Matrix.Translation(NAKKE) @ Matrix.Rotation(hr, 4, 'Y'))
        for k, (x, y) in enumerate(((.40, .2), (.40, -.2), (-.55, .2), (-.55, -.2))): A = Mk @ Matrix.Translation((x, y * BR[i], .84)) @ Matrix.Rotation(bein[k * 2], 4, 'Y'); sett(f'laar{i}', A); sett(f'legg{i}', A @ Matrix.Translation((0, 0, -.38)) @ Matrix.Rotation(bein[k * 2 + 1], 4, 'Y'))
    BR = [.86, 1.02, 1.08, .96, 1.24, .98]
    if 'ting' in bilder:  # hver ting for seg, alene i bildet
        lampe((3.5, -6, 6), 700, (1, .86, .68), 4); lampe((-5, -5, 3), 160, (.7, .8, 1), 3); lampe((-2, 5, 6), 500, (.6, .75, 1), 3)
        for o in ut:
            if o.name[5:-1] in ('kropp', 'hode', 'laar', 'legg', 'lokk'): continue
            c = [V(q) for q in o.bound_box]; lo, hi = V([min(q[k] for q in c) for k in range(3)]), V([max(q[k] for q in c) for k in range(3)]); m_ = (lo + hi) / 2; r = (hi - lo).length / 2; sett(o.name[5:], Matrix.Identity(4)); d = V((.45, -1, .32)).normalized(); bilde('t_' + o.name[5:], m_ + d * r * 5.2, m_, 90, 420, 300); rydd()
    if 'ark' in bilder:
        lampe((3.5, -4, 5), 420, (1, .86, .68), 3); lampe((-4, -3, 2.5), 90, (.7, .8, 1), 3); lampe((-2, 4, 4), 380, (.6, .75, 1), 2)
        for i in range(6):
            if f'hode{i}' not in alle and f'kropp{i}' not in alle: continue
            dyr(i); bilde(f'side{i}', (.15, -7.2, 1.6), (.12, 0, 1.42), 62, 520, 520); bilde(f'skra{i}', (4.6, -4.4, 2.2), (.35, 0, 1.5), 62, 520, 520); rydd()
    if 'spill' in bilder:  # portrettene og galoppbildene i bilder/. Settes sammen til to ark: dyr.webp (3 x 2 hoder) og lop.webp (en rad per dyr)
        lampe((4.5, -4, 5), 460, (1, .86, .68), 3); lampe((-3, -4, 2.5), 150, (.7, .8, 1), 3); lampe((-2, 4, 4), 420, (.6, .75, 1), 2); hva = os.environ.get('REIN_DYR', '012345')
        for i in map(int, hva):
            dyr(i, hr=-.10); bilde(f'hode{i}', (4.1, -3.5, 1.95), (.66, 0, 1.70), 92, 340, 340); rydd()
            kam.data.type = 'ORTHO'; kam.data.ortho_scale = 3.2
            for k in range(7):  # fire galoppsteg, står, spiser, på magen
                u = k / 4 * math.tau; o = (0, .5, math.pi, math.pi + .55); loft, hr, kr, be = .03 + .13 * abs(math.sin(u)), .17 - .07 * math.sin(u + .8), .10 * math.cos(u), [x for q in o for x in (-(.08 + .86 * math.sin(u + q)), 1.25 * max(0, math.cos(u + q)))]
                if k > 3: loft, hr, kr, be = ((0, 0, 0, [0] * 8), (-.05, 1.28, .07, [-.28, 0, .12, 0, 0, 0, 0, 0]), (-.47, -.34, .10, [-1.32, 0, -1.2, 0, 1.25, 0, 1.15, 0]))[k - 4]
                dyr(i, Matrix.Translation((0, 0, loft)), hr=hr, bein=be, kr=kr); bilde(f'lop{i}_{k}', (.12, -8, 2.7), (.12, 0, 1.24), 50, 228, 192); rydd()
            kam.data.type = 'PERSP'
