"""Skrotdelene, gruppe A: del 1 til 17 (brus til pizza). Én rute i byggenettet er 1,0. Alle deler er sentrert i origo, z er opp (flyretningen) og TV-kameraet ser fra -y.
SKROT_BARE=brus,do bygger bare noen deler (brukes bare under arbeidet)."""
import bmesh, math, os, random, numpy as np
from mathutils import Vector as V, Matrix, Euler, noise
from mathutils.bvhtree import BVHTree
TAU = math.tau
GULL, KULL, KREM, SNO, STAL, TRE = '#ffc93c', '#454558', '#fff1da', '#f4f8ff', '#cdd8e6', '#c98a4b'
GUL = '#ffd970'  # malt gult. Med mindre blått i ville den blitt til gullmetall i spillet


def deler_a(L):
    bpy = L.bpy; ut = []; bare = [b for b in os.environ.get('SKROT_BARE', '').split(',') if b]; rnd = random.Random(7)

    # ------------------------------------------------ verktøy
    def mal(o, farge, glod=1, f=None, lakk=False):
        """glod over 1,3 lyser selv. lakk gir blank glasur, men settes først på etter at skyggen er bakt (L.ao hopper over alt som er blankt)."""
        L.mal(o, farge, glod, f); a = o.data.attributes.get('lakk') or o.data.attributes.new('lakk', 'FLOAT', 'POINT'); a.data.foreach_set('value', [1. if lakk else 0.] * len(o.data.vertices)); return o
    def obj(ve, fa, farge, glod=1, lakk=False, glatt=True, f=None): return mal(L.objekt('d', ve, fa, glatt=glatt), farge, glod, f, lakk)
    def T(o, p=(0, 0, 0), r=(0, 0, 0), s=1):
        """Flytter, dreier (grader om x, så y, så z) og skalerer. Lister går også."""
        if isinstance(o, list): return [T(q, p, r, s) for q in o]
        M = Matrix.Translation(p) @ Euler([math.radians(a) for a in r]).to_matrix().to_4x4() @ (Matrix.Diagonal((*s, 1)) if isinstance(s, tuple) else Matrix.Scale(s, 4)); o.data.transform(M); o.data.update(); return o
    def skarp(o, grader=42): o.data.set_sharp_from_angle(angle=math.radians(grader)); return o
    def myk(o): o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); return o
    def endre(o, *m): L.endre(o, *m); return o
    def filt(farge, styrke=.10, frek=7, opp=0):  # litt ujevn farge, så det ser håndlaget ut. opp: lysere oppover
        return lambda co, c: np.array(c) * (1 + styrke * noise.noise(co * frek) + opp * co.z)
    def drei(P, farge, n=20, glod=1, lakk=False, f=None, h=None, kant=42, farg=None):
        """Dreid form rundt z. P = [(radius, høyde)], nedenfra og opp på utsiden. f(vinkel, ring) ganger radien, h(vinkel, ring) legges til høyden."""
        ve, ri = [], []
        for j, (r, z) in enumerate(P):
            if r < 1e-4: ri.append([len(ve)] * n); ve.append((0, 0, z)); continue
            ri.append(list(range(len(ve), len(ve) + n)))
            for k in range(n): a = k / n * TAU; q = r * (f(a, j) if f else 1); ve.append((math.cos(a) * q, math.sin(a) * q, z + (h(a, j) if h else 0)))
        fa = []
        for j in range(len(P) - 1):
            for k in range(n):
                q = [ri[j][k], ri[j][(k + 1) % n], ri[j + 1][(k + 1) % n], ri[j + 1][k]]; q = [x for i, x in enumerate(q) if x != q[i - 1]]
                if len(q) > 2: fa.append(q)
        return skarp(obj(ve, fa, farge, glod, lakk, f=farg), kant)
    def kurv(P, m=4):
        P = [V(p) for p in P]; R = []
        for i in range(len(P) - 1):
            a, b, c, d = P[max(0, i - 1)], P[i], P[i + 1], P[min(len(P) - 1, i + 2)]
            for k in range(m): t = k / m; R.append(b + (c - a) * (.5 * t) + (a * 2 - b * 5 + c * 4 - d) * (.5 * t * t) + (b * 3 - c * 3 + d - a) * (.5 * t ** 3))
        return R + [P[-1]]
    def bane(P, r, farge, n=6, glod=1, lakk=False, lukk=False, flat=1, opp=None):
        """Rør langs punkter. r er tall eller funksjon av 0-1. flat gjør røret til en reim. opp: fast retning for bredden på reima."""
        P = [V(p) for p in P]; m = len(P); ve, fa, x0 = [], [], None
        for i, p in enumerate(P):
            t = ((P[(i + 1) % m] - P[i - 1]) if lukk else (P[min(m - 1, i + 1)] - P[max(0, i - 1)])).normalized()
            if opp is not None: x = (V(opp) - t * V(opp).dot(t)).normalized()
            else: x = t.orthogonal().normalized() if x0 is None else (x0 - t * x0.dot(t)).normalized()
            x0 = x; y = t.cross(x); q = r(i / max(1, m - 1)) if callable(r) else r
            ve += [p + x * (math.cos((k + .5) / n * TAU) * q) + y * (math.sin((k + .5) / n * TAU) * q * flat) for k in range(n)]
        for i in range(m if lukk else m - 1): fa += [(i * n + k, i * n + (k + 1) % n, ((i + 1) % m) * n + (k + 1) % n, ((i + 1) % m) * n + k) for k in range(n)]
        if not lukk: fa += [tuple(range(n))[::-1], tuple((m - 1) * n + k for k in range(n))]
        return obj(ve, fa, farge, glod, lakk)
    def ring(p, R, r, farge, n=18, k=5, vei='z', glod=1, lakk=False, s=(1, 1, 1)):  # vei: aksen ringen ligger rundt
        o = bane([(math.cos(i / n * TAU) * R * s[0], math.sin(i / n * TAU) * R * s[1], 0) for i in range(n)], r, farge, k, glod, lakk, True, opp=(0, 0, 1)); return T(o, p, {'z': (0, 0, 0), 'y': (90, 0, 0), 'x': (0, 90, 0)}[vei])
    def plate(U, tykk, farge, y=0, fas=.015, glod=1, lakk=False, seg=1, f=None):
        """Flat figur sett forfra. U = [(x, z)] mot klokka. y er framsida."""
        if sum(U[i - 1][0] * U[i][1] - U[i][0] * U[i - 1][1] for i in range(len(U))) < 0: U = U[::-1]
        n = len(U); ve = [(x, z, 0) for x, z in U] + [(x, z, -tykk) for x, z in U]; o = L.objekt('p', ve, [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(k + n, (k + 1) % n + n, (k + 1) % n, k) for k in range(n)], glatt=False)
        if fas: endre(o, ('BEVEL', dict(width=fas, segments=seg, limit_method='ANGLE', angle_limit=.5)))
        T(o, (0, y, 0), (90, 0, 0)); return skarp(myk(mal(o, farge, glod, f, lakk)), 35)
    def kasse(p, s, farge, r=(0, 0, 0), fas=.03, seg=1, glod=1, lakk=False, f=None):
        x, y, z = (q / 2 for q in s); o = L.objekt('k', [(a * x, c * y, d * z) for a in (-1, 1) for c in (-1, 1) for d in (-1, 1)], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], glatt=False)
        if fas: endre(o, ('BEVEL', dict(width=fas, segments=seg)))
        T(o, p, r); return skarp(myk(mal(o, farge, glod, f, lakk)), 35 if seg == 1 else 60)
    def kule(p, r, farge, s=(1, 1, 1), n=8, glod=1, lakk=False, f=None):
        m = max(3, n // 2); o = drei([(math.sin(j / m * math.pi) * r if 0 < j < m else 0, -math.cos(j / m * math.pi) * r) for j in range(m + 1)], farge, n, glod, lakk, kant=180, farg=f); return T(o, p, s=s)
    def ball(p, r, farge, nivaa=1, glod=1, lakk=False, ujevn=0, s=(1, 1, 1), f=None):  # jevn kule av trekanter: 20, 80 eller 320
        bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=nivaa, radius=r); ve = [v.co.copy() for v in bm.verts]; fa = [tuple(v.index for v in q.verts) for q in bm.faces]; bm.free()
        if ujevn: ve = [v * (1 + ujevn * rnd.uniform(-1, 1)) for v in ve]
        return T(obj(ve, fa, farge, glod, lakk, f=f), p, s=s)
    def sno(p, sx, sy, sz, n=9):  # liten snøklatt, åpen under
        q = rnd.random() * 9; return T(drei([(1, 0), (.95, .45), (.6, .88), (0, 1)], SNO, n, f=lambda a, j: 1 + .16 * math.sin(a * 2 + q) + .10 * math.sin(a * 3 + q * 2), kant=180), p, s=(sx, sy, sz))
    def stjerne(p, r, farge, dyp=.03, inni=.45, glod=1, r0=(0, 0, 0), lakk=False, n=5):  # liten taggete stjerne mot kameraet, uten bakside
        ve = [(0, 0, dyp)] + [(math.sin(q * math.pi / n) * r * (1 if q % 2 == 0 else inni), math.cos(q * math.pi / n) * r * (1 if q % 2 == 0 else inni), 0) for q in range(2 * n)]
        return T(T(obj(ve, [(0, 1 + (q + 1) % (2 * n), 1 + q) for q in range(2 * n)], farge, glod, lakk, glatt=False), r=(90, 0, 0)), p, r0)
    def skive(p, r, farge, tykk=.02, n=12, r0=(0, 0, 0), glod=1, lakk=False):  # rund knapp mot kameraet
        return T(T(drei([(r, 0), (r, tykk * .6), (r * .85, tykk), (0, tykk)], farge, n, glod, lakk, kant=30), r=(90, 0, 0)), p, r0)
    def sting(p, q, farge=KREM, r=.012, n=1):  # n små sting på linje fra p til q
        p, q = V(p), V(q); R = []
        for i in range(n): a, b = p.lerp(q, (i + .15) / n), p.lerp(q, (i + .85) / n); R.append(bane([a, b], r, farge, 4))
        return R
    def ferdig(navn, obs):
        fl = [];
        for o in obs: fl += o if isinstance(o, list) else [o]
        o = L.slaa(fl, 'skrot_' + navn); ut.append(o); return o
    B = {}
    def del_(fn): B[fn.__name__.strip('_')] = fn; return fn

    # ------------------------------------------------ 1. brus
    @del_
    def brus():
        def flaske(farge, lys_, kork, frukt):
            R = [drei([(0, -.55), (.095, -.55), (.115, -.53), (.115, -.43), (.095, -.415)], kork, 16, f=lambda a, j: 1 + (.05 * math.cos(a * 8) if j in (2, 3) else 0), kant=35),
                 drei([(.078, -.43), (.078, -.36), (.10, -.30), (.165, -.20), (.222, -.10), (.238, .0), (.238, .27), (.228, .29)], farge, 16, lakk=True, farg=filt(farge, .15, 6)),
                 drei([(.228, .29), (.238, .31), (.236, .37), (.222, .41)], lys_, 16, lakk=True),
                 drei([(.222, .41), (.215, .45), (.17, .49), (.075, .50), (0, .455)], lys_, 25, lakk=True, f=lambda a, j: 1 + (0, .02, .10, .12, 0)[j] * (math.cos(a * 5 + 1.57) - .3), h=lambda a, j: (0, 0, .018, .012, 0)[j] * math.cos(a * 5 + 1.57), kant=180)]
            R += [skive((0, -.215, .16), .135, frukt, .045, 16), skive((0, -.252, .16), .112, '#fff6d8', .014, 14)]
            for k in range(6):  # skive av appelsin eller lime
                a = k / 6 * TAU; R.append(T(obj([(0, 0, 0)] + [(math.cos(a + d) * q, math.sin(a + d) * q, 0) for d, q in ((-.40, .072), (-.22, .094), (.22, .094), (.40, .072))], [(0, 1, 2, 3, 4)], frukt), (0, -.2675, .16), (90, 0, 0)))
            R += [ball((x, -y, z), q, '#ffffff', 1, lakk=True) for x, y, z, q in ((-.06, .235, -.10, .022), (.07, .195, -.17, .028), (-.02, .15, -.25, .02), (.10, .225, -.06, .016), (.12, .215, .33, .02), (-.13, .20, .02, .018), (.15, .185, .05, .024))]
            return R
        def skum(x, f): return [kule((x + dx, dy, dz), r, f, n=8) for dx, dy, dz, r in ((-.085, -.06, -.525, .058), (.08, -.07, -.53, .062), (-.01, -.10, -.55, .06), (.12, .03, -.51, .05), (-.12, .04, -.51, .045), (.05, .02, -.555, .05))]
        R = T(flaske('#ff7a14', '#ff9f3e', '#2f7be0', '#ff8a24'), (-.245, 0, 0), (0, 3, 0)) + T(flaske('#23b84a', '#5fd873', '#e8323c', '#5ccb3a'), (.245, 0, .0), (0, -3, 0))
        R += skum(-.215, '#fff3e4') + skum(.215, '#effff0')
        def belte(z0, z1, r, f, vri=0):  # teip rundt begge flaskene
            N = 26; P = []
            for k in range(N): a = k / N * TAU; P.append((math.cos(a) * r + (.245 if math.cos(a) > 0 else -.245), math.sin(a) * r, .008 * math.sin(k * 2.3) + vri * math.cos(a)))
            ve = [(x * (1 + q), y * (1 + q), z + w) for z, q in ((z0, -.03), (z0 + .004, 0), ((z0 + z1) / 2, .006), (z1 - .004, 0), (z1, -.03)) for x, y, w in P]
            return skarp(obj(ve, [(j * N + k, j * N + (k + 1) % N, (j + 1) * N + (k + 1) % N, (j + 1) * N + k) for j in range(4) for k in range(N)], f, lakk=True), 50)
        R += [belte(-.075, .02, .250, '#dbe3ee', .010), kasse((.05, -.255, -.03), (.10, .018, .12), '#f2f6fc', (0, 14, 0), .004)]
        return R

    # ------------------------------------------------ 2. fyrverkeri
    @del_
    def fyrverkeri():
        def rakett(z0, z1, r, spiss, stil):
            R = [drei([(r + .035, z1), (r + .03, z1 + .015), (r * .52, z1 + .20), (.012, z1 + .40), (0, z1 + .405)], spiss, 16), drei([(0, z1 + .02), (r + .035, z1)], spiss, 16)]
            if stil == 'spiral':
                n, m, st = 18, 7, 6
                for s in range(st):
                    q = n // st; ve = [(math.cos((s * q + k) / n * TAU + j / m * 2.2) * r, math.sin((s * q + k) / n * TAU + j / m * 2.2) * r, z0 + (z1 - z0) * j / m) for j in range(m + 1) for k in range(q + 1)]
                    R.append(obj(ve, [(j * (q + 1) + k, j * (q + 1) + k + 1, (j + 1) * (q + 1) + k + 1, (j + 1) * (q + 1) + k) for j in range(m) for k in range(q)], '#fff4e6' if s % 2 else '#f0283a'))
            elif stil == 'stjerner':
                R.append(drei([(r, z0), (r, (z0 + z1) / 2), (r, z1)], '#2a6fe8', 16, farg=filt('', .1)))
                for a, z, q in ((-.55, .50, .07), (.35, .34, .085), (-.4, .10, .085), (.5, -.04, .065), (-.1, -.17, .06), (.0, .6, .05)): R.append(T(stjerne((0, -r - .001, z), q, '#ffe27a', .02, glod=1.0), r=(0, 0, math.degrees(a))))
            else:
                b = 6
                for j in range(b): a, c = z0 + (z1 - z0) * j / b, z0 + (z1 - z0) * (j + 1) / b; R.append(drei([(r, a), (r, c)], '#ff5a3c' if j % 2 else GUL, 16))
            R += [ring((0, 0, z0 + .012), r, .017, GULL, 16, 4), drei([(0, z0 - .07), (r * .5, z0 - .07), (r * .62, z0), (r, z0 + .001)], '#6a5a78', 12), bane([(r * .75, .06, z0 + .3), (r * .75, .06, -1.0 + .02 * rnd.random())], .024, TRE, 5)]
            return R
        R = T(rakett(-.30, .56, .205, '#ff4152', 'stjerner'), (0, -.17, .03)) + T(rakett(-.32, .44, .175, GUL, 'spiral'), (-.30, .06, -.02), (0, -3.5, 0)) + T(rakett(-.32, .38, .175, '#3f8df5', 'striper'), (.30, .06, .0), (0, 3.5, 0))
        for z, f in ((.02, '#d9a566'), (.055, '#c4904f'), (-.015, '#e6b87c')):  # hyssing rundt bunten
            R.append(bane([(x, y, z + .012 * math.sin(i * 1.7)) for i, (x, y) in enumerate(((.0, -.392), (.14, -.345), (.40, -.10), (.495, .03), (.42, .2), (.2, .25), (-.2, .25), (-.42, .2), (-.495, .03), (-.40, -.10), (-.14, -.345)))], .02, f, 5, lukk=True))
        for s in (-1, 1): R.append(bane(kurv([(0, -.40, .02), (s * .10, -.45, .09), (s * .17, -.45, .03), (s * .08, -.44, -.01), (0, -.41, .02)], 3), .017, '#e6b87c', 5)); R.append(bane(kurv([(0, -.41, .02), (s * .05, -.45, -.08), (s * .09, -.43, -.19)], 2), .016, '#d9a566', 5))
        R.append(ball((0, -.42, .02), .032, '#d9a566', 1))
        R += [bane(kurv([(0, -.17, -.30), (.05, -.2, -.48), (-.05, -.24, -.62), (.03, -.24, -.76), (0, -.24, -.84)], 3), .02, '#8f86a8', 5)]
        for k in range(9): a = k / 9 * TAU; l = .13 if k % 2 else .085; R.append(bane([(0, -.24, -.87), (math.sin(a) * l, -.24, -.87 + math.cos(a) * l)], lambda u: .018 * (1 - u) + .002, '#ffb52e', 4, 2.6))
        R.append(ball((0, -.25, -.87), .048, '#fff0b0', 1, 3.4)); return R

    # ------------------------------------------------ 3. støvsuger
    @del_
    def stovsuger():
        rod = '#ee2b35'; k = []
        k += [drei([(0, -.24), (.27, -.24), (.37, -.18), (.405, -.07)], '#4b4b60', 24), drei([(.405, -.07), (.41, -.03), (.41, .03)], rod, 24, lakk=True), drei([(.41, .03), (.43, .04), (.43, .10), (.41, .11)], '#e8eef6', 24, lakk=True),
              drei([(.41, .11), (.395, .19), (.33, .29), (.21, .355), (.0, .375)], rod, 24, lakk=True, farg=filt('', .06, 5))]
        k += [bane(kurv([(-.2, 0, .32), (-.17, 0, .43), (0, 0, .47), (.17, 0, .43), (.2, 0, .32)], 3), .034, KREM, 6)]
        k += [skive((0, -.405, -.02), .055, KREM, .03, 12), skive((0, -.43, -.02), .03, '#48d06a', .015, 8, glod=1.8)]
        for s in (-1, 1): k += [T(drei([(0, 0), (.115, 0), (.13, .02), (.13, .06), (.09, .085), (0, .085)], KREM, 14), (s * .33, -.20, -.21), (90, 0, s * 28)), T(drei([(0, 0), (.055, 0), (.045, .02), (0, .02)], rod, 10), (s * .372, -.275, -.21), (90, 0, s * 28))]
        R = T(k, (-.06, .06, .09), (0, 0, 0), .98)
        P = kurv([(.12, -.27, .30), (.24, -.36, .36), (.40, -.36, .30), (.475, -.36, .08), (.42, -.38, -.13), (.22, -.40, -.20), (.07, -.40, -.26)], 7)
        R += [bane(P, lambda u: .052 + .013 * (1 if round(u * (len(P) - 1)) % 2 else -1), '#b7c6e6', 7), T(drei([(.075, 0), (.085, .02), (.085, .08), (.07, .10)], KULL, 10), (.075, -.215, .275), (55, 0, 40))]
        R += [drei([(.05, 0), (.05, .13), (.066, .14), (.066, .17), (0, .17)], '#e8eef6', 10, lakk=True)]; T(R[-1], (.05, -.40, -.38))
        R += [plate([(-.40, -.49), (.49, -.49), (.49, -.44), (.33, -.38), (.16, -.33), (-.06, -.33), (-.23, -.38), (-.40, -.44)], .30, rod, -.25, .03, lakk=True), kasse((.045, -.40, -.485), (.82, .22, .05), '#5a5a70', fas=.01)]
        R += [kasse((-.24 + i * .115, -.553, -.445), (.06, .02, .035), KREM, fas=.006) for i in range(6)]
        return R

    # ------------------------------------------------ 4. hårføner
    @del_
    def foner():
        rosa = '#ff5fae'; X = -.17; R = []
        k = [drei([(.165, -.40), (.17, -.28), (.19, -.10), (.265, .05), (.31, .18)], rosa, 22, lakk=True), drei([(.31, .18), (.295, .30), (.23, .41), (.12, .475), (0, .49)], rosa, 22, lakk=True),
             drei([(.17, -.50), (.225, -.50), (.235, -.48), (.205, -.40), (.165, -.385)], '#fff3e6', 22, lakk=True), drei([(.10, -.36), (.16, -.37), (.17, -.50)][::-1], '#7a3a4a', 14), drei([(.182, -.16), (.202, -.155), (.205, -.125), (.187, -.12)], '#fff3e6', 22)] + [T(kasse((0, -.170, -.285), (.046, .03, .13), '#ff8a1e', (-4, 0, 0), .012, glod=2.6), r=(0, 0, a)) for a in (-60, -30, 0, 30, 60)]
        # glødetråden stikker litt ut, så den synes rett forfra
        k += [bane([(math.cos(a) * (.135 - .0 * a), math.sin(a) * .135, -.47 - a * .0085) for a in np.linspace(0, TAU * 2.25, 26)], .023, '#ff7a1a', 5, 3.2)]
        k += [skive((0, -.27, .19), .185, '#fff3e6', .06, 18), skive((0, -.325, .19), .145, '#8a3560', .012, 16)] + [T(kasse((0, 0, 0), (.022, .016, .27 if i == 0 else .22), '#ffc2df', fas=0), (i * .062, -.343, .19)) for i in (-1, 0, 1)] + [ring((0, -.342, .19), .143, .012, '#ffc2df', 16, 4, 'y')]
        R += T(k, (X, 0, 0))
        H = kurv([(.05, 0, .20), (.20, 0, .165), (.36, 0, .09), (.455, 0, .03)], 3); R += [bane(H, lambda u: .098 - .018 * math.sin(u * 3), rosa, 10, lakk=True, flat=.95), T(drei([(0, -.03), (.09, -.025), (.1, 0), (.1, .03), (.08, .045)], '#fff3e6', 12), (.46, 0, .027), (0, -62, 0))]
        R += [kasse((.245, -.092, .15), (.11, .035, .055), '#46d0e8', (0, 22, 0), .015), kasse((.345, -.088, .10), (.045, .03, .05), GUL, (0, 26, 0), .012)]
        N = 40; c = lambda u: V((.485 - .10 * u * u, .02, -.02 - .46 * u)); R.append(bane([c(0) + V((0, 0, .04))] + [c(i / N) + V((math.cos(i / N * TAU * 6) * .052, math.sin(i / N * TAU * 6) * .052, 0)) for i in range(N + 1)], .019, '#8a6cf0', 4))
        R += [kasse((.375, .02, -.53), (.10, .08, .08), '#fff3e6', fas=.02)]
        return R

    # ------------------------------------------------ 5. løvblåser
    @del_
    def lovblaser():
        or_ = '#ff7a1c'; R = []; cx, cz = -.02, .44
        U = [(cx + math.cos(a) * r, cz + math.sin(a) * r * .98) for a, r in ((-(math.radians(62) + i / 17 * math.radians(298)), .335 + .145 * (i / 17) ** 1.2) for i in range(18))]  # sneglehuset vokser med klokka
        U += [(.455, .26), (.43, .08), (.38, -.10), (.02, -.10), (.06, .05)]; U = U[::-1]
        R += [plate(U, .50, or_, -.25, .05, lakk=True, seg=2)]
        R += [T(drei([(.30, 0), (.315, .02), (.30, .06), (.265, .075), (.25, .03), (0, .03)], KULL, 22, kant=35), (cx, -.245, cz), (90, 0, 0))]
        for i in range(5): a = i / 5 * TAU; R.append(T(obj([(.05, -.03, 0), (.21, -.075, 0), (.235, .03, .012), (.06, .04, .012)], [(0, 1, 2, 3)], '#ffe9c8'), (cx, -.283, cz), (90, 0, 0))); R[-1].data.transform(Matrix.Translation((cx, 0, cz)) @ Matrix.Rotation(a, 4, 'Y') @ Matrix.Translation((-cx, 0, -cz)))
        R += [ring((cx, -.315, cz), q, .012, '#c9ccda', 18, 4, 'y') for q in (.25, .165)] + [skive((cx, -.29, cz), .065, or_, .045, 12)]
        for i in range(8): a = i / 8 * TAU + .2; R.append(bane([(cx + math.cos(a) * .06, -.32, cz + math.sin(a) * .06), (cx + math.cos(a) * .255, -.315, cz + math.sin(a) * .255)], .010, '#c9ccda', 4))
        R += [bane(kurv([(-.36, 0, .66), (-.33, 0, .88), (-.12, 0, .985), (.12, 0, .975), (.22, 0, .84)], 4), .048, KULL, 8), kasse((-.02, -.045, .955), (.12, .05, .05), '#ff3b3b', (0, -4, 0), .012)]
        R += [T(drei([(.19, 0), (.20, .02), (.20, .10), (.185, .12)], KULL, 16), (.20, 0, -.17))]
        k = [drei([(.128, -.62), (.15, -.32), (.17, .0)], '#66667e', 16), drei([(.145, -.42), (.16, -.41), (.163, -.35), (.15, -.34)], or_, 16), drei([(.155, -.14), (.172, -.13), (.175, -.07), (.163, -.06)], or_, 16)]
        R += T(k, (.20, 0, -.15), (0, 9, 0))
        R += [T(drei([(0, .03), (.13, .03), (.15, 0), (.165, 0), (.16, .06), (.14, .22), (.142, .25)], KULL, 16, f=lambda a, j: 1 + (.45 * abs(math.cos(a)) if 1 <= j <= 4 else 0)), (.075, 0, -.98), (0, 5, 0))]
        def lov(p, r, s, f):  # høstløv som henger igjen
            Uu = [(0, -.5), (.12, -.28), (.42, -.30), (.32, -.05), (.52, .12), (.24, .18), (.16, .30), (0, .56), (-.16, .30), (-.24, .18), (-.52, .12), (-.32, -.05), (-.42, -.30), (-.12, -.28)]
            return [T(o, p, r, s) for o in (plate(Uu, .08, f, 0, 0), bane([(0, -.02, .4), (0, -.03, -.8)], .035, '#8a4a20', 4))]
        R += lov((-.06, -.165, -.80), (0, 38, -14), .30, '#ffb35a') + lov((.25, -.165, -.58), (0, -30, 14), .24, '#e8432e')
        return R

    # ------------------------------------------------ 6. brannslukker
    @del_
    def slukker():
        rod = '#f0202c'; R = [drei([(.10, -.40), (.21, -.375), (.33, -.29), (.385, -.17), (.39, -.05), (.39, .80), (.36, .90), (.27, .965), (.15, .985), (0, .97)], rod, 24, lakk=True, farg=filt('', .05, 4)), drei([(.392, .72), (.402, .725), (.402, .765), (.392, .77)], '#ffffff', 24)]
        def lapp(r, a0, a1, z0, z1, f, n=7): ve = [(math.sin(a) * r, -math.cos(a) * r, z) for z in (z0, z1) for a in np.linspace(a0, a1, n)]; return obj(ve, [(k, k + 1, n + k + 1, n + k) for k in range(n - 1)], f)
        R += [lapp(.396, -.78, .78, .02, .62, '#fff6ea'), lapp(.399, -.78, .78, .02, .075, '#ffb02e'), lapp(.399, -.78, .78, .565, .62, '#ffb02e')]
        fl = lambda s, f, y: plate([(x * s, .30 + z * s) for x, z in ((0, -.5), (.24, -.45), (.38, -.25), (.38, -.02), (.27, .20), (.20, .06), (.10, .30), (-.06, .56), (-.10, .28), (-.22, .10), (-.30, .22), (-.39, -.02), (-.38, -.25), (-.24, -.45))], .03, f, y, .006)
        R += [fl(.46, '#ff5a1f', -.405), T(fl(.25, '#ffd970', -.417), (0, 0, -.055))]
        R += [drei([(.0, -.60), (.09, -.60), (.11, -.58), (.11, -.45), (.14, -.44), (.14, -.38), (.1, -.37)], GULL, 12, kant=30)]
        R += [plate([(-.06, -.56), (-.06, -.49), (-.30, -.50), (-.47, -.58), (-.49, -.64), (-.44, -.65), (-.28, -.57)], .11, KULL, -.055, .015), plate([(-.06, -.62), (-.06, -.57), (-.22, -.63), (-.38, -.76), (-.42, -.83), (-.37, -.84), (-.20, -.70)], .11, '#ff3a3a', -.055, .015)]
        R += [ring((-.17, -.08, -.60), .055, .012, GULL, 12, 4, 'y')]
        R += [T(drei([(0, 0), (.115, 0), (.125, .02), (.115, .045), (.095, .045), (.095, .03), (0, .03)], GULL, 16, kant=30), (0, -.10, -.505), (90, 0, 0)), skive((0, -.128, -.505), .092, '#ffffff', .008, 14)]
        for a0, a1, f in ((-120, -35, '#ff3b3b'), (-30, 60, '#37c45a')): q = [math.radians(a) for a in np.linspace(a0, a1, 4)]; R.append(obj([(math.sin(a) * r_, -.1375, -.505 + math.cos(a) * r_) for r_ in (.052, .085) for a in q], [(k, k + 1, 5 + k, 4 + k) for k in range(3)], f))
        R += [bane([(-.02, -.142, -.53), (.035, -.142, -.44)], .010, '#33324a', 4)]
        R += [bane(kurv([(.08, 0, -.50), (.26, -.02, -.46), (.42, -.04, -.52), (.45, -.04, -.66), (.32, -.04, -.76), (.15, -.02, -.74), (.06, 0, -.71)], 4), .046, '#5a5a72', 8), T(drei([(.055, 0), (.065, .01), (.065, .07), (.05, .08)], GULL, 10), (.10, 0, -.51), (0, 90, 0))]
        R += [drei([(0, -.90), (.15, -.93), (.225, -1.02), (.25, -1.02), (.245, -.98), (.15, -.80), (.085, -.72), (.07, -.66), (0, -.65)], KULL, 18, kant=50, f=lambda a, j: 1), drei([(.232, -1.0), (.262, -.995), (.262, -.965), (.236, -.955)], '#ffffff', 18)]
        return R

    # ------------------------------------------------ 7. grøtkjele
    @del_
    def grot():
        gr = '#ffe9bf'; R = [drei([(0, -.33), (.33, -.33), (.375, -.30), (.385, -.24), (.385, .10), (.41, .115), (.41, .145), (.37, .15)], STAL, 26, lakk=True, farg=filt('', .05, 5)), drei([(.386, -.25), (.394, -.24), (.394, -.20), (.386, -.19)], '#ff8a4a', 26, lakk=True), drei([(.386, .02), (.394, .03), (.394, .05), (.386, .06)], '#f2f6fc', 26, lakk=True)]
        def renn(a, j):  # grøt som renner over kanten
            if j not in (0, 1): return 0
            q = .5 + .5 * math.sin(a * 5 + 1.1) * (.7 + .3 * math.sin(a * 2 + .4)); return (-.24 * q ** 2.2 - .02) * (1 if j == 0 else .75)
        R += [drei([(.40, .14), (.435, .15), (.425, .175), (.36, .23), (.0, .27)], gr, 30, h=renn, kant=180)]
        lk = [drei([(.36, 0), (.40, 0), (.41, .025), (.395, .045), (.33, .10), (.20, .15), (0, .165)], STAL, 26, lakk=True, farg=filt('', .05, 5)), drei([(0, 0), (.36, 0)], '#9aa6b8', 14), drei([(.05, .15), (.05, .19), (.085, .20), (.10, .235), (.08, .275), (0, .285)], '#e8323c', 12, lakk=True), T(drei([(.025, 0), (.025, .06), (.04, .065), (.04, .10), (0, .105)], GULL, 8), (.22, -.04, .13))]
        R += T(lk, (-.02, .0, .215), (5, -11, 0))
        for s in (-1, 1): R += [bane(kurv([(s * .37, -.10, .02), (s * .46, -.10, .03), (s * .50, 0, .035), (s * .46, .10, .03), (s * .37, .10, .02)], 3), .038, '#e8323c', 7, lakk=True)]
        R += [bane(kurv([(.16, -.30, .16), (.29, -.34, .32), (.43, -.37, .50)], 2), lambda u: .036 + .016 * u, '#d08a45', 7), ball((.435, -.372, .505), .054, '#d08a45', 1)]
        R += [kasse((-.20, -.35, .195), (.12, .10, .055), '#ffd65e', (28, 6, 18), .015), T(ball((0, 0, 0), .085, '#ffe08a', 1, s=(1.2, .9, .35)), (-.2, -.37, .175), (30, 0, 0))]
        R += [ball((x, y, z), .014, '#b0622a', 1) for x, y, z in ((.02, -.40, .185), (.08, -.41, .165), (-.05, -.41, .17), (-.32, -.29, .185), (.05, -.425, .11))]
        R += [drei([(.10, -.37), (.12, -.365), (.12, -.335), (.10, -.33)], '#d9743a', 12, kant=30), drei([(.045, -.45), (.06, -.50), (.085, -.505), (.085, -.45), (.06, -.43), (.06, -.36)], '#e8834a', 12, kant=40), T(bane([(0, 0, 0), (.13, 0, 0)], .022, '#d9743a', 6), (.05, -.03, -.41)), ring((.19, -.03, -.41), .06, .018, '#e8323c', 12, 5, 'x')]
        R += [kule((x, y, z), r, '#eef4ff', n=8) for x, y, z, r in ((-.06, -.03, -.52, .06), (.05, -.04, -.54, .065), (.13, .0, -.53, .045), (-.14, .0, -.54, .045))]
        return R

    # ------------------------------------------------ 8. vifte
    @del_
    def vifte():
        tu = '#2be0d2'; R = []
        def staal(b, y, r): return [bane([(math.cos(a) * .07, y - b, math.sin(a) * .07), (math.cos(a) * .24, y - b * .8, math.sin(a) * .24), (math.cos(a) * r, y, math.sin(a) * r)], .0105, '#fff6e6', 3) for a in (i / 14 * TAU + .1 for i in range(14))]
        k = [ring((0, 0, 0), .435, .027, '#fff6e6', 26, 6, 'y', lakk=True), ring((0, -.105, 0), .25, .011, '#fff6e6', 20, 3, 'y'), ring((0, -.055, 0), .355, .011, '#fff6e6', 22, 3, 'y')] + staal(.13, 0, .43)
        for i in range(4):  # fire vridde blader
            U = [(math.cos(t) * .175 + .215, math.sin(t) * (.135 + .035 * math.cos(t))) for t in (q / 14 * TAU for q in range(14))]; vri = lambda w: .02 - w * .42; c = len(U)
            ve = [(x, vri(w) + sd * .024, w) for sd in (0, 1) for x, w in U]; fa = [tuple(range(c)), tuple(range(2 * c - 1, c - 1, -1))] + [(q + c, (q + 1) % c + c, (q + 1) % c, q) for q in range(c)]
            o = skarp(obj(ve, fa, tu, lakk=True), 50); o.data.transform(Matrix.Rotation(i / 4 * TAU + .4, 4, 'Y')); k.append(o)
        k += [T(drei([(.085, 0), (.09, .03), (.075, .07), (0, .085)], GULL, 14), (0, -.095, 0), (90, 0, 0)), drei([(0, 0), (.10, .02), (.15, .08), (.16, .2), (.13, .27), (0, .30)], tu, 16, lakk=True)]; T(k[-1], (0, .08, 0), (-90, 0, 0))
        R += T(k, (0, -.16, -.055), (5, 0, 0))
        R += [bane(kurv([(0, .20, -.02), (0, .24, .16), (0, .16, .33), (0, .10, .42)], 3), .055, '#fff6e6', 8), drei([(0, .53), (.27, .53), (.33, .51), (.335, .47), (.27, .43), (.10, .395), (0, .39)][::-1], tu, 24, lakk=True), drei([(.336, .475), (.345, .48), (.345, .50), (.336, .505)], GULL, 24)]
        R[-3:] = [R[-3]] + [T(o, (0, .06, 0)) for o in R[-2:]]
        R += [skive((s * .10, -.215, .455), .034, f, .03, 10, (-18, 0, 0)) for s, f in ((-1, '#ff5a5a'), (0, '#fff6e6'), (1, GUL))]
        return R

    # ------------------------------------------------ 9. do
    @del_
    def do():
        hv = '#fbfcff'; tr = '#b8682f'; R = []; ov = lambda o: T(o, (0, -.10, 0), s=(.92, 1.08, 1))
        R += [ov(drei([(.0, -.5), (.25, -.5), (.26, -.47), (.21, -.42), (.165, -.33), (.18, -.25), (.27, -.13), (.325, -.03), (.335, .01), (.31, .03), (.26, .035)], hv, 24, lakk=True, kant=70)), ov(drei([(.27, .035), (.24, .0), (.17, -.035), (0, -.04)], '#4cc0ff', 16, glod=1.0, lakk=True))]
        ve, n = [], 24
        for q, z in ((.215, .045), (.235, .075), (.325, .075), (.345, .05), (.33, .032)): ve += [(math.cos(k / n * TAU) * q, math.sin(k / n * TAU) * q, z) for k in range(n)]
        R += [ov(skarp(obj(ve, [(j * n + (k + 1) % n, j * n + k, (j + 1) * n + k, (j + 1) * n + (k + 1) % n) for j in range(4) for k in range(n)], tr, f=filt('', .25, 9)), 50))]
        R += [plate([(math.cos(a) * .29, .245 + math.sin(a) * (.235 if math.sin(a) > 0 else .20)) for a in (k / 20 * TAU for k in range(20))], .045, tr, .235, .014, f=filt('', .25, 9)), plate([(math.cos(a) * .20, .245 + math.sin(a) * .155) for a in (k / 14 * TAU for k in range(14))], .02, '#cf8244', .225, .008)]
        for s in (-1, 1): R += [T(drei([(0, 0), (.03, 0), (.03, .07), (0, .07)], GULL, 8), (s * .13 - .035, .25, .075), (0, 90, 0))]
        R += [kasse((0, .29, .345), (.80, .30, .25), hv, fas=.045, seg=2, lakk=True), kasse((0, .29, .478), (.86, .35, .05), tr, fas=.016, f=filt('', .25, 9)), bane([(0, .33, .24), (0, .33, -.2)], .045, GULL, 8)]
        R += [bane([(.36, .27, .43), (.455, .20, .43), (.455, .10, .42)], .02, GULL, 6)] + [ring((.455, .10, .385 - i * .052), .02, .008, GULL, 7, 3, 'y' if i % 2 else 'x', s=(.8, 1.25, 1)) for i in range(7)]
        R += [T(drei([(0, -.075), (.035, -.07), (.045, -.03), (.03, .03), (.025, .06), (0, .07)], '#e8323c', 10, lakk=True), (.455, .10, -.03))]
        dr = lambda p, s: T(drei([(0, -.5), (.32, -.42), (.46, -.12), (.33, .2), (.10, .55), (0, .75)], '#3db4ff', 9, lakk=True, kant=180), p, s=s)
        R += [dr((-.40, -.34, .20), .105), dr((-.27, -.42, .13), .06), dr((.36, -.40, -.17), .11)]
        return R

    # ------------------------------------------------ 10. trafikkjegle
    @del_
    def kjegle():
        o_ = '#ff6414'; hv = '#fbfcff'; r = lambda z: .365 - .315 * (z + .41) / .91
        def bit(z0, z1, f, m=1, u=0): return drei([(r(z0 + (z1 - z0) * j / m) + u, z0 + (z1 - z0) * j / m) for j in range(m + 1)], f, 26, lakk=True, farg=filt('', .06, 5))
        k = [bit(-.41, -.24, o_, 2), bit(-.24, -.045, hv, 2, .012), bit(-.045, .10, o_, 2), bit(.10, .255, hv, 2, .012), bit(.255, .46, o_, 2), drei([(r(.46), .46), (r(.46) - .004, .49), (.045, .505), (.03, .49), (0, .46)], '#ff8a4a', 18)]

        R = k + [kasse((0, 0, -.455), (.97, .86, .09), o_, fas=.03, seg=2, lakk=True), drei([(.40, -.412), (.41, -.40), (.385, -.385), (.36, -.38)], '#ff8a4a', 26)]
        R += [kasse((s * .40, q * .345, -.40), (.10, .09, .035), '#ff8a4a', fas=.012) for s in (-1, 1) for q in (-1, 1)]
        R += [sno((-.34, -.28, -.415), .15, .13, .09), sno((.33, -.33, -.415), .10, .08, .06, 8), stjerne((.12, -.315, .02), .075, '#ffd970', .015, r0=(-19, 0, 22))]
        return R

    # ------------------------------------------------ 11. nisselue
    @del_
    def lue():
        rod = '#e4202e'; R = []; n, m = 32, 15; akse = lambda u: V((.30 * max(0, u - .45) ** 1.7 * 2.3, 0, -.32 + .80 * u - .28 * max(0, u - .62) ** 1.6)); ve, fa = [], []; rad = lambda u: .425 * (1 - u) ** .72 * (1 + .10 * math.sin(u * 9)) + .052
        for j in range(m):
            u = j / (m - 1); c = akse(u); t = (akse(u + .02) - akse(u - .02)).normalized(); x = V((t.z, 0, -t.x)); r = rad(u)
            for k in range(n): a = k / n * TAU; q = r * (1 + (.035 if (k + j) % 2 else -.035) * (1 - .5 * u)); ve.append(c + x * (math.cos(a) * q) + V((0, 1, 0)) * (math.sin(a) * q))
        fa = [(j * n + k, j * n + (k + 1) % n, (j + 1) * n + (k + 1) % n, (j + 1) * n + k) for j in range(m - 1) for k in range(n)]
        o = obj(ve, fa, rod, f=lambda co, c: np.array(c) * (1 + .12 * noise.noise(co * 6))); R.append(o)
        def paa(a, u, ut_=.012): c = akse(u); t = (akse(u + .02) - akse(u - .02)).normalized(); x = V((t.z, 0, -t.x)); q = rad(u) * 1.02 + ut_; return c + x * (math.cos(a) * q) + V((0, 1, 0)) * (math.sin(a) * q)
        def maske(a, u, h, f): return [obj([paa(a, u - h * .55), paa(a + s * .085, u + h * .15), paa(a + s * .085, u + h * .75), paa(a, u + h * .1), paa(a + s * .045, u + h * .15, .03)], [q if s > 0 else q[::-1] for q in ((0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4))], f) for s in (-1, 1)]  # én strikkemaske er en V
        for k in range(24): a = k / 24 * TAU; R += maske(a, .27, .075, '#fff3e2') + maske(a, .355 if k % 2 else .43, .075, '#fff3e2')
        ve, fa = [], []; n, m = 30, 9  # pelskanten
        for k in range(n):
            for j in range(m): t = j / m * TAU; a = k / n * TAU; q = 1 + rnd.uniform(-.12, .14); ve.append((math.cos(a) * (.375 + .115 * math.cos(t) * q), math.sin(a) * (.375 + .115 * math.cos(t) * q) * .98, -.375 + .125 * math.sin(t) * q))
        R.append(obj(ve, [(k * m + j, ((k + 1) % n) * m + j, ((k + 1) % n) * m + (j + 1) % m, k * m + (j + 1) % m) for k in range(n) for j in range(m)], '#fffaf2'))
        R.append(ball(akse(1) + V((.045, 0, -.01)), .135, '#fffaf2', 2, ujevn=.09)); return R

    # ------------------------------------------------ 12. toppstjerne
    @del_
    def stjerne_():
        R = []; cz = .035
        def lag(r, inni, y, dyp, f, glod=1, bak=False):
            ve = [(0, 0, dyp)] + [(math.sin(q * math.pi / 5) * r * (1 if q % 2 == 0 else inni), math.cos(q * math.pi / 5) * r * (1 if q % 2 == 0 else inni), 0) for q in range(10)]; fa = [(0, 1 + (q + 1) % 10, 1 + q) for q in range(10)]
            if bak: ve.append((0, 0, -dyp)); fa += [(11, 1 + q, 1 + (q + 1) % 10) for q in range(10)]
            o = L.objekt('st', ve, fa, glatt=False)
            if bak: endre(o, ('BEVEL', dict(width=.018, segments=1)))
            return T(skarp(myk(mal(o, f, glod)), 20), (0, y, cz), (90, 0, 0))
        R += [lag(.52, .50, 0, .24, GULL, 1, True), lag(.30, .48, -.135, .15, '#ffe58a', 1.75)]
        f_ = ['#ff3b4e', '#38b6ff', '#3fd268', '#ff6fc4', '#b07bff']
        for q in range(5):
            a = q * TAU / 5; R.append(kule((math.sin(a) * .465, -.03, cz + math.cos(a) * .465), .056, f_[q], n=10, lakk=True)); b = a + TAU / 10
            R.append(kule((math.sin(b) * .235, -.115, cz + math.cos(b) * .235), .045, f_[(q + 2) % 5], n=8, lakk=True))
            for s in (.27, .355): R.append(kule((math.sin(a) * s, -.24 + s * .43, cz + math.cos(a) * s), .026, '#fff6d8', n=6, glod=1.6))
        R += [ball((0, -.275, cz), .065, '#ff3b4e', 2, 1.0, True), ring((0, -.255, cz), .068, .016, GULL, 14, 5, 'y')]
        R += [drei([(.0, -.50), (.13, -.50), (.15, -.48), (.12, -.33), (.09, -.22), (0, -.2)], '#e8323c', 14, lakk=True), ring((0, 0, -.485), .145, .022, GULL, 16, 5), ring((0, 0, -.36), .125, .016, GULL, 16, 5)]
        return R

    # ------------------------------------------------ 13. kjempegulrot
    @del_
    def gulrot():
        R = []; n = 20; Z = [-.52, -.505, -.46, -.36, -.34, -.32, -.18, -.04, -.02, .0, .15, .30, .32, .34, .50, .64, .66, .68, .82, .94, 1.0]; spor = {4, 8, 12, 16}
        r = lambda z: (.43 * max(0, 1 - ((z + .40) / 1.44) ** 1.45) ** .95 + .012) if z > -.36 else .44 * max(.0, 1 - ((-.36 - z) / .18) ** 2) ** .5
        ax = lambda z: .055 * math.sin((z + .3) * 2.2)
        ve = []; o_ = np.array(L.lin('#ff7a12')); 
        for j, z in enumerate(Z):
            for k in range(n): a = k / n * TAU; q = max(.008, r(z)) * (.945 if j in spor and math.sin(a * 2 + j) > -.45 else 1) * (1 + .025 * math.sin(a * 3 + z * 5)); ve.append((ax(z) + math.cos(a) * q, math.sin(a) * q * .92, z))
        m = len(Z); fa = [(j * n + k, j * n + (k + 1) % n, (j + 1) * n + (k + 1) % n, (j + 1) * n + k) for j in range(m - 1) for k in range(n)] + [tuple(range(n))[::-1], tuple((m - 1) * n + k for k in range(n))]
        o = obj(ve, fa, '#ff7a12', f=lambda co, c: np.array(c) * (1.0 + .10 * noise.noise(co * 5) + .10 * co.z)); a = o.data.color_attributes['Col'].data
        for i in range(m * n):
            if i // n in spor and math.sin((i % n) / n * TAU * 2 + i // n) > -.45: a[i].color = (*(o_ * (.60, .36, .5)), 1)
        R.append(o)
        def blad(p, vinkel, tilt, l, w, f, m=9):  # flikete blad: smal stilk, så fliker som blir mindre mot tuppen
            ve, fa = [], []
            for j in range(m):
                u = j / (m - 1); b = .022 if u < .2 else w * (1 if j % 2 else .52) * math.sin(min(1, (u - .1) / .9) ** .8 * math.pi * .93) ** .7 + .008; y = -.35 * l * u * u; zz = -l * u - (.05 * l if j % 2 else 0)
                ve += [(-b, y + .015, zz), (0, y - .035, -l * u), (b, y + .015, zz), (0, y + .035, -l * u)]
            for j in range(m - 1): fa += [(j * 4 + k, (j + 1) * 4 + k, (j + 1) * 4 + (k + 1) % 4, j * 4 + (k + 1) % 4) for k in range(4)]
            o = obj(ve, fa + [(0, 1, 2, 3), tuple((m - 1) * 4 + k for k in (3, 2, 1, 0))], f, glatt=True, f=lambda co, c: np.array(c) * (1 - .5 * co.z)); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); return T(o, p, (tilt, vinkel, 0))
        for i, (v, t, l, w) in enumerate(((0, 4, .60, .105), (30, 2, .60, .10), (-30, 2, .60, .10), (58, -4, .53, .095), (-58, -4, .53, .095), (17, -24, .56, .10), (-17, -24, .56, .10), (0, -38, .50, .10))): R.append(blad((ax(-.5), -.02 if t > 0 else .03, -.46), v, t, l, w, ('#46c452', '#2f9e44', '#74d95e')[i % 3]))
        R += [T(drei([(.10, 0), (.13, .03), (.10, .07), (0, .08)], '#2f8a3c', 10), (ax(-.5), 0, -.56))]
        return R

    # ------------------------------------------------ 14. stekespader
    @del_
    def spade():
        def bl(z0, z1, b0, b1, y, f, hull, lakk, x0=0):  # blad satt sammen av sprosser, så det er ekte hull
            R = [plate([(-b0, z0), (b0, z0), (b0 * 1.03, z0 + .07), (-b0 * 1.03, z0 + .07)], .035, f, y, .012, lakk=lakk), plate([(-b1, z1 - .09), (b1, z1 - .09), (b1 * .96, z1), (-b1 * .96, z1)], .035, f, y, .012, lakk=lakk)]
            N = hull + 1
            for i in range(N):
                c0, c1 = ((-1 + 2 * i / (N - 1)) * (b - w) for b, w in ((b0, .033), (b1, .033))); R.append(plate([(c0 - .031, z0 + .04), (c0 + .031, z0 + .04), (c1 + .031, z1 - .05), (c1 - .031, z1 - .05)], .033, f, y + .001, .010, lakk=lakk))
            return R
        a = bl(.18, .60, .165, .205, -.12, '#dde6f2', 3, True) + [bane(kurv([(0, -.10, .20), (0, -.07, .08), (0, -.10, -.1), (0, -.10, -.22)], 2), .032, '#c3cedd', 6, lakk=True), bane([(0, -.10, -.20), (0, -.10, -.24), (0, -.10, -.42), (0, -.10, -.60), (0, -.10, -.625)], lambda u: .058 if .1 < u < .95 else .04, '#1fb9b4', 8, lakk=True), ring((0, -.10, -.645), .035, .012, '#c3cedd', 10, 4, 'y')]
        rd = lambda co, c: np.array(c) * (1 + .12 * noise.noise(V((co.x * 14, 0, co.z * 3))))
        b = [plate([(-.10, .14), (.10, .14), (.19, .24), (.215, .42), (.21, .60), (-.17, .54), (-.205, .40), (-.19, .24)], .055, '#e8323c', .06, .02, seg=2, f=rd), bane([(0, .09, .20), (0, .09, -.10), (0, .09, -.40), (0, .09, -.60), (0, .09, -.63)], lambda u: .045 + .022 * u if u < .95 else .04, '#d9974f', 8)]
        b += [plate([(x * .055, .40 + z * .055) for x, z in ((0, -1.1), (.95, -.1), (1.05, .5), (.6, .9), (0, .5), (-.6, .9), (-1.05, .5), (-.95, -.1))], .012, '#fff1da', .052, 0), T(drei([(.066, 0), (.07, .01), (.072, .05), (.068, .06)], '#e8323c', 8), (0, .09, -.50))]
        R = T(a, (0, 0, -.02), (0, -42, 0)) + T(b, (0, 0, -.02), (0, 42, 0))
        for i, z in enumerate((-.045, 0, .045)): R += [bane([(math.cos(q) * .08, -.005 + math.sin(q) * (.15 if abs(math.sin(q)) > .6 else .11), -.02 + z + .05 * math.cos(q) * (1 if i % 2 else -1)) for q in (k / 12 * TAU for k in range(12))], .022, ('#e6b87c', '#cf9c5c', '#e6b87c')[i], 5, lukk=True)]
        R += [bane(kurv([(.05, -.18, -.02), (.10, -.21, -.12), (.07, -.2, -.22)], 2), .017, '#e6b87c', 5), bane(kurv([(-.04, -.18, -.02), (-.09, -.21, -.10), (-.12, -.2, -.17)], 2), .017, '#e6b87c', 5)]
        return R

    # ------------------------------------------------ 15. ski
    @del_
    def ski():
        def w(z): return .29 - .035 * math.cos(z * 1.7) ** 2 if z < .85 else .262 * max(0, 1 - ((z - .85) / .66) ** 2.1) ** .6 + .012
        def ax(z): return .12 - (.62 * max(0, (z - .72) / .78) ** 2.1) - .02 * math.cos(z * 2)
        Z = [-1.5, -1.46, -1.2, -.9, -.6, -.3, 0, .3, .6, .8, .95, 1.08, 1.2, 1.3, 1.39, 1.45, 1.495]
        def band(u0, u1, f, y, tykk=0, nu=1, lakk=False, Zz=Z):
            ve = []; m = len(Zz); c = nu + 1
            W = lambda z: w(z) * (.93 if z < -1.49 else 1)
            for lagi in ((0, 1) if tykk else (0,)):
                for z in Zz: t = V((0, ax(z + .01) - ax(z - .01), .02)).normalized(); nn = V((0, -t.z, t.y)); ve += [V((W(z) * (u0 + (u1 - u0) * k / nu), ax(z), z)) + nn * (y - lagi * tykk) for k in range(c)]
            fa = [(j * c + k, j * c + k + 1, (j + 1) * c + k + 1, (j + 1) * c + k) for j in range(m - 1) for k in range(nu)]
            if tykk:
                q = m * c; fa += [tuple(x + q for x in f_[::-1]) for f_ in fa]; fa += [(j * c, (j + 1) * c, (j + 1) * c + q, j * c + q) for j in range(m - 1)] + [(j * c + nu, j * c + nu + q, (j + 1) * c + nu + q, (j + 1) * c + nu) for j in range(m - 1)] + [tuple(range(q, q + c)) + tuple(range(c - 1, -1, -1)), tuple(range(q - c, q)) + tuple(range(2 * q - 1, 2 * q - c - 1, -1))]
            return skarp(obj(ve, fa, f, lakk=lakk, f=lambda co, cc: np.array(cc) * (1 + .13 * noise.noise(V((co.x * 12, 0, co.z * 2.2))))), 50)
        R = [band(-1, 1, '#dba05c', 0, .085, 2), band(-.93, -.32, '#e5242f', .008, nu=1, lakk=True), band(.32, .93, '#e5242f', .008, nu=1, lakk=True), band(-.22, .22, GUL, .008, nu=1), band(-.32, -.22, '#fff1da', .008), band(.22, .32, '#fff1da', .008)]
        # binding av lær: såle, tåstykke, reim og spenne
        R += [plate([(-.15, -.50), (.15, -.50), (.17, -.1), (.19, .18), (.12, .32), (-.12, .32), (-.19, .18), (-.17, -.1)], .05, '#6b3d22', .045, .015), T(kasse((0, 0, 0), (.24, .05, .10), KULL, fas=.015), (0, .02, -.42))]
        for z, b, h, f in ((.10, .085, .25, '#a8602e'), (-.30, .06, .20, '#8a4a22')):
            P = [(-math.cos(q) * .285, .07 - math.sin(q) * h, z) for q in np.linspace(0, math.pi, 9)]; R.append(bane(P, b, f, 6, flat=.28, opp=(0, 0, 1))); R += [skive((s * .262, .035, z), .03, GULL, .02, 8, (0, 0, s * 60)) for s in (-1, 1)]
        R += [kasse((.05, -.195, .10), (.15, .03, .20), GULL, (0, 0, 8), .012), kasse((.05, -.205, .10), (.075, .03, .12), '#a8602e', (0, 0, 8), .008), bane([(.05, -.225, .10), (.12, -.215, .10)], .012, GULL, 5)]
        R += sting((-.20, -.165, .155), (-.06, -.20, .155), n=3) + sting((-.20, -.165, .045), (-.06, -.20, .045), n=3)
        for z, s in ((.74, .13), (-.98, .13)):  # malt snøkrystall
            for i in range(3): q = i / 3 * math.pi; d = V((math.cos(q), 0, math.sin(q))) * s; c = V((0, ax(z) - .02, z)); R.append(bane([c - d, c + d], .017, '#ffffff', 4))
        return R

    # ------------------------------------------------ 16. strykebrett
    @del_
    def strykebrett():
        def w(z): return .465 * (1 if z < .35 else max(0, 1 - ((z - .35) / 1.13) ** 2.3) ** .62) * (1 if z > -1.4 else 1 - .10 * ((-1.4 - z) / .08) ** 2)
        n = 8; Z = list(np.linspace(-1.46, 1.30, 21)) + [1.38, 1.43, 1.46]; fr = ['#ffffff', '#8fc4ff', '#2f7be8']; bit = [([], []) for _ in fr]; buk = lambda u, z: -.20 - .035 * (1 - u * u) - .012 * noise.noise(V((u * 3, 0, z * 3)))
        for j in range(len(Z) - 1):
            for k in range(n):
                f = (k % 2) + (j % 2); ve, fa = bit[f]; i0 = len(ve); us = (-1 + 2 * k / n, -1 + 2 * (k + 1) / n); ve += [(us[a] * w(Z[b]) * .985, buk(us[a], Z[b]), Z[b]) for a, b in ((0, j), (1, j), (1, j + 1), (0, j + 1))]; fa.append((i0, i0 + 1, i0 + 2, i0 + 3))
        R = [obj(ve, fa, f) for (ve, fa), f in zip(bit, fr)]
        Zk = [-1.46, -1.40, -.6, .2, .5, .7, .88, 1.04, 1.18, 1.29, 1.38, 1.44]; K_ = [(w(z), z) for z in Zk] + [(.07, 1.483), (-.07, 1.483)] + [(-w(z), z) for z in Zk[::-1]] + [(-.38, -1.487), (.38, -1.487)]
        R += [bane([(x * .985, -.185, z) for x, z in K_], .038, '#2563d8', 6, lukk=True), plate([(x * .97, z) for x, z in K_], .07, '#9fb0c8', -.17, 0)]
        # brent merke etter strykejernet
        U = [(0, .62), (.11, .47), (.18, .28), (.205, .08), (.20, -.02), (-.20, -.02), (-.205, .08), (-.18, .28), (-.11, .47)]; R += [plate([(x * 1.12, z * 1.06 - .33) for x, z in U], .02, '#c98a52', -.236, 0), plate([(x * .92, z * .93 - .31) for x, z in U], .02, '#7a4526', -.241, 0)]
        R += [skive((x, -.262, z - .33), .018, '#e8b27c', .006, 6) for x, z in ((0, .47), (.08, .30), (-.08, .30), (.11, .10), (-.11, .10), (0, .13))]
        for y, z0, z1, x1 in ((.0, -1.30, .62, .10), (.12, -1.60, .30, .16)):  # sammenlagte bein bak, festet under brettet
            R += [bane([(-.38, y, z0), (.38, y, z0)], .032, '#dfe7f2', 6, lakk=True)] + [bane(kurv([(q * .38, y, z0), (q * (.38 + x1) / 2, y, (z0 + z1) / 2), (q * x1, y - .01, z1), (q * x1, -.12, z1 + .10)], 2), .030, '#dfe7f2', 6, lakk=True) for q in (-1, 1)]
        R += [bane([(x - .07, .12, -1.60), (x + .07, .12, -1.60)], .058, '#ff5a5a', 8) for x in (-.24, .24)]
        return R

    # ------------------------------------------------ 17. pizzaeske
    @del_
    def pizza():
        pp, pm = '#d79a5c', '#b87a40'; R = []; Y = .20
        R += [kasse((0, Y, 0), (.98, .05, .98), pm, fas=.012)] + [kasse((s * .475, Y - .09, 0), (.035, .19, .98), pp, fas=.012) for s in (-1, 1)] + [kasse((0, Y - .09, s * .475), (.95, .19, .035), pp, fas=.012) for s in (-1, 1)]
        def bue(a0, a1, r0, r1, y0, y1, f, n): # sektor av pizza mot kameraet
            q = np.linspace(math.radians(a0), math.radians(a1), n); ve = [(0, y0, 0)] + [(math.sin(a) * r0, y0, math.cos(a) * r0) for a in q] + [(math.sin(a) * r1, y1, math.cos(a) * r1) for a in q]; return obj(ve, [(0, 1 + k, 2 + k)[::-1] for k in range(n - 1)] + [(1 + k, 1 + n + k, 2 + n + k, 2 + k) for k in range(n - 1)], f)
        pz = [bue(-150, 150, .36, .40, Y - .12, Y - .03, '#ffdb70', 20)]
        q = [math.radians(a) for a in np.linspace(-152, 152, 22)]; pz += [bane([(math.sin(a) * .40, Y - .09, math.cos(a) * .40) for a in q], lambda u: .052 + .006 * math.sin(u * 60), '#d98a3d', 6)]
        pz += [skive((x, Y - .118, z), .065, '#e23a2a', .02, 9) for x, z in ((-.21, .15), (.03, .25), (.24, .12), (-.25, -.09), (.26, -.12), (-.03, .11))] + [T(plate([(0, -.05), (.03, -.01), (.03, .03), (0, .06), (-.03, .03), (-.03, -.01)], .012, '#3da848', 0, 0), (x, Y - .135, z), (0, r_, 0)) for x, z, r_ in ((-.11, .24, 40), (.15, .19, -50), (-.14, .03, -30))]
        R += pz
        # stykket som henger ut, med ost i lange dråper
        def stykke(): 
            k = [plate([(-.23, .26), (0, -.30), (.23, .26), (.12, .295), (0, .305), (-.12, .295)], .05, '#ffdf78', 0, .012), bane(kurv([(-.25, -.01, .27), (-.12, -.03, .315), (0, -.035, .33), (.12, -.03, .315), (.25, -.01, .27)], 2), .055, '#d98a3d', 7)]
            k += [skive((x, 0, z), .062, '#e23a2a', .025, 10) for x, z in ((-.08, .15), (.09, .10), (-.01, -.07))] + [T(plate([(0, -.05), (.03, -.01), (.03, .03), (0, .06), (-.03, .03), (-.03, -.01)], .012, '#3da848', 0, 0), (.02, -.02, .215), (0, 60, 0))]
            return k + [T(drei([(0, -l), (.024, -l + .008), (.032, -l + .03), (.024, -l + .065), (.030, -.02), (.02, .03), (0, .05)], '#ffe48c', 7, kant=180), p) for p, l in (((-.115, .022, .02), .20), ((.095, .022, .02), .27), ((.0, .022, -.22), .15), ((-.055, .022, -.12), .16))]
        R += T(stykke(), (.02, -.13, -.205), (0, 7, 0), 1.06)
        # lokket er hengslet øverst og står halvåpent ut mot kameraet
        lk = [kasse((0, -.24, .02), (.98, .48, .035), pp, fas=.012), kasse((0, -.47, -.03), (.98, .035, .10), pp, fas=.012)] + [kasse((s * .475, -.24, -.03), (.035, .44, .09), pp, fas=.01) for s in (-1, 1)]
        lk += [kasse((s * .22, -.24, .042), (.10, .40, .008), '#e8483a', fas=0) for s in (-1, 0, 1)]
        R += T(lk, (0, Y - .03, .47), (-5, 0, 0)); return R

    alle = ['brus', 'fyrverkeri', 'stovsuger', 'foner', 'lovblaser', 'slukker', 'grot', 'vifte', 'do', 'kjegle', 'lue', 'stjerne', 'gulrot', 'spade', 'ski', 'strykebrett', 'pizza']
    for navn in alle:
        if bare and navn not in bare: continue
        ferdig(navn, B[navn]())
    # ------------------------------------------------ bort med flater ingen kan se, bakt skygge, og så lakken på til slutt
    retn = [V((math.cos(k * 2.39996) * (1 - z * z) ** .5, math.sin(k * 2.39996) * (1 - z * z) ** .5, z)) for k in range(72) for z in [1 - 2 * (k + .5) / 72]]
    def rens(o):
        m = o.data; tre = BVHTree.FromPolygons([v.co.copy() for v in m.vertices], [tuple(q.vertices) for q in m.polygons]); vekk = []
        for q in m.polygons:
            n = q.normal; hj = [m.vertices[k].co for k in q.vertices]
            if not any(tre.ray_cast(p + n * .002 + d * .002, d)[0] is None for p in [q.center] + [h.lerp(q.center, .15) for h in hj] for d in retn if d.dot(n) > .05): vekk.append(q.index)
        bm = bmesh.new(); bm.from_mesh(m); bm.faces.ensure_lookup_table(); bmesh.ops.delete(bm, geom=[bm.faces[k] for k in vekk], context='FACES'); bm.to_mesh(m); bm.free()
    def skygge(o, tre, avstand=.35, styrke=.8, sky=(.30, .20, .42)):
        """Som L.ao, men med egne stråler. Et hjørne som ligger inni en annen ting (under ei stripe eller en ring) låner skyggen fra naboene i stedet for å bli svart."""
        m = o.data; n = len(m.vertices); q = np.ones(n, np.float32)
        for v in m.vertices:
            nn = v.normal; d_ = [d for d in retn if d.dot(nn) > .08]; su = tot = 0
            for d in d_:
                w = d.dot(nn); tot += w; h = tre.ray_cast(v.co + nn * .004 + d * .004, d, avstand)[3]; su += w * (1 if h is None else min(1, h / avstand) ** 1.5 * .8)
            q[v.index] = su / max(tot, 1e-6)
        nabo = [[] for _ in range(n)]
        for e in m.edges: a_, b_ = e.vertices; nabo[a_].append(b_); nabo[b_].append(a_)
        for _ in range(3):
            ny = q.copy()
            for i in range(n):
                g = [q[k] for k in nabo[i] if q[k] > .28]
                if q[i] <= .28 and g: ny[i] = sum(g) / len(g)
            q = ny
        c = np.empty(n * 4, np.float32); cd = m.color_attributes['Col'].data; cd.foreach_get('color', c); c = c.reshape(-1, 4); lk = np.empty(n, np.float32); m.attributes['lakk'].data.foreach_get('value', lk)
        k = np.clip(1 - (1 - q[:, None]) * styrke, 0, 1) ** 1.25; lyser = c[:, 3:4] < .98
        c[:, :3] = np.where(lyser, c[:, :3], c[:, :3] * (k + (1 - k) * np.array(sky, np.float32) * .55)); c[:, 3] = np.where((lk > .5) & (c[:, 3] > .98), .95, c[:, 3]); cd.foreach_set('color', c.ravel()); m.attributes.remove(m.attributes['lakk'])
    for o in ut:
        m = o.data; m.calc_loop_triangles(); f0 = len(m.loop_triangles); rens(o); m = o.data; m.calc_loop_triangles(); f1 = len(m.loop_triangles); maks = 2400 if o.name == 'skrot_fyrverkeri' else 1700
        if f1 > maks: endre(o, ('TRIANGULATE', {}), ('DECIMATE', dict(ratio=(maks - 8) / f1, use_collapse_triangulate=True)))
        m = o.data; tre = BVHTree.FromPolygons([v.co.copy() for v in m.vertices], [tuple(q.vertices) for q in m.polygons]); skygge(o, tre); m = o.data; m.color_attributes.active_color = m.color_attributes['Col']; m.color_attributes.render_color_index = 0
        if not m.materials: m.materials.append(L.D.materials.get('m') or L.D.materials.new('m'))
        m.calc_loop_triangles(); bb = np.array([v.co for v in m.vertices]); print(f'{o.name:20s} {f0:5d} -> {len(m.loop_triangles):5d} trekanter', np.round(bb.min(0), 2), np.round(bb.max(0), 2), flush=True)
    return ut
