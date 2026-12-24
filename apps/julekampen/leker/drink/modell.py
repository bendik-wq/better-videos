"""Vinterbaren i «Drinkmesteren»: disken og hylla i moduler på fire meter, åtte flaskeformer, seks glass med hver sin væskekropp, is, pynt, shaker,
krakk, lampe, neonramme og sokkelen til kveldens beste drink. x er mot høyre, z er opp, og alt vender fram mot -y.
Flaskene: rent rødt er væske, rent grønt er etikett og rent blått er kork. Fargene byttes ut for hver flaske i scene.js."""
import math, random, bmesh, bpy
from mathutils import Vector, Matrix, noise
import numpy as np

def bygg(L):
    random.seed(7); K, R_, Q, S, V3 = L.kasse, L.ror, L.kule, L.slaa, Vector; TAU = math.tau; A = []; BAK = {}
    GULL, SNO, TRE, TRE2, TRE3, ROD, GRONN, IS, KREM = '#ffc93c', '#f4f8ff', '#6e3418', '#8d4a24', '#4a2213', '#b3142c', '#1d7a50', '#bfe4ff', '#fff0d2'

    # ---------------- Verktøy
    def ferdig(D, navn, ao=None):
        o = S(D, 'drink_' + navn); A.append(o)
        if ao: BAK[o.name] = ao
        return o
    def kurve(P, n=5):
        P = [V3(p) for p in P]; ut = []
        for i in range(len(P) - 1):
            a, b, c, d = P[max(0, i - 1)], P[i], P[i + 1], P[min(len(P) - 1, i + 2)]
            for k in range(n): t = k / n; ut.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
        return ut + [P[-1]]
    def slange(P, r, farge, n=7, glod=1, f=None):
        P = [V3(p) for p in P]; V, F, m = [], [], len(P)
        for i, p in enumerate(P):
            q = (P[min(m - 1, i + 1)] - P[max(0, i - 1)]).to_track_quat('Z', 'Y'); rr = r(i / (m - 1)) if callable(r) else r
            V += [p + q @ V3((math.cos(k / n * TAU) * rr, math.sin(k / n * TAU) * rr, 0)) for k in range(n)]
        for i in range(m - 1): F += [(i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k) for k in range(n)]
        F += [tuple(range(n))[::-1], tuple((m - 1) * n + k for k in range(n))]; o = L.objekt('s', V, F, farge, glod)
        if f:
            a = o.data.color_attributes['Col'].data
            for i in range(m):
                for k in range(n): a[i * n + k].color = (*f(i / (m - 1), k), a[i * n + k].color[3])
        return o
    def flytt(obs, p=(0, 0, 0), r=0, akse='Z', s=1):
        for o in obs: o.data.transform(Matrix.Translation(p) @ Matrix.Rotation(r, 4, akse) @ Matrix.Scale(s, 4))
        return obs
    def myke(o): o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); return o
    def boks(p, s, farge, r=0, fas=.05, seg=2, akse='Z', glod=1):
        o = K(p, s, farge, r, glod, 0, akse); L.endre(o, ('BEVEL', dict(width=fas, segments=seg))); myke(o); L.endre(o, ('WEIGHTED_NORMAL', dict(keep_sharp=False))); return L.mal(o, farge, glod)
    def rett(o):  # like punkter slås sammen, og alle flater vender utover
        bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.0004); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); return myke(o)
    def drei(P, farge, n=20, glod=1, f=None, p=(0, 0, 0)):  # dreid form av (radius, høyde). f(vinkel, høyde) gjør den ujevn
        ve = [(math.cos(k / n * TAU) * r * (f(k / n * TAU, z) if f else 1) + p[0], math.sin(k / n * TAU) * r * (f(k / n * TAU, z) if f else 1) + p[1], z + p[2]) for r, z in P for k in range(n)]
        o = L.objekt('d', ve, [(j * n + k, j * n + (k + 1) % n, (j + 1) * n + (k + 1) % n, (j + 1) * n + k) for j in range(len(P) - 1) for k in range(n)]); rett(o); return L.mal(o, farge, glod)
    def skarpt(o, grader=38): L.endre(o, ('EDGE_SPLIT', dict(split_angle=math.radians(grader)))); return o
    def profil(P, x0, x1, farge, n=1, glod=1):  # et snitt (y, z) trukket langs x. Endene er åpne, for modulene står tett i tett
        m = len(P); V = [(x0 + (x1 - x0) * i / n, y, z) for i in range(n + 1) for y, z in P]; o = L.objekt('p', V, [(i * m + k, (i + 1) * m + k, (i + 1) * m + (k + 1) % m, i * m + (k + 1) % m) for i in range(n) for k in range(m)])
        my, mz = sum(q[0] for q in P) / m, sum(q[1] for q in P) / m; bm = bmesh.new(); bm.from_mesh(o.data); bm.faces.ensure_lookup_table(); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); f = bm.faces[0]; c = f.calc_center_median()
        if (c.y - my) * f.normal.y + (c.z - mz) * f.normal.z < 0: bmesh.ops.reverse_faces(bm, faces=bm.faces)
        bm.to_mesh(o.data); bm.free(); myke(o); skarpt(o); return L.mal(o, farge, glod)
    def rose(p, r, farge=GULL, n=8, tykk=.03, inn=.5):  # spiss stjerne i relieff, vendt mot -y
        ve = [(p[0], p[1] - tykk, p[2])] + [(p[0] + math.sin(q * math.pi / n) * r * (1 if q % 2 == 0 else inn), p[1], p[2] + math.cos(q * math.pi / n) * r * (1 if q % 2 == 0 else inn)) for q in range(n * 2)]
        o = L.objekt('st', ve, [(0, 1 + (q + 1) % (n * 2), 1 + q) for q in range(n * 2)], farge, glatt=False); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        if bm.faces[:][0].normal.y > 0: bmesh.ops.reverse_faces(bm, faces=bm.faces)
        bm.to_mesh(o.data); bm.free(); return L.mal(o, farge)
    def paere(p, r=.05, farge='#ffcf7a', glod=3.2, seg=7): return Q(p, r, farge, glod=glod, seg=seg)
    def girlander(P, tykk=.085, lys=2, n=6):  # granbar med lys og bær langs en linje
        P = kurve(P, n); D = [slange(P, lambda u: tykk * (1 + .3 * math.sin(u * len(P) * 5)), '#1d7a50', 7, f=lambda u, k: L.lin('#2b9b67' if (k + int(u * len(P))) % 3 == 0 else '#155e3d'))]
        for i in range(1, len(P) - 1, lys): D.append(paere(P[i] + V3((0, -tykk * 1.1, -.02)), .042, ['#ffcf7a', '#ff9a4a', '#ffe0a0'][i % 3], 3.3, 6))
        for i in range(2, len(P) - 1, 4): D.append(Q(P[i] + V3((.03, -tykk, .03)), .045, '#e0263a', seg=6, glod=1.2))
        return D
    def istapp(x, y, z, l, r): return R_((x, y, z), (x, y, z - l), r, .006, '#cfe9ff', 6)

    # ---------------- Bardisken. Plata, det utskårne treet og isblokkene er hver sin ting, for de er av hvert sitt stoff
    ferdig([profil([(-.98, .85), (-1.05, .875), (-1.08, .925), (-1.05, .975), (-.98, 1.0), (.8, 1.0), (.82, .98), (.82, .85)], -2, 2, TRE2, 4)], 'plate')
    D = [K((0, .05, .44), (4, 1.3, .82), TRE3, fas=0), boks((0, -.72, .775), (4.04, .24, .15), TRE, fas=.03), boks((0, -.74, .085), (4.04, .34, .17), TRE, fas=.04), R_((-2, -.86, .835), (2, -.86, .835), .028, .028, GULL, 8), R_((-2, -.915, .16), (2, -.915, .16), .022, .022, GULL, 7)]
    for x, b in ((-2, .46), (0, .3)):
        D += [boks((x, -.78, .44), (b, .3, .58), TRE2, fas=.045), boks((x, -.93, .44), (b * .62, .05, .42), TRE, fas=.02), rose((x, -.955, .44), b * .27, GULL, 8, .035)]
        D += [boks((x, -.8, .72), (b + .07, .34, .055), GULL, fas=.02), boks((x, -.8, .17), (b + .07, .34, .055), GULL, fas=.02)]
    D += [R_((-2, -1.22, .24), (2, -1.22, .24), .05, .05, GULL, 10)] + [slange(kurve([(x, -.86, .1), (x, -1.12, .09), (x, -1.22, .22)], 4), .032, GULL, 7) for x in (-1, 1)] + [Q((x, -1.22, .24), .078, GULL, seg=9) for x in (-1, 1)]
    ferdig(D, 'disk', (.35, .8))
    # Isblokkene: hver blokk har slipte kanter og et snøkrystall som er skåret ut
    def krystall(p, r, t=.024):
        D = []
        for k in range(6):
            a = k / 6 * TAU; d = V3((math.sin(a), 0, math.cos(a))); P = V3(p); D.append(R_(P, P + d * r, t, t * .55, SNO, 5))
            for u, l in ((.45, .34), (.72, .24)):
                for s in (-1, 1): e = V3((math.sin(a + s * .95), 0, math.cos(a + s * .95))); D.append(R_(P + d * r * u, P + d * r * u + e * r * l, t * .75, t * .4, SNO, 4))
        return D
    D = []
    for x in (-1, 1): D += [boks((x, -.735, .445), (1.6, .2, .52), IS, fas=.075, seg=3)] + krystall((x, -.845, .445), .2) + krystall((x - .5, -.845, .5), .1, .015) + krystall((x + .5, -.845, .39), .1, .015)
    ferdig(D, 'isblokk')

    # ---------------- Hylla bak baren
    D = [boks((0, .12, .62), (4.02, .72, 1.24), TRE3, fas=.02)]
    for x in (-1.35, -.45, .45, 1.35): D += [boks((x, -.26, .66), (.8, .06, .86), TRE, fas=.03), boks((x, -.3, .66), (.56, .05, .6), TRE2, fas=.03), Q((x + .3, -.36, .74), .045, GULL, seg=8)]
    for z in (1.3, 2.58, 3.86): D += [boks((0, 0, z), (3.72, .94, .13), TRE2, fas=.035), R_((-1.84, -.475, z), (1.84, -.475, z), .026, .026, GULL, 7)]
    for x in (-2,): # stolpen midt på skjøten: treramme bak og isen foran
        D += [boks((x, .06, 2.75), (.4, .84, 5.4), TRE, fas=.05), boks((x, -.5, .3), (.66, .52, .6), TRE2, fas=.05), boks((x, -.5, .64), (.74, .6, .1), GULL, fas=.03), boks((x, -.5, 4.92), (.74, .6, .1), GULL, fas=.03), boks((x, -.46, 5.1), (.66, .52, .3), TRE2, fas=.05), rose((x, -.73, 5.1), .14, GULL, 8, .04), rose((x, -.77, .3), .16, GULL, 8, .04)]
    bue = [(-1.8 + 3.6 * k / 16, -.34, 4.86 + .36 * math.sin(math.pi * k / 16) ** .8) for k in range(17)]
    D += [slange(bue, .07, TRE2, 7), slange([(x, y - .07, z - .03) for x, y, z in bue], .024, GULL, 6)]
    ferdig(D, 'hylle', (.5, .8))
    # Veggen bak flaskene lyser varmt fra en lyslist nederst i hvert rom
    V, F, C = [], [], []; nx, nz = 10, 5
    for z0, z1 in ((1.36, 2.52), (2.64, 3.80), (3.92, 5.3)):
        n0 = len(V)
        for j in range(nz + 1):
            for i in range(nx + 1):
                u, v = i / nx * 2 - 1, j / nz; V.append((u * 1.82, .4, z0 + (z1 - z0) * v)); l = math.exp(-v * 1.5) * (1 - .45 * abs(u) ** 3); c = np.array(L.lin('#ff9a36')) * l + np.array(L.lin('#5a160c')) * (1 - l) * .8; C.append((*c, 1 - (.12 + .52 * l) / 3))
        F += [(n0 + j * (nx + 1) + i, n0 + j * (nx + 1) + i + 1, n0 + (j + 1) * (nx + 1) + i + 1, n0 + (j + 1) * (nx + 1) + i) for j in range(nz) for i in range(nx)]
    o = L.objekt('v', V, F, '#ffffff'); o.data.color_attributes['Col'].data.foreach_set('color', np.array(C, np.float32).ravel()); ferdig([o], 'vegg')
    # Issøylene: vridd som sukkerstenger, med lys inni
    n = 16; V = [(math.cos(k / n * TAU + z * .8) * r, math.sin(k / n * TAU + z * .8) * r, .68 + z) for z in [q / 14 * 4.2 for q in range(15)] for k in range(n) for r in [(.235 if k % 2 else .19) * (1 + .12 * math.cos(z / 4.2 * TAU))]]
    o = L.objekt('s', V, [(j * n + k, j * n + (k + 1) % n, (j + 1) * n + (k + 1) % n, (j + 1) * n + k) for j in range(14) for k in range(n)], IS); rett(o); L.mal(o, IS); ferdig(flytt([o], (0, 0, 0)), 'soyle')
    # Gesimsen med snø, istapper og granbar
    D = [boks((0, .02, 5.42), (4.04, 1.0, .2), TRE, fas=.03), boks((0, -.03, 5.62), (4.04, 1.16, .2), TRE2, fas=.05), R_((-2, -.63, 5.53), (2, -.63, 5.53), .032, .032, GULL, 7)] + [boks((-1.8 + k * .4, -.5, 5.34), (.16, .12, .14), TRE2, fas=.02) for k in range(10)]
    D += girlander([(-2, -.6, 5.3), (-1.2, -.72, 4.98), (-.35, -.68, 5.2), (0, -.66, 5.32), (.35, -.68, 5.2), (1.2, -.72, 4.98), (2, -.6, 5.3)], .1) + flytt(L.sloyfe(0, 0, 0, .52, ROD), (0, -.74, 5.3), math.pi / 2, 'X')
    sno = L.snolag([K((x, -.02, 5.78), (.62, 1.2 + .12 * math.sin(x * 5), .22 + .07 * math.sin(x * 3.1)), '#fff', fas=0) for x in np.arange(-2, 2.01, .5)], .3, .16, 520, .06); D.append(sno)
    for k in range(9): x = -1.85 + k * .46 + random.uniform(-.1, .1); D.append(istapp(x, -.58, 5.52, random.uniform(.12, .34), .035))
    ferdig(D, 'gesims', (.4, .75))

    # ---------------- Flaskene. Etiketten er et eget skall, så kanten blir skarp
    ROS, ETI, KOR = '#ff0000', '#00ff00', '#0000ff'
    def flaske(nr, P, etikett, kork, n=16, f=None, ekstra=()):
        z0, z1, r = etikett; D = [drei(P, ROS, n, f=f), skarpt(drei([(r, z0), (r + .006, z0 + .008), (r + .006, z1 - .008), (r, z1)], ETI, n, f=f)), skarpt(drei(kork, KOR, 12))]; ferdig(D + list(ekstra), f'flaske{nr}')
    kant = lambda a, z: (abs(math.cos(a)) ** 5 + abs(math.sin(a)) ** 5) ** -.2 * (1 if z < .5 else 1 / ((abs(math.cos(a)) ** 5 + abs(math.sin(a)) ** 5) ** -.2) ** min(1, (z - .5) * 9))
    flaske(0, [(0, 0), (.145, 0), (.162, .02), (.162, .62), (.15, .69), (.078, .79), (.062, .84), (.062, .95), (0, .95)], (.15, .46, .163), [(.066, .92), (.078, .93), (.078, 1.06), (.066, 1.08), (0, 1.08)])
    flaske(1, [(0, 0), (.19, 0), (.21, .02), (.21, .47), (.19, .545), (.085, .6), (.068, .64), (.068, .72), (0, .72)], (.12, .39, .211), [(.07, .7), (.105, .72), (.115, .77), (.105, .83), (.07, .86), (0, .87)], 20, kant)
    flaske(2, [(0, 0), (.12, 0), (.19, .04), (.235, .16), (.22, .29), (.15, .4), (.08, .48), (.055, .56), (.05, .84), (0, .84)], (.1, .25, .232), [(.055, .82), (.07, .83), (.07, .9), (.05, .93), (.075, .98), (.05, 1.03), (0, 1.04)])
    flaske(3, [(0, 0), (.115, 0), (.13, .02), (.13, .31), (.115, .37), (.06, .48), (.052, .52), (.052, .6), (0, .6)], (.09, .27, .131), [(.06, .575), (.076, .585), (.076, .625), (.06, .65), (0, .655)], 14)
    flaske(4, [(0, 0), (.15, 0), (.168, .02), (.168, .56), (.152, .65), (.07, .76), (.06, .8), (.06, 1.0), (0, 1.0)], (.13, .42, .169), [(.066, .84), (.07, .85), (.066, 1.02), (.074, 1.03), (.074, 1.07), (0, 1.075)])
    flaske(5, [(0, 0), (.17, 0), (.2, .03), (.215, .15), (.195, .34), (.13, .48), (.112, .55), (.14, .66), (.13, .665), (.1, .56), (0, .56)], (.11, .28, .212), [(.12, .5), (.13, .5), (.13, .53), (.12, .53)], 16, None, [slange(kurve([(.118, 0, .58), (.24, 0, .58), (.29, 0, .44), (.255, 0, .28), (.19, 0, .22)], 4), .022, ROS, 6)])
    flaske(6, [(0, 0), (.15, 0), (.172, .02), (.172, .36), (.15, .45), (.098, .54), (.092, .6), (0, .6)], (.1, .3, .173), [(.1, .58), (.118, .59), (.118, .65), (.1, .68), (0, .685)])
    flaske(7, [(0, 0), (.175, 0), (.195, .02), (.195, .31), (.175, .36), (0, .36)], (.07, .27, .196), [(.18, .345), (.2, .35), (.205, .44), (.18, .465), (.05, .475), (.05, .5), (.06, .53), (0, .55)])

    # ---------------- Glassene, med ekte tykkelse. Væskekroppen følger innsiden og er fylt til randen
    N = 40; G = '#eaf6ff'
    IN = {0: [(0, .60), (.045, .612), (.10, .665), (.535, 1.205)], 1: [(0, .115), (.24, .12), (.292, .15), (.302, .22), (.345, 1.31)], 2: [(0, .13), (.33, .135), (.392, .17), (.402, .24), (.435, .80)],
          3: [(0, .43), (.14, .44), (.30, .50), (.44, .62), (.51, .78), (.515, .94), (.47, 1.12), (.415, 1.31)], 4: [(0, .07), (.33, .075), (.37, .11), (.375, .84)], 5: [(0, .20), (.2, .215), (.29, .28), (.325, .40), (.34, 1.03)]}
    UT = {0: [(0, 0), (.33, 0), (.355, .015), (.345, .035), (.16, .06), (.065, .1), (.042, .17), (.04, .42), (.05, .52), (.085, .575), (.56, 1.185), (.572, 1.21), (.556, 1.226), (.538, 1.215)],
          1: [(0, 0), (.30, 0), (.335, .02), (.342, .06), (.345, .2), (.382, 1.3), (.38, 1.325), (.364, 1.334), (.348, 1.32)], 2: [(0, 0), (.38, 0), (.425, .02), (.435, .06), (.438, .2), (.472, .79), (.47, .815), (.454, .824), (.438, .81)],
          3: [(0, 0), (.31, 0), (.335, .014), (.325, .032), (.15, .055), (.06, .09), (.042, .15), (.04, .30), (.055, .37), (.16, .408), (.325, .475), (.47, .60), (.542, .77), (.547, .945), (.50, 1.13), (.443, 1.31), (.437, 1.326), (.426, 1.33), (.416, 1.32)],
          5: [(0, 0), (.25, 0), (.28, .015), (.27, .04), (.12, .07), (.10, .11), (.19, .16), (.31, .245), (.352, .38), (.368, 1.03), (.366, 1.05), (.354, 1.058), (.342, 1.045)]}
    slip = {2: lambda a, z: 1 - (.045 * (1 - abs(math.sin(a * 6))) ** 1.5 if .05 < z < .5 else 0), 1: lambda a, z: 1 - (.03 * (1 - abs(math.sin(a * 5))) ** 1.5 if .03 < z < .21 else 0)}
    def tett(P, maks=.16):  # flere ringer på lange, rette vegger
        ut = [P[0]]
        for a, b in zip(P, P[1:]): m = max(1, math.ceil(math.hypot(b[0] - a[0], b[1] - a[1]) / maks)); ut += [(a[0] + (b[0] - a[0]) * k / m, a[1] + (b[1] - a[1]) * k / m) for k in range(1, m + 1)]
        return ut
    for i in (0, 1, 2, 3, 5):
        f = slip.get(i); D = [drei(tett(UT[i], .45), G, N, f=f), drei(IN[i][::-1], G, N)]
        if i == 5: D.append(slange(kurve([(.35, 0, .92), (.50, 0, .95), (.60, 0, .80), (.585, 0, .58), (.49, 0, .44), (.345, 0, .46)], 5), lambda u: .036 + .01 * math.cos(u * TAU), G, 9))
        ferdig(D, f'glass{i}')
    for i in range(6):  # kroppen er litt mindre enn innsiden, og har mange ringer så lagene blir pene
        P = [(max(0, r - .012), z + .008) for r, z in IN[i]]; P[-1] = (P[-1][0], P[-1][1] - .05); ferdig([drei(tett(P, .3) + [(0, P[-1][1])], '#ffffff', N)], f'vaeske{i}')
    # Kobberkruset er hamret, og har et vindu med gullkant så man ser hva som er i
    KOB = '#e07a3c'; hamr = lambda a, z: 1 + .012 * math.sin(a * 13 + math.floor(z * 11) * 2.1) * math.sin(z * 34) * (1 if .08 < z < .78 else 0)
    krus = drei(tett([(0, 0), (.36, 0), (.40, .025), (.415, .09), (.415, .80), (.43, .83), (.43, .865), (.41, .88), (.385, .865), (.378, .84), (.372, .11), (.33, .07), (0, .065)], .07), KOB, 48, f=hamr)
    hull = L.objekt('h', [(math.cos(a) * .085, y, .45 + math.sin(a) * .085 + (.21 if math.sin(a) >= 0 else -.21)) for y in (-.6, -.2) for a in [(k + .5) / 16 * TAU for k in range(16)]], [tuple(range(16)), tuple(range(16, 32))[::-1]] + [(k, 16 + k, 16 + (k + 1) % 16, (k + 1) % 16) for k in range(16)]); rett(hull)
    L.endre(krus, ('BOOLEAN', dict(operation='DIFFERENCE', object=hull, solver='EXACT'))); bpy.data.objects.remove(hull); L.mal(krus, KOB); myke(krus); skarpt(krus, 50)
    ramme = slange([(math.cos(a) * .1, -math.sqrt(max(0, .42 ** 2 - (math.cos(a) * .1) ** 2)), .45 + math.sin(a) * .1 + (.21 if math.sin(a) >= 0 else -.21)) for a in [(k + .5) / 20 * TAU for k in range(20)] + [.5 / 20 * TAU]], .02, GULL, 6)
    ferdig([krus, ramme, slange(kurve([(.41, 0, .72), (.56, 0, .74), (.64, 0, .58), (.62, 0, .36), (.52, 0, .22), (.41, 0, .24)], 5), .042, KOB, 9)] + [Q((.42, 0, z), .06, GULL, seg=8) for z in (.72, .24)], 'glass4')

    # ---------------- Is og pynt. Pynten står med origo på kanten av glasset, +x peker ut av glasset
    o = boks((0, 0, 0), (.27, .27, .27), IS, fas=.05, seg=3); bul = [setattr(v, 'co', v.co * (1 - .06 * (1 - (max(abs(v.co.x), abs(v.co.y), abs(v.co.z)) and sorted((abs(v.co.x), abs(v.co.y), abs(v.co.z)))[1] / .135)))) for v in o.data.vertices]; ferdig([o], 'isbit')
    # 0 sitronskive
    def skive(r, t, skall, hvitt, kjott, n=8):
        D = [drei([(r - .02, -t / 2), (r, -t / 2 + .012), (r, t / 2 - .012), (r - .02, t / 2)], skall, 32, glod=1.1), drei([(0, -t / 2 + .002), (r - .018, -t / 2 + .002)], hvitt, 32), drei([(r - .018, t / 2 - .002), (0, t / 2 - .002)], hvitt, 32)]
        for k in range(n):
            a0, a1 = (k + .09) / n * TAU, (k + .91) / n * TAU
            for s in (-1, 1):
                m = 6; ri = .035; V = [(math.cos((a0 + a1) / 2) * ri, math.sin((a0 + a1) / 2) * ri, s * (t / 2 + .001))] + [(math.cos(a0 + (a1 - a0) * j / m) * (r - .045), math.sin(a0 + (a1 - a0) * j / m) * (r - .045), s * (t / 2 + .001)) for j in range(m + 1)] + [(math.cos((a0 + a1) / 2) * r * .55, math.sin((a0 + a1) / 2) * r * .55, s * (t / 2 + .016))]
                o = L.objekt('f', V, [(0, 1, m + 2), (0, m + 2, m + 1)] + [(1 + j, 2 + j, m + 2) for j in range(m)]); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
                if bm.faces[:][0].normal.z * s < 0: bmesh.ops.reverse_faces(bm, faces=bm.faces)
                bm.to_mesh(o.data); bm.free(); D.append(L.mal(myke(o), kjott, 1.13))
        return flytt(D, (0, 0, 0), math.pi / 2, 'X')
    ferdig(flytt(skive(.27, .055, '#ffb400', '#fff4cc', '#ffd21f'), (.03, 0, .13)), 'pynt0')
    # 1 kirsebær: ett inni, ett utenfor
    stilk = lambda P: slange(kurve(P, 4), .013, '#4d8a2c', 5)
    ferdig([Q((-.13, -.05, .09), .125, '#c4061f', glod=1.13, seg=18), Q((.15, -.07, .02), .125, '#d80a26', glod=1.13, seg=18), stilk([(-.13, -.05, .2), (-.08, -.03, .36), (.06, 0, .5)]), stilk([(.15, -.07, .13), (.14, -.04, .32), (.06, 0, .5)]), Q((.06, 0, .5), .028, '#6b4a22', seg=6)], 'pynt1')
    # 2 paraply
    D = []; n = 10
    for k in range(n):
        a0, a1 = k / n * TAU, (k + 1) / n * TAU; am = (a0 + a1) / 2; V = [(0, 0, .15)]
        for r, z in ((.13, .115), (.26, .055), (.36, -.03)): V += [(math.cos(a0) * r, math.sin(a0) * r, z), (math.cos(am) * r * .965, math.sin(am) * r * .965, z + .012), (math.cos(a1) * r, math.sin(a1) * r, z)]
        o = L.objekt('p', V, [(0, 1, 2), (0, 2, 3), (1, 4, 5, 2), (2, 5, 6, 3), (4, 7, 8, 5), (5, 8, 9, 6)], ['#ff3f7f', '#fff2dc'][k % 2]); L.endre(o, ('SOLIDIFY', dict(thickness=.012, offset=-1)),); D.append(L.mal(o, ['#ff3f7f', '#fff2dc'][k % 2]))
    D += [L.ring((0, 0, .128), .1, .008, '#ffc93c', akse='Z', n=20, k=4), R_((0, 0, -.95), (0, 0, .17), .014, .014, '#e0ad66', 6), Q((0, 0, .18), .028, '#ffc93c', seg=7)]
    ferdig(flytt(flytt(D, (0, 0, .5)), (.0, 0, 0), .42, 'Y'), 'pynt2')
    # 3 mynte
    D = []; r2 = random.Random(3)
    for k in range(11):
        l, b = (.30, .17) if k < 6 else (.21, .12); a = k * 2.4; opp = .35 + .11 * k if k < 6 else 1.05 + .1 * (k - 6); V = []
        for i in range(7):
            u = i / 6; w = b * math.sin(math.pi * min(1, u * .94 + .04)) ** .8 * .5; x = u * l; z = .10 * math.sin(u * 2.6) - .06 * u * u
            for v in (-1, -.5, 0, .5, 1): V.append((x + (.012 if abs(v) == 1 and i % 2 else 0), v * w, z + (.03 if v == 0 else 0) * -1 + abs(v) * .035 + .008 * math.sin(i * 3.1)))
        o = L.objekt('m', V, [(i * 5 + j, (i + 1) * 5 + j, (i + 1) * 5 + j + 1, i * 5 + j + 1) for i in range(6) for j in range(4)]); g = np.array(L.lin(['#3fb65c', '#2f9b4c', '#58c86a'][k % 3])); L.endre(o, ('SOLIDIFY', dict(thickness=.014, offset=0)),); L.mal(o, '#3fb65c', f=lambda co, c: g * (.72 + 1.6 * abs(co.y)) * (1 + .5 * co.x)); o.data.transform(Matrix.Translation((0, 0, .04 + .022 * k)) @ Matrix.Rotation(a, 4, 'Z') @ Matrix.Rotation(-opp, 4, 'Y')); D.append(myke(o))
    D.append(R_((-.03, 0, -.3), (0, 0, .2), .022, .018, '#3a8a45', 6)); ferdig(flytt(flytt(D, (0, 0, .0), .28, 'Y'), (-.10, 0, .02)), 'pynt3')
    # 4 sugerør med knekk
    P = kurve([(-.24, 0, -.62), (-.02, 0, .0), (.13, 0, .42), (.17, 0, .49), (.24, 0, .53), (.44, 0, .57)], 7); ferdig(L.stripet(P, .042, ['#e01f38', '#fff6ea'], 9, 12, 2) + [L.ring((P[-1][0], 0, P[-1][2]), .036, .008, '#fff6ea', akse='Z', n=12, k=4)], 'pynt4')
    # 5 kanelstang: barken er rullet inn fra begge sider
    def rull(s): return [(s * (.052 + .05 * (1 - t / 9.5) * math.cos(t) * 1.0), .0 + .05 * (1 - t / 9.5) * math.sin(t)) for t in np.linspace(0, 7.2, 20)]
    D = []
    for s in (-1, 1):
        sn = rull(s); V = [(x, y, z) for z in (-.55, -.1, .3, .52) for x, y in sn]; m = len(sn); o = L.objekt('k', V, [(j * m + i, j * m + i + 1, (j + 1) * m + i + 1, (j + 1) * m + i) for j in range(3) for i in range(m - 1)]); L.endre(o, ('SOLIDIFY', dict(thickness=.014, offset=0)),); D.append(myke(L.mal(o, '#a4561f', f=lambda co, c: np.array(L.lin('#b0602a')) * (.8 + .5 * noise.noise(V3((co.x * 30, co.y * 30, co.z * 5)))))))
    ferdig(flytt(D, (-.02, 0, 0), .36, 'Y'), 'pynt5')

    # ---------------- Shaker, ringeklokke, kork, brikke, fruktfat, krakk, lampe, neonramme og sokkel
    ST = '#dfe5f0'; ferdig([drei([(0, 0), (.22, 0), (.245, .02), (.25, .06), (.30, .62), (.295, .64)], ST, 32), drei([(.30, .625), (.312, .635), (.312, .665), (.30, .675), (.285, .76), (.22, .87), (.14, .92), (.135, .97)], ST, 32), drei([(.135, .96), (.155, .965), (.155, 1.06), (.13, 1.1), (.05, 1.115), (0, 1.117)], GULL, 24), L.ring((0, 0, .32), .272, .012, GULL, akse='Z', n=32, k=6), L.ring((0, 0, .1), .256, .01, GULL, akse='Z', n=32, k=6), rose((0, -.28, .46), .1, GULL, 8, .02)], 'shaker')
    ferdig([drei([(0, 0), (.21, 0), (.22, .02), (.22, .045), (.2, .06), (0, .06)], TRE3, 24), drei([(.2, .06), (.19, .1), (.15, .17), (.07, .21), (0, .215)], GULL, 24), R_((0, 0, .2), (0, 0, .26), .02, .02, GULL, 8), Q((0, 0, .275), .035, GULL, seg=9)], 'bjelle', (.1, .5))
    ferdig([drei([(0, 0), (.07, 0), (.075, .015), (.062, .1), (.085, .12), (.1, .17), (.085, .21), (0, .225)], '#c99a62', 14)], 'kork')
    ferdig([drei([(0, 0), (.52, 0), (.545, .012), (.52, .03), (0, .03)], ROD, 48, f=lambda a, z: 1 + .05 * abs(math.sin(a * 8))), L.ring((0, 0, .03), .42, .012, SNO, akse='Z', n=40, k=5)] + [R_((math.cos(a) * .08, math.sin(a) * .08, .034), (math.cos(a) * .36, math.sin(a) * .36, .034), .014, .01, SNO, 5) for a in [k / 8 * TAU for k in range(8)]], 'brikke', (.08, .5))
    bolle = drei([(0, .02), (.2, 0), (.22, .03), (.4, .14), (.52, .3), (.54, .34), (.5, .345), (.38, .2), (.15, .1), (0, .1)], TRE2, 32)
    def sitrus(p, r, farge, s=(1, 1, 1)): o = Q(p, r, farge, seg=16, s=s, glod=1.06); return o
    fr = [sitrus((-.2, -.16, .36), .19, '#ff8a12'), sitrus((.2, -.14, .35), .18, '#ffd21a', (1.22, .95, .95)), sitrus((.02, .18, .36), .19, '#ff8a12'), sitrus((-.02, -.02, .56), .17, '#7cc02a', (1.12, 1, 1)), sitrus((.26, .16, .38), .16, '#7cc02a'), sitrus((-.28, .14, .38), .17, '#ffd21a', (1, 1.2, .95))]
    fr += flytt(skive(.17, .05, '#ff8a12', '#fff0d0', '#ff9d1c'), (-.36, -.32, .34), -.5, 'Z') + [Q((.0 + .06 * math.cos(k * 2.4) * (1 + k * .16), -.34 + .05 * math.sin(k * 2.4), .33 + .02 * (k % 3)), .045, '#c4061f', glod=1.13, seg=8) for k in range(6)]
    ferdig([bolle] + fr, 'frukt', (.18, .8))
    pute = drei([(0, .60), (.44, .60), (.49, .64), (.5, .70), (.46, .765), (.32, .80), (.1, .79), (0, .775)], ROD, 28, f=lambda a, z: 1 - (.03 * (1 - abs(math.sin(a * 5))) ** 3 if z > .62 else 0))
    ferdig([pute, Q((0, 0, .785), .045, GULL, seg=9, s=(1, 1, .6)), L.ring((0, 0, .60), .475, .035, GULL, akse='Z', n=28, k=6), drei([(.0, .56), (.16, .56), (.075, .48), (.06, .3), (.06, .12), (.12, .07), (.34, .045), (.38, .02), (.38, 0), (0, 0)][::-1], GULL, 22), L.ring((0, 0, .26), .3, .028, GULL, akse='Z', n=24, k=6)] + [R_((0, 0, .26), (math.cos(a) * .3, math.sin(a) * .3, .26), .02, .02, GULL, 6) for a in (.4, 2.5, 4.6)], 'krakk', (.2, .7))
    ferdig([R_((0, 0, .5), (0, 0, 5), .016, .016, '#2a1a20', 5), drei([(.02, .56), (.06, .5), (.08, .4), (.3, .26), (.46, .04), (.475, 0), (.455, 0), (.29, .22), (.06, .36), (0, .37)], GRONN, 28), L.ring((0, 0, .005), .468, .022, GULL, akse='Z', n=28, k=6), L.ring((0, 0, .41), .085, .022, GULL, akse='Z', n=16, k=6), Q((0, 0, .08), .15, '#ffd58a', glod=3.6, seg=14)], 'lampe', (.15, .6))
    B, H = 3.4, 1.22; D = [boks((0, .05, 0), (B, .14, H), '#1b1230', fas=.04)] + [boks((0, 0, s * H / 2), (B + .2, .3, .15), GULL if 0 else TRE2, fas=.05) for s in (-1, 1)] + [boks((s * B / 2, 0, 0), (.15, .3, H + .1), TRE2, fas=.05) for s in (-1, 1)]
    D += [R_((-B / 2 + .06, -.1, s * (H / 2 - .1)), (B / 2 - .06, -.1, s * (H / 2 - .1)), .02, .02, GULL, 6) for s in (-1, 1)] + [R_((s * (B / 2 - .1), -.1, -H / 2 + .08), (s * (B / 2 - .1), -.1, H / 2 - .08), .02, .02, GULL, 6) for s in (-1, 1)]
    D += [paere((-B / 2 + (k + .5) * B / 14, -.17, s * H / 2), .05) for k in range(14) for s in (-1, 1)] + [paere((s * B / 2, -.17, -H / 2 + (k + .5) * H / 5), .05) for k in range(5) for s in (-1, 1)] + [rose((sx * (B / 2), -.17, sz * H / 2), .14, GULL, 6, .05) for sx in (-1, 1) for sz in (-1, 1)]
    ferdig(D, 'neon', (.15, .6))
    D = [drei([(0, 0), (1.2, 0), (1.25, .03), (1.25, .19), (1.2, .23), (1.02, .24), (1.0, .27), (1.0, .43), (.96, .47), (0, .475)], ROD, 48), L.ring((0, 0, .235), 1.13, .03, GULL, akse='Z', n=44, k=6), L.ring((0, 0, .465), .93, .035, GULL, akse='Z', n=40, k=6), L.ring((0, 0, .02), 1.25, .03, GULL, akse='Z', n=44, k=6)] + [paere((math.cos(a) * 1.255, math.sin(a) * 1.255, .115), .048) for a in [k / 22 * TAU for k in range(22)]] + [flytt([rose((0, 0, 0), .075, GULL, 6, .03)], (math.sin(a) * 1.0, -math.cos(a) * 1.0, .35), a)[0] for a in [(k + .5) / 14 * TAU for k in range(14)]]
    ferdig(D, 'sokkel', (.2, .7))

    # ---------------- Bakt skygge, ett objekt om gangen
    for o in A: o.hide_render = True
    for o in A:
        if o.name in BAK: o.hide_render = False; L.ao([o], *BAK[o.name], samples=14); o.hide_render = True
    print('lek-trekanter', {o.name[6:]: sum(len(p.vertices) - 2 for p in o.data.polygons) for o in A}, flush=True); return A
