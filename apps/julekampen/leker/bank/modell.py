"""Rekvisittene til «Gaven eller banken»: bankhuset med trapp, tavler og luke, den store gaven i fløyel, de små gavene med nummer,
telefonen, flosshatten, tilbudsskiltet og kakaobenken. Blender har z opp, og kameraet ser fra -y. Scenens (x, y, z) er (x, -y, z) her."""
import bpy, bmesh, json, math, random
from mathutils import Vector, Matrix, noise
GULL, TRE, TRE2, MORKT, GRONN, ROD, FLOYEL, KREM, SNO = '#ffc93c', '#a5613a', '#8a4c2c', '#5a3222', '#1f6049', '#c01830', '#b00f2b', '#fff0d4', '#f4f8ff'
VERDIER = [-500, 10, 50, 100, 200, 300, 500, 700, 900, 1200, 1800, 3000]
SKRIFT = json.load(open('.gen/font.json'))

def bygg(L):
    random.seed(12); V, K, Q, R_ = Vector, L.kasse, L.kule, L.ror; ut = []
    def ferdig(obs, navn, ao=(.35, .85)):
        o = L.slaa([x for x in obs if x], 'bank_' + navn); m = o.data; m.polygons.foreach_set('use_smooth', [True] * len(m.polygons)); m.set_sharp_from_angle(angle=.9)
        L.endre(o, ('WEIGHTED_NORMAL', dict(weight=60, keep_sharp=True))); o['ao'] = ao; ut.append(o); return o
    def flytt(o, p=(0, 0, 0), r=0, akse='Z', s=1): o.data.transform(Matrix.Translation(p) @ Matrix.Rotation(r, 4, akse) @ Matrix.Scale(s, 4)); return o
    def alle(obs, *a, **k): return [flytt(o, *a, **k) for o in obs]
    def blek(farge, styrke=.16, f=(1, 1, 1)):  # litt ulik tone fra sted til sted, så ingenting ser ut som plast
        c = L.lin(farge); return lambda co, _: [q * (1 + styrke * noise.noise(V((co.x * f[0], co.y * f[1], co.z * f[2])))) for q in c]
    def etter(liste, farge, lav=.5, spenn=.72):  # fargen følger en liste med ett tall per hjørne
        it, g = iter(liste), L.lin(farge)
        def f(co, _): s = lav + spenn * next(it); return [q * s for q in g]
        return f
    def bord(p0, p1, b, t, farge, n=6, opp=(0, 0, 1), fas=.035, glod=1):  # planke med runde kanter: b bred, t tykk, opp er tykkelsens retning. Årene følger planken
        p0, p1, u = V(p0), V(p1), V(opp).normalized(); d = (p1 - p0).normalized(); s = d.cross(u); B, H = b / 2, t / 2; f = min(fas, H * .8, B * .8); X = random.uniform(0, 99); g = L.lin(farge); tone = random.uniform(.88, 1.12)
        P = [(-B + f, -H), (B - f, -H), (B, -H + f), (B, H - f), (B - f, H), (-B + f, H), (-B, H - f), (-B, -H + f)]; ve = [p0.lerp(p1, i / n) + s * x + u * y for i in range(n + 1) for x, y in P]
        fa = [(i * 8 + k, (i + 1) * 8 + k, (i + 1) * 8 + (k + 1) % 8, i * 8 + (k + 1) % 8) for i in range(n) for k in range(8)] + [tuple(range(8)), tuple(n * 8 + k for k in range(8))[::-1]]
        o = L.objekt('b', ve, fa, farge, glod); return L.mal(o, farge, glod, f=lambda co, c: [q * tone * (1 + .22 * noise.noise(V((co.dot(d) * .7 + X, co.dot(s) * 5, co.dot(u) * 2)))) for q in g])
    def drei(P, farge, n=32, akse='Z', glod=1, f=None):  # dreid form: P = [(radius, høyde)]
        ve = [(math.cos(k / n * math.tau) * r * (f(k / n * math.tau, z) if f else 1), math.sin(k / n * math.tau) * r * (f(k / n * math.tau, z) if f else 1), z) for r, z in P for k in range(n)]
        o = L.objekt('d', ve, [(j * n + k, j * n + (k + 1) % n, (j + 1) * n + (k + 1) % n, (j + 1) * n + k) for j in range(len(P) - 1) for k in range(n)], farge, glod)
        if akse == 'Y': o.data.transform(Matrix.Rotation(math.pi / 2, 4, 'X'))
        return o
    def bane(P, r, farge, n=8, glod=1, lukket=False, f=None, plan=None):  # rør langs en vei. f(vinkel, i) gir ujevn tykkelse, plan er normalen når veien er flat
        P = [V(p) for p in P]; ve, fa, m = [], [], len(P)
        for i, p in enumerate(P):
            t = P[(i + 1) % m if lukket else min(m - 1, i + 1)] - P[i - 1 if lukket else max(0, i - 1)]; q = t.to_track_quat('Z', 'Y'); rr = r(i / (m - 1)) if callable(r) else r
            if plan: e1 = V(plan).normalized(); e2 = t.normalized().cross(e1)
            else: e1, e2 = q @ V((1, 0, 0)), q @ V((0, 1, 0))
            for k in range(n): a = k / n * math.tau; w = rr * (f(a, i) if f else 1); ve.append(p + e1 * (math.cos(a) * w) + e2 * (math.sin(a) * w))
        for i in range(m if lukket else m - 1): j = (i + 1) % m; fa += [(i * n + k, i * n + (k + 1) % n, j * n + (k + 1) % n, j * n + k) for k in range(n)]
        return L.objekt('b', ve, fa + ([] if lukket else [tuple(range(n))[::-1], tuple((m - 1) * n + k for k in range(n))]), farge, glod)
    def snor(P, r, farge, vri=2.2, n=8, lukket=False): return bane(P, r, farge, n, lukket=lukket, f=lambda a, i: 1 + .24 * math.cos(2 * a - i * vri))  # tvunnet gullsnor
    def tekst(t, h, dybde, farge, p=(0, 0, 0), bredde=None, glod=1, fas=.018, deling=5):  # opphøyde tegn med spillets skrift, vendt mot -y og midtstilt i p
        skala = h / 712; x = 0; kurve = bpy.data.curves.new('t', 'CURVE'); kurve.dimensions = '2D'; kurve.fill_mode = 'BOTH'; kurve.extrude = dybde / 2; kurve.bevel_depth = fas; kurve.bevel_resolution = 0; kurve.offset = -fas * .6
        for tegn in t:
            g = SKRIFT['glyphs'][tegn]; o = g.get('o', '').split(); i = 0; K_, P = [], []
            while i < len(o):
                c = o[i]
                if c == 'm': P = [(float(o[i + 1]), float(o[i + 2]))]; K_.append(P); i += 3
                elif c == 'l': P.append((float(o[i + 1]), float(o[i + 2]))); i += 3
                elif c == 'q':
                    a, e, k = P[-1], (float(o[i + 1]), float(o[i + 2])), (float(o[i + 3]), float(o[i + 4])); m = 1 if math.dist(a, e) < 30 else 2 if math.dist(a, e) < 90 else deling
                    P += [tuple((1 - u) ** 2 * a[j] + 2 * u * (1 - u) * k[j] + u * u * e[j] for j in (0, 1)) for u in [(q + 1) / m for q in range(m)]]; i += 5
                else: i += 1
            for P in K_:
                R = [q for j, q in enumerate(P) if math.dist(q, P[j - 1]) > 4]; sp = kurve.splines.new('POLY'); sp.points.add(len(R) - 1); sp.use_cyclic_u = True
                for q, pt in zip(sp.points, R): q.co = ((pt[0] + x) * skala, (pt[1] - 356) * skala, 0, 1)
            x += g['ha'] * .97
        ob = bpy.data.objects.new('t', kurve); bpy.context.scene.collection.objects.link(ob); me = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(ob); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.calc_center_median().z < -dybde * .3], context='FACES'); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('t', me); bpy.context.scene.collection.objects.link(o); o.data.materials.clear()
        b = x * skala; o.data.transform(Matrix.Translation(p) @ Matrix.Rotation(math.pi / 2, 4, 'X') @ Matrix.Diagonal((min(1, bredde / b) if bredde else 1, 1, 1, 1)) @ Matrix.Translation((-b / 2, 0, 0))); return L.mal(o, farge, glod)
    def rose(p, r, farge, tykk=.05, akse='Y'):  # åttebladrose, som på vottene
        ve, fa = [], []
        for k in range(8):
            a = k * math.pi / 4; q = lambda s, v: (math.sin(a + v) * s * r, -.0, math.cos(a + v) * s * r); i = len(ve); ve += [q(.1, 0), q(.56, -.36), q(1, 0), q(.56, .36), (math.sin(a) * .55 * r, -tykk, math.cos(a) * .55 * r)]; fa += [(i + 4, i + (j + 1) % 4, i + j) for j in range(4)]
        o = L.objekt('r', ve, fa, farge)
        if akse == 'Z': o.data.transform(Matrix.Rotation(-math.pi / 2, 4, 'X'))
        return flytt(o, p)
    def girlander(P, r, bar=9):  # granbar med røde bær og gullkuler
        n = 9; P = [V(p) for p in P]; g0, g1 = L.lin('#123d2a'), L.lin('#2f8a5a'); o = bane(P, r, '#1f6b46', n, f=lambda a, i: random.uniform(.55, 1.3)); m = len(P); D = [min((co.co - q).length for q in P) for co in o.data.vertices]; it = iter(D)
        def f(co, c): u = max(0, min(1, (next(it) / r - .5) / .8)); return [a + (b - a) * u for a, b in zip(g0, g1)]
        L.mal(o, '#1f6b46', f=f); R = [o]
        for k in range(bar): q = P[int((k + .5) / bar * m)]; a = random.uniform(2.4, 5.4); R.append(Q(q + V((random.uniform(-.05, .05), math.cos(a) * r * -.1 - r * .8, math.sin(a) * r * .55)), r * random.uniform(.24, .34), '#e01f38' if k % 3 else GULL, 1.12 if k % 3 else 1, 8))
        return R
    def bue(x0, x1, z, heng, y, n=22): return [(x0 + (x1 - x0) * k / n, y, z - heng * math.sin(math.pi * k / n)) for k in range(n + 1)]
    def rundt(b, r, n):  # et kvadrat med runde hjørner, sett ovenfra, med n punkter på hver side
        ut_ = []
        for s in range(4):
            for k in range(n):
                t = k / n; h = b / 2 - r; B = math.pi / 2 * r; Lg = 2 * h + B; q = t * Lg
                if q < 2 * h: p = V((-h + q, -b / 2, 0))
                else: a = (q - 2 * h) / r; p = V((h + math.sin(a) * r, -h - math.cos(a) * r, 0))
                ut_.append(Matrix.Rotation(s * math.pi / 2, 3, 'Z') @ p)
        return ut_

    # ============================== BANKHUSET ==============================
    # Gulvet er 1,3 høyt. Trappa har to trinn på hver side (topp 1,6 og 3,05), tavlene henger over, og luka er midt på.
    # Huset er likt på begge sider, så bare høyre fløy lages her. Scenen viser den to ganger, den ene speilvendt.
    R = [bord((0, .19 + k * .8, 1.24), (9.9, .19 + k * .8, 1.24), .785, .12, TRE if k % 2 else TRE2, 9) for k in range(6)]
    R += [bord((0, -.26, 1.2), (9.95, -.26, 1.2), .24, .16, TRE, 9, (0, -1, 0)), bord((0, -.3, .13), (9.95, -.3, .13), .3, .2, MORKT, 7, (0, -1, 0)), R_((0, -.36, 1.055), (9.95, -.36, 1.055), .045, .045, GULL, 8)]
    R.append(bord((0, .02, .68), (3.3, .02, .68), 1.0, .1, MORKT, 3, (0, -1, 0)))  # mørkt bak podiet, så ingen ser under scenen
    for x in (4.4, 6.6, 8.8): R += [bord((x - 1.0, -.15, .68), (x + 1.0, -.15, .68), .78, .1, GRONN, 5, (0, -1, 0)), rose((x, -.21, .67), .3, GULL, .06)] + [rose((x + q * .66, -.21, .67), .13, KREM, .03) for q in (-1, 1)]  # grønne felt med gullroser
    for x in (3.3, 5.5, 7.7, 9.75): R.append(flytt(drei([(.17, .24), (.17, .34), (.11, .4), (.13, .68), (.11, .96), (.17, 1.02), (.17, 1.1)], TRE, 12), (x, -.24, 0)))
    for x in (2.68, 9.4):  # stolper med tvunnet mønster
        P = [(.36, 1.3), (.38, 1.36), (.38, 1.6), (.3, 1.68), (.33, 1.76), (.24, 1.86)] + [(.235, 1.86 + 2.35 * k / 24) for k in range(1, 24)] + [(.24, 4.21), (.33, 4.3), (.3, 4.38), (.38, 4.46), (.4, 4.75), (.36, 4.8)]
        o = drei(P, TRE, 16, f=lambda a, z: 1 + .24 * math.cos(2 * a + (z - 1.86) * 6.2) * (1.9 < z < 4.18)); c = L.lin(TRE); L.mal(o, TRE, f=lambda co, _: [q * (.72 + .55 * max(0, min(1, (math.hypot(co.x, co.y) - .19) / .1))) for q in c]); R.append(flytt(o, (x, 1.95, 0)))
        for z, r in ((1.72, .335), (4.34, .335)): R.append(flytt(L.ring((0, 0, 0), r, .045, GULL, 'Z', 20, 6), (x, 1.95, z)))
    R += [bord((2.75 + k * .66, 3.5, 1.3), (2.75 + k * .66, 3.5, 5.0), .64, .12, MORKT if k % 2 else '#4e2b1f', 4, (0, -1, 0)) for k in range(11)]
    a, b = 2.95, 9.2  # trappa: rød løper og gullkant
    for z, y0, y1, h in ((1.6, .62, 1.78, .3), (3.05, 1.78, 3.42, 1.75)):
        R += [bord((a, (y0 + y1) / 2, z - .05), (b, (y0 + y1) / 2, z - .05), y1 - y0 + .06, .1, TRE2, 8), bord((a + .1, (y0 + y1) / 2 + .02, z + .012), (b - .1, (y0 + y1) / 2 + .02, z + .012), y1 - y0 - .12, .05, '#8d1027', 8), R_((a, y0 - .04, z - .05), (b, y0 - .04, z - .05), .05, .05, GULL, 8)]
        if h > .5: R += [bord((a + .32 + k * .63, y0 + .05, z - h + .3), (a + .32 + k * .63, y0 + .05, z - .1), .61, .08, TRE if k % 2 else TRE2, 3, (0, -1, 0)) for k in range(10)]
        else: R.append(bord((a, y0 + .05, z - .2), (b, y0 + .05, z - .2), .22, .08, TRE, 8, (0, -1, 0)))
        for x in (3.85, 5.95, 8.05): R.append(flytt(drei([(.68, .03), (.7, .055), (.68, .08), (.6, .085), (.58, .06), (0, .06)], GULL, 24), (x, (y0 + y1) / 2 - (.0 if z < 2 else .24), z)))
    x = 5.98  # tavla: to rader med tre plasser
    R += [bord((x - 3.42, 1.86, 6.16), (x + 3.42, 1.86, 6.16), 2.6, .1, '#22315c', 8, (0, -1, 0)), *[bord((x - 3.6, 1.72, z), (x + 3.6, 1.72, z), .3, .3, TRE, 10, (0, -1, 0), .07) for z in (4.86, 7.46)], *[bord((x + q * 3.46, 1.72, 4.9), (x + q * 3.46, 1.72, 7.42), .3, .28, TRE, 5, (0, -1, 0), .07) for q in (-1, 1)]]
    R += [R_((x - 3.3, 1.7, z), (x + 3.3, 1.7, z), .045, .045, GULL, 8) for z in (5.05, 7.27)] + [R_((x + q * 3.27, 1.7, 5.05), (x + q * 3.27, 1.7, 7.27), .045, .045, GULL, 8) for q in (-1, 1)]
    R += [bord((x - 3.25, 1.76, 6.16), (x + 3.25, 1.76, 6.16), .09, .1, TRE2, 8, (0, -1, 0)), *[bord((x + q * 1.09, 1.76, 5.05), (x + q * 1.09, 1.76, 7.27), .09, .1, TRE2, 4, (0, -1, 0)) for q in (-1, 1)], *[rose((x + q * 3.46, 1.56, z), .13, GULL, .04) for q in (-1, 1) for z in (4.86, 7.46)]]
    # gesims med tannsnitt, snø og istapper
    R += [bord((x - 3.75, 1.7, 7.68), (x + 3.75, 1.7, 7.68), .2, .5, TRE2, 10, (0, -1, 0), .06), bord((x - 3.85, 1.7, 7.84), (x + 3.85, 1.7, 7.84), .14, .66, TRE, 10, (0, -1, 0), .05), *[K((x - 3.55 + k * .37, 1.5, 7.58), (.16, .12, .13), GULL, fas=.02) for k in range(20)]]
    R.append(L.snolag([K((x, 1.75, 8.02), (7.6, .95, .22), '#fff', fas=0)] + [Q((x - 3.4 + k * .75, 1.42 + .1 * math.sin(k * 2.1), 7.97 + .04 * math.sin(k * 3.7)), .3 + .09 * math.sin(k * 1.7), '#fff', s=(1.35, .8, .72), seg=8) for k in range(10)], .5, .2, 1000, .09))
    for k in range(26): px = x - 3.6 + k * .288 + random.uniform(-.07, .07); l = random.uniform(.1, .42) * (1 if k % 3 else .5); R.append(R_((px, 1.33, 7.86), (px, 1.33, 7.8 - l), .045, .004, '#cfe6ff', 5))
    R += girlander(bue(2.95, 5.95, 4.72, .34, 1.5, 18), .17) + girlander(bue(5.95, 9.15, 4.72, .34, 1.5, 18), .17)
    for q in (2.95, 5.95, 9.15): R += [Q((q, 1.42, 4.74), .13, GULL, seg=10), *alle(L.sloyfe(0, 0, 0, .42, ROD), (q, 1.42, 4.62), math.pi / 2, 'X')]
    ferdig(R, 'floy', (.6, .9))

    # Midten: rundt podium, en utskåret sol bak den store gaven, og luka med gavl over
    R = [flytt(drei([(2.95, 0), (3.0, .06), (3.0, .5), (2.92, .6), (2.5, .62), (2.46, .7), (2.46, 1.14), (2.4, 1.26), (2.3, 1.32), (0, 1.33)], TRE2, 48), (0, .25, 0)), flytt(drei([(3.03, .42), (3.07, .46), (3.03, .5)], GULL, 48), (0, .25, 0)), flytt(drei([(2.49, 1.08), (2.54, 1.12), (2.49, 1.16)], GULL, 48), (0, .25, 0)), flytt(drei([(2.3, 1.335), (2.28, 1.36), (0, 1.36)], '#7d1026', 48), (0, .25, 0))]
    L.mal(R[0], TRE2, f=blek(TRE2, .3, (.6, .6, 5)))
    for k in range(10): a = math.pi + (k + .5) / 10 * math.pi; R.append(flytt(rose((0, 0, 0), .17, GULL, .035), (math.cos(a) * 2.99, .25 + math.sin(a) * 2.99, .25), a + math.pi / 2))
    N = 26
    for k in range(N):  # hver stråle er en kileformet planke med rygg
        a0, a1, am = (k + .04) / N * math.pi, (k + .96) / N * math.pi, (k + .5) / N * math.pi; d = 3.36 if k % 2 else 3.46; lengde = lambda a: min(2.72 / max(.01, abs(math.cos(a))), 2.75 / max(.01, math.sin(a)))
        q = lambda a, r, y: (math.cos(a) * r, y, 1.95 + math.sin(a) * r); R.append(L.objekt('s', [q(a0, .3, 3.5), q(a1, .3, 3.5), q(a1, lengde(a1), d), q(a0, lengde(a0), d), q(am, lengde(am), d - .16), q(am, .3, 3.42)], [(3, 4, 5, 0), (4, 2, 1, 5)], '#961430' if k % 2 else '#c9761d'))
    R.append(bord((-2.7, 3.55, 1.62), (2.7, 3.55, 1.62), .7, .1, '#6b1322', 6, (0, -1, 0)))
    R += [Q((0, 3.46, 1.95), .46, GULL, seg=20, s=(1, .5, 1)), flytt(L.ring((0, 0, 0), .5, .05, GULL, 'Y', 28, 6), (0, 3.4, 1.95))]  # gullsola i midten av strålene
    # luka: dypt rom med varm lampe, benk foran og bue over
    gb = L.lin('#ffa64a'), L.lin('#5a2412'); n, m = 12, 12; ve = [(-1.6 + 3.2 * i / n, 4.0, 4.5 + 3.3 * j / m) for j in range(m + 1) for i in range(n + 1)]
    o = L.objekt('v', ve, [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(m) for i in range(n)], '#ffa64a', 1.3)
    def tapet(co, c): d = math.hypot(co.x, (co.z - 6.9) * .9); u = max(0, 1 - d / 2.3) ** 1.3; g = 1 - .16 * (math.sin(co.x * 13) > .3); return [(b + (a - b) * u) * g for a, b in zip(gb[0], gb[1])]
    R.append(L.mal(o, '#ffa64a', 1.3, f=tapet)); R += [bord((s * 1.62, 1.9 + k * .5, 4.6), (s * 1.62, 1.9 + k * .5, 7.6), .5, .1, '#8a4522', 5, (1, 0, 0)) for s in (-1, 1) for k in range(5)] + [bord((-1.6, 1.9 + k * .5, 7.66), (1.6, 1.9 + k * .5, 7.66), .5, .1, '#6b3319', 4) for k in range(5)]
    B = lambda r, y: [(-r, y, 5.0), (-r, y, 5.6), (-r, y, 6.2)] + [(-math.cos(k / 14 * math.pi) * r, y, 6.45 + math.sin(k / 14 * math.pi) * r * .86) for k in range(15)] + [(r, y, 6.2), (r, y, 5.6), (r, y, 5.0)]
    R += [bane(B(r, y), t, f, k, plan=(0, 1, 0)) for r, y, t, f, k in ((1.62, 1.62, .2, TRE, 12), (1.4, 1.48, .06, GULL, 8), (1.84, 1.52, .05, GULL, 8), (2.02, 1.66, .13, TRE2, 10))]
    F = [(-2.1, 4.95)] + [(-math.cos(k / 16 * math.pi) * 1.62, 6.45 + math.sin(k / 16 * math.pi) * 1.62 * .86) for k in range(17)] + [(2.1, 4.95)]  # veggen over buen
    n = len(F); topp = [(-2.1, 4.95)] + [(-2.1 + 4.2 * k / 16, 8.0) for k in range(17)] + [(2.1, 4.95)]; R.append(L.objekt('o', [(x, 1.8, z) for x, z in F] + [(x, 1.8, z) for x, z in topp], [(i, i + 1, i + 1 + n, i + n) for i in range(n - 1)], GRONN)); L.mal(R[-1], GRONN, f=blek(GRONN, .3, (2, 2, 2)))
    R += [bord((-1.95, 1.32, 5.0), (1.95, 1.32, 5.0), .9, .18, TRE, 8, fas=.07), R_((-1.95, .86, 5.0), (1.95, .86, 5.0), .06, .06, GULL, 8), bord((-1.8, 1.62, 4.75), (1.8, 1.62, 4.75), .4, .34, TRE2, 6, (0, -1, 0), .06), *[flytt(rose((0, 0, 0), .15, GULL, .04), (x, 1.44, 4.75)) for x in (-1.2, 0, 1.2)]]
    R += [flytt(drei([(0, 0), (.13, 0), (.15, .06), (.13, .3), (.05, .42), (.14, .46), (.1, .5), (0, .52)], TRE2, 12), (x, 1.5, 4.42)) for x in (-1.65, 1.65)]
    # lampe i luka
    for x in (-1.02, 1.02): R += [R_((x, 3.1, 7.7), (x, 3.1, 7.3), .022, .022, GULL, 6), flytt(drei([(.08, .1), (.3, -.02), (.33, 0), (.27, .05), (.1, .19), (.04, .23)], '#1f7a55', 18, glod=1.15), (x, 3.1, 7.08)), Q((x, 3.1, 7.05), .11, '#ffe2a0', 4, 10)]  # to lamper, så hatten får plass imellom
    # gavlen over luka, med skilt, snø og stjerne
    for s in (-1, 1): R += [bord((s * 2.45, 1.62, 7.86), (0, 1.62, 9.55), .26, .62, TRE, 8, (0, -1, 0), .06), R_((s * 2.3, 1.28, 7.76), (0, 1.28, 9.34), .045, .045, GULL, 8)]
    R.append(L.objekt('g', [(-2.3, 1.75, 7.9), (2.3, 1.75, 7.9), (0, 1.75, 9.45)], [(0, 1, 2)], '#7d1026')); R.append(L.snolag([K((s * 1.32, 1.62, 8.93), (3.15, .85, .2), '#fff', r=s * .605, akse='Y', fas=0) for s in (-1, 1)] + [Q((0, 1.6, 9.72), .34, '#fff', s=(1.3, 1.2, .8)), *[Q((s * (.5 + k * .55), 1.3, 9.45 - k * .38), .27, '#fff', s=(1.2, .8, .8), seg=8) for s in (-1, 1) for k in range(4)]], .5, .18, 700, .07))
    R += [bord((-1.12, 1.5, 8.3), (1.12, 1.5, 8.3), .62, .12, '#1c2c5a', 6, (0, -1, 0), .05), snor([(-1.14, 1.42, 8.0), (1.14, 1.42, 8.0), (1.14, 1.42, 8.6), (-1.14, 1.42, 8.6)] and [V((-1.14 + 2.28 * k / 30, 1.42, 7.99)) for k in range(31)], .035, GULL), snor([V((-1.14 + 2.28 * k / 30, 1.42, 8.61)) for k in range(31)], .035, GULL), tekst('BANK', .42, .08, GULL, (0, 1.4, 8.3), glod=1)]
    ferdig(R, 'hus', (.6, .9))

    # Skoddene: to halve buer av planker med et gullhjerte. Hengslene er i x = 0, og de er vendt mot -y
    for navn, sg in (('skoddeV', 1), ('skoddeH', -1)):
        R = []
        for k in range(3):
            x = sg * (.24 + k * .455); ytre = lambda q: 6.45 - 5.05 + math.sqrt(max(0, 1 - ((1.36 - abs(q)) / 1.4) ** 2)) * 1.4 * .86; h0, h1 = ytre(abs(x) - .22), ytre(abs(x) + .22); h = min(h0, h1)
            ve = [(x - sg * .22, y, 0) for y in (-.05, .05)] + [(x + sg * .22, y, 0) for y in (-.05, .05)] + [(x - sg * .22, y, h0) for y in (-.05, .05)] + [(x + sg * .22, y, h1) for y in (-.05, .05)]
            o = L.objekt('p', ve, [(0, 2, 6, 4), (3, 1, 5, 7), (0, 4, 5, 1), (2, 3, 7, 6), (4, 6, 7, 5), (0, 1, 3, 2)] if sg > 0 else [(0, 4, 6, 2), (3, 7, 5, 1), (0, 1, 5, 4), (2, 6, 7, 3), (4, 5, 7, 6), (0, 2, 3, 1)], GRONN, glatt=False); L.endre(o, ('BEVEL', dict(width=.03, segments=1))); L.mal(o, GRONN, f=blek(GRONN if k % 2 else '#26735a', .25, (3, 3, 1.2))); R.append(o)
        for z in (.35, 1.35): R += [bord((sg * .06, -.08, z), (sg * 1.32, -.08, z), .16, .06, TRE, 4, (0, -1, 0), .02), *[Q((sg * x, -.12, z), .035, GULL, seg=8) for x in (.24, .7, 1.15)]]
        hj = [(sg * .7 + .17 * 1.05 * math.sin(t) ** 3, .86 + .17 * (.8125 * math.cos(t) - .3125 * math.cos(2 * t) - .125 * math.cos(3 * t) - .0625 * math.cos(4 * t))) for t in [q / 24 * math.tau for q in range(24)]]
        o = L.objekt('hj', [(x, -.06, z) for x, z in hj] + [(sg * .7, -.12, .85)], [(24, (q + 1) % 24, q) for q in range(24)], GULL); R.append(o); ferdig(R, navn, (.3, .8))

    # ============================== SOKKELEN OG DEN STORE GAVEN ==============================
    # Sokkelen er 0,62 høy. Gaven står på den: esken er 2,9 bred og 2,3 høy, lokket ligger over
    R = [drei([(1.95, 0), (2.0, .05), (2.0, .16), (1.9, .22), (1.72, .27), (1.68, .34), (1.74, .4), (1.92, .44), (1.98, .5), (1.98, .56), (1.9, .6), (0, .6)], TRE, 40), drei([(1.84, .605), (1.82, .64), (0, .64)], '#1c4d3b', 40), *[L.ring((0, 0, z), r, .04, GULL, 'Z', 40, 5) for z, r in ((.2, 1.95), (.42, 1.86), (.6, 1.93))]]
    R += [flytt(rose((0, 0, 0), .11, GULL, .03), (math.sin(a) * 1.99, -math.cos(a) * 1.99, .53), a) for a in [k / 16 * math.tau for k in range(16)]] + [Q((math.cos(a) * 1.7, math.sin(a) * 1.7, .34), .07, GULL, seg=6) for a in [k / 20 * math.tau for k in range(20)]]
    ferdig(R, 'sokkel')
    # Gaven er lik på alle fire sider, så her lages bare ett hjørne med ett bånd og ett spørsmålstegn. Scenen viser det fire ganger.
    def hjorne(b, r, n):  # fra midten av framsiden (x = 0, y = -b/2) rundt hjørnet til midten av høyre side
        h = b / 2 - r; Lg = 2 * h + math.pi / 2 * r; ut_ = []
        for k in range(n + 1):
            q = k / n * Lg
            if q < h: ut_.append((V((q, -b / 2, 0)), V((0, -1, 0))))
            elif q > Lg - h: ut_.append((V((b / 2, q - Lg, 0)), V((1, 0, 0))))
            else: a = (q - h) / r; ut_.append((V((h + math.sin(a) * r, -h - math.cos(a) * r, 0)), V((math.sin(a), -math.cos(a), 0))))
        return ut_
    B, H, n, m, rute = 2.9, 2.3, 30, 26, 4; O = hjorne(B, .34, n); hr = B / rute; ve, hoy = [], []
    for j in range(m + 1):  # fløyel med sømmer i ruter og knapper der de møtes
        for i, (p, u_) in enumerate(O): u, w = i / n * rute, H * j / m / hr; d = min(1, abs(math.sin(math.pi * (u + w)) * math.sin(math.pi * (u - w)))); kant = min(1, j / 1.5, (m - j) / 1.5); hoy.append(d ** .5); ve.append(p + u_ * (.15 * d ** .42 * kant - .045) + V((0, 0, H * j / m)))
    o = L.objekt('f', ve, [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(m) for i in range(n)], FLOYEL); R = [L.mal(o, FLOYEL, f=etter(hoy, FLOYEL))]
    for ju in range(1, 7):
        for iu in range(rute * 2 + 1):
            z = ju * hr / 2; i = round(iu / 2 / rute * n)
            if (iu + ju) % 2 == 0 and z < H - .15 and 1 < iu < rute * 2 - 1: R.append(Q(O[i][0] + V((0, 0, z)), .05, GULL, seg=7))
    def band(b, z0, z1, br, ut_, farge, m=8):  # gullbånd med opphøyde kanter, midt på framsiden
        ve = [(x, -b / 2 - d, z0 + (z1 - z0) * j / m) for j in range(m + 1) for x, d in ((-br, 0), (-br, ut_ + .035), (-br * .86, ut_ + .05), (-br * .74, ut_), (-br * .2, ut_ + .012), (br * .2, ut_ + .012), (br * .74, ut_), (br * .86, ut_ + .05), (br, ut_ + .035), (br, 0))]
        return L.objekt('b', ve, [(j * 10 + i, j * 10 + i + 1, (j + 1) * 10 + i + 1, (j + 1) * 10 + i) for j in range(m) for i in range(9)], farge)
    def kantsnor(b, r, z, tykk, n): return snor([p + u_ * .0 + V((0, 0, z)) for p, u_ in hjorne(b, r, n)], tykk, GULL)
    R += [band(B, 0, H, .36, .12, GULL), kantsnor(B + .12, .4, .06, .075, 40), Q((B / 2 - .22, .22 - B / 2, -.02), .17, GULL, seg=12, s=(1, 1, .8))]
    R += alle([drei([(.62, .02), (.7, .05), (.7, .12), (.62, .16), (.56, .13)], GULL, 32, 'Y'), drei([(.57, .1), (.3, .14), (0, .15)], '#1c2c5a', 32, 'Y'), snor([(math.cos(a) * .73, -.09, math.sin(a) * .73) for a in [k / 44 * math.tau for k in range(44)]], .035, GULL, lukket=True), tekst('?', .82, .12, KREM, (0, -.16, 0), fas=.03, glod=1.12)], (0, -B / 2 - .13, 1.12))
    R.append(L.objekt('bunn', [(0, 0, .1), (0, -B * .47, .1), (B * .47, -B * .47, .1), (B * .47, 0, .1)], [(0, 1, 2, 3)], '#ffcf70', 2.4)); ferdig(R, 'stor')
    # lokket: hvelvet pute med snor rundt. Origo er der lokket hviler på esken
    BL, HL, n, T = 3.16, .46, 28, 12; O = hjorne(BL, .42, n); m = n + 1; R = [kantsnor(BL + .1, .46, z, .07, 42) for z in (.05, HL)] + [band(BL, .02, HL, .36, .06, GULL, 2)]
    ve = [V((p.x * f_, p.y * f_, z)) for z, f_ in ((0, .9), (0, 1), (.03, 1.012), (HL * .5, 1.02), (HL - .03, 1.012), (HL, 1)) for p, _ in O]; o = L.objekt('k', ve, [(j * m + i, j * m + i + 1, (j + 1) * m + i + 1, (j + 1) * m + i) for j in range(5) for i in range(n)], FLOYEL); R.append(L.mal(o, FLOYEL, f=blek('#9c0d26', .12)))
    ve, hoy = [], []
    for j in range(T + 1):
        for p0, _ in O: rad = 1 - j / T * .999; p = p0 * rad; u, w = p.x / BL * 4, p.y / BL * 4; d = min(1, abs(math.cos(math.pi * (u + w) * .5) * math.cos(math.pi * (u - w) * .5))) ** .45; hoy.append(d); ve.append(V((p.x, p.y, HL + .34 * (1 - rad ** 2.6) + .12 * d * min(1, j / 1.5))))
    o = L.objekt('t', ve, [(j * m + i, j * m + i + 1, (j + 1) * m + i + 1, (j + 1) * m + i) for j in range(T) for i in range(n)], FLOYEL); R.append(L.mal(o, FLOYEL, f=etter(hoy, FLOYEL)))
    ve = []; q_ = 10
    for j in range(q_ + 1):  # båndet over toppen, helt ut til kanten
        y = (BL / 2 + .075) * (1 - j / q_); z = HL + .34 * (1 - min(1, y / (BL / 2)) ** 2.6) + .1 - (.09 if j == 0 else 0)
        for x, d in ((-.36, -.1), (-.36, .03), (-.31, .045), (-.27, 0), (.27, 0), (.31, .045), (.36, .03), (.36, -.1)): ve.append((x, -y, z + d))
    R.append(L.objekt('b', ve, [(j * 8 + i, j * 8 + i + 1, (j + 1) * 8 + i + 1, (j + 1) * 8 + i) for j in range(q_) for i in range(7)], GULL)); ferdig(R, 'storlokk')
    def sloyfe(s, farge, haler=True, n=22, m=6, tynn=.045):  # fire tykke løkker med fold inn mot knuten. De to store ligger langs x
        R = []
        for vri, Lx, Hz, bred in ((0, 1.35, .62, .46), (math.pi, 1.35, .62, .46), (math.pi / 2, .98, .5, .42), (-math.pi / 2, .98, .5, .42)):
            ve = []
            for k in range(n + 1):
                t = k / n * math.tau; e = math.sin(t / 2); px = .08 + Lx * e ** 1.15; pz = Hz * math.sin(t) * (1 if t < math.pi else .55) * (.35 + .65 * e) + Lx * (.28 if Lx > 1 else .12) * e + .16
                for j in range(m + 1): w = j / m * 2 - 1; bv = bred * (.22 + .78 * e ** .7); fold = .07 * math.cos(w * math.pi * 1.5) * (1 - e) + .035 * w * w; ve.append((px - fold, w * bv, pz + .05 * (1 - w * w) * (1 if t < math.pi else -1)))
            o = L.objekt('l', ve, [(k * (m + 1) + j, k * (m + 1) + j + 1, (k + 1) * (m + 1) + j + 1, (k + 1) * (m + 1) + j) for k in range(n) for j in range(m)], farge); L.endre(o, ('SOLIDIFY', dict(thickness=tynn, offset=0))); R.append(flytt(o, r=vri))
        for sg in (-1, 1) if haler else ():
            ve = []; n1, m1 = max(6, n // 2), max(2, m - 2)
            for k in range(n1 + 1):
                u = k / n1; px, py, pz = .1 + 1.05 * u, -.1 - 1.0 * u, .3 - .02 * u + .1 * math.sin(u * 7) - .3 * u * u
                for j in range(m1 + 1): w = j / m1 * 2 - 1; ve.append((sg * (px + w * .16), py + w * .17 - (0 if k < n1 or j in (0, m1) else -.13), pz + .02 * math.cos(w * 3)))
            o = L.objekt('h', ve, [(k * (m1 + 1) + j, k * (m1 + 1) + j + 1, (k + 1) * (m1 + 1) + j + 1, (k + 1) * (m1 + 1) + j) for k in range(n1) for j in range(m1)], farge); L.endre(o, ('SOLIDIFY', dict(thickness=tynn, offset=0))); R.append(o)
        R.append(drei([(0, 0), (.2, .03), (.27, .12), (.28, .26), (.24, .38), (.12, .45), (0, .46)], farge, max(8, n - 6), f=lambda a, z: 1 + .07 * math.cos(a * 6))); return alle(R, s=s)
    ferdig(alle(sloyfe(1.12, GULL, n=20), (0, 0, HL + .3)), 'storsloyfe')

    # ============================== DE SMÅ GAVENE ==============================
    # Fire papirer. Esken er 1,3 bred og 1,02 høy med origo i bunnen, og lokket har origo der det hviler.
    PAPIR = (('#1d6b4c', '#ffe9c4', ROD), ('#22408f', '#dce8ff', GULL), ('#efe0c4', '#c01830', '#1d6b4c'), ('#6d2a72', '#ffc4d6', GULL))
    def eske(b, r, z0, z1, farge, n=9, lag=(0, .03, .5, .97, 1), inn=.03):  # boks med runde hjørner og myk over- og underkant
        O = rundt(b, r, n); N = len(O); ve = [V((p.x * (1 - inn if u in (0, 1) else 1), p.y * (1 - inn if u in (0, 1) else 1), z0 + (z1 - z0) * u)) for u in lag for p in O]; m = len(lag)
        return L.objekt('e', ve, [(j * N + i, j * N + (i + 1) % N, (j + 1) * N + (i + 1) % N, (j + 1) * N + i) for j in range(m - 1) for i in range(N)] + [tuple(range(N))[::-1], tuple((m - 1) * N + i for i in range(N))], farge)
    for i, (papir, pynt, sloy) in enumerate(PAPIR):
        b, h = 1.3, 1.02; R = [eske(b, .13, 0, h, papir)]
        for s_ in range(4):  # mønster i filt på alle sidene som synes
            M = []
            for x, z in ((-.42, .22), (.42, .22), (-.42, .8), (.42, .8), (-.42, .51), (.42, .51)) if s_ != 2 else ():
                if i == 0: M.append(Q((x, -b / 2, z), .075, pynt, seg=8, s=(1, .3, 1)))
                elif i == 1: M.append(rose((x, -b / 2 + .005, z), .13 if z != .51 else .08, pynt, .03))
                elif i == 2 and z == .51: M += [bord((x + q * .12, -b / 2 - .002, .04), (x + q * .12, -b / 2 - .002, h - .04), .09, .03, pynt, 2, (0, -1, 0), .012) for q in (-1, 1)]
                elif i == 3 and z != .51: M.append(flytt(rose((0, 0, 0), .1, pynt, .03), (x, -b / 2 + .005, z), .39, 'X'))
            M.append(bord((0, -b / 2 - .012, .01), (0, -b / 2 - .012, h), .24, .05, sloy, 3, (0, -1, 0), .02)); R += alle(M, r=s_ * math.pi / 2)
        R.append(L.objekt('bunn', [(x * b * .46, y * b * .46, h + .006) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))], [(0, 1, 2, 3)], '#ffcf70', 2.2)); ferdig(R, f'liten{i}', (.2, .7))
    # Lokket er likt på alle. Papiret er hvitt og sløyfa er lyserosa her, så scenen kan bytte fargene
    R = [eske(1.42, .15, 0, .26, '#ffffff', lag=(0, .08, .6, .92, 1)), eske(1.3, .13, .25, .29, '#ffffff', lag=(0, .5, 1))]
    for s_ in range(4): R += alle([bord((0, -.725, .0), (0, -.725, .27), .25, .04, '#ff00ff', 1, (0, -1, 0), .015), bord((0, -.74, .285), (0, 0, .3), .25, .04, '#ff00ff', 2, fas=.015)], r=s_ * math.pi / 2)
    for o in R: L.mal(o, '#ff00ff' if o.data.color_attributes['Col'].data[0].color[1] < .5 else '#ffffff')
    ferdig(R + alle(sloyfe(.36, '#ff00ff', n=13, m=3, tynn=.07), (0, 0, .27)), 'litenlokk', (.2, .7))
    # nummerskiltet: gullkant og krem emalje. Tallet settes på i scenen
    ferdig([drei([(.46, 0), (.45, .06), (.38, .085), (0, .1)], KREM, 30, 'Y'), L.ring((0, -.045, 0), .475, .055, GULL, 'Y', 34, 7)], 'nr', (.15, .6))

    # ============================== TAVLA OG TILBUDET ==============================
    def plate(b, h, r, n=5): return [(sx * (b / 2 - r) + math.cos(a) * r, sz * (h / 2 - r) + math.sin(a) * r) for sx, sz, a0 in ((1, 1, 0), (-1, 1, 1), (-1, -1, 2), (1, -1, 3)) for a in [(a0 + k / n) * math.pi / 2 for k in range(n + 1)]]
    def skive(O, lag, farge, glod=1, f=None):  # omriss (x, z) i flere lag framover: lag = [(skala innover, y)]
        N = len(O); ve = [((x - math.copysign(d, x)) if abs(x) > d else 0, y, (z - math.copysign(d, z)) if abs(z) > d else 0) for d, y in lag for x, z in O]; m = len(lag)
        return L.mal(L.objekt('s', ve, [(j * N + i, j * N + (i + 1) % N, (j + 1) * N + (i + 1) % N, (j + 1) * N + i) for j in range(m - 1) for i in range(N)] + [tuple((m - 1) * N + i for i in range(N))], farge, glod), farge, glod, f)
    for navn, f0, f1, g_ in (('plater', '#e8203c', '#8f0a20', 1.75), ('plateg', '#ffa51c', '#d96a08', 1.62)):  # lysende glassplater: rødt for de dårlige og rav for de gode
        O = plate(2.04, .98, .2); c0, c1 = L.lin(f0), L.lin(f1); glass = skive([(x * .955, z * .91) for x, z in O], [(0, -.02), (0, -.07), (.05, -.11), (.3, -.125)], f0, g_, lambda co, _: [a + (b - a) * min(1, (abs(co.x) / 1.0) ** 3 * .7 + (abs(co.z) / .45) ** 3 * .5) for a, b in zip(c0, c1)])
        ferdig([skive(O, [(0, .06), (0, -.06), (.05, -.1), (.07, -.02)], TRE), glass, bane([(x, -.1, z) for x, z in O], .042, GULL, 7, lukket=True, plan=(0, 1, 0))], navn, (.12, .5))
    for t in '0123456789-': ferdig([tekst(t, 1.24, .2, '#ffffff', (0, 0, 0), fas=.045, deling=7)], f'tall{t}'.replace('-', 'm'), (.1, .3))
    # skiltet som senkes ned fra luka: utskåret ramme, mørk emalje og «BANKEN BYR» i en sløyfe på toppen
    O = plate(5.0, 2.0, .42, 7); R = [skive(O, [(0, .1), (0, -.08), (.06, -.13), (.2, -.13), (.24, -.05)], TRE), skive([(x * .955, z * .89) for x, z in O], [(0, -.03), (.1, -.06)], '#16244f', 1, lambda co, _: [q * (1.25 - .5 * min(1, abs(co.x) / 2.4)) for q in L.lin('#1b2c62')]), snor([(x, -.13, z) for x, z in [(x * .992, z * .98) for x, z in O]], .05, GULL, lukket=True), bane([(x * .93, -.08, z * .83) for x, z in O], .035, GULL, 6, lukket=True, plan=(0, 1, 0))]
    R += [rose((sx * 2.3, -.13, sz * .8), .16, GULL, .05) for sx in (-1, 1) for sz in (-1, 1)]
    B_ = [(x, -.2 - .06 * math.cos(x * 1.1), 1.0 + .2 * math.cos(x * 1.05)) for x in [-1.75 + 3.5 * k / 20 for k in range(21)]]; ve = [(x, y + d, z + h_) for x, y, z in B_ for d, h_ in ((0, -.3), (-.04, -.27), (-.05, 0), (-.04, .27), (0, .3))]
    ba = L.objekt('b', ve, [(k * 5 + j, k * 5 + j + 1, (k + 1) * 5 + j + 1, (k + 1) * 5 + j) for k in range(20) for j in range(4)], ROD); L.endre(ba, ('SOLIDIFY', dict(thickness=.06, offset=0))); R.append(ba)
    for sg in (-1, 1):  # flagrende ender på båndet
        o = L.objekt('e', [(sg * 1.55, -.08, .74), (sg * 1.55, -.08, 1.2), (sg * 2.25, -.05, .62), (sg * 2.05, -.05, .87), (sg * 2.25, -.05, 1.12)], [(0, 2, 3), (0, 3, 1), (1, 3, 4)] if sg > 0 else [(3, 2, 0), (1, 3, 0), (4, 3, 1)], '#7d1026'); L.endre(o, ('SOLIDIFY', dict(thickness=.04, offset=0))); R.append(o)
    x = -1.42; ord_ = 'BANKEN BYR'
    for t in ord_:
        w = SKRIFT['glyphs'][t]['ha'] * .36 / 712
        if t != ' ': o = tekst(t, .36, .06, '#fff3da', fas=.012, glod=1.25); xm = x + w / 2; o.data.transform(Matrix.Translation((xm, -.29 - .05 * math.cos(xm), 1.0 + .2 * math.cos(xm * 1.05))) @ Matrix.Rotation(math.atan(.21 * math.sin(xm * 1.05)), 4, 'Y')); R.append(o)
        x += w * (.98 if t != ' ' else .8)
    for sg in (-1, 1): R += [snor([(sg * 2.2, 0, .95 + 4.4 * k / 34) for k in range(35)], .055, '#d9b06a', n=6), L.ring((sg * 2.2, 0, 1.0), .12, .035, GULL, 'Y', 14, 6)]
    ferdig(R, 'skilt', (.2, .7))

    # ============================== BANKEN ==============================
    # Telefonen: blank, svart kropp med gullskive og to klokker på toppen. Røret er for seg
    S_ = '#15101f'; R = [flytt(drei([(.62, 0), (.64, .05), (.6, .1), (.46, .2), (.36, .34), (.31, .5), (.3, .58), (.22, .62), (0, .62)], S_, 26, f=lambda a, z: 1 + .16 * abs(math.cos(a)) * (1 - z)), (0, 0, 0)), drei([(.655, .02), (.67, .045), (.655, .07)], GULL, 26, f=lambda a, z: 1 + .15 * abs(math.cos(a)))]
    skiveT = [drei([(.3, 0), (.31, .03), (.28, .06), (.1, .07), (0, .07)], GULL, 26, 'Y'), drei([(.12, .08), (.1, .1), (0, .105)], KREM, 16, 'Y'), *[drei([(.036, .07), (.034, .085), (0, .086)], S_, 8, 'Y') for _ in range(10)]]
    for k, o in enumerate(skiveT[2:]): a = k / 12 * math.tau + .6; flytt(o, (math.cos(a) * .2, 0, math.sin(a) * .2))
    R += [flytt(o, (0, -.42, .33), -.52, 'X') for o in skiveT] + [bane([(sg * .16, 0, .6), (sg * .3, 0, .68), (sg * .34, 0, .82)], .045, GULL, 8) for sg in (-1, 1)] + [bane([(sg * .34, y, z) for y, z in ((-.13, .9), (-.08, .82), (.08, .82), (.13, .9))], .035, GULL, 7) for sg in (-1, 1)]
    R += [flytt(drei([(.2, 0), (.19, .06), (.13, .13), (0, .16)], GULL, 18), (sg * .24, .3, .62)) for sg in (-1, 1)] + [R_((sg * .24, .3, .4), (sg * .24, .3, .64), .03, .03, GULL, 6) for sg in (-1, 1)]
    ferdig(R, 'telefon', (.15, .6))
    R = [bane([(-.36 + .72 * k / 12, 0, .08 * math.sin(math.pi * k / 12)) for k in range(13)], lambda u: .062 + .02 * abs(u - .5), S_, 10)] + [bane([(sg * .25, 0, .05), (sg * .29, 0, .045)], .085, GULL, 10) for sg in (-1, 1)]
    R += [flytt(drei([(0, -.06), (.13, -.09), (.18, -.1), (.17, -.06), (.1, .06), (.07, .1)], S_, 18), (sg * .4, 0, -.02)) for sg in (-1, 1)] + [flytt(drei([(.175, -.105), (.19, -.09), (.175, -.075)], GULL, 18), (sg * .4, 0, -.02)) for sg in (-1, 1)]
    ferdig(R, 'ror', (.12, .5))
    # Flosshatten: origo i bremmen
    R = [drei([(0, -.02), (.3, -.02), (.42, .0), (.5, .05), (.55, .085), (.55, .115), (.5, .09), (.4, .05), (.32, .05), (.305, .12), (.3, .3), (.31, .5), (.34, .66), (.345, .7), (.32, .725), (0, .72)], '#1b1526', 34, f=lambda a, z: 1 + (.06 * math.cos(2 * a) if z < .13 else 0)), drei([(.312, .06), (.32, .08), (.316, .2), (.306, .21)], ROD, 34), L.ring((0, 0, .07), .312, .014, GULL, 'Z', 30, 5), L.ring((0, 0, .205), .312, .014, GULL, 'Z', 30, 5)]
    R += [flytt(L.kasse((0, 0, 0), (.13, .04, .15), GULL, fas=.03), (0, -.325, .135)), *[flytt(L.objekt('k', [(0, 0, 0), (.09, -.02, .05), (.2, 0, .02), (.09, -.02, -.04)], [(0, 3, 1), (1, 3, 2), (0, 1, 3), (1, 2, 3)], '#2a8a58'), (.2, -.32, .14), r, 'Y') for r in (-.5, .4)], *[Q((.2 + q * .04, -.31, .13 + abs(q) * .035), .032, '#e01f38', 1.12, 8) for q in (-1, 0, 1)]]
    ferdig(R, 'hatt', (.12, .6))
    # kullbiter
    R = []
    for x, y, z, st, r in ((0, 0, .17, .36, .3), (.3, -.08, .12, .26, 1.0), (-.28, .05, .13, .28, .7), (.05, -.27, .1, .22, 1.9), (-.02, .06, .4, .24, .2)): o = L.kasse((0, 0, 0), (st, st * .9, st * .8), '#17131d', fas=st * .2); o.data.transform(Matrix.Translation((x, y, z)) @ Matrix.Rotation(r, 4, 'Z') @ Matrix.Rotation(r * .6, 4, 'X')); R.append(o)
    ferdig(R, 'kull', (.1, .5))

    # ============================== KAKAOBENKEN ==============================
    # En plass på benken er 1 bred (x fra -0,5 til 0,5) og settes etter hverandre. Setet er 0,5 høyt
    R = [bord((-.5, -.02, .43), (.5, -.02, .43), .8, .1, TRE, 3), bord((-.5, .4, .75), (.5, .4, .75), .5, .1, TRE2, 3, (0, -1, 0)), bord((-.5, .41, 1.12), (.5, .41, 1.12), .16, .15, TRE, 3, (0, -1, 0), .06), bord((-.5, -.4, .3), (.5, -.4, .3), .2, .08, TRE2, 3, (0, -1, 0))]
    R += [L.kasse((0, -.06, .52), (.95, .72, .14), '#a81a32', fas=.06), L.kasse((0, .3, .8), (.93, .12, .46), '#a81a32', fas=.055), *[Q((x, .235, .8), .035, GULL, seg=7) for x in (-.24, .24)], R_((-.5, -.415, .42), (.5, -.415, .42), .022, .022, GULL, 6)]
    ferdig(R, 'benk', (.25, .8))
    R = [bord((0, -.45, .3), (0, .5, .3), .5, .12, TRE2, 2, (1, 0, 0)), bord((0, .42, .1), (0, .42, 1.3), .2, .14, TRE, 3, (1, 0, 0), .05), bord((0, -.38, 0), (0, -.38, .9), .16, .14, TRE, 3, (1, 0, 0), .05), bord((0, -.48, .92), (0, .42, .96), .2, .12, TRE, 3, (0, 0, 1), .05), Q((0, -.48, .93), .11, TRE, seg=12), Q((0, .42, 1.36), .1, GULL, seg=12)]
    ferdig(R, 'gavl', (.25, .8))
    # koppen: rød emalje med hvit kant, kakao, krem og en pepperkakestjerne
    k0 = L.lin('#c3202f'); R = [drei([(0, 0), (.15, 0), (.18, .03), (.2, .16), (.21, .34), (.205, .37), (.18, .36), (.175, .3), (0, .3)], '#c3202f', 22), drei([(.215, .335), (.222, .355), (.205, .378), (.18, .365)], SNO, 22), drei([(.178, .31), (0, .315)], '#4a2412', 18), bane([(.2 + .13 * math.sin(math.pi * k / 10), 0, .08 + .2 * k / 10) for k in range(11)], .03, '#c3202f', 8), rose((0, -.2, .18), .085, SNO, .02)]
    R += [Q((math.cos(a) * r, math.sin(a) * r, z), q, SNO, seg=9, s=(1, 1, .8)) for a, r, z, q in ((0, .07, .36, .09), (2.1, .07, .36, .09), (4.2, .07, .36, .09), (0, 0, .43, .08), (0, 0, .49, .045))]
    ferdig(R, 'kopp', (.1, .5))
    # pleddet over fanget: ruter i filt
    n, m = 14, 9; ve = []
    for j in range(m + 1):
        v_ = j / m
        for i in range(n + 1): u = i / n * 2 - 1; bryn = .52 + .05 * v_; ve.append((u * bryn, -.05 - .42 * min(1, v_ * 2.2) - .05 * math.cos(u * 9) * max(0, v_ - .4) - .06 * (1 - u * u), .62 + .06 * (1 - u * u) - .5 * max(0, v_ - .38) - .02 * abs(u) + (.03 * math.sin(u * 7) if j == m else 0)))
    o = L.objekt('p', ve, [(j * (n + 1) + i, (j + 1) * (n + 1) + i, (j + 1) * (n + 1) + i + 1, j * (n + 1) + i + 1) for j in range(m) for i in range(n)], '#eadfce'); f0, f1, f2 = L.lin('#f0e6d6'), L.lin('#c9bda9'), L.lin('#8d8377'); it2 = iter([(i % 4 < 2, j % 4 < 2) for j in range(m + 1) for i in range(n + 1)])
    def rutet(co, _): a, b = next(it2); return f2 if a and b else f1 if a or b else f0
    L.mal(o, '#eadfce', f=rutet); L.endre(o, ('SOLIDIFY', dict(thickness=.05, offset=0))); R = [o, *[R_((-.55 + k * .085, -.53, .29), (-.55 + k * .085, -.55, .2), .018, .01, '#f0e6d6', 5) for k in range(14)]]; ferdig(R, 'pledd', (.1, .5))
    # lykta
    R = [K((0, 0, .06), (.56, .56, .12), TRE2, fas=.03), K((0, 0, .98), (.6, .6, .1), TRE2, fas=.03), flytt(drei([(.36, 0), (.33, .06), (.14, .26), (.07, .3), (0, .3)], '#22181c', 4), (0, 0, 1.02), math.pi / 4), L.ring((0, 0, 1.4), .1, .025, GULL, 'Y', 14, 6), Q((0, 0, .28), .1, '#fff0d0', 1, 10, s=(1, 1, 2)), drei([(0, .46), (.045, .52), (.05, .57), (.02, .67), (0, .72)], '#ffb23e', 10, glod=4)]
    R += [bord((x * .24, y * .24, .1), (x * .24, y * .24, .95), .06, .06, TRE, 1, (0, -1, 0), .015) for x in (-1, 1) for y in (-1, 1)] + [L.snolag([K((0, 0, 1.08), (.62, .62, .06), '#fff', fas=0), Q((0, 0, 1.24), .17, '#fff', s=(1, 1, .6), seg=8)], .5, .07, 160, .03)]
    ferdig(R, 'lykt', (.2, .7))
    for o in ut: o.hide_render = True
    for o in ut: o.hide_render = False; L.ao([o], *o['ao'], samples=16); o.hide_render = True
    for o in ut: del o['ao']
    return ut
