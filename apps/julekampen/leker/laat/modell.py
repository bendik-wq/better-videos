"""Instrumentene, orgelpipene, notene og den store spilledåsen. Blender har z opp, og kameraet ser fra -y."""
import math, random
from mathutils import Vector, Matrix
ROD, MORK, GULL, MESSING, TRE, KREM, STAL = '#d11f35', '#8a1026', '#ffc63a', '#f2a92c', '#a4552a', '#fff3dc', '#cfd8ea'

def bygg(L):
    random.seed(8); V = Vector
    def flytt(o, p=(0, 0, 0), r=0, akse='Z', s=1): o.data.transform(Matrix.Translation(p) @ Matrix.Rotation(r, 4, akse) @ Matrix.Scale(s, 4)); return o
    def dreie(prof, farge, n=28, glod=1, p=(0, 0, 0)):  # dreid rundt z: [(r, z), …]
        ve = [(math.cos(k / n * math.tau) * r + p[0], math.sin(k / n * math.tau) * r + p[1], z + p[2]) for r, z in prof for k in range(n)]
        return L.objekt('d', ve, [(j * n + k, j * n + (k + 1) % n, (j + 1) * n + (k + 1) % n, (j + 1) * n + k) for j in range(len(prof) - 1) for k in range(n)], farge, glod)
    def bane(P, r, farge, n=10, glod=1):
        P = [V(p) for p in P]; ve, fa = [], []; forr = None
        for i, p in enumerate(P):
            t = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized(); a = forr if forr is not None else (V((0, 1, 0)) if abs(t.y) < .8 else V((1, 0, 0))); b = t.cross(a).normalized(); a = b.cross(t).normalized(); forr = a; rr = r(i / (len(P) - 1)) if callable(r) else r
            ve += [p + (a * math.cos(k / n * math.tau) + b * math.sin(k / n * math.tau)) * rr for k in range(n)]
        for i in range(len(P) - 1): fa += [(i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k) for k in range(n)]
        fa += [tuple(range(n))[::-1], tuple((len(P) - 1) * n + k for k in range(n))]; return L.objekt('b', ve, fa, farge, glod)
    def plate(omriss, tykk, farge, fas=.05, seg=3, glod=1):  # omriss i xz-planet, trukket ut i y og avrundet
        n = len(omriss); o = L.objekt('p', [(x, y, z) for y in (-tykk / 2, tykk / 2) for x, z in omriss], [tuple(range(n)), tuple(range(n, 2 * n))[::-1]] + [(k, k + n, (k + 1) % n + n, (k + 1) % n) for k in range(n)])
        L.endre(o, ('BEVEL', dict(width=fas, segments=seg, limit_method='ANGLE', angle_limit=.9))); return L.mal(o, farge, glod)
    def myk(p, s, farge, fas=.08, seg=3, glod=1, r=0, akse='Z'):
        o = L.kasse(p, s, farge, r=r, fas=0, akse=akse, glod=glod); L.endre(o, ('BEVEL', dict(width=fas, segments=seg))); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); return L.mal(o, farge, glod)
    def stjerne(x, y, z, k, farge=GULL, glod=1.15):
        ve = [(x, y - .07, z)] + [(x + math.sin(q * math.pi / 5) * k * (1 if q % 2 == 0 else .45), y, z + math.cos(q * math.pi / 5) * k * (1 if q % 2 == 0 else .45)) for q in range(10)]
        return L.objekt('st', ve, [(0, 1 + q, 1 + (q + 1) % 10) for q in range(10)], farge, glod, glatt=False)
    def kropp8(sk, midje=.62):  # åttetallsform til fiolin og bass
        P = []
        for k in range(44):
            a = k / 44 * math.tau; z = -math.cos(a); r = (.5 if z < 0 else .41) * (1 - (1 - midje) * math.exp(-((z - .08) / .24) ** 2)); P.append((math.sin(a) ** 1 * (abs(math.sin(a)) ** -.25 if abs(math.sin(a)) > .01 else 1) * r * sk, z * .82 * sk))
        return P
    ut = []

    # Lekepianoet: lavt nok til at pianisten synes bak, med tangentene skrått mot oss
    R = [myk((0, 0, .5), (2.5, .95, .86), ROD, .1), myk((0, .05, .1), (2.62, 1.05, .16), MORK, .05), myk((0, .36, 1.0), (2.56, .2, .34), ROD, .07), myk((0, -.62, .72), (2.5, .5, .1), MORK, .04)]
    for k in range(15): R.append(myk((-1.12 + k * .16, -.62, .81), (.15, .44, .09), KREM, .02, 2))
    for k in range(14):
        if k % 7 not in (2, 6): R.append(myk((-1.04 + k * .16, -.52, .88), (.09, .24, .09), '#241a33', .02, 2))
    for s in (-1, 1): R += [L.ror((s * 1.12, -.72, 0), (s * 1.12, -.72, .68), .07, .1, GULL, 10), L.kule((s * 1.12, -.72, .04), .12, GULL)]
    R += [bane([(-1.2, -.49, .3), (1.2, -.49, .3)], .035, GULL, 8), bane([(-1.24, .28, 1.18), (1.24, .28, 1.18)], .045, GULL, 8), stjerne(0, -.5, .48, .17), stjerne(-.7, -.5, .48, .11), stjerne(.7, -.5, .48, .11)]
    ut.append(L.slaa(R, 'laat_piano'))

    # Klokkespillet: ni fargede staver på en gullramme
    R = []; F = ['#ff4f63', '#ff8a3c', '#ffc928', '#8fd94a', '#2fcf83', '#35c4d8', '#4aa3ff', '#7b7bff', '#c06bff']
    for k in range(9): h = 1.02 - k * .062; o = myk((0, 0, 0), (.2, h, .075), F[k], .03, 2); o.data.transform(Matrix.Translation((-.98 + k * .245, 0, 1.0)) @ Matrix.Rotation(.62, 4, 'X')); R.append(o); R += [L.kule((-.98 + k * .245, y * h * .36 * math.cos(.62), 1.055 + y * h * .36 * math.sin(.62)), .035, KREM, seg=7) for y in (-1, 1)]
    for y in (-1, 1): R.append(bane([(-1.16, y * .33, .93 + y * .23), (1.16, y * .22, .93 + y * .16)], .06, GULL, 8))
    for s in (-1, 1): R += [bane([(s * 1.16, -.36, .7), (s * 1.16, .33, 1.15)], .06, GULL, 8), L.ror((s * 1.1, -.42, 0), (s * 1.1, 0, .93), .05, .06, TRE, 8), L.ror((s * 1.1, .42, 0), (s * 1.1, 0, .93), .05, .06, TRE, 8)]
    ut.append(L.slaa(R, 'laat_klokke')); ut.append(L.slaa([L.ror((0, 0, -.1), (0, 0, .72), .028, .022, KREM, 8), L.kule((0, 0, .76), .1, ROD, seg=12)], 'laat_klubbe'))

    # Trommesettet
    def tromme(p, r, h, farge, akse=None):
        o = [dreie([(0, h / 2 + .01), (r * .96, h / 2 + .01), (r * .96, h / 2)], KREM, 30), dreie([(r, -h / 2), (r, h / 2)], farge, 30), dreie([(0, -h / 2), (r, -h / 2)], KREM, 30)] + [L.ring((0, 0, z), r, .05, GULL, akse='Z', n=30, k=7) for z in (-h / 2, h / 2)] + [L.ror((math.cos(a) * r * 1.02, math.sin(a) * r * 1.02, -h * .34), (math.cos(a) * r * 1.02, math.sin(a) * r * 1.02, h * .34), .025, .025, GULL, 6) for a in (k / 8 * math.tau for k in range(8))]
        for q in o:
            if akse: q.data.transform(Matrix.Rotation(akse[1], 4, akse[0]))
            q.data.transform(Matrix.Translation(p))
        return o
    R = tromme((0, -.1, .78), .76, .62, ROD, ('X', math.pi / 2)) + tromme((-.42, .02, 1.72), .34, .34, '#2f6fd6', ('X', .5)) + tromme((.42, .02, 1.72), .34, .34, '#1fa06a', ('X', .5)) + tromme((-1.2, .0, .92), .42, .28, '#ffc928', ('X', .22)) + tromme((1.2, .05, .62), .5, .66, '#a86bff', ('X', .1)); R.append(stjerne(0, -.44, .78, .42, GULL, 1.2))
    for x, y, z, r in ((-1.72, .1, 1.62, .46), (1.75, .15, 2.15, .54)):
        c = dreie([(0, .07), (r * .25, .05), (r * .3, .02), (r, -.05), (r, -.075), (0, 0)], '#ffd45e', 30, 1.06); c.data.transform(Matrix.Translation((x, y, z)) @ Matrix.Rotation(.32, 4, 'X')); R += [c, L.ror((x, y, .02), (x, y, z), .03, .03, STAL, 8)] + [L.ror((x, y, .4), (x + math.cos(a) * .34, y + math.sin(a) * .34, 0), .025, .025, STAL, 6) for a in (.5, 2.6, 4.7)]
    ut.append(L.slaa(R, 'laat_tromme')); ut.append(L.slaa([L.ror((0, 0, -.12), (0, 0, .7), .032, .02, '#ffdf9e', 8), L.kule((0, 0, .72), .04, '#ffdf9e', seg=8)], 'laat_stikke'))

    # Fiolin og kontrabass
    def fele(sk, hals, navn, farge):
        d = .2 * sk; o = [plate(kropp8(sk), d, farge, .045 * sk + .015, 3), plate([(x * .9, z * .92) for x, z in kropp8(sk)], d + .02 * sk, '#d98a3f' if farge != TRE else '#c9742f', .02)]
        y = -d / 2 - .02 * sk
        o += [myk((0, y - .05 * sk, .62 * sk + hals / 2 * sk), (.1 * sk, .1 * sk, (hals + 1.0) * sk), '#2a1a22', .03 * sk), L.kule((0, y - .05 * sk, (1.14 + hals) * sk), .1 * sk, farge), myk((0, y - .06 * sk, -.18 * sk), (.3 * sk, .05 * sk, .1 * sk), KREM, .02 * sk), plate([(-.05 * sk, -.24 * sk), (.05 * sk, -.24 * sk), (.1 * sk, -.68 * sk), (-.1 * sk, -.68 * sk)], .06 * sk, '#2a1a22', .01)]; o[-1].data.transform(Matrix.Translation((0, y - .03 * sk, 0)))
        for s in (-1, 1): o += [bane([(s * .2 * sk, y, .1 * sk), (s * .16 * sk, y, .02 * sk), (s * .2 * sk, y, -.12 * sk), (s * .24 * sk, y, -.22 * sk)], .022 * sk, '#2a1a22', 6)] + [L.ror((s * .05 * sk, y - .05 * sk, (1.0 + hals - q * .11) * sk), (s * .17 * sk, y - .05 * sk, (1.0 + hals - q * .11) * sk), .025 * sk, .035 * sk, GULL, 7) for q in (0, 1)]
        for q in range(4): o.append(L.ror(((q - 1.5) * .026 * sk, y - .1 * sk, -.6 * sk), ((q - 1.5) * .02 * sk, y - .11 * sk, (1.05 + hals) * sk), .006 * sk + .002, .006 * sk + .002, '#fff8e8', 5, glod=1.2))
        return L.slaa(o, navn)
    ut.append(fele(.62, .05, 'laat_fiolin', TRE)); b = fele(1.02, .32, 'laat_bass', '#8c3f1f'); b.data.transform(Matrix.Translation((0, 0, 1.02))); ut.append(b)
    ut.append(L.slaa([L.ror((-.75, 0, .05), (.75, 0, .05), .022, .016, '#5a2c16', 8), L.ror((-.72, 0, -.02), (.72, 0, .02), .014, .014, '#fff8e8', 6), myk((-.68, 0, .01), (.13, .05, .11), '#2a1a22', .02)], 'laat_bue'))

    # Trompeten: munnstykket ved origo, og klokka mot publikum
    s_ = [(.0, 0, 0), (0, -.3, 0), (0, -.62, 0), (0, -.86, -.02), (0, -.96, -.14), (0, -.86, -.27), (0, -.6, -.29), (0, -.34, -.29), (0, -.22, -.2), (0, -.3, -.1), (0, -.5, -.08)]
    R = [bane(s_[:8], .038, MESSING, 10, 1.03), dreie([(.0, .02), (.055, .02), (.07, -.05), (.03, -.12)], GULL, 14)]; R[1].data.transform(Matrix.Rotation(math.pi / 2, 4, 'X'))
    kl = dreie([(.05, 0), (.055, .4), (.075, .62), (.13, .76), (.24, .86), (.34, .9), (.35, .92), (.3, .9), (.14, .8), (.0, .5)], '#ffbf3a', 30, 1.05); kl.data.transform(Matrix.Translation((0, -.5, 0)) @ Matrix.Rotation(math.pi / 2, 4, 'X')); R.append(kl)
    for q in range(3): R += [L.ror((0, -.42 - q * .14, -.32), (0, -.42 - q * .14, .1), .05, .05, GULL, 12), L.ror((0, -.42 - q * .14, .1), (0, -.42 - q * .14, .2), .02, .02, STAL, 8), L.kule((0, -.42 - q * .14, .21), .042, KREM, seg=8)]
    ut.append(L.slaa(R, 'laat_trompet'))

    # Bjellestokken
    R = [L.ror((0, 0, -.25), (0, 0, .95), .05, .045, ROD, 12), L.kule((0, 0, -.27), .08, GULL)]
    for q in range(4):
        for a in range(5): x, y = math.cos(a / 5 * math.tau + q) * .17, math.sin(a / 5 * math.tau + q) * .17; R += [L.kule((x, y, .25 + q * .2), .1, '#ffcf4a', 1.08, 12), L.kasse((x * 1.42, y * 1.42, .22 + q * .2), (.04, .04, .1), '#4a2c10', fas=0)]
    ut.append(L.slaa(R, 'laat_bjeller'))

    # Rockegitaren: en stjerne med hals
    P = [(math.sin(q * math.pi / 5 + .3) * (.62 if q % 2 == 0 else .33), math.cos(q * math.pi / 5 + .3) * (.62 if q % 2 == 0 else .33)) for q in range(10)]
    g = [plate(P, .16, ROD, .05, 3), plate([(x * .72, z * .72) for x, z in P], .19, KREM, .02, 2), myk((0, -.12, .72), (.12, .07, 1.3), '#6b3a1c', .02), plate([(-.09, 1.34), (.09, 1.34), (.16, 1.7), (-.12, 1.62)], .09, ROD, .02), myk((0, -.13, .12), (.26, .07, .09), '#241a33', .02), myk((0, -.13, -.1), (.26, .07, .09), '#241a33', .02), myk((0, -.13, -.28), (.3, .06, .06), STAL, .015)] + [L.kule((.24 + q * .02, -.12, -.12 - q * .12), .04, GULL, seg=8) for q in range(2)] + [L.ror(((q - 1.5) * .024, -.18, -.28), ((q - 1.5) * .02, -.18, 1.4), .006, .006, '#ffffff', 5, glod=1.25) for q in range(4)]
    ut.append(L.slaa(g, 'laat_gitar'))

    # Orgelpipe, 1 høy (skaleres), med spiss fot og leppe
    ut.append(L.slaa([dreie([(.1, 0), (.3, .13), (.36, .15), (.36, .94), (.4, .95), (.4, .985), (.3, .985), (.3, .8)], '#ffc648', 20), plate([(-.17, .16), (.17, .16), (.17, .2), (0, .3), (-.17, .2)], .06, '#3a1c10', .008, 1)], 'laat_pipe'))
    ut[-1].data.transform(Matrix.Identity(4)); m = ut[-1].data
    # Notene
    def hode(x, z): return L.kule((x, 0, z), .25, '#ffffff', 1.25, 16, (1.22, .62, .86))
    a, b_ = [flytt(hode(0, 0), (0, 0, 0), -.35, 'Y'), flytt(hode(0, 0), (0, 0, 0), -.35, 'Y')]; b_.data.transform(Matrix.Translation((.95, 0, .12)))
    ut.append(L.slaa([a, b_, L.ror((.25, 0, .05), (.25, 0, 1.2), .055, .055, '#ffffff', 10, 1.25), L.ror((1.2, 0, .17), (1.2, 0, 1.32), .055, .055, '#ffffff', 10, 1.25), plate([(.2, 1.06), (1.25, 1.18), (1.25, 1.42), (.2, 1.3)], .12, '#ffffff', .03, 2, 1.25)], 'laat_note2'))
    ut.append(L.slaa([flytt(hode(0, 0), (0, 0, 0), -.35, 'Y'), L.ror((.25, 0, .05), (.25, 0, 1.3), .055, .055, '#ffffff', 10, 1.25), bane([(.25, 0, 1.28), (.36, 0, 1.06), (.58, 0, .9), (.62, 0, .68), (.52, 0, .5)], lambda u: .1 * (1 - u) + .02, '#ffffff', 8, 1.25)], 'laat_note1'))

    # Den store spilledåsen: fotstykke, gavler og snirkler. Valsen og tennene lages i scene.js
    def snirkel(x, y, z, r, sg, n=20): return bane([(x + sg * (math.cos(t) * r * (1 - .72 * k / n) - r), y, z + math.sin(t) * r * (1 - .72 * k / n)) for k in range(n + 1) for t in (k / n * math.pi * 2.5,)], lambda u: .075 - .03 * u, GULL, 8)
    R = [myk((0, 0, .34), (14.6, 3.0, .68), '#7a1330', .14, 4), myk((0, -.05, .78), (14.0, 2.7, .22), '#a81c36', .08, 3), myk((0, 0, .06), (15.0, 3.3, .16), GULL, .06, 3), bane([(-7.0, -1.42, .92), (7.0, -1.42, .92)], .06, GULL, 8)]
    for k in range(9): x = -5.6 + k * 1.4; R += [stjerne(x, -1.53, .4, .24 if k % 2 == 0 else .15)]
    for k in range(8): x = -4.9 + k * 1.4; R += [snirkel(x + .32, -1.53, .4, .15, 1, 14), snirkel(x - .32, -1.53, .4, .15, -1, 14)]
    for s in (-1, 1):
        g = plate([(math.cos(q / 24 * math.pi) * 1.34, 1.86 + math.sin(q / 24 * math.pi) * 1.34) for q in range(25)] + [(-1.5, .7), (1.5, .7)], .5, '#8a1026', .1, 3); g.data.transform(Matrix.Translation((s * 6.35, 0, 0)) @ Matrix.Rotation(math.pi / 2, 4, 'Z')); R.append(g)
        R += [L.ror((s * 6.05, 0, 1.95), (s * 6.7, 0, 1.95), .34, .34, GULL, 24), L.kule((s * 6.72, 0, 1.95), .26, GULL, seg=16)]
        k_ = bane([(s * 6.35, math.cos(q / 20 * math.pi) * 1.36, 1.86 + math.sin(q / 20 * math.pi) * 1.36) for q in range(21)], .085, GULL, 8); R.append(k_)
    ut.append(L.slaa(R, 'laat_kasse'))
    ut.append(L.slaa([L.ror((0, 0, 0), (.5, 0, 0), .11, .11, GULL, 14), bane([(.5, 0, 0), (.56, 0, .5), (.56, 0, 1.0)], .1, GULL, 10), L.ror((.5, 0, 1.0), (1.2, 0, 1.0), .16, .2, ROD, 14), L.kule((1.2, 0, 1.0), .2, ROD, seg=14)], 'laat_sveiv'))
    # Tannen i kammen: smal ståltunge mot valsen (peker mot +y, fram mot oss er festet)
    ut.append(L.slaa([plate([(-.15, 0), (.15, 0), (.1, 1), (-.1, 1)], .07, STAL, .02, 2)], 'laat_tann'))
    # Lysestaken
    ut.append(dreie([(0, 0), (.62, 0), (.66, .08), (.4, .2), (.2, .34), (.16, .6), (.28, .72), (.16, .84), (.2, 1.0), (.52, 1.12), (.56, 1.2), (.4, 1.18), (0, 1.16)], GULL, 26)); ut[-1].name = ut[-1].data.name = 'laat_stake'

    for o in ut: o.hide_render = True
    for o in ut: o.hide_render = False; L.ao([o], .5 if o.name != 'laat_kasse' else .8, .75, samples=24); o.hide_render = True
    return ut
