"""Lykkehjulet i tre, filt og messing: hjulet, ringen med pærer, lærtunga, sokkelen, sjetongene, teppet, trærne og det tyven har på seg.
Blender har z opp, og kameraet ser fra -y. Hjulet har midten i origo. Felt nr. i ligger mot klokka fra toppen, så felt 0 er rett til venstre for toppen."""
import math, random
from mathutils import Vector, Matrix, noise
GULL, LAKK, TRE, MORK, FILT, KREM = '#ffc93c', '#b3132b', '#8c4f26', '#4a2614', '#a81a2e', '#efe3cf'
STEG = math.tau / 24

def bygg(L):
    random.seed(12); V, K, Q, R_ = Vector, L.kasse, L.kule, L.ror; ut = []
    def ferdig(obs, navn): o = L.slaa(obs, 'hjul_' + navn); ut.append(o); return o
    def flytt(o, p=(0, 0, 0), r=0, akse='Z', s=1): o.data.transform(Matrix.Translation(p) @ Matrix.Rotation(r, 4, akse) @ Matrix.Scale(s, 4)); return o
    def skal(o, x=1, y=1, z=1): o.data.transform(Matrix.Diagonal((x, y, z, 1))); return o
    def drei(P, farge, n=32, akse='Z', glod=1, f=None, glatt=True):  # dreid form: P = [(radius, høyde)], høyden peker mot kameraet når aksen er Y
        ve = [(math.cos(k / n * math.tau) * r * (f(k, j) if f else 1), math.sin(k / n * math.tau) * r * (f(k, j) if f else 1), z) for j, (r, z) in enumerate(P) for k in range(n)]
        o = L.objekt('d', ve, [(j * n + k, j * n + (k + 1) % n, (j + 1) * n + (k + 1) % n, (j + 1) * n + k) for j in range(len(P) - 1) for k in range(n)], farge, glod, glatt)
        if akse == 'Y': o.data.transform(Matrix.Rotation(math.pi / 2, 4, 'X'))
        return o
    def bane(P, r, farge, n=8, glod=1, lukk=False):
        P = [V(p) for p in P]; ve, fa, m = [], [], len(P)
        for i, p in enumerate(P):
            a, b = (P[(i - 1) % m], P[(i + 1) % m]) if lukk else (P[max(0, i - 1)], P[min(m - 1, i + 1)]); q = (b - a).to_track_quat('Z', 'Y'); rr = r(i / (m - 1)) if callable(r) else r
            ve += [p + q @ V((math.cos(k / n * math.tau) * rr, math.sin(k / n * math.tau) * rr, 0)) for k in range(n)]
        for i in range(m if lukk else m - 1): j = (i + 1) % m; fa += [(i * n + k, i * n + (k + 1) % n, j * n + (k + 1) % n, j * n + k) for k in range(n)]
        return L.objekt('b', ve, fa + ([] if lukk else [tuple(range(n))[::-1], tuple((m - 1) * n + k for k in range(n))]), farge, glod)
    def buestykke(P, a0, a1, n, farge, glod=1):  # et stykke av en ring: P er et lukket snitt [(r, y)], vinkelen regnes mot klokka fra toppen
        m = len(P); ve = [(-math.sin(a) * r, y, math.cos(a) * r) for a in [a0 + (a1 - a0) * i / n for i in range(n + 1)] for r, y in P]
        fa = [(i * m + k, (i + 1) * m + k, (i + 1) * m + (k + 1) % m, i * m + (k + 1) % m) for i in range(n) for k in range(m)] + [tuple(range(m)), tuple(n * m + k for k in range(m))[::-1]]
        o = L.objekt('u', ve, fa, farge, glod, False); bm = L.bmesh.new(); bm.from_mesh(o.data); L.bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); return o
    def stopt(obs, vox, polys, farge, glatt=5, f=None, glod=1):  # smelter former sammen til ett støpt stykke uten kanter
        o = L.slaa(obs, 'm'); L.endre(o, ('REMESH', dict(mode='VOXEL', voxel_size=vox)), ('SMOOTH', dict(factor=.6, iterations=glatt))); L.endre(o, ('DECIMATE', dict(ratio=min(1, polys / max(1, len(o.data.polygons) * 2)))))
        o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); return L.mal(o, farge, glod, f=f)
    def plate(P, tykk, farge, glod=1, fas=.04, seg=2):  # flat form [(x, z)] med tykkelse, vendt mot kameraet
        n = len(P); o = L.objekt('p', [(x, -tykk / 2, z) for x, z in P] + [(x, tykk / 2, z) for x, z in P], [tuple(range(n)), tuple(range(n, 2 * n))[::-1]] + [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)], farge, glod, False)
        bm = L.bmesh.new(); bm.from_mesh(o.data); L.bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free()
        if fas: L.endre(o, ('BEVEL', dict(width=fas, segments=seg)))
        return L.mal(o, farge, glod)
    def stjerne(p, r, farge, tykk=.06, glod=1, akse='Y', rot=0):  # femtagget stjerne med rygg
        ve = [(0, -tykk, 0), (0, tykk * .4, 0)] + [(math.sin(q * math.pi / 5 + rot) * r * (1 if q % 2 == 0 else .48), 0, math.cos(q * math.pi / 5 + rot) * r * (1 if q % 2 == 0 else .48)) for q in range(10)]
        o = L.objekt('st', ve, [(0, 2 + q, 2 + (q + 1) % 10) for q in range(10)] + [(1, 2 + (q + 1) % 10, 2 + q) for q in range(10)], farge, glod, glatt=False)
        if akse == 'Z': o.data.transform(Matrix.Rotation(-math.pi / 2, 4, 'X'))
        o.data.transform(Matrix.Translation(p)); return o
    def tre(o, farge, k=.16, sk=(2.2, 9, 2.2)):  # årer i treet
        c0 = L.lin(farge); d = V((random.random() * 9, random.random() * 9, random.random() * 9)); t = random.uniform(.86, 1.12)
        return L.mal(o, farge, f=lambda co, c: [q * t * (1 + k * noise.noise(V((co.x * sk[0], co.y * sk[1], co.z * sk[2])) + d) + k * .5 * noise.noise(V((co.x * sk[0] * 4, co.y, co.z * sk[2] * 4)) + d)) for q in c0])
    pol = lambda a, r, y=0: V((-math.sin(a) * r, y, math.cos(a) * r))

    # --- Ett felt: en stoppet filtpute med sting langs kanten. Grå, så spillet farger den. Midten peker opp ---
    r0, r1, nu, nv = 1.33, 3.52, 9, 12; ve, fa = [], []
    for j in range(nv + 1):
        v = j / nv; v = v * v * (3 - 2 * v) * .35 + v * .65; r = r0 + (r1 - r0) * v; b = math.asin((r * math.sin(STEG / 2) - .045) / r)
        for i in range(nu + 1):
            u = i / nu * 2 - 1; u = math.copysign(abs(u) ** .72, u); ph = .075 * (1 - abs(u) ** 7) * (1 - abs(2 * v - 1) ** 14); ve.append((r * math.sin(u * b), -.03 - ph, r * math.cos(u * b)))
    w = nu + 1; fa = [(j * w + i, j * w + i + 1, (j + 1) * w + i + 1, (j + 1) * w + i) for j in range(nv) for i in range(nu)]
    o = L.objekt('f', ve, fa, '#ffffff')
    def puteskygge(co, c): r = math.hypot(co.x, co.z); k = min(1, (-co.y - .03) / .05); return [q * (.60 * (.55 + .45 * k) * (.80 + .2 * (r - r0) / (r1 - r0)) * (1 + .05 * noise.noise(co * 14))) for q in (1, 1, 1)]
    L.mal(o, '#ffffff', f=puteskygge); R = [o]
    for s in (-1, 1):
        for q in range(12):
            r = 1.52 + q * .163; b = math.asin((r * math.sin(STEG / 2) - .045) / r) - .062 / r; b2 = math.asin(((r + .1) * math.sin(STEG / 2) - .045) / (r + .1)) - .062 / (r + .1); R.append(R_((s * r * math.sin(b), -.092, r * math.cos(b)), (s * (r + .1) * math.sin(b2), -.092, (r + .1) * math.cos(b2)), .011, .011, '#ffffff', 5))
    for q in range(5): a = (q - 2) * .044; R.append(R_((3.43 * math.sin(a - .013), -.09, 3.43 * math.cos(a - .013)), (3.43 * math.sin(a + .013), -.09, 3.43 * math.cos(a + .013)), .011, .011, '#ffffff', 5))
    ferdig(R, 'felt')

    # --- Den løse kanten: 24 trestykker, messinglister, pigger og skillelister. Snurrer med ---
    R = [buestykke([(3.55, .16), (3.55, -.06), (3.60, -.15), (3.70, -.20), (3.88, -.20), (3.98, -.13), (4.0, -.02), (4.0, .16)], i * STEG + .006, (i + 1) * STEG - .006, 4, TRE) for i in range(24)]
    for o in R: tre(o, TRE, .22, (1.6, 6, 1.6))
    R += [flytt(L.ring((0, 0, 0), r, t, GULL, n=80, k=6), (0, y, 0)) for r, t, y in ((3.56, .045, -.13), (3.985, .04, -.10), (1.30, .05, -.12))]
    R.append(drei([(4.0, -.18), (1.2, -.18)], MORK, 48, 'Y')); R.append(drei([(1.2, -.02), (3.6, -.02)], MORK, 72, 'Y'))
    for i in range(24):
        a = i * STEG; p = lambda r, y: pol(a, r, y); R.append(R_(p(1.3, -.10), p(3.56, -.10), .026, .034, GULL, 6))
        R += [R_(p(3.79, -.16), p(3.79, -.23), .10, .088, GULL, 10), R_(p(3.79, -.22), p(3.79, -.50), .05, .046, GULL, 7), Q(p(3.79, -.53), .085, GULL, seg=9)]
        m = (i + .5) * STEG; R.append(flytt(stjerne((0, 0, 0), .088, GULL, .035), pol(m, 3.79, -.205), -m, 'Y'))
    ferdig(R, 'kant')

    # --- Navet: utskåret trering og en gullkuppel med stråler ---
    R = [tre(buestykke([(.86, .1), (.86, -.14), (.92, -.21), (1.16, -.21), (1.26, -.14), (1.27, .1)], i * math.tau / 12 + .012, (i + 1) * math.tau / 12 - .012, 4, TRE), TRE, .2, (3, 6, 3)) for i in range(12)]
    R += [drei([(.88, .12), (.88, .2), (.8, .25), (.76, .3), (.62, .42), (.4, .5), (.2, .53), (0, .54)], LAKK, 48, 'Y', 1.12), flytt(L.ring((0, 0, 0), .87, .055, GULL, n=60, k=8), (0, -.2, 0))]
    for i in range(12): a = (i + .5) * math.tau / 12; R += [Q(pol(a, 1.06, -.22), .06, GULL, seg=10), flytt(R_((0, -.255, .56), (0, -.33, .76), .02, .034, GULL, 6), r=-a, akse='Y')]
    st = stopt([stjerne((0, 0, 0), .5, GULL, .2)], .022, 900, GULL, 3); R.append(flytt(st, (0, -.46, 0))); ferdig(R, 'nav')

    # --- Symbolene: støpt i gull. Omtrent 0,8 høye, midten i origo ---
    ferdig([stopt([stjerne((0, 0, 0), .46, GULL, .17)], .018, 760, GULL, 4)], 'sym0')
    bj = skal(drei([(0, .36), (.09, .355), (.15, .30), (.185, .16), (.20, .0), (.235, -.12), (.30, -.21), (.33, -.255), (.30, -.29), (0, -.29)], GULL, 28), 1.08, .52, 1.08)
    ferdig([stopt([bj, skal(Q((0, 0, -.33), .085, GULL, seg=12), 1, .9, 1), flytt(L.ring((0, 0, 0), .065, .026, GULL, n=16, k=8), (0, 0, .42))], .015, 760, GULL, 3), flytt(skal(L.ring((0, 0, 0), .243, .017, '#d18a1e', akse='Z', n=30, k=6), 1, .56, 1), (0, 0, -.10)), flytt(skal(L.ring((0, 0, 0), .222, .013, '#d18a1e', akse='Z', n=30, k=6), 1, .56, 1), (0, 0, .03))], 'sym1')
    G = [R_((0, 0, -.42), (0, 0, -.2), .065, .06, GULL, 10)]
    for z, r, h in ((-.27, .345, .34), (-.05, .275, .31), (.15, .20, .28)): G.append(skal(drei([(0, z + h), (r * .34, z + h * .55), (r * .8, z + h * .14), (r, z), (r * .7, z - .03), (0, z + .02)], GULL, 20, f=lambda k, j, r=r: 1 + (.10 if k % 4 == 0 else -.05 if k % 4 == 2 else 0) * (j in (2, 3))), 1, .5, 1))
    ferdig([stopt(G, .015, 900, GULL, 3), stjerne((0, -.02, .46), .10, GULL, .045)], 'sym2')
    kr = plate([(-.33, -.27), (.33, -.27), (.41, .17), (.19, -.03), (0, .25), (-.19, -.03), (-.41, .17)], .13, GULL, fas=.03)
    ferdig([stopt([kr, K((0, -.02, -.25), (.70, .17, .12), GULL, fas=.02), *[Q((x, 0, z), .062, GULL, seg=12) for x, z in ((-.41, .2), (0, .30), (.41, .2))]], .014, 900, GULL, 3), *[Q((x, -.10, -.25), .042, f, 1.15, seg=10, s=(1, .6, 1)) for x, f in ((-.22, '#1f6fe0'), (0, '#e01530'), (.22, '#12a05a'))], Q((0, -.07, .02), .05, '#e01530', 1.15, seg=10, s=(1, .6, 1.2))], 'sym3')
    M = [skal(Q((s * .19, 0, 0), .215, KREM, seg=16), 1, .42, .86) for s in (-1, 1)] + [skal(Q((0, 0, .02), .16, KREM, seg=12), 1.3, .42, .62)] + [bane([(s * .33, 0, .04), (s * .44, .01, .10), (s * .5, .01, .02)], .035, KREM, 6) for s in (-1, 1)]
    ferdig([stopt(M, .017, 700, '#dfe4f2', 3), *[flytt(skal(Q((0, 0, 0), .095, '#171226', seg=14), 1.15, .45, .74), (s * .185, -.075, .0), s * .2, 'Y') for s in (-1, 1)], *[Q((s * .185 + .02, -.118, .025), .022, '#ff3b2a', 2.4, seg=8) for s in (-1, 1)]], 'sym4')

    # --- Den faste ringen: rød lakk med messinglister og 40 pæreholdere, snø på toppen og granbar nederst ---
    n = 20; R = [buestykke([(4.10, .30), (4.10, -.10), (4.16, -.20), (4.28, -.26), (4.56, -.26), (4.68, -.20), (4.74, -.10), (4.74, .30)], i * math.tau / n + .004, (i + 1) * math.tau / n - .004, 5, LAKK, 1.12) for i in range(n)]
    R += [flytt(L.ring((0, 0, 0), r, t, GULL, n=88, k=6), (0, y, 0)) for r, t, y in ((4.12, .05, -.17), (4.72, .055, -.17), (4.74, .04, .2))]
    for i in range(n): a = i * math.tau / n; R.append(R_(pol(a, 4.13, -.232), pol(a, 4.71, -.232), .042, .042, GULL, 6))  # messingbånd over skjøtene
    for i in range(40): a = (i + .5) * math.tau / 40; R.append(flytt(drei([(0, .0), (.13, .0), (.15, .03), (.12, .07), (.10, .05)], GULL, 12, 'Y'), pol(a, 4.42, -.25)))
    ferdig(R, 'ring')
    ferdig([drei([(0, 0), (.066, 0), (.07, .05), (.12, .12), (.135, .2), (.11, .28), (.055, .325), (0, .335)], '#ffffff', 12, 'Y')], 'paere')
    L.mal(ut[-1], '#ffffff', f=lambda co, c: [.20 + .80 * max(0, V((co.x, co.y + .17, co.z)).normalized().dot(V((-.36, -.70, .61)))) ** 1.3] * 3)  # egen skygge, så en slukket pære også ser rund ut
    sno = []
    for a0, a1, k in ((-.62, -.10, 1.0), (.12, .70, 1.15)):  # snøen ligger på toppen av ringen, med rom til tunga i midten
        P = [pol(a0 + (a1 - a0) * i / 26, 4.76, .04) for i in range(27)]; sno.append(skal(bane(P, lambda u, k=k: k * (.05 + .16 * math.sin(u * math.pi) ** .55), '#fff', 10), 1, 1.6, 1))
        for i in range(9): u = (i + .6) / 9.4; sno.append(Q(pol(a0 + (a1 - a0) * u, 4.78, random.uniform(-.14, .14)), .14 * k * math.sin(u * math.pi) ** .4 + .03, '#fff', seg=10))
    ferdig([stopt(sno, .045, 1500, '#e4ecff', 4, f=lambda co, c: [q * (.86 + .14 * min(1, max(0, (co.length - 4.6) / .3))) for q in L.lin('#eef3ff')])], 'sno')

    def granbar(P, tetthet, lengde, kuler=(), fr=.5):  # granbar med lange nåler langs en bue
        ob, ve, fa, fg = [], [], [], []; m = len(P)
        for i in range(m - 1):
            a, b = V(P[i]), V(P[i + 1]); d = (b - a).normalized()
            for q in range(tetthet):
                p = a.lerp(b, random.random()); s = V((random.uniform(-1, 1), random.uniform(-1, .7), random.uniform(-1, 1))); s = (s - d * s.dot(d)).normalized(); r = (s + d * random.uniform(.2, .75)).normalized(); l = lengde * random.uniform(.7, 1.15); sp = r.cross(d).normalized() * lengde * .085; e = p + r * l + V((0, 0, -.12 * l)); k = len(ve); op = r.cross(sp).normalized() * lengde * .05
                ve += [p - sp, p + sp, p + r * l * .55 + sp * 1.5 + op, p + r * l * .55 - sp * 1.5 + op, e]; fa += [(k, k + 1, k + 2, k + 3), (k + 3, k + 2, k + 4)]; t = random.uniform(.7, 1.25); fg += [(t * .55, 0)] * 2 + [(t, 0)] * 2 + [(t * 1.3, random.random() < .3)]
        o = L.objekt('g', ve, fa, '#1f7a46'); c = o.data.color_attributes['Col'].data; g0, sn = L.lin('#1f7a46'), L.lin('#dfe9ff')
        for i, (t, s) in enumerate(fg): c[i].color = (*(sn if s else [x * t for x in g0]), 1)
        L.endre(o, ('SOLIDIFY', dict(thickness=.012, offset=0))); ob.append(o); f = ('#d3142c', GULL, '#d3142c', '#e8edff')
        for i, (u, r) in enumerate(kuler): j = u * (m - 1); p = V(P[int(j)]).lerp(V(P[min(m - 1, int(j) + 1)]), j % 1) + V((0, -lengde * .5, -.05)); ob += [Q(p, r, f[i % 4], 1.12 if i % 4 != 1 else 1, seg=16), R_(p + V((0, 0, r * .9)), p + V((0, 0, r * 1.2)), r * .3, r * .26, GULL, 8)]
        return ob
    P = [pol(math.pi + (i / 30 - .5) * 1.5, 4.80, -.12) for i in range(31)]; ferdig(granbar(P, 9, .50, [((i + .5) / 9, .13 + .05 * (i % 2)) for i in range(9)]), 'bar')

    # --- Beslaget på toppen, der tunga sitter, og selve lærtunga: 1 lang, henger ned fra origo ---
    sk = [(-.40, .30), (-.22, .42), (0, .50), (.22, .42), (.40, .30), (.36, -.02), (.24, -.22), (0, -.34), (-.24, -.22), (-.36, -.02)]
    R = [plate(sk, .16, LAKK, 1.12, .035, 3), flytt(plate([(x * .8, z * .8 + .015) for x, z in sk], .1, GULL, 1, .03, 3), (0, -.08, 0)), *[flytt(R_((0, 0, 0), (0, -.06, 0), .055, .045, GULL, 10), (x, -.12, z)) for x, z in ((-.24, .25), (.24, .25), (0, -.2))], stopt([stjerne((0, -.13, .12), .17, '#ffffff', .08)], .012, 260, LAKK, 2, glod=1.12), R_((-.2, -.17, -.05), (.2, -.17, -.05), .06, .06, GULL, 12), *[Q((s * .22, -.17, -.05), .075, GULL, seg=12) for s in (-1, 1)]]
    L.mal(R[0], LAKK, 1.12); ferdig(R, 'beslag')
    nl = 18; bred = lambda u: .27 - .075 * u if u < .80 else (.27 - .06) * math.sqrt(max(.03, 1 - ((u - .80) / .20) ** 2 * .97))
    ve = [(s * bred(j / nl), y, -j / nl) for j in range(nl + 1) for s, y in ((-1, -.03), (-.6, -.07), (0, -.085), (.6, -.07), (1, -.03), (1, .03), (-1, .03))]; w = 7; fa = [(j * w + k, j * w + (k + 1) % w, (j + 1) * w + (k + 1) % w, (j + 1) * w + k) for j in range(nl) for k in range(w)] + [tuple(range(w))[::-1], tuple(nl * w + k for k in range(w))]
    la = L.objekt('t', ve, fa, '#f2dcb4'); bm = L.bmesh.new(); bm.from_mesh(la.data); L.bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(la.data); bm.free(); g_, k_ = L.lin(GULL), L.lin('#f6e3bf')
    L.mal(la, '#f2dcb4', f=lambda co, c: list(g_) if co.z < -.74 else [q * (.62 + .38 * (abs(co.x) < bred(-co.z) * .75) + .10 * noise.noise(co * 11)) for q in k_]); R = [la]
    for s in (-1, 1):
        for q in range(8): z = -.13 - q * .074; R.append(R_((s * (bred(-z) - .055), -.066, z), (s * (bred(-z) - .058), -.066, z - .044), .012, .012, '#c4152c', 5))
    R.append(flytt(R_((0, 0, 0), (0, -.03, 0), .055, .045, GULL, 10), (0, -.085, -.66))); R += [flytt(R_((0, 0, 0), (0, -.03, 0), .045, .036, GULL, 10), (x, -.07, -.05)) for x in (-.15, .15)]; ferdig(R, 'tunge')

    # --- Sokkelen: skap i tre med røde filtfelt og messingrammer, og to armer som holder ringen ---
    def fylling(x, z, b, h, y): return [K((x, y, z), (b, .1, h), FILT, fas=.03), *[bane([(x - b / 2, y - .05, z - h / 2), (x + b / 2, y - .05, z - h / 2), (x + b / 2, y - .05, z + h / 2), (x - b / 2, y - .05, z + h / 2)], .035, GULL, 6, lukk=True)], stjerne((x, y - .06, z), h * .3, GULL, .06)]
    def bjelke(p, s, f=TRE, fas=.06, k=.2): o = L.endre(K(p, s, f, fas=0), ('SUBSURF', dict(levels=3, subdivision_type='SIMPLE')), ('BEVEL', dict(width=fas, segments=2, limit_method='ANGLE'))); return tre(o, f, k, (.7, 5, 5))
    R = [bjelke((0, .1, .16), (12.2, 4.2, .32)), bjelke((0, .25, .46), (11.4, 3.5, .30)), bjelke((0, .4, 1.05), (10.6, 2.9, .9), MORK), bjelke((0, .35, 1.60), (11.3, 3.3, .24)), K((0, .32, 1.735), (10.9, 3.0, .05), FILT, fas=.02)]
    for i in range(5): R += fylling((i - 2) * 2.04, 1.05, 1.62, .56, -1.06)
    for z, b, d in ((.33, 12.24, -2.0), (1.6, 11.34, -1.30)): R.append(R_((-b / 2, d, z), (b / 2, d, z), .035, .035, GULL, 8))
    for s in (-1, 1):  # armene følger ringen oppover
        P = [pol(math.pi - s * (.42 + .062 * i), 4.98 + .05 * math.sin(i / 14 * math.pi), .1) for i in range(15)]; P = [V((p.x, p.y, p.z + 4.65 + 1.72)) for p in P]; arm = skal(bane(P, lambda u: .26 - .10 * u, TRE, 10), 1, 1.7, 1); R.append(tre(arm, TRE, .2)); p = P[-1]; R += [skal(Q(p, .25, GULL, seg=16), 1, 1, 1), K((P[7].x, -.05, P[7].z), (.62, .8, .16), GULL, r=s * .75, akse='Y', fas=.04)]
    ferdig(R, 'sokkel')

    # --- Klossen hver spiller står på: 1,9 bred, 1,7 dyp, 1,15 høy ---
    R = [L.endre(K((0, 0, .57), (1.88, 1.68, 1.14), TRE, fas=0), ('BEVEL', dict(width=.07, segments=2)))]; tre(R[0], TRE, .2, (1, 4, 6)); R += [K((0, 0, 1.13), (1.76, 1.56, .06), FILT, fas=.02)] + fylling(0, .55, 1.36, .66, -.82) + [R_((-.9, -.83, 1.07), (.9, -.83, 1.07), .035, .035, GULL, 6), R_((-.9, -.83, .07), (.9, -.83, .07), .035, .035, GULL, 6)]; ferdig(R, 'kloss')

    # --- Sjetongen folk står på og som tårnene bygges av: radius 0,86, 0,24 tykk. Lys grå med hvite striper, så spillet farger den ---
    n = 24; prof = [(.80, 0), (.86, .035), (.86, .205), (.80, .24), (.60, .24), (.58, .22), (0, .22)]
    o = drei(prof, '#ffffff', n); c = o.data.color_attributes['Col'].data
    for i in range(len(o.data.vertices)): j, k = divmod(i, n); w_ = k % 4 < 2 and k % 8 < 4 and j < 5; c[i].color = (*([1, 1, 1] if w_ else [.5 if j < 4 else .62 if j == 4 else .42 if j == 5 else .5] * 3), 1)
    ferdig([o, stjerne((0, 0, .222), .42, '#ffffff', .05, akse='Z')], 'brikke')
    # Den lille sjetongen til innsatsen: radius 0,3, 0,11 tykk
    n = 16; o = drei([(0, 0), (.27, 0), (.3, .02), (.3, .09), (.27, .11), (.2, .11), (.19, .1), (0, .1)], '#ffffff', n); c = o.data.color_attributes['Col'].data
    for i in range(len(o.data.vertices)): j, k = divmod(i, n); c[i].color = (*([1, 1, 1] if k % 4 == 0 and 0 < j < 6 else [.55 if j < 6 else .42] * 3), 1)
    ferdig([o], 'sjetong')

    # --- Teppene: nattblå fløyel med gullstjerner bak, røde sidetepper med snor, og en kappe med frynser øverst ---
    def fold(x): return math.sin(x * 4.6 + 1.3 * math.sin(x * .9)) + .35 * math.sin(x * 9.7 + 2)
    def vev(nx, ny, f, farge, dyp):  # f(u, v) gir punkt og fold (-1 til 1)
        ve, kol = [], []; c0 = L.lin(farge)
        for j in range(ny + 1):
            for i in range(nx + 1): p, d = f(i / nx, j / ny); ve.append(p); k = dyp + (1 - dyp) * (.5 + .5 * d) ** 1.5; kol.append([q * k for q in c0])
        o = L.objekt('v', ve, [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(ny) for i in range(nx)], farge); c = o.data.color_attributes['Col'].data
        for i, q in enumerate(kol): c[i].color = (*q, 1)
        return o
    def bak(u, v): x = (u - .5) * 34; d = fold(x) / 1.35; return V((x, -d * .34 * (.7 + .3 * (1 - v)), v * 16)), d
    R = [vev(300, 8, bak, '#2a3f9e', .18)]
    for i in range(64):
        x, z = random.uniform(-15, 15), random.uniform(2, 14);
        if abs(x) < 4.4 and z < 11: continue
        R.append(stjerne((x, -.42 - fold(x) / 1.35 * .3, z), random.choice((.10, .13, .2)), GULL, .04, rot=random.random()))
    ferdig(R, 'teppe')
    def side(u, v):
        z = v * 15.4; t = abs(v - .36) / .36 if v < .36 else (v - .36) / .64; w = .75 + (1.9 * t ** 1.5 if v < .36 else 3.6 * t ** .8); x = 3.2 - w * (1 - u) * 1.0 - (.0 if v < .36 else 0); d = math.sin(u * 34 + math.sin(v * 5) * .6); return V((x, -d * (.10 + .12 * min(1, w / 3)) - .3 * (1 - t) ** 2 * math.sin(u * math.pi), z)), d
    o = vev(72, 22, side, '#c01830', .16); P = [(3.2 - .75 * (1 - i / 8), -.30 - .16 * math.sin(i / 8 * math.pi), 5.55 + .25 * (i / 8 - .5) ** 2) for i in range(9)]; q = V((2.5, -.46, 5.4))
    ferdig([o, bane(P, .09, GULL, 8), bane([q, q + V((-.05, -.1, -.35)), q + V((-.03, -.05, -.7))], .05, GULL, 6), Q(q + V((-.03, -.05, -.78)), .14, GULL, seg=10), drei([(0, 0), (.10, 0), (.21, -.75), (.17, -.78), (0, -.74)], '#e0a227', 14, f=lambda k, j: 1 + .12 * (k % 2) * (j > 1))], 'sideteppe'); flytt_ = ut[-1]
    # kvasten på snora
    # --- Kappa ---
    R = []
    for s in range(6):
        x0 = (s - 3) * 4.6
        def buet(u, v, x0=x0): d = math.sin(v * 17); h = 2.5 * (v ** .9) * math.sin(u * math.pi) ** .62 + .55 * v; return V((x0 + u * 4.6 + .1 * math.sin(v * 9) * math.cos(u * math.pi), -.25 * math.sin(u * math.pi) * (.6 + .4 * v) - d * .08, -h)), d
        R.append(vev(16, 18, buet, '#c01830', .2)); P = [buet(i / 20, 1)[0] + V((0, -.06, -.04)) for i in range(21)]; R.append(bane(P, .07, GULL, 6))
        for i in range(1, 20): p = P[i]; R.append(R_(p, p + V((0, 0, -.34)), .05, .075, '#e0a227', 4))
        R += [Q((x0, -.2, -.35), .22, GULL, seg=12), drei([(0, 0), (.13, -.1), (.12, -.2), (.26, -1.0), (.22, -1.04), (0, -1.0)], '#e0a227', 12, f=lambda k, j: 1 + .12 * (k % 2) * (j > 2))]; flytt(R[-1], (x0, -.2, -.5))
    ferdig(R, 'kappe')

    # --- Juletreet i salen: fem skjørt i grønn filt med bølgete kant, snø brettet over kanten, kuler, gulllenke og lys. 5,6 høyt ---
    R = [R_((0, 0, 0), (0, 0, 1.0), .22, .18, MORK, 10)]; gr = L.lin('#1f8a52'); n = 44
    for j, (z, r, h) in enumerate(((.80, 1.75, 1.6), (1.70, 1.45, 1.42), (2.52, 1.14, 1.28), (3.28, .84, 1.12), (3.96, .54, 1.02))):
        b = 11 - j; bol = lambda k, b=b, j=j: math.cos(k / n * math.tau * b + j * 1.7)
        def skjort(P, farge, vekt, fall, ujevn=0):
            o = drei([(a, z + q) for a, q in P], farge, n, f=lambda k, i: 1 + .075 * bol(k) * vekt[i] + ujevn * math.sin(k * 1.9 + j) * (1 - vekt[i]))
            for i, v in enumerate(o.data.vertices): ring, k = divmod(i, n); v.co.z -= (.11 * r * (bol(k) + 1)) * fall[ring]
            return o
        o = skjort([(0, h), (r * .20, h * .70), (r * .52, h * .34), (r * .82, h * .10), (r, -.02), (r * .95, -.12), (r * .4, .06)], '#1f8a52', (0, 0, .2, .6, 1, 1, 0), (0, 0, .1, .5, 1, 1, 0))
        L.mal(o, '#1f8a52', f=lambda co, c, z=z, h=h, r=r: [q * (.42 + .70 * min(1, math.hypot(co.x, co.y) / r) ** 1.3) * (1 + .22 * noise.noise(co * 5)) for q in gr]); R.append(o)
        R.append(skjort([(r * .70, h * .17 + .05), (r * .84, h * .085 + .085), (r * .99, .035), (r * 1.045, -.05), (r * 1.01, -.125), (r * .93, -.12)], '#eaf0ff', (.2, .6, 1, 1, 1, 1), (.2, .5, 1, 1, 1, 1), .05))
        for k in range(b): a = (k + .5) / b * math.tau - j * 1.7 / b; rr = r * .99; R += [Q((math.cos(a) * rr, math.sin(a) * rr, z - .20), .125 + .03 * r / 1.75, ('#d3142c', GULL, '#2a6fe0')[(k + j) % 3], 1.12 if (k + j) % 3 != 1 else 1, seg=9)]
        for k in range(b): a = (k + .15) / b * math.tau; rr = r * .60; R.append(Q((math.cos(a) * rr, math.sin(a) * rr, z + h * .27), .058, ('#ffcf70', '#ffcf70', '#ff8a6a')[k % 3], 1.9, seg=5))
        R.append(bane([(math.cos(a) * r * (.42 + .1 * math.sin(a * b)), math.sin(a) * r * (.42 + .1 * math.sin(a * b)), z + h * (.45 - .08 * math.sin(a * b))) for a in [q / 26 * math.tau for q in range(26)]], .026, GULL, 5, lukk=True))
    R.append(flytt(stopt([stjerne((0, 0, 0), .5, GULL, .16)], .03, 400, GULL, 2), (0, 0, 5.35))); ferdig(R, 'tre')

    # --- Gavene ved siden av ---
    R = []
    for x, y, s, h, f, b, r in ((0, 0, 1.3, 1.0, '#1f5fbf', GULL, .2), (1.25, -.35, .95, .8, '#1d8a5b', '#efe3cf', -.3), (.25, -.05, .85, .7, '#c3162e', GULL, .5), (-1.05, -.35, .8, .95, '#7a3fb5', GULL, -.15)):
        z = 1.0 if (x, y) == (.25, -.05) else 0; g = [L.endre(K((0, 0, h / 2), (s, s, h), f, fas=0), ('BEVEL', dict(width=.05, segments=2))), L.endre(K((0, 0, h - .08), (s + .08, s + .08, .2), f, fas=0), ('BEVEL', dict(width=.04, segments=2))), K((0, 0, h / 2), (.2, s + .1, h + .06), b, fas=.01), K((0, 0, h / 2), (s + .1, .2, h + .06), b, fas=.01)]; L.mal(g[0], f); L.mal(g[1], f)
        for q in (-1, 1): g.append(skal(bane([(0, 0, h), (q * .16, 0, h + .2), (q * .36, 0, h + .26), (q * .44, 0, h + .12), (q * .26, 0, h + .04), (0, 0, h)], .055, b, 6), 1, 1.8, 1))
        g.append(Q((0, 0, h + .07), .1, b, seg=10)); R += [flytt(q, (x, y, z), r) for q in g]
    ferdig(R, 'gaver')

    # --- Tyven: maske med origo midt mellom øynene, og sekken ---
    n = 26; ve = []
    for j, z in enumerate((-.13, -.09, .09, .13)):
        for i in range(n + 1): a = (i / n - .5) * 2.7; u_ = .43 if j in (0, 3) else .455; ve.append((math.sin(a) * u_, -math.cos(a) * u_ * .98, z * (1 + .35 * math.cos(a * 3) * (abs(a) < 1))))
    fa = [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(3) for i in range(n) if not (j == 1 and min(abs((i + .5) / n - .5 - s * .122) for s in (-1, 1)) < .052)]
    o = L.objekt('m', ve, fa, '#15101f'); L.endre(o, ('SOLIDIFY', dict(thickness=.035, offset=0))); L.mal(o, '#1a1428')
    ferdig([o, Q((0, .42, 0), .09, '#1a1428', seg=8)] + [bane([(0, .43, 0), (s * .12, .56, -.06), (s * .16, .62, -.26)], lambda u: .05 + .03 * u, '#1a1428', 6) for s in (-1, 1)] + [bane([(s * .42, .02, 0), (s * .34, .28, 0), (0, .43, 0)], .05, '#1a1428', 6) for s in (-1, 1)], 'maske')
    m = 26; s = drei([(0, 0), (.62, .02), (.86, .2), (.92, .52), (.82, .86), (.56, 1.12), (.32, 1.26), (.3, 1.34), (.44, 1.46), (.58, 1.62), (.5, 1.66), (.3, 1.5), (0, 1.46)], '#b07a3c', m, f=lambda k, j: 1 + (.04 * math.sin(k / m * math.tau * 5 + j) if 0 < j < 6 else .1 * math.sin(k / m * math.tau * 8) if j > 7 else .05 * math.sin(k / m * math.tau * 9)))
    L.mal(s, '#b07a3c', f=lambda co, c: [q * (.8 + .3 * noise.noise(co * 4) + .25 * (co.z > 1.4)) for q in c]); ferdig([s, L.ring((0, 0, 1.3), .33, .075, LAKK, akse='Z', n=22, k=7), flytt(stopt([stjerne((0, 0, 0), .36, GULL, .14)], .025, 300, GULL, 2), (0, -.88, .55), .1, 'X')], 'sekk')

    for o in ut: o.hide_render = True
    stor = {'hjul_sokkel': .9, 'hjul_teppe': .8, 'hjul_sideteppe': .6, 'hjul_kappe': .6, 'hjul_tre': .7, 'hjul_kloss': .5, 'hjul_ring': .4, 'hjul_kant': .3, 'hjul_felt': .25, 'hjul_bar': .4}
    for o in ut:
        if o.name in ('hjul_paere',): continue
        o.hide_render = False; L.ao([o], stor.get(o.name, .3), .8, samples=20); o.hide_render = True
    return ut
