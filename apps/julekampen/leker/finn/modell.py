"""Julemarkedet: boder, karusell, lykter, kullsekker og kurver. Blender har z opp, og forsiden peker mot -y."""
import math, random

def bygg(L):
    random.seed(12); K, Ku, R, Ri, S = L.kasse, L.kule, L.ror, L.ring, L.slaa; pi = math.pi; tau = math.tau
    def lys(x, y, z, r=.05, c='#ffc45a'): return Ku((x, y, z), r, c, glod=3, seg=6)
    def rosett(x, y, z, s, c='#d8202f'): return [Ku((x + d * s * .55, y, z + .05 * s), s * .42, c, seg=8, s=(1.25, .5, .8)) for d in (-1, 1)] + [Ku((x, y - .02, z), s * .24, c, seg=7)]
    def duk(b, dyp, z0, z1, f1, f2, n=9):  # stripete markise med buet kant
        ut = []
        for i in range(n):
            x0, x1 = -b / 2 + b * i / n, -b / 2 + b * (i + 1) / n; V = []; F = []; m = 5
            for j in range(6): u = j / 5; V += [(x, .62 - dyp * u, z0 + (z1 - z0) * u - .10 * math.sin(u * pi)) for x in (x0, x1)]
            for j in range(5): F.append((j * 2, j * 2 + 2, j * 2 + 3, j * 2 + 1))
            a = len(V); y = .62 - dyp
            for q in range(m + 1): u = q / m; x = x0 + (x1 - x0) * u; V += [(x, y, z1), (x, y - .03, z1 - .13 - .13 * math.sin(u * pi))]
            for q in range(m): F.append((a + q * 2, a + q * 2 + 1, a + q * 2 + 3, a + q * 2 + 2))
            o = L.objekt('d', V, F); L.endre(o, ('SOLIDIFY', dict(thickness=.045, offset=0))); ut.append(L.mal(o, f1 if i % 2 == 0 else f2))
        return ut
    def bod(navn, f1, f2, tre, varer, skilt):
        m = tuple(c * .72 for c in L.lin(tre)); A = duk(2.7, 1.5, 2.62, 2.12, f1, f2)
        for x in (-1.2, 1.2):
            A += [K((x, -.52, 1.1), (.12, .12, 2.2), '#6b4326', fas=.02), K((x, .5, 1.25), (.12, .12, 2.5), '#6b4326', fas=.02)]
        A += [K((-1.13 + i * .283, -.6, .46), (.27, .08, .86), tre if i % 2 else m, fas=.02) for i in range(9)]
        A += [K((0, -.5, .94), (2.66, .62, .09), '#a8743f', fas=.025), K((0, .54, 1.3), (2.4, .06, 2.4), m, fas=0), K((0, .46, 1.72), (2.2, .2, .06), '#a8743f', fas=.01), K((0, .5, 2.12), (2.1, .04, .5), '#ffb84a', glod=1.9, fas=0)]
        A += [L.snolag([K((0, .02, 2.66), (2.55, 1.0, .2), '#fff', r=.32, akse='X', fas=0)] + [Ku((x, .35, 2.72), .26, '#fff', s=(1.5, 1.1, .6)) for x in (-.8, .1, .9)], .3, .16, 420, .06)]
        for i in range(12): u = i / 11; A.append(lys(-1.25 + 2.5 * u, -.96, 1.86 - .1 * math.sin(u * pi * 3) ** 2, .045, ['#ffc45a', '#ff5a5a', '#7fd0ff', '#7fe89a'][i % 4]))
        for i in range(11): u = i / 10; A.append(Ku((-1.2 + 2.4 * u, -.67, .82 - .13 * abs(math.sin(u * pi * 3))), .085, '#1f7d52', seg=6, s=(1.5, .8, .9)))
        for i in range(4): A += rosett(-1.2 + .8 * i, -.74, .84, .15)
        A += skilt; A += varer; return S(A, navn)
    hjerte = lambda x, y, z, s, c: [Ku((x + d * s * .38, y, z + s * .22), s * .5, c, seg=9, s=(1, .32, .95)) for d in (-1, 1)] + [R((x, y, z + s * .12), (x, y, z - s * .72), s * .74, .01, c, 9)]
    ut = []
    # Pepperkakeboden
    v = []
    for i in range(6):
        x = -1.05 + i * .42; v += [K((x, -.52, 1.02), (.36, .42, .06), '#e9d9bf', fas=.01)] + [Ku((x + dx, -.52 + dy, 1.09), .085, c, seg=8, s=(1, 1, .55)) for dx in (-.09, .09) for dy, c in ((-.1, '#a75f26'), (.1, ['#d8202f', '#f7f1e6', '#c98a2b'][i % 3]))]
    for i in range(5): x = -.96 + i * .48; h = hjerte(x, -.86, 1.62, .2, '#a0561f'); v += h + [R((x, -.86, 1.75), (x, -.86, 2.05), .012, .012, '#f7f1e6', 4), Ku((x, -.93, 1.66), .035, '#ffffff', seg=6)]
    ut.append(bod('finn_bod0', '#d8202f', '#fff6ea', '#a32a38', v, []))
    # Gløggboden
    v = [R((-.55, -.5, 1.0), (-.55, -.5, 1.34), .3, .36, '#b9662b', 16), Ri((-.55, -.5, 1.34), .35, .035, '#e09a4e', akse='Z', n=18, k=6), R((-.55, -.5, 1.30), (-.55, -.5, 1.33), .32, .32, '#7c1022', 16, glod=1.3)]
    for i in range(7): x = .02 + (i % 4) * .28 + (i // 4) * .1; y = -.66 + (i // 4) * .25; v += [R((x, y, .99), (x, y, 1.17), .075, .09, ['#d8202f', '#2f6fd6', '#1d8a5b', '#f7f1e6'][i % 4], 9), Ku((x, y, 1.17), .08, '#fff6ea' if i % 2 else '#7c1022', seg=7, s=(1, 1, .35))]
    for i in range(5):
        x = -1.0 + i * .5; P = [(x, -.88, 1.45), (x, -.88, 1.6), (x, -.88, 1.75), (x + .04, -.88, 1.84), (x + .12, -.88, 1.86), (x + .17, -.88, 1.78)]; v += [R(P[j], P[j + 1], .034, .034, '#d8202f' if j % 2 else '#ffffff', 7) for j in range(5)]
    ut.append(bod('finn_bod1', '#1d8a5b', '#fff6ea', '#2f5fa0', v, []))
    # Appelsiner og julekuler
    v = []
    for s, c in ((-1, '#f78f1e'), (1, '#e23b4c')):
        v += [K((s * .62, -.52, 1.05), (.95, .5, .14), '#8a5a34', fas=.02)]
        for i in range(9): v.append(Ku((s * .62 - .32 + (i % 5) * .16 + (i // 5) * .08, -.62 + (i // 5) * .2, 1.17 + (i // 5) * .05), .1, c if s < 0 else ['#e23b4c', '#ffc42e', '#3f8dff', '#ff6fc4'][i % 4], seg=8))
    for i in range(6): x = -1.05 + i * .42; c = ['#ffc42e', '#3f8dff', '#e23b4c', '#ff6fc4', '#7fe0b0', '#ffffff'][i]; v += [Ku((x, -.87, 1.6), .12, c, seg=10), R((x, -.87, 1.71), (x, -.87, 2.05), .012, .012, '#ffd24a', 4), R((x, -.87, 1.7), (x, -.87, 1.75), .035, .03, '#ffd24a', 7)]
    ut.append(bod('finn_bod2', '#7a45b8', '#ffd76a', '#8d5c30', v, []))
    # Karusellen: foten står stille, taket og hestene går rundt
    A = [R((0, 0, 0), (0, 0, .24), 1.95, 1.9, '#a5122a', 32), R((0, 0, .24), (0, 0, .30), 1.84, 1.84, '#f0c98a', 32), Ri((0, 0, .27), 1.9, .06, '#ffd24a', akse='Z', n=32, k=6)] + [lys(math.cos(i / 18 * tau) * 1.95, math.sin(i / 18 * tau) * 1.95, .13, .055, '#ffd98a') for i in range(18)]
    ut.append(S(A, 'finn_fot'))
    A = [R((0, 0, .3), (0, 0, 2.6), .3, .3, '#fff6ea', 12)] + [K((math.cos(i / 6 * tau) * .3, math.sin(i / 6 * tau) * .3, 1.3), (.14, .05, 1.5), ['#ffd24a', '#7fd0ff'][i % 2], r=i / 6 * tau + pi / 2, glod=1.6, fas=.01) for i in range(6)]
    n = 16
    for i in range(n):
        a0, a1 = i / n * tau, (i + 1) / n * tau; V = [(0, 0, 3.75)]; F = []; prof = ((.7, 3.22), (1.4, 2.86), (2.05, 2.62)); m = 3
        for r, z in prof:
            for q in range(m + 1): a = a0 + (a1 - a0) * q / m; V.append((math.cos(a) * r, math.sin(a) * r, z))
        for q in range(m + 1): a = a0 + (a1 - a0) * q / m; V.append((math.cos(a) * 2.08, math.sin(a) * 2.08, 2.42 - .14 * math.sin(q / m * pi)))
        F = [(0, 1 + q, 2 + q) for q in range(m)] + [(1 + g * (m + 1) + q, 1 + (g + 1) * (m + 1) + q, 2 + (g + 1) * (m + 1) + q, 2 + g * (m + 1) + q) for g in range(3) for q in range(m)]
        o = L.objekt('t', V, F); L.endre(o, ('SOLIDIFY', dict(thickness=.05, offset=0))); A.append(L.mal(o, '#d8202f' if i % 2 else '#fff6ea')); A.append(lys(math.cos(a0) * 2.13, math.sin(a0) * 2.13, 2.6, .06, ['#ffc45a', '#7fd0ff'][i % 2]))
    A += [Ku((0, 0, 3.85), .2, '#ffd24a', glod=1.4, seg=12), L.snolag([Ku((0, 0, 3.5), .62, '#fff', s=(1, 1, .5))], .2, .14, 160, .04)]
    for i in range(6):
        a = i / 6 * tau; P = L.Matrix.Translation((math.cos(a) * 1.35, math.sin(a) * 1.35, .18 * math.sin(i * 2.1))) @ L.Matrix.Rotation(a + pi / 2, 4, 'Z'); f = ['#ffffff', '#c9223b', '#7fb6ff', '#ffc93c', '#c98a5a', '#7fd6a2'][i]
        h = [Ku((0, 0, 1.05), .24, f, seg=10, s=(1.7, .85, .95)), R((.3, 0, 1.12), (.5, 0, 1.5), .15, .11, f, 9), Ku((.6, 0, 1.52), .13, f, seg=9, s=(1.6, .8, .85)), Ku((.0, 0, 1.25), .17, '#d8202f' if i != 1 else '#ffd24a', seg=8, s=(1.2, 1.05, .4)), R((-.38, 0, 1.1), (-.58, 0, .8), .07, .03, '#5a3826', 6)]
        h += [R((x, y, 1.0), (x * 1.35, y, .62), .06, .045, f, 6) for x in (-.27, .27) for y in (-.11, .11)] + [R((.0, 0, .3), (0, 0, 2.7), .035, .035, '#ffd24a', 7)] + [Ku((.36 + .07 * j, 0, 1.3 + .1 * j), .075, '#5a3826', seg=6, s=(.8, .5, 1)) for j in range(3)] + [Ku((.5, y, 1.67), .05, f, seg=5, s=(.6, .6, 1.3)) for y in (-.06, .06)] + [Ku((.66, y, 1.56), .03, '#1c1430', seg=5) for y in (-.1, .1)]
        for o in h: o.data.transform(P)
        A += h
    ut.append(S(A, 'finn_topp'))
    # Lyktestolpe med to lykter og grønn krans
    A = [R((0, 0, 0), (0, 0, .2), .24, .17, '#2a2a4a', 10), R((0, 0, .2), (0, 0, 3.3), .065, .05, '#2a2a4a', 9), R((-.55, 0, 3.05), (.55, 0, 3.05), .035, .035, '#2a2a4a', 7), Ku((0, 0, 3.38), .09, '#ffd24a', seg=8)]
    for s in (-1, 1): A += [K((s * .55, 0, 2.74), (.24, .24, .34), '#ffc45a', glod=3, fas=.03), K((s * .55, 0, 2.95), (.34, .34, .07), '#2a2a4a', fas=.02), K((s * .55, 0, 2.54), (.28, .28, .06), '#2a2a4a', fas=.02), L.snolag([K((s * .55, 0, 3.0), (.34, .34, .08), '#fff', fas=0)], .2, .08, 60, .02)]
    A += [Ku((math.cos(i * 1.1) * .1, math.sin(i * 1.1) * .1, .6 + i * .15), .085, '#1f7d52', seg=6) for i in range(14)] + rosett(0, -.12, 2.62, .24); ut.append(S(A, 'finn_lykt'))
    # Kullsekk og kullhaug: mørkt som han selv, så øyet lures
    A = [Ku((0, 0, .46), .46, '#4c3a34', seg=12, s=(1, .9, 1.05)), Ri((0, 0, .88), .27, .075, '#3a2b27', akse='Z', n=14, k=6), Ku((0, 0, .9), .25, '#141018', seg=8, s=(1, 1, .5))] + [Ku((math.cos(i * 2.4) * .14, math.sin(i * 2.4) * .14, 1.0 + .05 * (i % 3)), .12, ['#1c1722', '#2a2333'][i % 2], seg=5) for i in range(7)] + [Ku((.42 + .2 * (i % 3), -.32 + .16 * (i // 3), .08 + (.12 if i == 4 else 0)), .13, ['#1c1722', '#2a2333'][i % 2], seg=5) for i in range(7)] + [K((0, -.42, .5), (.3, .04, .24), '#d8c7a0', fas=.01)]
    ut.append(S(A, 'finn_kull'))
    # Tønne med sukkerstenger og bamse, og en trekasse han kan stå på
    A = [R((0, 0, 0), (0, 0, .36), .33, .4, '#9a6436', 14), R((0, 0, .36), (0, 0, .74), .4, .34, '#8a5629', 14), Ri((0, 0, .16), .37, .03, '#5a5a78', akse='Z', n=16, k=5), Ri((0, 0, .58), .385, .03, '#5a5a78', akse='Z', n=16, k=5)]
    for i in range(7): a = i / 7 * tau; x, y = math.cos(a) * .2, math.sin(a) * .2; A += [R((x * (1 + .16 * j), y * (1 + .16 * j), .6 + j * .16), (x * (1.16 + .16 * j), y * (1.16 + .16 * j), .76 + j * .16), .055, .055, '#ffffff' if (i + j) % 2 else ['#d8202f', '#1d8a5b', '#d8202f'][i % 3], 7) for j in range(5)]
    ut.append(S(A, 'finn_tonne'))
    A = [K((0, 0, .25), (.9, .8, .5), '#8d5c30', fas=.02)] + [K((0, -.41, .09 + i * .165), (.94, .05, .14), ['#b07a45', '#a06a38'][i % 2], fas=.015) for i in range(3)] + [K((s * .41, -.44, .25), (.1, .05, .5), '#6b4326', fas=.01) for s in (-1, 1)] + [K((0, 0, .505), (.96, .84, .04), '#a8743f', fas=.01)]
    ut.append(S(A, 'finn_kasse'))
    for o in ut:  # flate deler kan forenkles uten at det synes, og fila skal være liten
        if len(o.data.polygons) > 2000: L.endre(o, ('DECIMATE', dict(ratio=.58, use_collapse_triangulate=True)))
        L.ao([o], .7 if 'bod' in o.name or 'topp' in o.name else .4, .9, samples=24)
    return ut
