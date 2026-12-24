"""Rekvisittene til Snøballduellen: et lekeslott i tre og snø for hvert par, snøballer, snømannskall, startlys og seierspall.
Blender har z opp, og kameraet ser fra -y. En bane er 9,1 bred og 4,8 dyp, og figurene står på x = -2,55 og 2,55."""
import math, random, numpy as np
from mathutils import Vector, Matrix, noise
ROD, GRONN, GULL, HVIT, SNO, MORK = '#c4182f', '#1c7a4e', '#ffc93c', '#fff6ea', '#eef4ff', '#171226'
TRE = ['#8a4c26', '#7c4120', '#95552c', '#84471f', '#74401f']

def bygg(L):
    rn = random.Random(24); lin = lambda h: np.array(L.lin(h)); TAU = math.tau
    def flytt(o, p=(0, 0, 0), rz=0, rx=0, ry=0, s=1):
        o.data.transform(Matrix.Translation(p) @ Matrix.Rotation(rz, 4, 'Z') @ Matrix.Rotation(ry, 4, 'Y') @ Matrix.Rotation(rx, 4, 'X') @ Matrix.Diagonal((*((s,) * 3 if isinstance(s, (int, float)) else s), 1))); return o
    def glatt(o): o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); return o
    def drei(profil, farge, n=24, glod=1, f=None):  # dreier en profil av (z, radius) rundt z-aksen
        V, F, m = [], [], len(profil)
        for z, r in profil:
            for k in range(n): a = k / n * TAU; q = r * (f(a, z) if f else 1); V.append((math.cos(a) * q, math.sin(a) * q, z))
        for j in range(m - 1):
            for k in range(n): F.append((j * n + k, j * n + (k + 1) % n, (j + 1) * n + (k + 1) % n, (j + 1) * n + k))
        return L.objekt('d', V, F, farge, glod)
    def sveip(bane, profil, farge, glod=1, lukket=True):  # drar et tverrsnitt av (ut, opp) langs en flat bane av (x, y)
        V, F, n, m = [], [], len(bane), len(profil)
        for i, (x, y) in enumerate(bane):
            a, b = bane[(i - 1) % n] if lukket or i else bane[0], bane[(i + 1) % n] if lukket or i < n - 1 else bane[-1]; t = Vector((b[0] - a[0], b[1] - a[1])).normalized()
            for u, z in profil: V.append((x + t.y * u, y - t.x * u, z))
        for i in range(n if lukket else n - 1):
            for j in range(m): F.append((i * m + j, ((i + 1) % n) * m + j, ((i + 1) % n) * m + (j + 1) % m, i * m + (j + 1) % m))
        if not lukket: F += [tuple(range(m))[::-1], tuple((n - 1) * m + j for j in range(m))]
        return L.objekt('s', V, F, farge, glod)
    def myk(o, w=.05, s=2): return glatt(L.endre(o, ('BEVEL', dict(width=w, segments=s, limit_method='ANGLE'))))
    def tre(o, farge, k=9, akse=2):  # årer i treet
        c0 = lin(farge); f = lambda co, c: c0 * (.80 + .34 * noise.noise(Vector((co.x * (k if akse != 0 else 1.1), co.y * (k if akse != 1 else 1.1), co.z * (k if akse != 2 else 1.1)))) + .16); return L.mal(o, farge, f=f)
    def stjerne(R, h, farge=GULL, glod=1, inn=.46):  # stjerne med rygg på hver arm, ligger flatt og peker mot +y
        P = [(math.sin(i * math.pi / 5) * R * (1 if i % 2 == 0 else inn), math.cos(i * math.pi / 5) * R * (1 if i % 2 == 0 else inn)) for i in range(10)]
        V = [(x, y, 0) for x, y in P] + [(x * .93, y * .93, h * .4) for x, y in P] + [(0, 0, h)]
        return L.objekt('st', V, [(i, i + 10, (i + 1) % 10 + 10, (i + 1) % 10) for i in range(10)] + [((i + 1) % 10 + 10, i + 10, 20) for i in range(10)], farge, glod, glatt=False)
    def kloss(s, farge=SNO, w=.07):  # en snøkloss, aldri helt lik den forrige
        o = L.kasse((0, 0, 0), s, farge, fas=0); o = myk(o, w, 2); d = Vector((rn.random() * 9, rn.random() * 9, 0))
        for v in o.data.vertices: v.co += v.normal * (.022 * noise.noise(v.co * 5 + d))
        return o
    def rundfirkant(a, b, r, n=7): return [(sx * (a - r) + math.cos(v) * r, sy * (b - r) + math.sin(v) * r) for q, (sx, sy) in enumerate(((1, 1), (-1, 1), (-1, -1), (1, -1))) for v in np.linspace(q * math.pi / 2, (q + 1) * math.pi / 2, n)]
    def klump(r, sub, styrke, f=1.6, s=(1, 1, 1), farge=SNO, d=(3, 1, 4)):
        import bmesh; bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1); m = L.D.meshes.new('i'); bm.to_mesh(m); bm.free(); o = L.D.objects.new('i', m); L.C.scene.collection.objects.link(o); d = Vector(d)
        for v in m.vertices: q = v.co.normalized(); v.co = Vector((q.x * s[0], q.y * s[1], q.z * s[2])) * r * (1 + styrke * noise.noise(q * f + d) + styrke * .5 * noise.noise(q * f * 2.7 + d))
        glatt(o); return L.mal(o, farge)
    def lampe(p, r=.075, farge='#ffd27a', glod=2.7): return L.kule(p, r, farge, glod=glod, seg=6)
    alle = []

    # ------------------------------------------------ brettet: treramme med gull, snø og en blank ispytt med stjerne
    A, B = 4.55, 2.4; bane = rundfirkant(A, B, 1.1, 7); R = []
    ramme = sveip(bane, [(-.17, 0), (-.17, .27), (-.11, .35), (.06, .37), (.15, .30), (.17, .02)], TRE[0]); R.append(tre(ramme, TRE[2], 2.6))
    R.append(sveip(bane, [(.10, .335), (.13, .375), (.17, .375), (.20, .33), (.17, .29), (.13, .29)], GULL))
    for q in range(4):  # gullbeslag på hjørnene
        bit = bane[q * 7 + 1:q * 7 + 6]; R.append(sveip(bit, [(-.20, .02), (-.20, .30), (-.13, .39), (.08, .41), (.20, .34), (.22, .02)], GULL, lukket=False))
        x, y = bane[q * 7 + 3]; R.append(L.kule((x, y, .42), .09, GULL, seg=9))
    V, F, K = [], [], [1.0, .9, .74, .52, .28, .0]; n = len(bane)
    for j, k in enumerate(K):
        for i, (x, y) in enumerate(bane): xx, yy = x * k * .975, y * k * .95; V.append((xx, yy, .17 + (.035 * noise.noise(Vector((xx * 1.7, yy * 1.7, 2))) + (.07 if j == 0 else 0))))
    for j in range(len(K) - 1):
        for i in range(n): F.append((j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i))
    gulv = L.objekt('g', V, F, SNO); s0, s1 = lin('#dfe8fb'), lin('#b9cbf0'); L.mal(gulv, SNO, f=lambda co, c: s0 + (s1 - s0) * min(1, max(0, .5 + .9 * noise.noise(co * 1.1)))); R.append(gulv)
    # isen: dyp blå i midten, rim ytterst
    V, F, nn = [], [], 36; i0, i1 = lin('#1a48ae'), lin('#7fb0f2')
    for j, k in enumerate((1.0, .86, .6, .3, 0)):
        for i in range(nn): a = i / nn * TAU; w = 1 + .05 * math.sin(a * 3 + 1) + .03 * math.sin(a * 7); V.append((math.cos(a) * 1.22 * k * w, math.sin(a) * 1.56 * k * w - .02, .205))
    for j in range(4):
        for i in range(nn): F.append((j * nn + i, j * nn + (i + 1) % nn, (j + 1) * nn + (i + 1) % nn, (j + 1) * nn + i))
    isen = L.objekt('is', V, F, '#2a62c8', 1.12); L.mal(isen, '#2a62c8', 1.12, f=lambda co, c: i0 + (i1 - i0) * min(1, (co.x ** 2 / 1.5 + co.y ** 2 / 2.45)) ** 2.2); R.append(isen)
    V, F, k5 = [], [], 5
    for i in range(nn):
        a = i / nn * TAU; w = 1 + .05 * math.sin(a * 3 + 1) + .03 * math.sin(a * 7); rr = .13 + .05 * noise.noise(Vector((math.cos(a) * 2, math.sin(a) * 2, 7)))
        for j in range(k5): t = j / k5 * TAU; V.append((math.cos(a) * (1.24 * w + rr * math.cos(t)), math.sin(a) * (1.58 * w + rr * math.cos(t)) - .02, .19 + rr * .75 * math.sin(t)))
    for i in range(nn):
        for j in range(k5): F.append((i * k5 + j, ((i + 1) % nn) * k5 + j, ((i + 1) % nn) * k5 + (j + 1) % k5, i * k5 + (j + 1) % k5))
    R.append(L.objekt('kant', V, F, SNO)); R.append(flytt(stjerne(.66, .1), (0, -.02, .2))); R.append(L.ring((0, -.02, .215), 0.93, .035, GULL, 'Z', n=36, k=5))
    for s in (-1, 1):  # små lykter foran, én i hvert hjørne
        x, y = s * 4.27, -2.08; R += [L.ror((x, y, .3), (x, y, .92), .055, .05, GULL, 8), L.ror((x, y, .92), (x, y, .98), .15, .17, GULL, 8), L.ror((x, y, .98), (x, y, 1.26), .115, .13, '#ffc56a', 8, glod=2.5), L.ror((x, y, 1.26), (x, y, 1.40), .19, .05, GULL, 8), L.kule((x, y, 1.44), .055, GULL, seg=7)]
        R.append(flytt(klump(.2, 1, .2, s=(1.2, 1, .6)), (x + s * .1, y + .05, .36)))
    alle.append(L.slaa(R, 'duell_brett'))

    # ------------------------------------------------ terrassen under de bakre banene: laftet tømmervegg med snøkant og en lenke med lys. z = 0 er oppå, og veggen er 3 høy
    R = []; rn = random.Random(11); X, Y, H, n = 5.45, 3.2, 3.0, 7; r = H / n / 2
    def stokk(a, b, r, farge, ringer=8, seg=9):  # en tømmerstokk som ikke er helt rett
        a, b = Vector(a), Vector(b); t = (b - a).normalized(); u = t.cross(Vector((0, 0, 1))).normalized(); w = u.cross(t); V, F = [], []; d = Vector((rn.random() * 9, rn.random() * 9, 0))
        for i in range(ringer):
            p = a.lerp(b, i / (ringer - 1)); q = r * (1.05 + .10 * noise.noise(d + Vector((i * .7, 0, 0)))); p = p + w * .03 * noise.noise(d + Vector((i * .5, 5, 0)))
            for k in range(seg): v = k / seg * TAU; V.append(tuple(p + u * math.cos(v) * q + w * math.sin(v) * q))
        for i in range(ringer - 1):
            for k in range(seg): F.append((i * seg + k, i * seg + (k + 1) % seg, (i + 1) * seg + (k + 1) % seg, (i + 1) * seg + k))
        o = L.objekt('stokk', V, F, farge); c0 = lin(farge); return L.mal(o, farge, f=lambda co, c: c0 * (.78 + .5 * noise.noise(Vector((co.x * .9, co.y * .9, co.z * 9))) + .18))
    for i in range(n):
        z = -r - i * 2 * r; R.append(stokk((-X, -Y, z), (X, -Y, z), r, TRE[(i * 3) % 5], 9))
        for s in (-1, 1): R.append(stokk((s * (X - .12), -Y, z - (r if i < n - 1 else 0)), (s * (X - .12), Y, z - (r if i < n - 1 else 0)), r, TRE[(i * 2 + 1) % 5], 4, 8))
    for s, q in ((-1, .27), (1, .295)):  # hjørnestolpene. Den ene er litt tykkere, så naboterrassens stolpe blir liggende inni
        R += [tre(L.ror((s * X, -Y - .04, -H), (s * X, -Y - .04, .30), q, q * .96, TRE[2], 12), TRE[2], 4), L.ror((s * X, -Y - .04, .16), (s * X, -Y - .04, .25), q * 1.09, q * 1.09, GULL, 14), flytt(klump(q * 1.25, 2, .1, s=(1.05, 1.05, .62)), (s * X, -Y - .04, .36))]
    for zz, prof, st in ((0, [(-.46, .03), (-.12, .10), (.14, .09), (.27, -.03), (.25, -.17), (.12, -.24), (-.1, -.14)], .05), (-H, [(-.3, .05), (.05, .34), (.30, .22), (.62, .02), (.5, -.1), (-.2, -.1)], .09)):  # snøkanten øverst og fonna nederst
        o = sveip([(x, -Y - .05) for x in np.linspace(-X, X, 27)], [(u, zz + v) for u, v in prof], SNO, lukket=False)
        for v in o.data.vertices: q = noise.noise(Vector((v.co.x * 1.15, 3 + zz, 0))) + .5 * noise.noise(Vector((v.co.x * 2.9, 7, zz))); k = 1 if v.co.y < -Y - .06 else .3; v.co.y -= st * 1.6 * q * k; v.co.z += st * 1.5 * q * (1 if zz else (-1.3 if v.co.z < -.1 else .3))
        R.append(glatt(o))
    for q in range(3):  # lyslenka
        x0, x1 = -X + .3 + (2 * X - .6) * q / 3, -X + .3 + (2 * X - .6) * (q + 1) / 3; P = [(x0 + (x1 - x0) * u, -Y - .30, -1.30 - .34 * math.sin(u * math.pi)) for u in np.linspace(0, 1, 7)]
        for k in range(6): R.append(L.ror(P[k], P[k + 1], .022, .022, '#15573a', 4))
        for k in range(0 if q == 0 else 1, 7): R.append(lampe((P[k][0], P[k][1] - .03, P[k][2] - .07), .075, ['#ffd27a', '#ff6a78', '#7fc0ff', '#8ff0b4'][(k + q * 6) % 4], 2.5))
    alle.append(L.slaa(R, 'duell_trinn'))

    # ------------------------------------------------ gjerdet bak: planker med spisser, snø på toppen, granbar og lys
    R = []; N = 17; X = 2.98; bue = lambda x: 1.94 + .20 * (1 - (x / X) ** 2)
    for i in range(N):
        x = -X + 2 * X * i / (N - 1); h = 1.0 + (.13 if i % 2 else 0) + rn.random() * .04 - .10 * (1 - abs(x) / X); b = .165; P = [(-b, .12), (b, .12), (b, h - .12), (b * .62, h - .02), (0, h + .03), (-b * .62, h - .02), (-b, h - .12)]; m = len(P)
        V = [(px, -.055, z) for px, z in P] + [(px, .055, z) for px, z in P]; o = L.objekt('p', V, [tuple(range(m)), tuple(range(2 * m - 1, m - 1, -1))] + [((k + 1) % m, k, k + m, (k + 1) % m + m) for k in range(m)], glatt=False)
        flytt(o, (x, bue(x), 0), rz=-.03 * x + (rn.random() - .5) * .05); R.append(tre(o, TRE[rn.randrange(5)], 5))
    for z in (.38,):
        p = [(x, bue(x) - .10) for x in np.linspace(X + .1, -X - .1, 12)]; R.append(tre(sveip(p, [(-.04, z - .07), (-.04, z + .07), (.05, z + .07), (.05, z - .07)], TRE[3], lukket=False), '#a2602f', 3))
    for i in range(0, N, 2): x = -X + 2 * X * i / (N - 1); R.append(L.kule((x, bue(x) - .17, .38), .04, GULL, seg=6))
    for i in range(N):  # en liten snøhette på hver planke
        if i % 2 or i in (4, 10): x = -X + 2 * X * i / (N - 1); h = 1.05 + (.09 if i % 2 else -.02) - .10 * (1 - abs(x) / X); R.append(flytt(klump(.17, 1, .18, s=(1.05, .72, .62), d=(i, 2, 3)), (x, bue(x), h + .02)))
    for q in range(3):  # granbar i buer med lys og røde kuler
        x0, x1 = -X + 2 * X * q / 3, -X + 2 * X * (q + 1) / 3; P = [(x0 + (x1 - x0) * u, bue(x0 + (x1 - x0) * u) - .16, .86 - .36 * math.sin(u * math.pi)) for u in np.linspace(0, 1, 9)]
        for k in range(8): R.append(L.ror(P[k], P[k + 1], .085 + .03 * (k % 2), .085 + .03 * ((k + 1) % 2), ['#1d6b45', '#15573a'][k % 2], 6))
        for k in (1, 3, 5, 7): R.append(lampe((P[k][0], P[k][1] - .09, P[k][2] - .05), .055))
        R.append(L.kule((x1 if q < 2 else x0 + .06, bue(x1 if q < 2 else x0) - .2, .80), .11, ROD, glod=1.12, seg=9))
    alle.append(L.slaa(R, 'duell_gjerde'))

    # ------------------------------------------------ tårnet: snøklosser, treverk, varmt vindu, filttak med gullspiss og vimpel
    for navn, tak, lys_ in (('r', ROD, '#e0384c'), ('g', GRONN, '#2f9a66')):
        R = []; rn = random.Random(7); kropp = drei([(0, .80), (.10, .80), (.13, .74), (1.42, .64), (1.46, .62)], '#d5e0f8', 20); R.append(kropp)
        for rad in range(4):  # noen klosser stikker litt fram, så muren ser stablet ut
            for k in range(9):
                if (k + rad * 2) % 3 == 0 and rad in (1, 2): continue
                a = (k + rad % 2 * .5) / 9 * TAU + .2; r = .735 - rad * .024; R.append(flytt(kloss((.44 - rad * .015, .13, .27), ['#e9f0ff', '#dbe5fb', '#f2f6ff'][rn.randrange(3)], .045), (math.cos(a) * r, math.sin(a) * r, .28 + rad * .325), rz=a + math.pi / 2))
        for s in (-.36,):  # vindu mot kameraet, med ramme og karm
            R += [flytt(L.kasse((0, 0, 0), (.30, .1, .40), '#ffbe5c', glod=2.3, fas=0), (.0 + s * .0, -.735, .80)), L.ror((0, -.74, 1.0), (0, -.68, 1.0), .15, .15, '#ffbe5c', 10, glod=2.3), L.ring((0, -.77, 1.0), .165, .035, TRE[1], n=16, k=5, bue=math.pi)]
            R += [L.kasse((x, -.77, .80), (.055, .07, .42), TRE[1], fas=0) for x in (-.165, 0, .165)] + [L.kasse((0, -.79, .575), (.46, .13, .06), TRE[2], fas=.015), L.kasse((0, -.775, .84), (.3, .05, .04), TRE[1], fas=0), flytt(klump(.1, 1, .15, s=(1.9, .6, .45)), (0, -.80, .625))]
        R.append(tre(drei([(1.40, .60), (1.42, .80), (1.55, .82), (1.60, .74)], TRE[0], 20), TRE[2], 6)); R += [L.kule((math.cos(a) * .815, math.sin(a) * .815, 1.485), .045, GULL, seg=6) for a in np.linspace(0, TAU, 11)[:-1]]
        t0, t1 = lin(tak), lin(lys_)  # taket er filt med bølget kant og sømmer
        TK = [(1.50, .90), (1.53, .985), (1.60, .97), (1.80, .74), (2.10, .44), (2.38, .19), (2.58, .05)]; o = drei(TK, tak, 24, f=lambda a, z: 1 + (.045 * math.cos(a * 8) if z < 1.7 else 0)); L.mal(o, tak, f=lambda co, c: t0 + (t1 - t0) * (.5 + .5 * math.cos(math.atan2(co.y, co.x) * 8)) * .75); R.append(o)
        R.append(drei([(1.50, .90), (1.52, .55)], TRE[1], 24))
        sno = [flytt(klump(.30, 2, .16, s=(1.25, 1.1, .5), d=(k, 1, 2)), (math.cos(a) * r, math.sin(a) * r, z), rz=a) for k, (a, r, z) in enumerate(((.4, .62, 1.96), (1.9, .55, 2.02), (3.5, .60, 1.97), (5.4, .5, 2.06)))]; R.append(L.snolag(sno, .12, .13, 190, .03))
        R += [L.kule((0, 0, 2.62), .105, GULL, seg=10), L.ror((0, 0, 2.6), (0, 0, 3.16), .022, .018, GULL, 6), L.kule((0, 0, 3.18), .042, GULL, seg=6)]
        V = [(0, 0, 3.13), (0, 0, 2.86), (.20, .05, 3.09), (.20, .05, 2.87), (.42, -.02, 3.03), (.42, -.02, 2.91), (.62, .05, 2.96)]; v = L.objekt('v', V, [(0, 1, 3, 2), (2, 3, 5, 4), (4, 5, 6)], lys_); R.append(glatt(L.endre(v, ('SOLIDIFY', dict(thickness=.03)))))
        R.append(L.snolag([flytt(klump(.36, 2, .12, s=(1.15, 1, .5), d=(k, 5, 2)), (math.cos(a) * .72, math.sin(a) * .72, .06)) for k, a in enumerate(np.linspace(0, TAU, 9)[:-1])], .15, .15, 230, .04))
        alle.append(L.slaa(R, 'duell_tarn_' + navn))

    # ------------------------------------------------ vernet man dukker bak: bue av snøklosser rundt figuren, med skjold mot kameraet. v står til venstre og ser mot +x
    for navn, s, farge in (('v', 1, ROD), ('h', -1, GRONN)):
        R = []; rn = random.Random(5); rad = 1.12
        for j in range(3):
            n = 5 if j != 1 else 4
            for i in range(n):
                if j == 2 and i in (1, 3): continue  # skyteskår
                a = (i - (n - 1) / 2) * .42; h = .31 if j < 2 else .27; R.append(flytt(kloss((.36, .44, h), ['#edf3ff', '#dde7fb', '#f3f7ff'][rn.randrange(3)], .065), (s * (math.cos(a) * rad), math.sin(a) * rad * 1.08, .32 + j * .315), rz=s * a + (rn.random() - .5) * .08))
        sno = [flytt(klump(.17, 1, .15, s=(1.1, 1.25, .5), d=(i, 1, 1)), (s * math.cos(a) * rad, math.sin(a) * rad * 1.08, z)) for i, (a, z) in enumerate(((-.84, 1.10), (0, 1.10), (.84, 1.10), (-.42, .80), (.42, .80)))]; R += sno
        R += [flytt(klump(.24, 1, .2, s=(1.2, 1, .45), d=(i, 3, 1)), (s * math.cos(a) * (rad + .14), math.sin(a) * (rad + .2), .2)) for i, a in enumerate((-.95, -.45, .1, .6, 1.0))]
        # skjoldet: tre med filtfarge, gullkant og stjerne
        x, y = s * (math.cos(-.98) * rad + .02), math.sin(-.98) * rad * 1.08 - .30; sk = [drei([(-.07, .38), (.0, .38), (.02, .30), (.03, .0)], farge, 22), L.ring((0, 0, 0), .37, .045, GULL, 'Z', n=22, k=6), flytt(stjerne(.24, .07), (0, 0, .015))]
        t0 = lin(farge); L.mal(sk[0], farge, f=lambda co, c: t0 * (1.12 if math.sin(math.atan2(co.y, co.x) * 4) > 0 else .82)); R += [flytt(o, (x, y, .60), rz=s * .30, rx=math.pi / 2 - .12) for o in sk]
        alle.append(L.slaa(R, 'duell_vern_' + navn))

    # ------------------------------------------------ fløyelsputa der snøballene ligger som juveler
    o = L.kasse((0, 0, 0), (2.0, .78, .24), '#2a2c86', fas=0); L.endre(o, ('SUBSURF', dict(levels=2, subdivision_type='SIMPLE'))); f0, f1 = lin('#232678'), lin('#4a48b8')
    for v in o.data.vertices:
        u, w = v.co.x / 1.0, v.co.y / .39; hj = abs(u * w); v.co.z *= (1 - .42 * max(abs(u), abs(w)) ** 3) * (1 + .1 * (1 - hj)); v.co.x += .05 * u * hj; v.co.y += .06 * w * hj
        if v.co.z > 0:
            for bx in (-.64, 0, .64): v.co.z -= .11 * math.exp(-((v.co.x - bx) ** 2 + v.co.y ** 2) / .05)
    glatt(L.endre(o, ('BEVEL', dict(width=.03, segments=1, limit_method='ANGLE')))); L.mal(o, '#2a2c86', f=lambda co, c: f0 + (f1 - f0) * min(1, max(0, co.z * 4 + .3))); R = [flytt(o, (0, 0, .16))]
    R.append(sveip([(x * 1.0, y) for x, y in rundfirkant(1.02, .42, .07, 3)], [(-.03, .16), (0, .19), (.03, .16), (0, .13)], GULL))
    for sx in (-1, 1):
        for sy in (-1, 1): R += [L.kule((sx * 1.05, sy * .45, .15), .06, GULL, seg=7), L.ror((sx * 1.07, sy * .47, .13), (sx * 1.13, sy * .53, .01), .03, .065, GULL, 7)]
    alle.append(L.slaa(R, 'duell_pute'))

    # ------------------------------------------------ snøballene: en vanlig, en kjempeball med rullespor, og biter som flyr
    b = klump(1, 3, .10, 1.9); m0, m1 = lin('#f4f8ff'), lin('#c6d6f6'); L.mal(b, SNO, f=lambda co, c: m1 + (m0 - m1) * min(1, max(0, .62 + 2.2 * (co.length - .985)))); L.endre(b, ('DECIMATE', dict(ratio=.42))); glatt(b); b.name = b.data.name = 'duell_ball'; alle.append(b)
    k = klump(1, 5, .085, 1.7, d=(8, 2, 5))
    for v in k.data.vertices:
        q = v.co.normalized(); a = math.atan2(q.z, q.y); v.co *= 1 + .028 * math.sin(a * 2 + q.x * 13) * (1 - q.x ** 4) + .02 * noise.noise(q * 9)
    L.mal(k, SNO, f=lambda co, c: m1 * .86 + (m0 - m1 * .86) * min(1, max(0, .60 + 2.6 * (co.length - .985)))); L.endre(k, ('SMOOTH', dict(factor=.5, iterations=3)), ('DECIMATE', dict(ratio=.16))); glatt(k); R = [k]
    for a, e, r in ((.6, .5, .5), (2.4, -.3, .4), (4.1, .8, .45), (5.2, -.6, .4)):  # kvister og granbar som har rullet seg fast
        d = Vector((math.cos(a) * math.cos(e), math.sin(a) * math.cos(e), math.sin(e))); t = d.cross(Vector((0, 0, 1))).normalized(); p = d * .97; R += [L.ror(p - t * r * .4, p + t * r * .6 + d * .16, .028, .016, '#5a3218', 6), L.ror(p + t * r * .2 + d * .05, p + t * r * .35 + d * .24, .018, .01, '#5a3218', 5)]
    for a, e in ((1.5, .2), (3.4, .1), (5.9, .35)): d = Vector((math.cos(a) * math.cos(e), math.sin(a) * math.cos(e), math.sin(e))); R += [L.kule(d * 1.0 + Vector((.05 * i, .03 * i, .06 * (i % 2))), .05, ROD, glod=1.12, seg=6) for i in range(3)]
    alle.append(L.slaa(R, 'duell_kjempe'))
    c = klump(1, 1, .34, 1.4, s=(1.1, .85, .7), d=(1, 7, 2)); c.data.polygons.foreach_set('use_smooth', [False] * len(c.data.polygons)); c.name = c.data.name = 'duell_bit'; alle.append(c)

    # ------------------------------------------------ snømannskallet: kropp med kvistarmer og kull, og bøtte med snø og gulrot til hodet
    kr = [klump(.72, 3, .05, 2.2, s=(1, .95, .74)), flytt(klump(.54, 3, .05, 2.2, s=(1, 1, .72), d=(5, 5, 1)), (0, 0, .30))]; flytt(kr[0], (0, 0, .44)); flytt(kr[1], (0, 0, .44)); o = L.slaa(kr, 'k'); L.endre(o, ('REMESH', dict(mode='VOXEL', voxel_size=.045)), ('SMOOTH', dict(factor=.5, iterations=5)))
    for v in o.data.vertices: v.co += v.normal * .03 * noise.noise(v.co * 6)
    L.endre(o, ('DECIMATE', dict(ratio=min(1, 850 / (len(o.data.polygons) * 2))))); glatt(o); R = [L.mal(o, SNO)]
    for s in (-1, 1): R += [L.ror((s * .5, -.02, .74), (s * 1.12, -.10, 1.16), .042, .028, '#5a3218', 7), L.ror((s * 1.0, -.08, 1.08), (s * 1.10, -.05, 1.34), .022, .012, '#5a3218', 5), L.ror((s * 1.06, -.09, 1.12), (s * 1.34, -.12, 1.18), .022, .012, '#5a3218', 5)]
    R += [L.kule((.02 * i, y, z), .062, MORK, seg=7, s=(1, .7, 1)) for i, (y, z) in enumerate(((-.57, .84), (-.675, .60), (-.68, .36)))]
    alle.append(L.slaa(R, 'duell_skall'))
    hode = [klump(.42, 2, .12, 2.4, s=(1.1, 1.02, .5)), flytt(klump(.22, 2, .12, 2.4, d=(3, 3, 3)), (.30, -.10, -.05)), flytt(klump(.20, 2, .12, 2.4, d=(2, 3, 9)), (-.31, -.04, -.06))]; o = L.snolag(hode, .1, .09, 420, .03); R = [flytt(o, (0, 0, .93))]
    bo = [drei([(0, .0), (0, .20), (.03, .215), (.40, .285), (.43, .285), (.41, .255), (.08, .19)], ROD, 16), L.ring((0, 0, .42), .285, .026, GULL, 'Z', n=16, k=5), L.ring((0, 0, .06), .222, .018, GULL, 'Z', n=16, k=5)]; R += [flytt(q, (-.05, .04, 1.50), rx=math.pi + .20, ry=.30) for q in bo]
    g = [L.ror((0, 0, 0), (0, 0, .46), .085, .012, '#f07a1c', 8, ringer=4), L.kule((0, 0, 0), .085, '#f07a1c', seg=8)]; R += [flytt(q, (0, -.42, .42), rx=math.pi / 2 - .06) for q in g]
    alle.append(L.slaa(R, 'duell_hode'))

    # ------------------------------------------------ startlysene: et trafikklys pyntet til jul. Kulene (radius ,46) lages i spillet, ved z = 2.35, 3.5 og 4.65
    R = [L.ror((0, 0, -.1 + k * .38), (0, 0, -.1 + (k + 1) * .38 + .01), .15, .15, HVIT if k % 2 else ROD, 12) for k in range(4)]; bn = rundfirkant(.78, 1.95, .34, 6)
    pl = L.objekt('pl', [(x, -.14, z + 3.5) for x, z in bn] + [(x, .14, z + 3.5) for x, z in bn], [tuple(range(len(bn))), tuple(range(2 * len(bn) - 1, len(bn) - 1, -1))] + [((i + 1) % len(bn), i, i + len(bn), (i + 1) % len(bn) + len(bn)) for i in range(len(bn))], '#14523a', glatt=False); R.append(myk(pl, .04, 2)); L.mal(pl, '#17573d')
    kant = sveip(bn, [(-.05, -.02), (-.05, .07), (0, .11), (.05, .07), (.05, -.02)], GULL); R.append(flytt(kant, (0, -.13, 3.5), rx=math.pi / 2))
    for z in (2.35, 3.5, 4.65):
        R.append(flytt(drei([(0, .56), (.05, .62), (.10, .60), (.08, .52), (.0, .50)], GULL, 26), (0, -.13, z), rx=math.pi / 2)); R.append(flytt(drei([(0, .0), (.0, .52)], MORK, 26), (0, -.16, z), rx=math.pi / 2))
        V, F = [], []  # skjerm over hver kule
        for i, a in enumerate(np.linspace(math.radians(18), math.radians(162), 11)):
            for r, y in ((.60, -.12), (.62, -.62 + .10 * abs(math.cos(a))), (.56, -.60 + .10 * abs(math.cos(a))), (.55, -.12)): V.append((math.cos(a) * r, y, z + math.sin(a) * r))
        for i in range(10):
            for j in range(3): F.append((i * 4 + j, i * 4 + j + 1, (i + 1) * 4 + j + 1, (i + 1) * 4 + j))
        R.append(L.objekt('sk', V, F, GULL)); R.append(flytt(klump(.2, 2, .14, s=(1.7, .95, .5), d=(z, 1, 2)), (.03, -.38, z + .64)))
    R.append(L.snolag([flytt(klump(.36, 2, .12, s=(1.1, .8, .6), d=(k, 4, 1)), (x, 0, 5.44)) for k, x in enumerate((-.5, 0, .5))], .14, .12, 200, .03)); R += [flytt(stjerne(.44, .12), (0, -.04, 5.95), rx=math.pi / 2), flytt(stjerne(.44, .12), (0, .04, 5.95), rx=-math.pi / 2, rz=0)]
    for i in range(12):  # små lys langs kanten
        x, z = bn[(i * 2) % len(bn)]; R.append(lampe((x * 1.02, -.27, z * 1.0 + 3.5), .06, ['#ffd27a', '#ff6a78', '#7fc0ff'][i % 3]))
    R.append(L.snolag([flytt(klump(.55, 2, .14, s=(1.2, 1.1, .6), d=(k, 4, 4)), (math.cos(a) * .55, math.sin(a) * .5, .0)) for k, a in enumerate(np.linspace(0, TAU, 6)[:-1])], .2, .18, 300, .05))
    alle.append(L.slaa(R, 'duell_lys'))

    # ------------------------------------------------ seierspallen: rund, med planker, gull, rød filt og snøballer rundt foten
    R = []; rn = random.Random(3); n = 22
    for k in range(n):
        a = k / n * TAU; o = L.kasse((0, 0, 0), (.52, .12, 1.05), TRE[0], fas=0); o = myk(o, .035, 1); flytt(o, (math.cos(a) * 1.80, math.sin(a) * 1.80, .60), rz=a + math.pi / 2); R.append(tre(o, TRE[rn.randrange(5)], 5))
    R += [drei([(1.06, 1.5), (1.06, 1.96), (1.12, 2.02), (1.20, 2.0), (1.25, 1.92), (1.23, 1.84), (1.20, 1.80)], GULL, 36), drei([(.10, 1.86), (.16, 1.94), (.26, 1.94), (.32, 1.86)], GULL, 36)]
    f0 = lin(ROD); o = drei([(1.20, 1.84), (1.235, 1.5), (1.24, .8), (1.24, 0)], ROD, 36); L.mal(o, ROD, f=lambda co, c: f0 * (.9 + .25 * noise.noise(co * 6))); R.append(o)
    for a in np.linspace(0, TAU, 7)[:-1]: R.append(flytt(stjerne(.30, .09), (math.cos(a - math.pi / 2) * 1.88, math.sin(a - math.pi / 2) * 1.88, .68), rz=a, rx=math.pi / 2))
    for i in range(16): a = i / 16 * TAU + .2; R.append(lampe((math.cos(a) * 1.95, math.sin(a) * 1.95, .98), .065))
    for i, a in enumerate(np.linspace(0, TAU, 13)[:-1]): r = .34 + .12 * math.sin(i * 2.3); R.append(flytt(klump(r, 2, .1, 1.9, d=(i, 0, 2)), (math.cos(a) * (2.15 + .1 * math.cos(i * 3)), math.sin(a) * 2.15, r * .72)))
    for i, a in enumerate((-2.2, -1.15, -.5, 3.6, 2.1)): R.append(flytt(klump(.24, 2, .1, 1.9, d=(i, 9, 2)), (math.cos(a) * 2.55, math.sin(a) * 2.5, .17)))
    alle.append(L.slaa(R, 'duell_pall'))

    # ------------------------------------------------ publikum: to slags små snømenn med skjerf, og den gylne snøballen som mesteren får
    for nr, skjerf in enumerate((ROD, '#2f6fd6')):
        rn = random.Random(nr + 1); R = [flytt(klump(.56, 2, .05, 2, s=(1, .96, .9), d=(nr, 1, 2)), (0, 0, .46)), flytt(klump(.40, 2, .04, 2, d=(nr, 4, 2)), (0, 0, 1.12))]
        R += [L.kule((s * .14, -.365, 1.20), .05, MORK, seg=7) for s in (-1, 1)] + [L.kule((math.sin(a) * .22, -.33 + .03 * abs(a), 1.02 - math.cos(a) * .10 + .06), .026, MORK, seg=5) for a in np.linspace(-1.1, 1.1, 5)] + [L.ror((0, -.35, 1.12), (.03, -.70, 1.09), .068, .012, '#f07a1c', 7)]
        R += [L.ring((0, 0, .83), .36, .095, skjerf, 'Z', n=18, k=6), *[flytt(q, (.17, -.47, .60), rx=.16) for q in (myk(L.kasse((0, 0, 0), (.17, .07, .42), skjerf, fas=0), .025, 1), L.kasse((0, 0, -.20), (.185, .085, .05), GULL, fas=.01))]]
        for s in (-1, 1): R += [L.ror((s * .46, 0, .62), (s * .86, -.10, 1.02 + .1 * nr), .032, .02, '#5a3218', 6), L.ror((s * .76, -.08, .92 + .08 * nr), (s * .80, -.12, 1.16), .018, .01, '#5a3218', 5)]
        if nr == 0: R += [flytt(q, (.02, .03, 1.44), rx=-.08, ry=.12) for q in (drei([(0, .0), (0, .37), (.035, .37), (.04, .24), (.36, .26), (.38, .0)], MORK, 18), drei([(.05, .245), (.05, .262), (.13, .268), (.13, .25)], ROD, 18))]
        else:
            lue = drei([(-.02, .36), (.0, .40), (.09, .40), (.10, .35), (.24, .29), (.36, .17), (.42, .02)], '#2f6fd6', 18); c0, c1 = lin('#2f6fd6'), lin('#fff6ea'); L.mal(lue, '#2f6fd6', f=lambda co, c: c1 if co.z < .095 or .17 < co.z < .25 else c0); R += [flytt(q, (0, .04, 1.30), rx=-.12) for q in (lue, L.kule((0, 0, .46), .10, '#fff6ea', seg=8))]
        alle.append(L.slaa(R, 'duell_tilskuer%d' % nr))
    R = []
    for q, f in enumerate((ROD, HVIT)):  # to bånd som snor seg rundt hverandre
        m, w = 30, 5; V = [(math.cos(a) * .15, math.sin(a) * .15, i / m * 4.6) for i in range(m + 1) for a in (TAU * 4.2 * i / m + q * math.pi + math.pi * u / w for u in range(w + 1))]
        R.append(L.objekt('st', V, [(i * (w + 1) + u, i * (w + 1) + u + 1, (i + 1) * (w + 1) + u + 1, (i + 1) * (w + 1) + u) for i in range(m) for u in range(w)], f))
    R += [drei([(4.5, .15), (4.52, .24), (4.62, .26), (4.70, .16)], GULL, 14), L.kule((0, 0, 4.88), .22, GULL, seg=12), drei([(0, .30), (.10, .30), (.16, .22), (.20, .15)], GULL, 14)]
    R.append(L.snolag([flytt(klump(.42, 2, .12, s=(1.2, 1.1, .5), d=(k, 4, 4)), (math.cos(a) * .3, math.sin(a) * .3, .0)) for k, a in enumerate(np.linspace(0, TAU, 5)[:-1])], .16, .15, 150, .04)); R.append(flytt(klump(.17, 2, .1, s=(1.2, 1.1, .6)), (0, 0, 5.08)))
    alle.append(L.slaa(R, 'duell_stolpe'))
    g = klump(.52, 3, .11, 2.6, d=(6, 1, 1), farge=GULL); R = [flytt(g, (0, 0, .88)), drei([(0, .0), (0, .40), (.05, .42), (.13, .36), (.17, .25), (.30, .15), (.40, .20), (.46, .31), (.44, .0)], TRE[1], 20), L.ring((0, 0, .075), .415, .03, GULL, 'Z', n=20, k=5), L.ring((0, 0, .45), .30, .035, GULL, 'Z', n=20, k=5)]
    R += [flytt(stjerne(.17, .05, '#fff6ea'), (math.cos(a) * .52, math.sin(a) * .52, .88 + .12 * math.sin(a * 3)), rz=a + math.pi / 2, rx=math.pi / 2) for a in np.linspace(-math.pi / 2, 1.5 * math.pi, 6)[:-1]]
    alle.append(L.slaa(R, 'duell_gull'))

    for o in alle: o.hide_render = True
    for o in alle: o.hide_render = False; L.ao([o], .45 if o.name in ('duell_pute', 'duell_hode', 'duell_ball') else .7, .82, samples=28); o.hide_render = True
    for o in alle: o.hide_render = False
    return alle
