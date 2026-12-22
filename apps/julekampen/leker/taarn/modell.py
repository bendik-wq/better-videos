# Pepperkakeplatene: hver plate er en etasje, 2.4 bred, 1.6 dyp og .46 høy, med forsiden mot -y. Magenta (#ff00ff) byttes i 3D-koden med spillerens egen farge.
import math
KAKE, EGEN, HVIT = '#a85a24', '#ff00ff', '#fff6ee'
B, D, H = 2.4, 1.6, .46

def bygg(L):
    from mathutils import Vector, noise, Matrix
    def kake(o): return L.mal(o, KAKE, f=lambda co, c: [k * (1 + .22 * noise.noise(co * 5) + .12 * noise.noise(co * 19)) for k in c])
    def boks(p, s, fas, seg=2):
        o = L.kasse(p, s, KAKE, fas=0)
        if fas: L.endre(o, ('BEVEL', dict(width=fas, segments=seg)))
        o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); return kake(o)
    def deig(n, bredde=B, dybde=D, h=H, z0=0):  # kloss med runde kanter og litt ujevn forside
        prof = [(-dybde/2+.06, 0), (-dybde/2, .06), (-dybde/2, h*.5), (-dybde/2, h-.06), (-dybde/2+.06, h), (dybde/2, h), (dybde/2, 0)]; m = len(prof); V = []; F = []
        for i in range(n + 1):
            u = i / n; x = (u - .5) * bredde; e = .05 if i in (0, n) else 0
            for (y, z) in prof: V.append((x * (1 - (0 if e else 0)), y + (e if y < 0 else -e) + .012 * noise.noise(Vector((x * 3, z * 4, 1))), z0 + z + (e if z < h * .3 else -e if z > h * .7 else 0)))
        for i in range(n):
            for j in range(m): F.append((i*m+j, i*m+(j+1)%m, (i+1)*m+(j+1)%m, (i+1)*m+j))
        F += [tuple(range(m))[::-1], tuple(n*m+j for j in range(m))]; o = L.objekt('d', V, F); fiks(o); return kake(o)
    def fiks(o):
        import bmesh
        bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free()
    def glasur(n, fro, drypp=4, bredde=B, dybde=D, z=H, farge=HVIT, k=1):  # melisglasur som renner ned over forkanten
        V = []; F = []; m = 9
        for i in range(n + 1):
            u = i / n; x = (u - .5) * (bredde + .05); q = .5 + .5 * math.sin(u * math.tau * drypp + fro * 1.7 + math.sin(u * 9 + fro)); l = (.09 + .15 * q ** 1.6) * k; y = -dybde / 2; kant = i in (0, n); t = .055 if not kant else .015
            V += [(x, dybde/2+.02, z-.03), (x, dybde/2, z+t), (x, y+.12, z+t), (x, y-.02, z+t*.6), (x, y-t*1.05, z-.03), (x, y-t*1.15, z-l*.6), (x, y-t*.7, z-l), (x, y+.03, z-l*.85), (x, y+.1, z-.05)]
        for i in range(n):
            for j in range(m): F.append((i*m+j, i*m+(j+1)%m, (i+1)*m+(j+1)%m, (i+1)*m+j))
        F += [tuple(range(m)), tuple(n*m+j for j in range(m))[::-1]]; o = L.objekt('g', V, F); fiks(o); return L.mal(o, farge)
    F0 = -D / 2
    def kule(x, z, r, farge, seg, s=(1, .8, 1), glod=1): return L.kule((x, F0 - .01, z), r, farge, glod=glod, seg=seg, s=s)
    def vindu(x, fin):
        z = .185; R = [L.kasse((x, F0 - .02, z), (.4, .1, .33), HVIT, fas=.03 if fin else 0), L.kasse((x, F0 - .062, z), (.29, .05, .225), '#ffad3a', glod=2.6, fas=0)]
        if fin: R += [L.kasse((x, F0 - .085, z), (.04, .04, .23), HVIT, fas=0), L.kasse((x, F0 - .085, z), (.3, .04, .04), HVIT, fas=0)]
        return R
    def hjerte(x, z, s, farge, y=.07):
        P = [(16 * math.sin(t) ** 3 / 17, (13 * math.cos(t) - 5 * math.cos(2*t) - 2 * math.cos(3*t) - math.cos(4*t)) / 17) for t in [k / 14 * math.tau for k in range(14)]]; V = []
        for r, d in ((1, 0), (.92, y * .7), (.5, y)): V += [(x + a * s * r, F0 - d, z + b * s * r) for a, b in P]
        F = [(j*14+k, j*14+(k+1)%14, (j+1)*14+(k+1)%14, (j+1)*14+k) for j in range(2) for k in range(14)] + [tuple(28 + k for k in range(14))]; o = L.objekt('h', V, F); fiks(o); return L.mal(o, farge)
    def polka(x, z, r, fin):
        n = 12 if fin else 8; V = [(x, F0 - .075, z)]; F = []; c = []
        R = []
        for k in range(n):
            a, b = k / n * math.tau, (k + 1) / n * math.tau; p = lambda t, q, y, s=0: (x + math.cos(t + s) * r * q, F0 - y, z + math.sin(t + s) * r * q)
            R.append(L.objekt('p', [(x, F0-.08, z), p(a, .8, .075, .35), p(b, .8, .075, .35), p(a, 1, .035, .45), p(b, 1, .035, .45), p(a, 1, -.02, .45), p(b, 1, -.02, .45)], [(0, 1, 2), (1, 3, 4, 2), (3, 5, 6, 4)], EGEN if k % 2 else HVIT))
        o = L.slaa(R, 'p'); return o
    def plate(nr, fin):
        n = 26 if fin else 11; s = 9 if fin else 5; R = [deig(8 if fin else 4), glasur(n, nr * 2.1, 4)]
        if nr == 0: R += sum([vindu(x, fin) for x in (-.8, 0, .8)], []) + [kule(x, .13, .06, EGEN, s) for x in (-.4, .4)] + ([kule(x, .13, .045, HVIT, 6) for x in (-1.1, 1.1)] if fin else [])
        if nr == 1: R += [kule((k - 3) * .345, .17, .115, EGEN if k % 2 == 0 else ['#ffd23c', '#37c57a', '#ffd23c'][k // 2 % 3], s, (1, .75, 1.05)) for k in range(7)]
        if nr == 2: R += [hjerte(x, .19, .15, c) for x, c in ((-.84, HVIT), (0, EGEN), (.84, HVIT))] + [kule(x, .17, .05, HVIT if abs(x) < .6 else EGEN, 6 if fin else 5) for x in (-.53, -.36, .36, .53, -1.1, 1.1)]
        if nr == 3: R += [polka(x, .185, .155, fin) for x in (-.88, -.3, .3, .88)] + ([kule(x, .15, .045, '#ffd23c', 6) for x in (-.59, 0, .59)] if fin else [])
        return L.slaa(R, f'taarn_plate{nr}' if fin else f'taarn_lett{nr}')
    def fot(fin):  # snøhaug, grunnmur og pynt. Toppen ligger på z = .62
        s = 10 if fin else 6; R = [L.snolag([L.kule((0, .1, -.22), 1.75, '#fff', s=(1.12, .95, .3)), L.kule((-1.2, -.5, -.1), .62, '#fff', s=(1.2, 1, .6)), L.kule((1.25, -.45, -.12), .66, '#fff', s=(1.1, 1, .6)), L.kule((.2, -1.05, -.12), .6, '#fff', s=(1.7, .8, .45))], .25, .2, 520 if fin else 160, .05)]
        R += [deig(6, 2.75, 1.95, .5, .1), glasur(26 if fin else 12, .4, 5, 2.75, 1.95, .6, HVIT, 1.1)]
        g = -1.95 / 2
        R += [L.kasse((0, g - .03, .3), (.46, .12, .46), HVIT, fas=.05), L.kasse((0, g - .08, .28), (.32, .08, .38), EGEN, fas=.02), L.kule((.1, g - .13, .27), .03, '#ffd23c', seg=6)]
        for q in (-1, 1): R += [L.kule((q * x, g, .28), .12, c, seg=s, s=(1, .8, 1)) for x, c in ((.5, '#ffd23c'), (.85, EGEN), (1.18, HVIT))]
        if fin:
            for q in (-1, 1):  # sukkerstenger på hver side
                P = [Vector((q * 1.62, -.75, z)) for z in (0, .2, .4, .6, .8)] + [Vector((q * (1.62 - .16 + .16 * math.cos(t)), -.75, .8 + .16 * math.sin(t))) for t in (.6, 1.2, 1.8, 2.4, 3.1)]
                R += [L.ror(P[k], P[k + 1], .075, .075, '#e02038' if k % 2 else '#ffffff', 7) for k in range(len(P) - 1)]
        return L.slaa(R, 'taarn_fot' if fin else 'taarn_lettfot')
    def mann():  # stor pepperkakemann som ser på fra kanten av isen
        import bmesh
        R = [L.kule((0, 0, 3.05), .72, KAKE, seg=18, s=(1, .34, 1)), L.kule((0, 0, 1.75), .8, KAKE, seg=18, s=(.95, .3, 1.15))]
        for q in (-1, 1): R += [L.ror((q * .45, 0, 2.15), (q * 1.35, 0, 2.6 if q > 0 else 1.75), .27, .27, KAKE, 14), L.kule((q * 1.38, 0, 2.62 if q > 0 else 1.73), .3, KAKE, seg=12), L.ror((q * .3, 0, 1.2), (q * .48, 0, .3), .32, .32, KAKE, 14), L.kule((q * .5, 0, .28), .35, KAKE, seg=12)]
        for o in R[2:]: o.data.transform(Matrix.Diagonal((1, .75, 1, 1)))
        o = L.slaa(R, 'k'); L.endre(o, ('REMESH', dict(mode='VOXEL', voxel_size=.06)), ('SMOOTH', dict(factor=.6, iterations=8)), ('DECIMATE', dict(ratio=.32))); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); kake(o); R = [o]
        def strek(P, r=.05): return [L.ror(P[k], P[k + 1], r, r, HVIT, 7) for k in range(len(P) - 1)]
        R += [L.kule((q * .25, -.24, 3.2), .085, '#2a1410', seg=10) for q in (-1, 1)] + strek([Vector((-.3 + k * .1, -.23, 2.88 - .13 * math.sin(k / 6 * math.pi))) for k in range(7)], .04) + [L.kule((q * .43, -.2, 2.98), .09, '#ff7f8a', seg=8, s=(1, .4, 1)) for q in (-1, 1)]
        R += [L.kule((0, -.24, z), .11, c, seg=10, s=(1, .7, 1)) for z, c in ((2.2, '#e02038'), (1.85, '#37c57a'), (1.5, '#e02038'))]
        for a, b, c, d in ((-1.18, 1.6, -1.05, 2.12), (1.05, 2.22, 1.2, 2.75), (-.72, .52, -.12, .48), (.12, .48, .72, .52)): R += strek([Vector((a + (c - a) * k / 6, -.235, b + (d - b) * k / 6 + (.05 if k % 2 else -.05))) for k in range(7)], .042)
        R.append(L.snolag([L.kule((0, 0, .05), .9, '#fff', s=(1.3, .8, .35))], .2, .16, 200, .05)); return L.slaa(R, 'taarn_mann')
    ut = [plate(i, f) for f in (1, 0) for i in range(4)] + [fot(1), fot(0), mann()]
    for o in ut:
        for a in ut: a.hide_render = a is not o
        L.ao([o], .35, .8, samples=32)
    for o in ut: o.hide_render = False
    return ut
