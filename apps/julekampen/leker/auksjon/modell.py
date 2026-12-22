"""Rekvisittene til Nissens auksjon: podium, klokke, pristavle, talerstol, klubbe, budspade, tre pakker og det som ligger i dem."""
import math, random
from mathutils import Matrix, Vector
T = math.tau
GULL, GULL2, NATT, VIN, ROD, KREM, TRE, TRE2 = '#ffc93c', '#e09a1c', '#1a2360', '#7b0a1d', '#c91f35', '#fff2dc', '#8a4f2a', '#6b3a20'

def bygg(L):
    random.seed(7); D = L.D
    def flytt(o, m): o.data.transform(m); return o
    def dreie(profil, n=40, glatt=True, p=(0, 0, 0)):
        """Dreid form: profil er en liste med (radius, høyde, farge) nedenfra. Skarpe hjørner får to like punkter etter hverandre."""
        V, F, C = [], [], []
        for r, z, f in profil:
            for k in range(n): a = k / n * T; V.append((p[0] + math.cos(a) * r, p[1] + math.sin(a) * r, p[2] + z)); C.append(L.lin(f))
        for j in range(len(profil) - 1):
            if profil[j][:2] == profil[j + 1][:2]: continue
            for k in range(n): F.append((j * n + k, j * n + (k + 1) % n, (j + 1) * n + (k + 1) % n, (j + 1) * n + k))
        F += [tuple(range(n))[::-1], tuple((len(profil) - 1) * n + k for k in range(n))]
        o = L.objekt('d', V, F, GULL, glatt=glatt); it = iter(C); return L.mal(o, GULL, f=lambda co, _: next(it))
    def boks(p, s, farge, fas=.08, seg=3, glod=1, r=0, akse='Z'):
        o = L.kasse((0, 0, 0), s, farge, fas=0); L.endre(o, ('BEVEL', dict(width=fas, segments=seg))); L.mal(o, farge, glod); return flytt(o, Matrix.Translation(p) @ Matrix.Rotation(r, 4, akse))
    def stjerne(p, r, farge, d=.08, glod=1, vend=True):
        """Stjerne som ser mot -y (mot publikum)."""
        V = [(0, -d, 0), (0, d, 0)] + [(math.sin(k * math.pi / 5) * (r if k % 2 == 0 else r * .5), 0, math.cos(k * math.pi / 5) * (r if k % 2 == 0 else r * .5)) for k in range(10)]
        o = L.objekt('st', V, [(0, 2 + (k + 1) % 10, 2 + k) for k in range(10)] + [(1, 2 + k, 2 + (k + 1) % 10) for k in range(10)], farge, glod, glatt=False); return flytt(o, Matrix.Translation(p))
    def sno(biter, tykk=.3, tett=.14, polys=200): return L.snolag([L.kasse(p, s, '#fff', fas=0) for p, s in biter], tykk, tett, polys, .03)

    # --- Podiet: to trinn med gullkant, draperi og snø på sokkelen
    R = [dreie([(3.75, 0, VIN), (3.75, .32, VIN), (3.75, .32, GULL), (3.82, .36, GULL), (3.82, .46, GULL), (3.7, .52, GULL2), (3.7, .52, ROD), (3.0, .52, ROD)], 56),
         dreie([(2.95, .5, VIN), (2.95, 1.12, VIN), (2.95, 1.12, GULL), (3.05, 1.16, GULL), (3.05, 1.28, GULL), (2.93, 1.34, GULL2), (2.6, 1.34, GULL2)], 56)]
    n = 18
    for k in range(n):  # draperi i buer med dusker
        a = k / n * T; V, F = [], []; m = 7
        for i in range(m + 1):
            u = i / m; b = a + (u - .5) * T / n; d = .2 + .3 * math.sin(u * math.pi)
            for w, rr in ((0, 3.0), (.5, 3.11), (1, 3.02)): V.append((math.cos(b) * rr, math.sin(b) * rr, 1.13 - d * w))
        for i in range(m):
            for w in range(2): F.append((i * 3 + w, i * 3 + w + 1, i * 3 + w + 4, i * 3 + w + 3))
        R.append(L.objekt('dr', V, F, KREM if k % 2 else ROD)); b = a + T / n / 2; R.append(L.kule((math.cos(b) * 3.08, math.sin(b) * 3.08, .87), .075, GULL, seg=6, s=(1, 1, 1.5)))
    podium = L.slaa(R, 'auksjon_podium')

    # --- Dreieskiva: kakestykker, så man ser at den går rundt
    V, F, n = [], [], 16; R = [dreie([(2.55, 0, GULL2), (2.6, .05, GULL), (2.6, .13, GULL), (2.5, .18, GULL), (2.3, .18, GULL)], 48)]
    for k in range(n):
        ps = [(0, 0, .19)] + [(math.cos((k + j / 3) / n * T) * 2.42, math.sin((k + j / 3) / n * T) * 2.42, .19) for j in range(4)]; R.append(L.objekt('k', ps, [(0, 1, 2), (0, 2, 3), (0, 3, 4)], KREM if k % 2 else ROD, glatt=False))
    skive = L.slaa(R, 'auksjon_skive')

    # --- Klokka bak pakka: solstråler, gullramme og tolv merker. Origo er midt i klokka, forsiden ser mot -y
    R = []; n = 24
    for k in range(n): ps = [(0, 0, 0)] + [(math.sin((k + j / 2 - .5) / n * T) * 3.75, 0, math.cos((k + j / 2 - .5) / n * T) * 3.75) for j in range(3)]; R.append(L.objekt('s', ps, [(0, 2, 1), (0, 3, 2)], '#2d3c96' if k % 2 else NATT, glatt=False)); R[-1].data.flip_normals()
    R += [L.ring((0, -.02, 0), 3.95, .3, '#a5122a', n=56, k=10), L.ring((0, -.2, 0), 3.62, .09, GULL, n=56, k=6), L.ring((0, -.2, 0), 4.24, .09, GULL, n=56, k=6)]
    for s in (-1, 1): R += [L.ror((s * 2.9, .25, -5), (s * 2.9, .25, -2.2), .2, .2, KREM, 10), L.ror((s * 2.9, .25, -5), (s * 2.9, .25, -4.7), .42, .3, GULL, 12)]
    R += [stjerne((0, -.12, 4.55), .8, GULL, .22, 1.25), sno([((math.sin(a) * 4.1, 0, math.cos(a) * 4.18), (.75, .5, .28)) for a in (-.85, -.65, -.45, -.27, .27, .45, .65, .85)], .3, .15, 420)]
    ringen = L.slaa(R, 'auksjon_klokke')

    # --- Pristavla: mørk plate i gullramme på to sukkerstenger. Origo på bakken midt under
    R = [boks((0, .12, 4.3), (7.0, .4, 3.5), '#a5122a', .16), boks((0, -.1, 4.3), (6.5, .12, 3.0), '#0c1238', .05, 2)]
    for z in (2.78, 5.82): R.append(boks((0, -.14, z), (6.75, .16, .14), GULL, .05, 2))
    for x in (-3.3, 3.3): R.append(boks((x, -.14, 4.3), (.14, .16, 3.1), GULL, .05, 2))
    for s in (-1, 1): R += [L.ror((s * 2.6, .3, k * .32), (s * 2.6, .3, (k + 1) * .32), .2, .2, KREM if k % 2 else ROD, 10) for k in range(9)] + [L.kule((s * 2.6, .3, 0), .55, '#f4f8ff', s=(1.2, 1.1, .5), seg=10)]
    R.append(sno([((x, .1, 6.1 + .06 * math.sin(x * 3)), (1.1, .6, .3)) for x in (-3, -2, -1, 0, 1, 2, 3)], .3, .16, 360)); tavle = L.slaa(R, 'auksjon_tavle')

    # --- Talerstolen med stjerne og underlag til klubba
    R = [boks((0, 0, .14), (2.1, 1.5, .28), TRE2, .07), boks((0, .05, 1.15), (1.6, 1.0, 1.8), TRE, .08), boks((0, -.46, 1.15), (1.25, .1, 1.45), TRE2, .04, 2), boks((0, 0, 2.12), (2.25, 1.6, .2), TRE2, .08), boks((0, 0, 2.25), (2.1, 1.45, .1), TRE, .04, 2),
         boks((0, -.02, 2.02), (1.85, 1.2, .1), GULL, .03, 2), boks((0, -.02, .32), (1.85, 1.22, .1), GULL, .03, 2), stjerne((0, -.5, 1.18), .56, GULL, .13, 1.15)]
    for s in (-1, 1): R += [L.ror((s * .8, -.45, .35), (s * .8, -.45, 2.0), .1, .1, GULL, 10)]
    R += [dreie([(.42, 0, TRE2), (.45, .04, TRE2), (.45, .12, TRE2), (.38, .16, GULL), (.3, .16, TRE)], 24, p=(-.5, -.25, 2.3))]; stol = L.slaa(R, 'auksjon_talerstol')

    # --- Klubba. Origo i hånda, skaftet peker opp, hodet ligger på tvers
    hode = dreie([(.17, -.4, GULL2), (.24, -.38, TRE), (.27, -.3, TRE), (.27, -.26, TRE), (.27, -.26, GULL), (.29, -.24, GULL), (.29, -.16, GULL), (.25, -.14, GULL), (.25, -.14, TRE), (.22, 0, TRE), (.25, .14, TRE), (.25, .14, GULL), (.29, .16, GULL), (.29, .24, GULL), (.27, .26, GULL), (.27, .26, TRE), (.27, .3, TRE), (.24, .38, TRE), (.17, .4, GULL2)], 20)
    klubbe = L.slaa([flytt(hode, Matrix.Translation((0, 0, .85)) @ Matrix.Rotation(math.pi / 2, 4, 'X')), L.ror((0, 0, -.2), (0, 0, .7), .055, .075, TRE2, 9), L.kule((0, 0, -.22), .09, GULL, seg=8)], 'auksjon_klubbe')

    # --- Budspaden. Origo i hånda, spaden peker ned i modellen fordi armen henger slik
    flat = dreie([(.40, -.05, KREM), (.46, -.03, KREM), (.46, .03, KREM), (.40, .05, KREM), (.40, .05, ROD), (.05, .05, ROD)], 28); under = dreie([(.40, -.055, ROD), (.05, -.055, ROD)], 28)
    spade = L.slaa([flytt(o, Matrix.Translation((0, 0, -.98)) @ Matrix.Rotation(math.pi / 2, 4, 'X')) for o in (flat, under)] + [L.ror((0, 0, .05), (0, 0, -.6), .05, .06, TRE, 8), flytt(stjerne((0, 0, 0), .3, GULL, .11, 1.3), Matrix.Translation((0, 0, -.98)) @ Matrix.Rotation(math.pi, 4, 'Y'))], 'auksjon_spade')

    # --- Tre pakker med hver sin innpakning. Nummer to er den store
    ut = []
    for i, (papir, bånd, monster) in enumerate((('#d3243c', GULL, 'prikk'), ('#1c8f62', KREM, 'stripe'), ('#7a3fc0', GULL, 'stjerne'))):
        lyst = tuple(min(1, c * 1.5 + .07) for c in L.lin(papir)); B, H = 1.35, 2.35; R = [boks((0, 0, H / 2), (B * 2, B * 2, H), papir, .1), boks((0, 0, H - .06), (B * 1.8, B * 1.8, .16), '#fff2c0', .02, 1, 1.8)]
        for a in (0, 1, 2, 3):
            ro = Matrix.Rotation(a * T / 4, 4, 'Z'); R.append(flytt(boks((0, -B - .005, H / 2), (.5, .07, H + .01), bånd, .025, 2), ro))
            for x, z in ((-.95, .45), (-.95, 1.35), (-.52, .9), (-.52, 1.8), (.95, .45), (.95, 1.35), (.52, .9), (.52, 1.8)):
                if monster == 'prikk': R.append(flytt(L.kule((x, -B, z), .13, lyst, seg=8, s=(1, .15, 1)), ro))
                elif monster == 'stjerne': R.append(flytt(stjerne((x, -B - .01, z), .2, GULL, .03), ro))
            if monster == 'stripe':
                for x in (-1.08, -.78, -.48, .48, .78, 1.08): R.append(flytt(L.kasse((x, -B - .004, H / 2), (.13, .02, H - .22), lyst, fas=0), ro))
        ut.append(L.slaa(R, f'auksjon_pakke{i}'))
        R = [boks((0, 0, .26), (B * 2 + .24, B * 2 + .24, .52), papir, .1), boks((0, 0, .27), (.52, B * 2 + .32, .56), bånd, .03, 2), boks((0, 0, .27), (B * 2 + .32, .52, .56), bånd, .03, 2)]
        for v in (0, T / 4): R += [flytt(o, Matrix.Translation((0, 0, .54)) @ Matrix.Rotation(v + .35, 4, 'Z')) for o in L.sloyfe(0, 0, 0, 1.75 if not v else 1.35, bånd)]
        ut.append(L.slaa(R, f'auksjon_lokk{i}'))

    # --- Skatten: en haug med mynter, edelstener og en krone på toppen
    R = [L.kule((0, 0, .1), 1.2, GULL2, seg=16, s=(1, 1, .72))]
    for k in range(64):
        a = k * 2.39996; u = math.sqrt((k + .5) / 64); r = u * 1.2; z = .1 + .86 * math.sqrt(max(0, 1 - (r / 1.25) ** 2)) + .02; o = dreie([(.2, -.03, GULL2), (.23, 0, GULL), (.2, .03, '#ffe27a')], 10); R.append(flytt(o, Matrix.Translation((math.cos(a) * r, math.sin(a) * r, z)) @ Matrix.Rotation(a, 4, 'Z') @ Matrix.Rotation(u * 1.0 + random.uniform(-.35, .35), 4, 'Y')))
    for a, r, z, f in ((-1.9, .82, .72, '#ff2f55'), (-1.1, .85, .7, '#3f8dff'), (-.2, .9, .62, '#2fe08a'), (.9, .85, .7, '#ff2f55'), (2.2, .9, .62, '#3f8dff'), (3.2, .85, .7, '#c06bff'), (-1.5, 1.12, .4, '#2fe08a')):
        R.append(flytt(L.ror((0, 0, -.16), (0, 0, .12), .02, .2, f, 6, 1.5), Matrix.Translation((math.cos(a) * r, math.sin(a) * r, z)))); R.append(flytt(L.ror((0, 0, .12), (0, 0, .2), .2, .11, f, 6, 1.9), Matrix.Translation((math.cos(a) * r, math.sin(a) * r, z)))); R[-1].data.polygons.foreach_set('use_smooth', [False] * len(R[-1].data.polygons))
    R += [L.ring((0, 0, .98), .5, .07, GULL, akse='Z', n=24, k=6), L.ring((0, 0, 1.12), .5, .05, '#ffe27a', akse='Z', n=24, k=6)]
    for k in range(6): a = k / 6 * T + .26; c, s = math.cos(a) * .5, math.sin(a) * .5; R += [L.ror((c, s, .98), (c * 1.14, s * 1.14, 1.5), .15, .03, GULL, 6), L.kule((c * 1.16, s * 1.16, 1.55), .09, ('#ff2f55', '#3f8dff')[k % 2], 1.7, seg=8)]
    ut.append(L.slaa(R, 'auksjon_skatt'))

    # --- Kullet: kantete klumper med glør imellom
    R = [L.kule((0, 0, .12), .95, '#ff4a12', 2.6, seg=12, s=(1, 1, .55))]
    for k in range(30):
        a = k * 2.39996; u = math.sqrt((k + .5) / 30); r = u * 1.1; o = L.kule((0, 0, 0), random.uniform(.3, .42), ('#241f2b', '#2f2838', '#19151f')[k % 3], seg=6, s=(1.1, .9, .8))
        for v in o.data.vertices: v.co *= random.uniform(.8, 1.15)
        o.data.polygons.foreach_set('use_smooth', [False] * len(o.data.polygons)); R.append(flytt(o, Matrix.Translation((math.cos(a) * r, math.sin(a) * r, .12 + .75 * (1 - u * u))) @ Matrix.Rotation(k, 4, 'Z') @ Matrix.Rotation(k * 1.7, 4, 'X')))
    ut.append(L.slaa(R, 'auksjon_kull'))

    # --- Vottene: helt grei julegave, men ingen skatt
    R = []
    for s in (-1, 1):
        q = [L.kule((0, 0, .72), .42, ROD, seg=14, s=(1, .55, 1.25)), L.kule((-s * .42, -.02, .62), .17, ROD, seg=10, s=(.95, .9, 1.6)), stjerne((0, -.235, .8), .24, KREM, .05)]; q[1].data.transform(Matrix.Rotation(-s * .25, 4, 'Y'))
        m = dreie([(.30, 0, KREM), (.36, .03, KREM), (.37, .16, KREM), (.36, .3, KREM), (.28, .33, KREM)], 20); m.data.transform(Matrix.Diagonal((1, .72, 1, 1))); q.append(m); q.append(L.ring((0, 0, .12), .35, .035, '#1c8f62', akse='Z', n=20, k=5)); q[-1].data.transform(Matrix.Diagonal((1, .74, 1, 1)))
        R += [flytt(o, Matrix.Translation((s * .52, 0, .25)) @ Matrix.Rotation(s * .22, 4, 'Y') @ Matrix.Rotation(-.12, 4, 'X')) for o in q]
    ut.append(L.slaa(R, 'auksjon_votter'))

    A = [podium, skive, ringen, tavle, stol, klubbe, spade, *ut]
    for o in A: o.hide_render = True
    for o in A: o.hide_render = False; L.ao([o], .9 if o.name in ('auksjon_podium', 'auksjon_klokke', 'auksjon_tavle') else .45, .9, samples=32); o.hide_render = True
    return A
