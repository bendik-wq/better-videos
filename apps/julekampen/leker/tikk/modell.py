"""Den tikkende gaven: selve gaven (med klokke, øyne under lokket, sløyfe og lunte), viseren, foten, urskiva på isen og benken for de sotete."""
import math
from mathutils import Matrix, Vector
LILLA, LYS, GULL, KREM, MORK = '#6a2bd9', '#a678ff', '#ffc22e', '#fff3d6', '#1a1026'

def bygg(L):
    def boks(p, s, farge, fas, seg=4, glod=1, pust=0):
        o = L.kasse(p, s, farge, fas=0, glod=glod); L.endre(o, ('BEVEL', dict(width=fas, segments=seg)))
        if pust: L.endre(o, ('SUBSURF', dict(levels=1, render_levels=1)))
        o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); return L.mal(o, farge, glod)
    def skive(p, r, d, farge, n=40, glod=1): return L.ror((p[0], p[1], p[2]), (p[0], p[1] - d, p[2]), r, r * .97, farge, n, glod)
    R = [boks((0, 0, .5), (1.36, 1.26, 1.0), LILLA, .15), boks((0, 0, 1.06), (1.12, 1.02, .3), MORK, .06, 2), boks((0, 0, 1.33), (1.52, 1.42, .34), LILLA, .13)]
    # bånd rundt kassa og over lokket. Skiva dekker krysset foran
    for s in (0, 1):
        d = (.26, 1.30, 1.02) if s == 0 else (1.40, .26, 1.02); R.append(boks((0, 0, .5), d, GULL, .05, 2)); d = (.28, 1.47, .37) if s == 0 else (1.57, .28, .37); R.append(boks((0, 0, 1.335), d, GULL, .05, 2))
    for x, z in ((-.52, .82), (.52, .82), (-.53, .2), (.53, .2)): R.append(L.kule((x, -.625, z), .075, LYS, seg=8, s=(1, .25, 1)))
    for sg in (-1, 1):
        for y, z in ((-.35, .3), (.36, .3), (-.36, .74), (.35, .74)): R.append(L.kule((sg * .675, y, z), .085, LYS, seg=8, s=(.25, 1, 1)))
    for x, y in ((-.45, -.42), (.45, -.42), (-.45, .42), (.45, .42)): R.append(L.kule((x, y, 1.495), .09, LYS, seg=8, s=(1, 1, .25)))
    # rampete øyne i sprekken under lokket
    for sg in (-1, 1): R += [L.kule((sg * .27, -.53, 1.07), .115, '#ffe14a', glod=2.0, seg=12, s=(1.15, .6, .85)), L.kule((sg * .245, -.6, 1.06), .05, '#120a18', seg=8, s=(.8, .5, 1.3))]
    # klokka
    R += [skive((0, -.6, .5), .43, .1, GULL), L.ring((0, -.7, .5), .4, .055, GULL, n=40, k=8), skive((0, -.68, .5), .37, .04, KREM, glod=1.12)]
    for i in range(12):
        a = i / 12 * math.tau; l = .10 if i % 3 == 0 else .05; c, s = math.sin(a), math.cos(a); o = L.kasse((0, 0, 0), (.045 if i % 3 == 0 else .028, .02, l), '#c4162e' if i == 0 else MORK, fas=0); o.data.transform(Matrix.Translation((c * (.335 - l / 2), -.725, .5 + s * (.335 - l / 2))) @ Matrix.Rotation(a, 4, 'Y')); R.append(o)
    b = L.sloyfe(0, -.05, 1.46, .95, GULL)
    for o in b[:-1]: L.endre(o, ('SUBSURF', dict(levels=1))); L.mal(o, GULL); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons))
    R += b
    # tvunnet lunte som krøller seg opp bak sløyfa. Spissen er i (.5, .1, 2.2)
    P = [Vector((.10 + .4 * u + .13 * math.sin(u * 7), .12, 1.48 + .72 * u)) for u in [i / 12 for i in range(13)]]
    R += [L.ror(P[i], P[i + 1], .055, .055, '#e8d2a6' if i % 2 else '#b98a50', 8) for i in range(12)] + [L.kule(P[-1], .075, '#ff7a1e', glod=3.2, seg=8)]
    gave = L.slaa(R, 'tikk_gave')
    v = L.slaa([L.kasse((0, 0, .1), (.055, .03, .34), '#c4162e', fas=.01), L.objekt('s', [(-.075, -.015, .24), (.075, -.015, .24), (0, -.015, .345), (-.075, .015, .24), (.075, .015, .24), (0, .015, .345)], [(0, 1, 2), (5, 4, 3), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)], '#c4162e', glatt=False), L.kule((0, -.01, 0), .06, GULL, seg=10, s=(1, .6, 1))], 'tikk_viser')
    fot = L.slaa([L.kule((0, -.08, .09), .17, '#c9223b', seg=14, s=(.95, 1.45, .75)), L.ror((0, 0, .1), (0, 0, .3), .075, .075, MORK, 10), L.ring((0, 0, .22), .09, .045, '#ffffff', akse='Z', n=14, k=6)], 'tikk_fot')
    # urskiva på isen: radius 1 ut til gullringen, strekkes i scenen
    D = [L.ring((0, 0, .0), 1, .022, GULL, akse='Z', n=96, k=8), L.ring((0, 0, .0), .9, .008, '#ffe9a8', akse='Z', n=96, k=5, glod=1.3)]
    for i in range(60):
        a = i / 60 * math.tau; st = i % 5 == 0; o = L.kasse((0, .95 if not st else .905, .004), (.03 if st else .008, .05 if not st else .13, .016), '#ffe9a8' if st else '#8fb4ff', fas=.004 if st else 0, glod=1.5 if st else 1.1); o.data.transform(Matrix.Rotation(-a, 4, 'Z')); D.append(o)
    skiva = L.slaa(D, 'tikk_skive')
    # den store viseren peker mot -y i Blender, altså +z i scenen. Lengde 1
    def flat(P, h, farge, glod=1):
        n = len(P); o = L.objekt('f', [(x, -y, z) for z in (0, h) for x, y in P], [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)], glatt=False); L.endre(o, ('BEVEL', dict(width=.012, segments=1))); return L.mal(o, farge, glod)
    pek = L.slaa([flat([(-.03, -.12), (.03, -.12), (.022, .74), (-.022, .74)], .05, GULL, 1.15), flat([(-.095, .72), (0, .77), (.095, .72), (0, 1)], .06, '#ff3b30', 1.5), L.ring((0, -.42, .03), .06, .017, GULL, akse='Z', n=20, k=6)], 'tikk_peker')
    nav = L.slaa([L.ror((0, 0, 0), (0, 0, .16), .5, .42, GULL, 28), L.kule((0, 0, .16), .34, '#c4162e', seg=20, s=(1, 1, .7)), *[L.kule((math.cos(i / 8 * math.tau) * .43, math.sin(i / 8 * math.tau) * .43, .15), .05, KREM, seg=8, glod=1.6) for i in range(8)]], 'tikk_nav')
    benk = L.slaa([boks((0, 0, .36), (1.9, .62, .14), '#a8693a', .05, 2), *[L.ror((x, y, 0), (x * .95, y * .8, .34), .08, .08, '#7a4a28', 8) for x in (-.75, .75) for y in (-.2, .2)], L.snolag([L.kasse((-.5, .1, .45), (.8, .5, .1), '#fff', fas=0), L.kasse((.55, .12, .45), (.7, .45, .1), '#fff', fas=0)], .25, .08, 260, .03)], 'tikk_benk')
    ut = [gave, v, fot, skiva, pek, nav, benk]
    for o in ut: o.hide_render = True
    for o in (gave, fot, nav, benk): o.hide_render = False; L.ao([o], .35, .85, samples=40); o.hide_render = True
    return ut
