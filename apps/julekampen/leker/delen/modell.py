"""Tingene i «Hva heter delen?». Hver ting er bygget av egne, navngitte deler (delen_<ting>_<del>) som kan lyse opp hver for seg, pluss delen_<ting>_rest.
Blender har z opp, og kameraet ser fra -y. Alt står på z=0. Alfakanalen sier hva overflaten er laget av (se MAT), ikke glød som ellers.
DELEN=bil,dor bygger bare noen av dem, til rask prøving."""
import math, random, os
import numpy as np
from mathutils import Vector as V, Matrix, noise
MAT = dict(matt=1, lakk=.8, metall=.6, glass=.4, sateng=.2, glod=0)
TAU, PI = math.tau, math.pi
sin, cos = math.sin, math.cos
TING = {}
def ting(f): TING[f.__name__] = f; return f
L = None

# ---------------------------------------------------------------- byggeklosser
def K(o, m='matt'):
    a = o.data.color_attributes['Col'].data; c = np.empty(len(a) * 4, np.float32); a.foreach_get('color', c); c[3::4] = MAT[m]; a.foreach_set('color', c); return o
def flytt(o, p=(0, 0, 0), r=(0, 0, 0), s=1):
    S = s if isinstance(s, tuple) else (s, s, s)
    o.data.transform(Matrix.Translation(p) @ Matrix.Rotation(r[2], 4, 'Z') @ Matrix.Rotation(r[1], 4, 'Y') @ Matrix.Rotation(r[0], 4, 'X') @ Matrix.Diagonal((*S, 1)))
    if S[0] * S[1] * S[2] < 0: o.data.flip_normals()
    return o
def rett(o):  # normalene skal peke ut
    import bmesh
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); return o
def skarp(o, grader=38): return L.endre(o, ('EDGE_SPLIT', dict(split_angle=math.radians(grader))))
def boks(p, s, farge, m='matt', fas=.04, seg=2, r=(0, 0, 0)):
    x, y, z = (q / 2 for q in s); o = L.objekt('k', [(a * x, c * y, d * z) for a in (-1, 1) for c in (-1, 1) for d in (-1, 1)], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], glatt=True)
    if fas: L.endre(o, ('BEVEL', dict(width=min(fas, min(s) * .45), segments=seg)), ('WEIGHTED_NORMAL', dict(keep_sharp=False)))
    else: skarp(o)
    return K(L.mal(flytt(o, p, r), farge), m)
def dreid(prof, farge, m='matt', n=28, akse='Z', p=(0, 0, 0), kant=38, r=None):
    """Dreiet form: prof er (radius, høyde) nedenfra og opp. akse er aksen den snurrer om."""
    ve, fa, ri = [], [], []
    for rr, z in prof:
        if rr < 1e-5: ri.append([len(ve)] * n); ve.append((0, 0, z))
        else: ri.append(list(range(len(ve), len(ve) + n))); ve += [(cos(k / n * TAU) * rr, sin(k / n * TAU) * rr, z) for k in range(n)]
    for a, b in zip(ri, ri[1:]):
        for k in range(n):
            q = [a[k], a[(k + 1) % n], b[(k + 1) % n], b[k]]; u = list(dict.fromkeys(q))
            if len(u) > 2: fa.append(u)
    for q, sn in ((ri[0], 1), (ri[-1], 0)):
        if q[0] != q[1]: fa.append(q[::-1] if sn else q)
    o = L.objekt('d', ve, fa, farge); rett(o); flytt(o, p, r or {'Z': (0, 0, 0), 'X': (0, PI / 2, 0), 'Y': (-PI / 2, 0, 0), '-Y': (PI / 2, 0, 0)}[akse]); return K(skarp(o, kant), m)
def myk(P, n=6, lukket=False):
    P = [V(p) for p in P]; ut, N = [], len(P)
    for i in range(N if lukket else N - 1):
        a, b, c, d = ((P[(i + q) % N] for q in (-1, 0, 1, 2)) if lukket else (P[max(0, min(N - 1, i + q))] for q in (-1, 0, 1, 2)))
        for k in range(n): u = k / n; ut.append(((2 * b) + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3) * .5)
    return ut if lukket else ut + [P[-1]]
def rør(P, r, farge, m='matt', n=8, glatt=0, lukket=False, flat=1, opp=(0, 1, 0)):
    """Rør langs en kurve. r kan være en funksjon av 0-1. flat under 1 gir en flat reim (tynn langs opp)."""
    P = myk(P, glatt, lukket) if glatt else [V(p) for p in P]; ve, fa, N = [], [], len(P); a = V(opp)
    for i, p in enumerate(P):
        t = (P[(i + 1) % N if lukket else min(i + 1, N - 1)] - P[(i - 1) % N if lukket else max(i - 1, 0)]).normalized()
        if abs(t.dot(a)) > .97: a = V((1, 0, 0)) if abs(t.x) < .9 else V((0, 0, 1))
        b = t.cross(a).normalized(); a = b.cross(t).normalized(); rr = r(i / max(1, N - 1)) if callable(r) else r
        ve += [p + (a * cos(k / n * TAU) * flat + b * sin(k / n * TAU)) * rr for k in range(n)]
    for i in range(N if lukket else N - 1): j = (i + 1) % N; fa += [(i * n + k, i * n + (k + 1) % n, j * n + (k + 1) % n, j * n + k) for k in range(n)]
    if not lukket: fa += [tuple(range(n))[::-1], tuple((N - 1) * n + k for k in range(n))]
    return K(rett(L.objekt('r', ve, fa, farge)), m)
def ring(p, R, r, farge, m='matt', akse='Y', n=32, k=8): o = L.ring((0, 0, 0), R, r, farge, akse='Z', n=n, k=k); return K(flytt(o, p, {'Z': (0, 0, 0), 'Y': (PI / 2, 0, 0), 'X': (0, PI / 2, 0)}[akse]), m)
def kule(p, r, farge, m='matt', seg=14, s=(1, 1, 1)): return K(L.kule(p, r, farge, seg=seg, s=s), m)
def flate(f, nu, nv, farge, m='matt', t=0, lukkU=False, kap=False):
    """Flate fra f(u, v) med u og v fra 0 til 1. t gir tykkelse. lukkU syr sammen endene i u, kap setter lokk i v-endene."""
    A = nu if lukkU else nu + 1; ve = [f(i / nu, j / nv) for j in range(nv + 1) for i in range(A)]
    fa = [(j * A + i, j * A + (i + 1) % A, (j + 1) * A + (i + 1) % A, (j + 1) * A + i) for j in range(nv) for i in range(nu)]
    if kap: fa += [tuple(range(A))[::-1], tuple(nv * A + i for i in range(A))]
    o = L.objekt('f', ve, fa, farge)
    if kap: rett(o)
    if t: L.endre(o, ('SOLIDIFY', dict(thickness=t, offset=0)))
    return K(o, m)
def plate(P, t, farge, m='matt', fas=.03, seg=2, plan='XZ', p=(0, 0, 0), r=(0, 0, 0)):
    """Flat form fra et omriss i xz-planet (eller XY), med tykkelse og myke kanter."""
    n = len(P); ve = [(x, -t / 2, z) for x, z in P] + [(x, t / 2, z) for x, z in P]; o = L.objekt('p', ve, [tuple(range(n)), tuple(range(n, 2 * n))[::-1]] + [(k, k + n, (k + 1) % n + n, (k + 1) % n) for k in range(n)], farge); rett(o)
    if fas: L.endre(o, ('BEVEL', dict(width=min(fas, t * .45), segments=seg, limit_method='ANGLE', angle_limit=math.radians(50))), ('WEIGHTED_NORMAL', dict(keep_sharp=False)))
    else: skarp(o)
    if plan == 'XY': flytt(o, r=(-PI / 2, 0, 0))
    return K(L.mal(flytt(o, p, r), farge), m)
def nyanse(o, f):
    """f(co, (r, g, b)) gir ny farge per punkt. Materialet beholdes."""
    a = o.data.color_attributes['Col'].data
    for v, q in zip(o.data.vertices, a): q.color = (*[max(0, x) for x in f(v.co, tuple(q.color[:3]))], q.color[3])
    return o
def tre(o, k=5, akse=2, styrke=.16):  # årringer i treverket
    def f(c, q): e = [c[0] * k, c[1] * k, c[2] * k]; e[akse] *= .12; s = 1 + styrke * noise.noise(V(e)) + styrke * .6 * noise.noise(V(e) * 2.7); return [x * s for x in q]
    return nyanse(o, f)
def kopi(o):
    n = o.copy(); n.data = o.data.copy(); L.C.scene.collection.objects.link(n); return n
def speil(o, akse=1): s = [1, 1, 1]; s[akse] = -1; return flytt(kopi(o), s=tuple(s))
def smelt(obs, vox, runder=6, ratio=.2, faktor=.6, farge='#8a4a22', m='sateng'):  # flyter sammen til én myk kropp
    o = L.slaa(obs, 'g'); L.endre(o, ('REMESH', dict(mode='VOXEL', voxel_size=vox)), ('SMOOTH', dict(factor=faktor, iterations=runder)), ('DECIMATE', dict(ratio=ratio))); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); return K(L.mal(o, farge), m)
def del_ut(o, test, loft=0, farge=None, m='matt', tykk=0):
    """Tar en del av en flate (der test(midtpunkt) er sann) som et eget skall, løftet litt ut."""
    import bmesh
    n = kopi(o); N = [v.normal.copy() for v in n.data.vertices]
    for v, q in zip(n.data.vertices, N): v.co += q * loft
    bm = bmesh.new(); bm.from_mesh(n.data); bmesh.ops.delete(bm, geom=[f for f in bm.faces if not test(f.calc_center_median())], context='FACES'); bm.to_mesh(n.data); bm.free()
    if tykk: L.endre(n, ('SOLIDIFY', dict(thickness=tykk, offset=-1)))
    if farge: L.mal(n, farge); 
    return K(n, m)
def snitt(o, plan, loft=0, farge=None, m='matt', t=0):
    """Kutter ut en del av en flate med rette snitt. plan er [(punkt, normal)], og det som ligger på normalens side beholdes."""
    import bmesh
    n = kopi(o); bm = bmesh.new(); bm.from_mesh(n.data)
    for p, q in plan: bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=p, plane_no=q, clear_inner=True)
    bm.normal_update(); N = {v: v.normal.copy() for v in bm.verts}
    for v in bm.verts: v.co += N[v] * loft
    bm.to_mesh(n.data); bm.free()
    if t: L.endre(n, ('SOLIDIFY', dict(thickness=t, offset=-1))); skarp(n, 55)
    if farge: L.mal(n, farge)
    return K(n, m)
def sup(c, e): return math.copysign(abs(c) ** e, c)
def lerp(a, b, u): return a + (b - a) * u
def tabell(P):  # glatt oppslag i en tabell [(x, verdi …)]
    xs = [p[0] for p in P]
    def f(x):
        x = min(max(x, xs[0]), xs[-1]); i = max(0, min(len(P) - 2, next((k for k in range(len(P) - 1) if x <= xs[k + 1]), len(P) - 2))); u = (x - xs[i]) / (xs[i + 1] - xs[i] or 1); u = u * u * (3 - 2 * u) * .5 + u * .5
        return [lerp(a, b, u) for a, b in zip(P[i][1:], P[i + 1][1:])]
    return f
MESSING, KROM, GUMMI, SVART = '#e0a83a', '#dfe6ee', '#22222a', '#191820'

# ---------------------------------------------------------------- tingene
@ting
def dor():
    D = {}; BLA, HVIT, VEGG = '#1f6f7a', '#fff6e8', '#e9c46a'
    karm = [boks((s * 1.42, -.1, 2.62), (.3, .5, 4.9), HVIT, 'sateng') for s in (-1, 1)] + [boks((0, -.1, 5.1), (3.14, .52, .32), HVIT, 'sateng')]; D['karm'] = karm
    R = [boks((0, .02, 2.62), (2.52, .2, 4.72), BLA, 'lakk', .02)]
    fyll = []
    for z, h in ((1.12, 1.25), (4.12, 1.2)):
        for x in (-.6, .6):
            R.append(plate([(x + a * .5, z + b * h / 2) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))], .1, '#17565f', 'lakk', .04, p=(0, -.09, 0)))
            o = boks((x, -.14, z), (.8, .14, h - .22), '#2a8a96', 'lakk', .065, 3); (fyll if (x < 0 and z > 2) else R).append(o)
    D['fylling'] = fyll
    # vegg av stående bord på begge sider
    for s in (-1, 1):
        for k in range(3): R.append(boks((s * (1.78 + k * .37), .12, 2.75), (.35, .2, 5.5), VEGG if k % 2 else '#dfb556', 'matt', .03))
        R.append(boks((s * 1.72, -.16, 2.62), (.12, .3, 5.0), '#f4e6d0', 'sateng', .03))
    for k in range(9): R.append(boks((-1.48 + k * .37, .12, 5.42), (.35, .2, .3), VEGG if k % 2 else '#dfb556', 'matt', .03))
    R.append(boks((0, -.24, 5.36), (3.6, .5, .12), '#f4e6d0', 'sateng', .04))
    D['terskel'] = [plate([(-1.55, 0), (1.55, 0), (1.55, .16), (1.45, .2), (-1.45, .2), (-1.55, .16)], .8, '#a4642e', 'sateng', .03, p=(0, -.22, .16))]; tre(D['terskel'][0], 6, 0)
    R += [boks((0, -.7, .08), (4.2, 2.0, .16), '#8f8a96', 'matt', .05), boks((0, -1.05, .19), (1.9, .85, .07), '#b8342e', 'matt', .03), boks((0, -1.05, .2), (1.6, .6, .07), '#d9a441', 'matt', .02)]
    D['hengsel'] = []
    for z in (.95, 2.62, 4.3):
        D['hengsel'] += [dreid([(0, -.26), (.06, -.25), (.085, -.2), (.085, -.075), (.07, -.07), (.085, -.065), (.085, .065), (.07, .07), (.085, .075), (.085, .2), (.06, .25), (0, .27)], MESSING, 'metall', 12, p=(-1.25, -.2, z)), boks((-1.12, -.1, z), (.2, .05, .42), MESSING, 'metall', .02), *[kule((-1.1, -.13, z + q), .025, '#8a6018', 'metall', 8) for q in (-.13, .13)]]
    x = 1.02; D['vrider'] = [dreid([(0, 0), (.12, .01), (.12, .05), (.07, .08), (.065, .28), (0, .3)], MESSING, 'metall', 20, '-Y', (x, -.12, 2.55)), rør([(x, -.36, 2.55), (x - .16, -.4, 2.56), (x - .38, -.4, 2.545), (x - .56, -.38, 2.5)], lambda u: .066 - .012 * sin(u * 3), MESSING, 'metall', 12, 4), kule((x - .56, -.38, 2.5), .062, MESSING, 'metall')]
    D['skilt'] = [plate(myk([(x - .13, 2.1), (x + .13, 2.1), (x + .16, 2.4), (x + .13, 2.78), (x, 2.86), (x - .13, 2.78), (x - .16, 2.4)], 4, True) and [(q.x, q.y) for q in myk([(x - .13, 2.02, 0), (x + .13, 2.02, 0), (x + .16, 2.4, 0), (x + .13, 2.8, 0), (x, 2.9, 0), (x - .13, 2.8, 0), (x - .16, 2.4, 0)], 4, True)], .05, '#c98f2a', 'metall', .02, p=(0, -.1, 0)), dreid([(0, 0), (.055, 0), (.055, .03), (0, .035)], '#3a2a14', 'metall', 14, '-Y', (x, -.12, 2.24)), boks((x, -.155, 2.2), (.025, .02, .09), '#120c06', 'matt', 0)]
    D['brev'] = [boks((0, -.1, 2.62), (.95, .06, .3), MESSING, 'metall', .03, 3), boks((0, -.14, 2.6), (.74, .05, .15), '#c98f2a', 'metall', .02), boks((0, -.145, 2.69), (.74, .03, .025), '#2a1c08', 'matt', 0)]
    D['kikk'] = [dreid([(0, .02), (.05, .03), (.06, .06), (.095, .06), (.1, .02), (.1, 0)][::-1], MESSING, 'metall', 20, '-Y', (0, -.09, 3.95)), kule((0, -.12, 3.95), .055, '#0c1420', 'glass')]
    # en liten krans, så døra er pyntet til jul
    for k in range(34): a = k / 34 * TAU; R.append(flytt(kule((0, 0, 0), .13, '#2f7a3e' if k % 3 else '#3f9a4c', 'matt', 5, (1, .7, .45)), (sin(a) * .34 + random.uniform(-.03, .03), -.2 - random.uniform(0, .06), 3.42 + cos(a) * .34), (0, a + .6, 0)))
    for k in range(7): a = k / 7 * TAU; R.append(kule((sin(a) * .34, -.31, 3.42 + cos(a) * .34), .05, '#e0202f', 'lakk', 9))
    D['rest'] = R; return D

@ting
def bil():
    D, R = {}, []; ROD, MR = '#d3242f', '#a31722'
    Z = tabell([(-3.35, 1.05, .28, .8), (-3.2, 1.12, .52, 1.2), (-2.7, 1.2, .68, 1.42), (-1.6, 1.26, .74, 1.5), (0, 1.26, .74, 1.52), (1.2, 1.24, .72, 1.5), (2.4, 1.16, .64, 1.4), (3.0, 1.1, .55, 1.22), (3.25, 1.04, .38, .95), (3.38, 1.0, .2, .6)])
    def S(x, a, u=0): c, h, w = Z(x); return V((x, cos(a) * 0 + sup(cos(a), .5) * (w + u), c + sup(sin(a), .55) * (h + u)))
    n = 32; xs = [-3.35, -3.3, -3.2, -3.0, -2.7, -2.2, -1.6, 0, 1.2, 1.8, 2.4, 2.8, 3.0, 3.15, 3.25, 3.33, 3.38]
    R.append(K(rett(L.objekt('kar', [S(x, k / n * TAU) for x in xs for k in range(n)], [(i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k) for i in range(len(xs) - 1) for k in range(n)] + [tuple(range(n)), tuple((len(xs) - 1) * n + k for k in range(n))], ROD)), 'lakk'))
    def panel(x0, x1, a0, a1, lo, farge, nx=6, na=8, t=.05): return flate(lambda u, v: S(lerp(x0, x1, v), lerp(a0, a1, u), lo), na, nx, farge, 'lakk', t)
    D['panser'] = [panel(1.52, 3.12, .62, PI - .62, .045, '#e53a42', 12, 16, .07), rør([S(lerp(1.6, 3.05, k / 8), PI / 2, .1) for k in range(9)], .035, KROM, 'metall', 8)]
    for s in (1, -1):  # dører med fuge og håndtak
        a0, a1 = (-.35, .5) if s > 0 else (PI - .5, PI + .35); R.append(panel(-1.05, 1.02, a0, a1, .025, ROD, 6, 7, .04)); y = -1.54 * s
        R += [rør([(-.72, y, 1.62), (-.68, y - .07 * s, 1.63), (-.4, y - .07 * s, 1.63), (-.36, y, 1.62)], .032, KROM, 'metall', 8, 2), rør([S(lerp(-3.0, 3.0, k / 12), -.02 if s > 0 else PI + .02, .03) for k in range(13)], .028, KROM, 'metall', 5)]
    R.append(panel(-3.1, -2.35, .62, PI - .62, .03, ROD, 5, 9, .05))
    # Hus: superellipse som smalner mot taket
    def C(a, z, u=0): e = .42; k = z; cx, rx, ry = lerp(-.55, -.62, k), lerp(1.95, 1.28, k), lerp(1.36, 1.06, k); return V((cx + sup(cos(a), e) * (rx + u), sup(sin(a), e) * (ry + u), 1.8 + k * 1.22))
    N = 40; R.append(K(rett(L.objekt('hus', [C(k / N * TAU, z) for z in (0, .5, .9) for k in range(N)] + [C(k / N * TAU, 1) * 1 - (C(k / N * TAU, 1) - V((-.62, 0, 3.02))) * q + V((0, 0, h)) for q, h in ((.03, .0), (.1, .08), (.3, .14), (.7, .17)) for k in range(N)], [(i * N + k, i * N + (k + 1) % N, (i + 1) * N + (k + 1) % N, (i + 1) * N + k) for i in range(6) for k in range(N)] + [tuple(6 * N + k for k in range(N))], '#fff3e0')), 'lakk'))
    G = '#10202e'
    def rute(a0, a1, z0=.14, z1=.86, farge=G): return flate(lambda u, v: C(lerp(a0, a1, u), lerp(z0, z1, v), .02), 10, 3, farge, 'glass', .03)
    D['frontrute'] = [rute(-.6, .6)]; R += [rute(PI - .6, PI + .6)]
    for s in (1, -1): R += [rute(s * 1.02, s * 1.56), rute(s * 1.64, s * 2.12)]
    def hjul(x, s): y = s * 1.36; return [dreid([(.42, -.2), (.62, -.2), (.7, -.14), (.71, 0), (.7, .14), (.62, .2), (.42, .2)], GUMMI, 'matt', 24, 'Y', (x, y, .71)), ring((x, y + s * .19, .71), .53, .035, '#fff6ea', 'sateng', 'Y', 24, 4), dreid([(.46, .1), (.4, .12), (.38, .06), (.2, .06)], '#c9cfd8', 'metall', 24, '-Y' if s < 0 else 'Y', (x, y + s * .1, .71))]
    D['kapsel'] = []
    for x in (-2.05, 2.12):
        for s in (-1, 1): R += hjul(x, s); D['kapsel'].append(dreid([(.33, 0), (.33, .05), (.27, .1), (.15, .13), (.1, .19), (0, .2)], KROM, 'metall', 22, '-Y' if s < 0 else 'Y', (x, s * 1.53, .71)))
    D['skjerm'] = []
    for x in (-2.05, 2.12):
        for s in (-1, 1):  # buede skjermer over hjulene, med mørk hjulbrønn
            def F(u, v, x=x, s=s): a = lerp(-.32, PI + .32, u); b = v * PI / 2; r = .84 + .17 * sin(b); return (x + cos(a) * r, s * (1.18 + .5 * cos(b)), .71 + sin(a) * r)
            (D['skjerm'] if x > 0 else R).append(flate(F, 18, 4, ROD, 'lakk', .06)); R.append(dreid([(.86, 0), (.86, .05), (0, .05)], '#120c12', 'matt', 18, '-Y' if s < 0 else 'Y', (x, s * 1.12, .71)))
    D['stotfanger'] = []
    for s in (1, -1):
        X = 3.42; D['stotfanger'] += [rør([(s * (X - .95), -1.62, .74), (s * (X - .3), -1.52, .74), (s * X, -1.0, .74), (s * (X + .1), 0, .74), (s * X, 1.0, .74), (s * (X - .3), 1.52, .74), (s * (X - .95), 1.62, .74)], .12, KROM, 'metall', 10, 3, opp=(0, 0, 1)), *[kule((s * (X + .12), y, .78), .11, KROM, 'metall', 12, (1, 1, 1.9)) for y in (-.75, .75)]]
    R.append(boks((3.62, 0, .74), (.04, .72, .2), '#ffffff', 'sateng', .02))
    g = [(q.x, q.y) for q in myk([(-.62, -.2, 0), (0, -.24, 0), (.62, -.2, 0), (.7, .02, 0), (.5, .24, 0), (0, .3, 0), (-.5, .24, 0), (-.7, .02, 0)], 4, True)]
    D['grill'] = [plate(g, .1, '#16141c', 'sateng', .03, p=(3.36, 0, 1.14), r=(0, 0, PI / 2)), rør([(3.42, x, 1.14 + z) for x, z in g], .045, KROM, 'metall', 8, 0, True)] + [rør([(3.44, -w, 1.14 + z), (3.46, 0, 1.14 + z), (3.44, w, 1.14 + z)], .028, KROM, 'metall', 6, 3) for z, w in ((-.12, .62), (-.02, .66), (.08, .63), (.18, .52))]
    for s in (-1, 1):
        R += [dreid([(0, -.3), (.2, -.25), (.33, -.05), (.35, .05), (.31, .1), (.29, .06), (0, .06)], KROM, 'metall', 22, 'X', (3.08, s * 1.04, 1.36)), dreid([(.29, 0), (.24, .07), (0, .12)], '#fff0b8', 'glod', 24, 'X', (3.14, s * 1.04, 1.36)), kule((3.2, s * 1.08, .98), .085, '#ff9a1e', 'lakk', 10)]
        R += [kule((-3.18, s * 1.02, 1.32), .16, '#ff2a2a', 'lakk', 12, (.6, .8, 1.5)), rør([(-3.0, .9, .42), (-3.6, .9, .42)], .07, '#aab2be', 'metall', 10) if s > 0 else kule((-3.1, 0, .9), .02, ROD)]
    D['sidespeil'] = []
    for s in (-1, 1): D['sidespeil'] += [rør([(1.02, s * 1.32, 1.86), (1.0, s * 1.56, 1.96), (.98, s * 1.7, 2.04)], .035, KROM, 'metall', 8, 3), flytt(dreid([(0, -.12), (.12, -.1), (.19, -.03), (.2, .03), (.17, .04), (0, .04)], KROM, 'metall', 22, 'X'), (.98, s * 1.76, 2.12), (0, PI, 0), (1, 1.15, .9)), flytt(dreid([(.165, 0), (.16, .02), (0, .02)], '#8fb8d8', 'glass', 20, 'X'), (.935, s * 1.76, 2.12), (0, PI, 0), (1, 1.15, .9))]
    D['visker'] = []
    for y0 in (-.75, .15):  # viskerne ligger mot ruta
        P = [C(math.atan2(q, 1.4), z, .07) for q, z in ((0, 0), (0, 0))]; b = lambda y, z: V((lerp(1.4, .66, z) + .085, y, 1.8 + z * 1.22)); D['visker'] += [rør([b(y0, .02), b(y0 + .22, .3)], .03, '#2a2a34', 'sateng', 8), rør([b(y0 - .12, .2), b(y0 + .22, .3), b(y0 + .56, .4)], .034, '#14141c', 'sateng', 6), kule(b(y0, .02), .055, KROM, 'metall', 10)]
    T = []
    for y in (-.72, .72): T += [rør([(-1.62, y, 3.36), (.36, y, 3.36)], .035, KROM, 'metall', 8)] + [rør([(x, y, 3.1), (x, y, 3.36)], .03, KROM, 'metall', 6) for x in (-1.5, -.62, .25)]
    for x in (-1.62, -1.12, -.62, -.12, .36): T.append(rør([(x, -.72, 3.36), (x, .72, 3.36)], .03, KROM, 'metall', 8))
    D['takgrind'] = T
    for j in range(5):  # juletreet på taket
        x0 = -2.3 + j * .62; R.append(dreid([(0, 0), (.44 - j * .06, .02), (.36 - j * .05, .16), (.12, .75), (0, .8)], '#2a7a3c' if j % 2 else '#348a46', 'matt', 12, 'X', (x0, 0, 3.8)))
    R += [rør([(-2.7, 0, 3.8), (-2.2, 0, 3.8)], .08, '#7a4a26', 'matt', 8)] + [ring((x, 0, 3.72), .42 - (x + 1.5) * .07, .022, '#ffd98a', 'matt', 'X', 18, 4) for x in (-1.45, -.3)]
    D['rest'] = R; return D

@ting
def sykkel():
    D, R = {}, []; F_, KREM = '#1aa3a0', '#fff1d6'; r, zb = 1.3, 1.42; B, Fw = V((-2.0, 0, zb)), V((2.05, 0, zb))
    kr, sr, hr0, hr1 = V((-.35, 0, 1.2)), V((-.95, 0, 3.1)), V((1.42, 0, 2.95)), V((1.3, 0, 3.4))
    for c, n in ((B, 'b'), (Fw, 'f')):
        R += [ring(c, r, .115, '#2a2630', 'matt', 'Y', 36, 6), ring(c, r - .015, .118, KREM, 'sateng', 'Y', 36, 5)]
        (D.setdefault('felg', []) if n == 'f' else R).append(ring(c, r - .13, .05, KROM, 'metall', 'Y', 40, 5))
        e = []
        for k in range(20): a = k / 20 * TAU; q = a + (.45 if k % 2 else -.45); s = 1 if k % 4 < 2 else -1; e.append(L.ror(c + V((cos(q) * .1, s * .09, sin(q) * .1)), c + V((cos(a) * (r - .15), 0, sin(a) * (r - .15))), .017, .017, '#eef3f8', 4)); K(e[-1], 'metall')
        (D.setdefault('eiker', []) if n == 'f' else R).extend(e)
        R.append(dreid([(0, -.2), (.05, -.2), (.05, -.12), (.12, -.1), (.07, -.06), (.07, .06), (.12, .1), (.05, .12), (.05, .2), (0, .2)], KROM, 'metall', 14, 'Y', c))
    rm = lambda a, b, q=.075, f=F_, m='lakk': rør([a, b], q, f, m, 10)
    R += [rm(kr, sr, .08), rm(kr, V((1.36, 0, 2.72)), .09), rm(V((-.82, 0, 2.72)), hr0, .075), rm(V((1.46, 0, 2.6)), V((1.32, 0, 3.32)), .11)]
    for s in (-1, 1): R += [rm(kr + V((-.1, s * .1, 0)), B + V((0, s * .19, 0)), .045), rm(sr + V((.05, s * .06, -.32)), B + V((0, s * .19, 0)), .04)]
    D['gaffel'] = [kule((1.47, 0, 2.62), .13, F_, 'lakk', 12, (1, 1.5, .8))]
    for s in (-1, 1): D['gaffel'].append(rør([(1.47, s * .13, 2.6), (1.62, s * .17, 2.1), (1.8, s * .18, 1.7), (2.05, s * .18, zb)], lambda u: .075 - .03 * u, F_, 'lakk', 10, 4)); D['gaffel'].append(kule((2.05, s * .2, zb), .07, KROM, 'metall', 10))
    # styre, frampinne, håndtak og bjelle
    R.append(rør([(1.32, 0, 3.3), (1.27, 0, 3.62), (1.4, 0, 3.72)], .06, KROM, 'metall', 10, 3))
    D['styre'] = [rør([(.42, s * 1.0, 3.72), (.9, s * .98, 3.8), (1.35, s * .62, 3.86), (1.46, s * .2, 3.74), (1.42, 0, 3.72)], .05, KROM, 'metall', 10, 5) for s in (-1, 1)]
    for s in (-1, 1): R.append(rør([(.3, s * 1.0, 3.7), (.72, s * .99, 3.77)], .085, '#8a4a22', 'sateng', 12)); R.append(rør([(1.0, s * .9, 3.72), (.8, s * 1.02, 3.62), (.5, s * 1.06, 3.55)], .025, KROM, 'metall', 6, 3))
    D['bjelle'] = [dreid([(0, 0), (.06, 0), (.06, .06), (.19, .08), (.2, .13), (.14, .23), (0, .27)], '#f2c14a', 'metall', 22, p=(1.12, -.62, 3.88))]
    # sal med fjærer
    D['sal'] = [flytt(smelt([kule((-.28, 0, 0), .34, '#8a4a22', s=(.9, 1.2, .38)), kule((.1, 0, .02), .22, '#8a4a22', s=(1.7, .75, .42)), kule((.42, 0, .02), .13, '#8a4a22', s=(1.5, .9, .6))], .035, 6, .35), (-1.05, 0, 3.62))]; K(D['sal'][0], 'sateng')
    R += [rør([sr, sr + V((-.06, 0, .32))], .05, KROM, 'metall', 10)] + [rør([(-1.32 + cos(k * .8) * .07, s * .22 + sin(k * .8) * .07, 3.36 + k * .0085) for k in range(20)], .02, KROM, 'metall', 4) for s in (-1, 1)] + [rør([(-1.32, s * .22, 3.38), (-1.0, s * .08, 3.4), (-.6, 0, 3.56)], .025, KROM, 'metall', 6, 3) for s in (-1, 1)]
    # skjermer
    def sk(c, a0, a1): return flate(lambda u, v: (c[0] + cos(lerp(a0, a1, u)) * (r + .2 - .06 * (2 * v - 1) ** 2), (v - .5) * .38, c[2] + sin(lerp(a0, a1, u)) * (r + .2 - .06 * (2 * v - 1) ** 2)), 26, 4, F_, 'lakk', .03)
    D['skjerm'] = [sk(B, .5, PI + .45), sk(Fw, .55, PI - .15)]
    for s in (-1, 1): R += [rm(B + V((0, s * .2, 0)), B + V((-(r + .17) * .97, s * .16, .35)), .02, KROM, 'metall'), rm(Fw + V((0, s * .2, 0)), Fw + V((.95, s * .16, 1.13)), .02, KROM, 'metall')]
    # bagasjebrett med pakke
    b = [rør([(-1.1, s * .3, 3.02), (-2.6, s * .3, 3.02), (-2.8, s * .18, 3.02), (-2.84, 0, 3.02)], .035, '#3a3a46', 'metall', 8, 3) for s in (-1, 1)] + [rør([(-1.1 - k * .3, -.3, 3.02), (-1.1 - k * .3, .3, 3.02)], .028, '#3a3a46', 'metall', 7) for k in range(6)] + [rør([(-2.3, s * .3, 3.02), (-2.02, s * .24, zb)], .03, '#3a3a46', 'metall', 7) for s in (-1, 1)]; D['brett'] = b
    # kurv foran
    for z in range(6): R.append(rør([(q.x, q.y, 2.98 + z * .13) for q in myk([(1.72, -.42 - z * .015, 0), (2.42 + z * .02, -.42 - z * .015, 0), (2.42 + z * .02, .42 + z * .015, 0), (1.72, .42 + z * .015, 0)], 3, True)], .055, '#c98d4a' if z % 2 else '#b87a38', 'matt', 5, 0, True))
    R += [boks((2.08, 0, 3.0), (.72, .8, .06), '#a86c30', 'matt', .02), boks((1.96, -.1, 3.45), (.4, .42, .8), '#d8283a', 'matt', .03), boks((1.96, -.1, 3.45), (.42, .1, .82), '#ffd23f', 'sateng', .01), boks((2.3, .15, 3.4), (.3, .4, .6), '#f4f0ff', 'matt', .03), boks((2.3, .15, 3.4), (.32, .08, .62), '#2f8f5a', 'sateng', .01), *[K(q, 'sateng') for q in L.sloyfe(1.96, -.1, 3.86, .28, '#ffd23f')]]
    # krank, kjede og pedaler
    y = -.24; D['krank'] = []; tn = 20; tenn = [(cos(k / (tn * 2) * TAU) * (.4 if k % 2 else .45), sin(k / (tn * 2) * TAU) * (.4 if k % 2 else .45)) for k in range(tn * 2)]
    R += [plate(tenn, .05, KROM, 'metall', .008, 1, p=(kr.x, y, kr.z))]; R += [dreid([(.0, -.05), (.12, -.05), (.12, .05), (0, .05)], '#5a606c', 'metall', 16, 'Y', (kr.x, y - .02, kr.z)), dreid([(0, -.03), (.2, -.03), (.2, .03), (0, .03)], '#aab2be', 'metall', 18, 'Y', (B.x, y, B.z))]
    ka = -.55
    for s in (-1, 1): e = kr + V((cos(ka) * .72 * -s, s * .36, sin(ka) * .72 * -s)); D['krank'].append(rør([kr + V((0, s * .33, 0)), e], lambda u: .07 - .015 * u, KROM, 'metall', 10)); D['krank'].append(kule(kr + V((0, s * .34, 0)), .1, KROM, 'metall', 12)); D.setdefault('pedal', []).extend([boks(e + V((0, s * .25, 0)), (.42, .32, .1), '#2a2630', 'matt', .03), boks(e + V((0, s * .25, 0)), (.46, .1, .12), KROM, 'metall', .02), rør([e, e + V((0, s * .42, 0))], .035, KROM, 'metall', 8)])
    kj = []; O = []
    for i in range(14): a = PI / 2 - .12 - i / 13 * (PI - .24); O.append((kr.x + cos(a) * .44, kr.z + sin(a) * .44))
    for i in range(8): a = -PI / 2 - i / 7 * PI; O.append((B.x + cos(a) * .23, B.z + sin(a) * .23))
    tot = []; 
    for i in range(len(O)): p, q = V((O[i][0], y, O[i][1])), V((O[(i + 1) % len(O)][0], y, O[(i + 1) % len(O)][1])); m = max(1, round((q - p).length / .085)); tot += [p.lerp(q, k / m) for k in range(m)]
    for i, p in enumerate(tot): q = tot[(i + 1) % len(tot)]; d = q - p; kj.append(flytt(boks((0, 0, 0), (.1, .07 if i % 2 else .1, .06), '#c8a24a' if i % 2 else '#8d939e', 'metall', 0), (p + q) / 2, (0, -math.atan2(d.z, d.x), 0)))
    D['kjede'] = kj
    R += [dreid([(0, -.1), (.12, -.08), (.17, .02), (.17, .06), (0, .08)], KROM, 'metall', 20, 'X', (1.66, 0, 2.78)), dreid([(.15, 0), (0, .04)], '#fff0b8', 'glod', 18, 'X', (1.73, 0, 2.78)), kule((-3.5, 0, 1.95), .1, '#ff2a2a', 'lakk', 10, (.6, 1, 1))]
    for s in (-1, 1): R.append(rør([(-1.7, .24, zb - .1), (-1.55, .5, .08)], .035, '#3a3a46', 'metall', 7)) if s > 0 else None
    for o in [q for l in list(D.values()) + [R] for q in l]: flytt(o, (0, 0, -.02))
    D['rest'] = R; return D

@ting
def seilbat():
    D, R = {}, []; BL, HV, TRE = '#1d4f9c', '#ffffff', '#b9793c'
    # Skrog: tverrsnitt langs x, baugen til høyre
    T_ = tabell([(-2.7, .78, .95, .42), (-2.2, .92, .9, .2), (-1, 1.08, .86, .02), (.3, 1.05, .88, -.02), (1.5, .74, .97, .08), (2.4, .32, 1.09, .3), (2.95, .02, 1.2, .72)]); zb = 1.55
    def H(u, x): w, t, b = T_(x); a = lerp(-PI / 2, PI / 2, u); return V((x, sup(sin(a), .8) * w, zb + t - (t - b) * abs(cos(a)) ** .75))
    n = 26; xs = [-2.7, -2.4, -2, -1.4, -.7, 0, .6, 1.2, 1.7, 2.2, 2.6, 2.85, 2.95]
    for a, b, q, f in ((0, .27, 7, BL), (.27, .32, 1, HV), (.32, .68, 10, '#c5283a'), (.68, .73, 1, HV), (.73, 1, 7, BL)):  # stripene følger skroget
        o = flate(lambda u, v, a=a, b=b: H(lerp(a, b, u), xs[round(v * (len(xs) - 1))]), q, len(xs) - 1, f, 'lakk'); R.append(o)
    R.append(K(rett(L.objekt('speil', [V((-2.705, 0, zb + .4))] + [H(k / n, -2.7) for k in range(n + 1)], [(0, k + 1, k + 2) for k in range(n)], BL, glatt=False)), 'lakk')); R[-1].data.flip_normals()
    R.append(tre(K(L.objekt('dekk', [p for x in xs for p in (H(0, x) + V((0, .02, -.03)), V((x, 0, zb + T_(x)[1] + .05)), H(1, x) + V((0, -.02, -.03)))], [q for i in range(len(xs) - 1) for q in ((i * 3, i * 3 + 1, i * 3 + 4, i * 3 + 3), (i * 3 + 1, i * 3 + 2, i * 3 + 5, i * 3 + 4))], '#d79a55'), 'sateng'), 6, 0))
    R[-1].data.flip_normals()
    for s in (0, 1): R.append(rør([H(s, x) + V((0, 0, .02)) for x in xs], .05, TRE, 'sateng', 6, 0))
    R.append(rør([H(0, -2.7) + V((0, 0, .02)), H(1, -2.7) + V((0, 0, .02))], .05, TRE, 'sateng', 6))
    # ruff og sitterom
    def ruff(u, v): a = u * TAU; k = [1, 1, .94, .8, 0][min(4, round(v * 4))]; return (.55 + sup(cos(a), .5) * 1.0 * k, sup(sin(a), .5) * .5 * k * (1 - .18 * cos(a)), zb + .86 + [0, .3, .4, .44, .46][min(4, round(v * 4))])
    R.append(flate(ruff, 24, 4, HV, 'lakk', 0, True))
    for s in (-1, 1):
        for x in (.1, .6, 1.05): R.append(dreid([(0, 0), (.1, 0), (.12, .02), (.12, .04), (.09, .045), (0, .03)], '#d8b04a', 'metall', 14, '-Y' if s < 0 else 'Y', (x, s * (.49 - (x - .1) * .06), zb + 1.03)))
    R += [boks((-1.35, 0, zb + .86), (1.35, 1.0, .12), '#7a4a26', 'matt', .03), *[boks((-1.35, s * .56, zb + .98), (1.4, .14, .14), TRE, 'sateng', .03) for s in (-1, 1)]]
    # kjøl og ror
    D['kjol'] = [plate([(-.75, .35), (1.05, .35), (.7, -.95), (-.1, -.95)], .16, '#2a2f3e', 'sateng', .05, p=(0, 0, zb - .28)), rør([(-.5, 0, zb - 1.25), (-.2, 0, zb - 1.27), (.5, 0, zb - 1.27), (.95, 0, zb - 1.22)], lambda u: .05 + .12 * sin(u * PI) ** .6, '#2a2f3e', 'sateng', 10, 2)]
    D['ror'] = [plate([(-2.74, .8), (-3.02, .72), (-3.14, -.5), (-2.96, -.72), (-2.74, -.66)], .11, HV, 'lakk', .04, p=(-.02, 0, zb)), *[boks((-2.76, 0, zb + q), (.12, .18, .08), '#d8b04a', 'metall', .02) for q in (.62, .3)]]
    D['rorkult'] = [rør([(-2.95, 0, zb + 1.02), (-2.5, 0, zb + 1.14), (-1.75, 0, zb + 1.28)], lambda u: .075 - .02 * sin(u * 5), TRE, 'sateng', 10, 4), kule((-1.72, 0, zb + 1.285), .08, TRE, 'sateng', 10), boks((-2.88, 0, zb + .92), (.2, .16, .26), '#d8b04a', 'metall', .03)]
    mt = zb + 6.0; D['mast'] = [rør([(.35, 0, zb + .9), (.35, 0, mt)], lambda u: .085 - .025 * u, '#e2a35a', 'sateng', 12), kule((.35, 0, mt), .09, '#d8b04a', 'metall', 10)]
    bz = zb + 1.75; D['bom'] = [rør([(.3, -.02, bz), (-2.35, -.32, bz - .02)], .075, '#e2a35a', 'sateng', 12), kule((-2.35, -.32, bz - .02), .09, '#d8b04a', 'metall', 10), kule((.3, 0, bz), .11, '#d8b04a', 'metall', 10)]
    def stor(u, v): b = lerp(2.5, .12, v ** .92) * (1 + .1 * sin(v * PI)); x = .24 - b * u; return (x, -.03 - .3 * u * (1 - v) - .34 * sin(u * PI) * sin(PI * min(1, v * .85 + .12)), bz + .12 + v * 4.0 + .12 * sin(u * PI) * (1 - v))
    o = flate(stor, 12, 16, '#fffaf0', 'matt', .03); D['storseil'] = [nyanse(o, lambda c, q: [x * (.86 if abs((c.z - bz) % .8 - .1) < .06 else 1) for x in q])]
    A_, B_, C_ = V((2.86, 0, zb + 1.32)), V((.5, 0, mt - .7)), V((.62, -.55, zb + 1.5))
    def fokk(u, v): p = A_.lerp(B_, v); q = C_.lerp(B_, v); r = p.lerp(q, u); return r + V((0, -.32 * sin(u * PI) * (1 - v) ** .7 * (.3 + v) * 1.6, 0))
    D['fokk'] = [flate(fokk, 10, 14, '#e8432f', 'matt', .03)]
    D['vant'] = []
    for s in (-1, 1): D['vant'] += [rør([(.35, s * .05, mt - .5), (.2, s * 1.02, zb + .92)], .02, '#c8ccd6', 'metall', 6), rør([(.35, s * .05, mt - 1.9), (-.1, s * 1.05, zb + .92)], .02, '#c8ccd6', 'metall', 6)]
    R += [rør([(2.9, 0, zb + 1.24), (.37, 0, mt - .25)], .016, '#c8ccd6', 'metall', 5), rør([(-2.6, 0, zb + .98), (.33, 0, mt - .02)], .014, '#c8ccd6', 'metall', 5), rør([(-1.7, -.24, bz - .06), (-1.75, -.05, zb + .95)], .022, '#f4e6c8', 'matt', 5)]
    R += [flate(lambda u, v: (.35 - u * .85, .07 * sin(u * 7), mt + .06 + (v - .5) * .34 * (1 - u * .85) + .16), 8, 2, '#d3242f', 'sateng', .02), rør([(.35, 0, mt), (.35, 0, mt + .42)], .018, '#d8b04a', 'metall', 6)]
    # stativet den står i
    for x in (-1.15, 1.25): R.append(plate([(-1.15, 0), (1.15, 0), (1.0, .25), (.95, 1.75 + .12 * x), (.6, 1.45 + .1 * x), (0, 1.3 + .1 * x), (-.6, 1.45 + .1 * x), (-.95, 1.75 + .12 * x), (-1.0, .25)], .16, '#8a5a30', 'sateng', .03, p=(x, 0, 0), r=(0, 0, PI / 2)))
    R += [boks((.05, s * .95, .12), (2.9, .16, .2), '#8a5a30', 'sateng', .03) for s in (-1, 1)]
    D['rest'] = R; return D

@ting
def fiolin():
    D, R = {}, []; VED, LYS = '#a8481a', '#cf7a2c'
    halv = [(0, 0), (.45, .02), (.95, .22), (1.18, .62), (1.12, 1.02), (.9, 1.28), (.86, 1.38), (.68, 1.55), (.62, 1.86), (.72, 2.14), (.86, 2.28), (.9, 2.4), (1.0, 2.72), (.92, 3.12), (.62, 3.36), (.3, 3.42), (0, 3.44)]
    om = [(q.x, q.y) for q in myk([(x, z, 0) for x, z in halv] + [(-x, z, 0) for x, z in halv[-2:0:-1]], 2, True)]
    def bue(o, t=.13, c=(0, 1.7)):  # hvelvet lokk
        import bmesh
        bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.triangulate(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free()
    def lokk(y, sgn, farge):  # skall av ringer mot midten, så hvelvingen blir jevn
        m = len(om); ri = [(1.05, 0), (1.05, .045), (1.0, .06), (.86, .07), (.6, .14), (.32, .18)]; ve = []
        for k, h in ri:
            b = max(0, 1 - k) ** .8  # innover mot midten går omrisset over i en ellipse, ellers blir det folder i livet
            ve += [(lerp(x, sin(q / m * TAU) * 1.0, b) * k, y - sgn * h, 1.7 + (lerp(z - 1.7, -cos(q / m * TAU) * 1.7, b)) * (k if k < 1 else 1 + (k - 1) * .6)) for q, (x, z) in enumerate(om)]
        ve.append((0, y - sgn * .19, 1.7)); fa = [(i * m + q, i * m + (q + 1) % m, (i + 1) * m + (q + 1) % m, (i + 1) * m + q) for i in range(len(ri) - 1) for q in range(m)] + [((len(ri) - 1) * m + q, (len(ri) - 1) * m + (q + 1) % m, len(ve) - 1) for q in range(m)] + [tuple(range(m))]
        o = K(skarp(rett(L.objekt('l', ve, fa, farge)), 60), 'lakk'); return nyanse(tre(o, 4, 2, .12), lambda c, q: [a * lerp(1.12, .62, min(1, max(0, math.hypot(c.x / 1.15, (c.z - 1.7) / 1.75)) ** 3)) for a in q])
    R += [lokk(-.2, 1, LYS), lokk(.2, -1, VED), K(skarp(plate(om, .42, '#8a3812', 'lakk', 0), 60), 'lakk')]
    D['fhull'] = []
    for s in (-1, 1):
        P = [V((s * q[0], -.375, q[1])) for q in ((.4, 2.1), (.33, 2.16), (.29, 2.08), (.35, 1.9), (.45, 1.68), (.52, 1.44), (.47, 1.35), (.41, 1.42))]
        def paa(p): d = min(1, math.hypot(p.x / 1.1, (p.z - 1.7) / 1.72)); return V((p.x, -.395 + .02 + .17 * max(0, d - .28) ** 1.4 * .62, p.z))
        Q = [paa(p) for p in myk(P, 4)]; D['fhull'] += [rør(Q, lambda u: .02 + .022 * sin(u * PI), '#140a06', 'matt', 6, 0), kule(Q[0], .045, '#140a06', 'matt', 8, (1, .5, 1)), kule(Q[-1], .05, '#140a06', 'matt', 8, (1, .5, 1))]
    # hals, gripebrett, snegle
    R.append(rør([(0, -.12, 3.3), (0, -.2, 3.6), (0, -.22, 4.6), (0, -.22, 5.15)], lambda u: .19 - .04 * u, VED, 'lakk', 12, 3))
    D['gripebrett'] = [flate(lambda u, v: (sin(lerp(-1.1, 1.1, u)) * lerp(.27, .17, v), -.36 - .06 * cos(lerp(-1.4, 1.4, u)) - .1 * (1 - v), lerp(2.42, 5.12, v)), 8, 6, '#1a1518', 'lakk', .07)]
    R += [boks((0, -.37, 5.16), (.32, .12, .06), '#f4ead0', 'sateng', .02), boks((0, -.2, 5.42), (.3, .3, .56), VED, 'lakk', .06), boks((0, -.36, 5.42), (.14, .02, .44), '#2a1008', 'matt', 0)]
    sp = [V((0, -.2 + (.29 * (1 - .75 * k / 26)) * sin(-PI / 2 + k / 26 * TAU * 1.65) * -1 + .06, 5.96 + (.29 * (1 - .75 * k / 26)) * cos(-PI / 2 + k / 26 * TAU * 1.65))) for k in range(27)]
    D['snegle'] = [rør([(0, -.2, 5.66), (0, -.02, 5.78)] + sp, lambda u: .15 - .02 * u, VED, 'lakk', 10, 0, opp=(1, 0, 0)), dreid([(0, -.25), (.08, -.25), (.1, -.2), (.1, .2), (.08, .25), (0, .25)], LYS, 'lakk', 12, 'X', (0, -.14, 5.95))]
    D['skrue'] = []
    for k, (z, s) in enumerate(((5.28, -1), (5.38, 1), (5.5, -1), (5.6, 1))): D['skrue'] += [rør([(-s * .2, -.24, z), (s * .42, -.24, z)], .035, '#1a1518', 'lakk', 8), kule((s * .52, -.24, z), .13, '#1a1518', 'lakk', 12, (1.15, .45, .85)), kule((s * .68, -.24, z), .03, '#f4ead0', 'lakk', 8)]
    # stol, strengeholder, hakebrett
    st = [(-.36, 0), (-.2, 0), (-.16, .08), (0, .14), (.16, .08), (.2, 0), (.36, 0), (.32, .12), (.24, .2), (.33, .3), (.3, .42), (.15, .5), (0, .53), (-.15, .5), (-.3, .42), (-.33, .3), (-.24, .2), (-.32, .12)]
    D['stol'] = [K(plate(st, .075, '#f0c884', 'sateng', .02), 'sateng')]; flytt(D['stol'][0], (0, -.39, 1.72), (PI / 2, 0, 0))
    D['holder'] = [plate([(-.1, 0), (.1, 0), (.17, .35), (.25, .95), (.2, 1.02), (0, 1.06), (-.2, 1.02), (-.25, .95), (-.17, .35)], .09, '#1a1518', 'lakk', .03, 3, p=(0, -.52, .22), r=(-.09, 0, 0)), rør([(0, -.46, .3), (0, -.3, .02), (0, -.1, -.02)], .03, '#1a1518', 'sateng', 6, 2)] + [kule((x, -.62, 1.16), .035, '#e0b040', 'metall', 8) for x in (-.15, -.05, .05, .15)]
    D['hake'] = [flytt(smelt([kule((0, 0, 0), .42, '#1a1518', s=(1.25, .32, .9)), kule((.35, .02, -.12), .25, '#1a1518', s=(1.2, .35, .9))], .04, 8, .3, farge='#1a1518', m='lakk'), (-.62, -.42, .38), (.12, 0, .1)), *[rør([(x, -.36, .02 - abs(x) * .0 + .06), (x, .3, .04)], .025, '#e0b040', 'metall', 6) for x in (-.5, -.35)]]
    D['streng'] = [rør([(x * 1.0, -.6, 1.2), (x * 1.55, -.94 + abs(x) * .28, 1.72), (x * .75, -.42, 5.15), (x * .4, -.34, 5.4)], .0125, '#f2f2f6', 'metall', 5) for x in (-.15, -.05, .05, .15)]
    # buen ved siden av
    b = [rør([(1.75, -.1, .12), (1.62, -.1, 2.0), (1.6, -.1, 3.6), (1.74, -.1, 5.3)], .04, '#7a2e12', 'lakk', 8, 5), rør([(1.93, -.1, .42), (1.93, -.1, 5.2)], .028, '#fff6e2', 'sateng', 6, flat=.4), plate([(1.72, .3), (1.98, .3), (1.96, .66), (1.72, .7)], .11, '#1a1518', 'lakk', .02, p=(0, -.1, 0)), plate([(1.7, 5.2), (1.98, 5.12), (1.96, 5.24), (1.74, 5.42)], .09, '#1a1518', 'lakk', .02, p=(0, -.1, 0)), kule((1.75, -.1, .08), .06, '#c8ccd6', 'metall', 8)]
    D['bue'] = b
    R += [boks((0, .5, -.12), (2.6, 1.6, .2), '#5a3018', 'sateng', .05), rør([(-.5, -.2, -.05), (-.5, -.5, .1), (-.5, -.55, .3)], .05, '#d8b04a', 'metall', 8, 3), rør([(.5, -.2, -.05), (.5, -.5, .1), (.5, -.55, .3)], .05, '#d8b04a', 'metall', 8, 3), rør([(0, .75, -.1), (0, .45, 1.8), (0, .32, 3.0)], .06, '#d8b04a', 'metall', 8), rør([(-.4, .3, 3.0), (0, .4, 2.95), (.4, .3, 3.0)], .05, '#d8b04a', 'metall', 8, 3), boks((1.82, 0, -.02), (.5, .5, .2), '#5a3018', 'sateng', .04)]
    for l in list(D.values()) + [R]:
        for o in l: flytt(o, (0, 0, .24))
    D['rest'] = R; return D

@ting
def hus():
    D, R = {}, []; VG, VM, HV, TK = '#c9402f', '#b03425', '#fff8ec', '#3b4356'
    # Langsida vender mot kameraet, gavlene mot sidene. Møne langs x
    X, Y, z0, z1, zt = 2.3, 1.55, .55, 2.75, 4.65
    D['mur'] = [boks((0, 0, .28), (2 * X + .1, 2 * Y + .1, .56), '#9a97a6', 'matt', .04)]
    for k in range(11): D['mur'].append(boks((-2.1 + k * .42, -Y - .05, .16 + .24 * (k % 2)), (.36, .06, .2), '#b4b0c0' if k % 3 else '#8a8698', 'matt', .02, 1))
    for k in range(7): D['mur'] += [boks((s * (X + .05), -1.3 + k * .43, .16 + .24 * (k % 2)), (.06, .36, .2), '#b4b0c0' if k % 3 else '#8a8698', 'matt', .02, 1) for s in (-1, 1)]
    R.append(boks((0, 0, (z0 + z1) / 2), (2 * X - .1, 2 * Y - .1, z1 - z0), VM, 'matt', 0))
    for j in range(8): z = z0 + .13 + j * .245; R.append(flytt(boks((0, 0, 0), (2 * X, .06, .27), VG, 'matt', .015, 1), (0, -Y, z), (.1, 0, 0)))
    R += [boks((0, Y + .01, z0 + .13 + j * .245), (2 * X, .06, .22), VG, 'matt', 0) for j in range(9)]
    for j in range(9): z = z0 + .13 + j * .245; R += [flytt(boks((0, 0, 0), (.06, 2 * Y, .27), VG, 'matt', .015, 1), (s * X, 0, z), (0, s * -.1 * -1, 0)) for s in (-1, 1)]
    D['gavl'] = []
    for s in (-1, 1):
        for k in range(9): y = -1.4 + k * .35; h = (zt - z1) * (1 - (abs(y) + .17) / (Y + .1)) - .1; D['gavl'].append(boks((s * (X - .02), y, z1 + h / 2 - .03), (.09, .33, h + .06), '#e8674a' if k % 2 else '#dd5a3e', 'matt', .02, 1))
        D['gavl'].append(plate([(-Y, z1 - .05), (Y, z1 - .05), (0, zt - .12)], .05, '#c04a34', 'matt', 0, p=(s * (X - .06), 0, 0), r=(0, 0, PI / 2)))
        D['gavl'].append(boks((s * (X + .02), 0, z1 - .03), (.1, 2 * Y + .06, .12), HV, 'sateng', .02, 1))
    R += [boks((a * X, b * Y, (z0 + z1) / 2), (.16, .16, z1 - z0), HV, 'sateng', .03, 1) for a in (-1, 1) for b in (-1, 1)]
    # Tak: skrå flater med rader av takstein
    hel = math.atan2(zt - z1, Y); lg = math.hypot(zt - z1, Y) + .42
    for s in (-1, 1):
        def tk(u, v, s=s): w = v * lg; r = (v * 9) % 1; b = .06 * abs(sin(u * PI * 15)) ** .7 + .05 * (round(v * 9) % 2); return (lerp(-X - .32, X + .32, u), s * (cos(hel) * w * -1 * -1 - sin(hel) * 0), zt + .08 - sin(hel) * w + b)
        o = flate(lambda u, v: tk(u, v), 45, 9, TK, 'sateng', 0); o.data.flip_normals(); (R.append(o), R.append(flate(lambda u, v, s=s: (lerp(-X - .3, X + .3, u), s * cos(hel) * v * lg, zt - sin(hel) * v * lg - .03), 1, 1, TK, 'sateng', .06))) if s < 0 else R.append(flate(lambda u, v, s=s: (lerp(-X - .32, X + .32, u), s * cos(hel) * v * lg, zt + .1 - sin(hel) * v * lg), 1, 1, TK, 'sateng', .1))
    
    D['mone'] = [flate(lambda u, v, k=k: (lerp(-X - .36, X + .36, (k + v * 1.06) / 11), cos(PI * u) * (.17 + .025 * (1 - v)), zt + .1 + sin(PI * u) * (.15 + .025 * (1 - v))), 8, 1, '#5b6a8c' if k % 2 else '#52607f', 'sateng', .04) for k in range(11)]
    D['vindski'] = []
    for a in (-1, 1):
        for s in (-1, 1): D['vindski'].append(plate([(0, .1), (0, -.2), (s * cos(hel) * (lg + .02), -.2 - sin(hel) * (lg + .02)), (s * cos(hel) * (lg + .02), .1 - sin(hel) * (lg + .02))], .08, HV, 'sateng', .02, p=(0, 0, 0))); flytt(D['vindski'][-1], (a * (X + .36), 0, zt + .02), (0, 0, PI / 2))
    yr, zr = -cos(hel) * lg - .06, zt - sin(hel) * lg - .06
    D['renne'] = [flate(lambda u, v: (lerp(-X - .36, X + .36, v), yr + cos(PI + PI * u) * .13, zr + .06 + sin(PI + PI * u) * .13), 8, 1, '#e9edf4', 'metall', .03)] + [rør([(x, yr + cos(PI + PI * k / 6) * .15, zr + .06 + sin(PI + PI * k / 6) * .15) for k in range(7)], .025, '#aeb6c4', 'metall', 6) for x in (-2.2, -.75, .75, 2.2)]
    D['nedlop'] = [rør([(X + .16, yr, zr), (X + .16, yr, zr - .16), (X + .16, -Y - .13, zr - .42), (X + .02, -Y - .16, zr - .6), (X + .02, -Y - .16, .35), (X + .02, -Y - .22, .2), (X + .02, -Y - .5, .12)], .085, '#e9edf4', 'metall', 10, 3)] + [ring((X + .02, -Y - .16, z), .095, .022, '#aeb6c4', 'metall', 'Z', 14, 5) for z in (.9, 1.7)]
    # pipe
    P = [boks((-1.0, .25, zt + .3), (.55, .55, 1.2), '#b65a3a', 'matt', .02)]
    for j in range(6):
        for k in range(2): P += [boks((-1.0 + (k - .5) * .28 + (.07 if j % 2 else -.02), -.03, zt - .05 + j * .15), (.24, .04, .12), '#c96a46' if (j + k) % 2 else '#a84e30', 'matt', .015, 1), boks((-.72, .25 + (k - .5) * .28, zt - .05 + j * .15), (.04, .24, .12), '#c96a46' if (j + k) % 2 else '#a84e30', 'matt', .015, 1)]
    P += [boks((-1.0, .25, zt + .92), (.7, .7, .14), '#8f8a96', 'matt', .03), dreid([(.14, 0), (.17, 0), (.17, .22), (.13, .22), (.13, .05), (0, .05)], '#4a4652', 'matt', 16, p=(-1.0, .25, zt + .98))]; D['pipe'] = P
    # vinduer med sprosser
    D['sprosse'] = []
    def vindu(x, z, b=.72, h=.95):
        R.append(boks((x, -Y - .02, z), (b, .1, h), '#ffd98a', 'glod', 0)); 
        for s in (-1, 1): R.append(boks((x + s * b / 2, -Y - .06, z), (.11, .14, h + .2), HV, 'sateng', .02, 1)); R.append(boks((x, -Y - .06, z + s * h / 2), (b + .2, .14, .11), HV, 'sateng', .02, 1))
        D['sprosse'] += [boks((x, -Y - .09, z), (.05, .06, h - .08), HV, 'sateng', .012, 1), *[boks((x, -Y - .09, z + q * h), (b - .08, .06, .05), HV, 'sateng', .012, 1) for q in (-.16, .17)]]
    vindu(-1.55, 1.85); vindu(1.5, 1.85)
    # dør med liten trapp og overbygg
    R += [boks((0, -Y - .05, 1.35), (.82, .12, 1.55), '#1f6f7a', 'lakk', .02), *[boks((s * .47, -Y - .07, 1.38), (.12, .16, 1.68), HV, 'sateng', .02) for s in (-1, 1)], boks((0, -Y - .07, 2.2), (1.06, .16, .13), HV, 'sateng', .02), boks((0, -Y - .13, 1.7), (.42, .05, .42), '#ffd98a', 'glod', 0), kule((.28, -Y - .16, 1.3), .05, MESSING, 'metall', 10)]
    R += [boks((0, -Y - .3 - k * .2, .5 - k * .17), (1.3 + k * .12, .5, .17), '#b4b0c0', 'matt', .03) for k in range(3)]
    for s in (-1, 1): R.append(boks((s * .32, -Y - .38, 2.56), (.78, .75, .08), TK, 'sateng', .02, r=(0, s * .5, 0))); R.append(rør([(s * .55, -Y - .68, .5), (s * .55, -Y - .68, 2.42)], .05, HV, 'sateng', 8))
    # loftsvindu i gavlen
    for a in (-1, 1): R += [boks((a * (X + .06), 0, 3.35), (.08, .5, .55), '#ffd98a', 'glod', 0), boks((a * (X + .09), 0, 3.35), (.06, .05, .55), HV, 'sateng', .01), boks((a * (X + .09), 0, 3.35), (.06, .5, .05), HV, 'sateng', .01)] + [boks((a * (X + .08), s * .27, 3.35), (.1, .08, .68), HV, 'sateng', .015) for s in (-1, 1)] + [boks((a * (X + .08), 0, 3.35 + s * .3), (.1, .6, .08), HV, 'sateng', .015) for s in (-1, 1)]
    R.append(L.snolag([boks((0, 0, 0), (6.2, 4.6, .12), '#fff', 'matt', 0)], .3, .12, 160, .08)); K(R[-1])
    D['rest'] = R; return D

@ting
def laks():
    D, R = {}, []
    # Kroppen buer litt mot kameraet. x er lengden, hodet til høyre
    T_ = tabell([(-2.75, .27, .07), (-2.3, .25, .11), (-1.5, .5, .24), (-.4, .82, .4), (.6, .9, .46), (1.5, .82, .44), (2.2, .62, .36), (2.7, .38, .24), (3.0, .14, .12), (3.06, .03, .03)])
    M = lambda x: V((x, .035 * (x + .2) ** 2 - .3 + .06 * x, 2.35 + .06 * sin(x * .9)))
    def F(x, a, u=0): h, w = T_(x); return M(x) + V((0, sup(cos(a), .92) * (w + u), sin(a) * (h + u) - .06 * max(0, x - 1.8)))
    n = 20; xs = [-2.75, -2.5, -2.2, -1.8, -1.3, -.8, -.2, .4, 1.0, 1.5, 1.9, 2.2, 2.5, 2.75, 2.9, 3.0, 3.06]
    kr = K(rett(L.objekt('k', [F(x, k / n * TAU) for x in xs for k in range(n)], [(i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k) for i in range(len(xs) - 1) for k in range(n)] + [tuple(range(n)), tuple((len(xs) - 1) * n + k for k in range(n))], '#9fb4c8')), 'lakk')
    L.endre(kr, ('SUBSURF', dict(levels=1))); L.mal(kr, '#9fb4c8'); K(kr, 'lakk'); ry, si, bu = (L.lin(q) for q in ('#24506e', '#b9ccd8', '#fff3ea'))
    def fg(c, q):
        m = M(c.x); h, _ = T_(c.x); t = (c.z - m.z) / max(.05, h); a = [lerp(si[i], ry[i], min(1, max(0, (t - .05) * 2.2))) if t > -.1 else lerp(bu[i], si[i], min(1, max(0, (t + .75) * 1.6))) for i in range(3)]; return a
    nyanse(kr, fg); R.append(kr)
    for k in range(26):  # mørke prikker over sidelinja
        x = random.uniform(-1.7, 2.6); a = random.uniform(.25, 1.15); s = -1 if k % 2 else 1; p = F(x, a if s > 0 else PI - a, -.012); R.append(kule(p, random.uniform(.03, .055), '#122a3a', 'lakk', 5, (1, .5, 1)))
    def finne(P0, P1, farge, buk=0, nu=8, nv=6, t=.045):  # finne med stråler mellom to kanter
        o = flate(lambda u, v: V(P0(u)).lerp(V(P1(u)), v) + V((0, buk * sin(v * PI), 0)), nu * 2, nv, farge, 'sateng', t)
        return o
    FI, FM = '#2f6a86', '#e8875a'
    def straaler(o, mork=.78): return nyanse(o, lambda c, q: q)
    def ryg(f0, f1, x0, x1, hoy, skraa, farge, opp=1, nu=8):
        def g(u, v):
            x = lerp(x0, x1, u); h, _ = T_(x); b = M(x) + V((0, 0, opp * (h - .05))); H_ = hoy(u); return b + V((-skraa * v * H_, .012 * (1 if round(u * nu * 2) % 2 else -1) * v, opp * H_ * v))
        o = flate(g, nu * 2, 4, farge, 'sateng', .04); a = o.data.color_attributes['Col'].data; return o
    D['ryggfinne'] = [ryg(0, 0, -.55, .75, lambda u: .28 + .5 * sin(min(1, u * 1.05) * PI * .62) ** 1.2 * (1 if u < .93 else .7), .55, FI, 1, 9)]
    D['fettfinne'] = [rør([M(-1.55) + V((0, 0, T_(-1.55)[0] - .1)), M(-1.72) + V((0, 0, T_(-1.72)[0] + .06)), M(-1.95) + V((0, 0, T_(-1.95)[0] + .22)), M(-2.12) + V((0, 0, T_(-2.12)[0] + .27))], lambda u: .15 * (1 - (2 * u - 1) ** 2) ** .5 + .03, FI, 'sateng', 10, 4, flat=.32)]
    D['gattfinne'] = [ryg(0, 0, -1.72, -.95, lambda u: .22 + .4 * u ** .8 * (1 if u < .95 else .8), .6, FM, -1, 7)]
    D['bukfinne'] = [flate(lambda u, v, s=s: M(lerp(-.45, -.05, u)) + V((-.55 * v * (1 - .3 * u), s * (.16 + .3 * v), -T_(-.2)[0] * .9 - .34 * v * (.5 + .5 * u))), 8, 3, FM, 'sateng', .04) for s in (-1, 1)]
    D['brystfinne'] = [flate(lambda u, v, s=s: F(1.5, (-.75 if s > 0 else PI + .75), -.02) + V((-.95 * v * (1 - .35 * u), s * (.05 + .34 * v), (.12 - .3 * u) * (.4 + v) - .16 * v)), 8, 4, FM, 'sateng', .04) for s in (-1, 1)]
    def hale(u, v): a = lerp(-1, 1, u); return M(-2.7) + V((-v * (.62 + .5 * abs(a) ** 1.5), .012 * (1 if round(u * 18) % 2 else -1) * v, a * lerp(.24, .92, v ** .8)))
    D['halefinne'] = [flate(hale, 18, 4, FI, 'sateng', .05)]
    # gjellelokk med buet bakkant, sidelinje, øye og munn
    D['gjellelokk'] = []
    for s in (-1, 1):
        def gj(u, v, s=s): b = lerp(-.95, .92, v); x = lerp(2.34 - .3 * b * b, 1.6 + .26 * b * b, u); a = b if s > 0 else PI - b; return F(x, a, .004 + .07 * sin(u * PI * .5))
        o = flate(gj, 8, 10, '#cfdbe2', 'lakk', .05); D['gjellelokk'].append(nyanse(o, lambda c, q: [lerp(a, b, min(1, max(0, (c.z - 2.36) * 2.2))) for a, b in zip(q, ry)]))
        e = F(2.5, .42 if s > 0 else PI - .42, .0); R += [kule(e, .13, '#f2d27a', 'lakk', 14, (1, .5, 1)), kule(e + V((.01, s * .045, 0)), .08, '#0c0c14', 'lakk', 12, (1, .5, 1)), kule(e + V((.03, s * .08, .03)), .022, '#ffffff', 'glod', 6)]
        D.setdefault('sidelinje', []).append(rør([F(x, (.05 if s > 0 else PI - .05) + 0 * x, .012) for x in [1.55 - k * .3 for k in range(14)] + [-2.62]], .03, '#1d3f56', 'lakk', 6))
        R.append(rør([F(x, -.42 - .1 * (3 - x) if s > 0 else PI + .42 + .1 * (3 - x), .0) for x in (3.0, 2.85, 2.65, 2.45)], .022, '#5a2a30', 'matt', 6))
    # stativ: stein, bølger av glass og to stag
    R += [rør([(x, M(x).y, .2), (x, M(x).y, M(x).z - T_(x)[0] + .06)], .05, '#d8b04a', 'metall', 10) for x in (-1.0, 1.1)]
    st = []
    for x, y, r in ((-1.3, .1, .75), (-.3, -.1, .6), (.6, .05, .85), (1.6, -.05, .6), (0, .5, .7)): st.append(kule((x, y, .05), r, '#6d7488', 'matt', 10, (1.2, .9, .55)))
    b = smelt(st, .12, 4, .12, .5, '#6d7488', 'matt'); 
    for v in b.data.vertices: v.co.z = max(0, v.co.z + .08 * noise.noise(v.co * 2.5))
    R.append(nyanse(b, lambda c, q: [a * (.75 + .5 * noise.noise(c * 2) + .25 * c.z) for a in q]))
    for x, y in ((-1.7, -.4), (.1, -.62), (1.9, -.35)): R += [rør([(x, y, .1), (x + .1, y, .6), (x - .08, y, 1.0), (x + .06, y, 1.35)], lambda u: .09 * (1 - u) + .01, '#2f9a5a', 'sateng', 6, 3, flat=.4), rør([(x + .2, y, .1), (x + .28, y, .45), (x + .18, y, .8)], lambda u: .08 * (1 - u) + .01, '#3fb06a', 'sateng', 6, 3, flat=.4)]
    D['rest'] = R; return D

@ting
def blomst():
    D, R = {}, []; RO, RL, GR = '#e8488a', '#ffb3d0', '#3f9a48'
    # En stor, åpen blomst som heller mot kameraet. Bygges rundt origo med z ut av blomsten, og flyttes på plass til slutt
    B = dict(kronblad=[], begerblad=[], pollen=[], arr=[], midt=[])
    for k in range(5):
        a = k / 5 * TAU + .3
        def kb(u, v, a=a, k=k): b = sin(min(1, v * 1.02) * PI * .56) ** .8 * (1.02 if v < .97 else .9) * (1 - max(0, v - .75) ** 2 * 3.2); x = (u - .5) * 2; r = .12 + 1.75 * v; w = .12 + .95 * b * (v ** .55); z = .62 * v ** .8 - .62 * v ** 3 + .14 * x * x * v + .05 * sin(x * 7 + k) * v * v + .05 * k * .2 - .08 * (1 - abs(x)) ** 6 * v; q = Matrix.Rotation(a, 3, 'Z'); return q @ V((r - .16 * x * x * v, x * w, z + (.05 if x > .3 else 0) * v))
        o = flate(kb, 9, 8, RO, 'sateng', .035); B['kronblad'].append(nyanse(o, lambda c, q: [lerp(i, j, min(1, max(0, (math.hypot(c.x, c.y) - .3) / 1.25))) * (1 + .1 * sin(math.atan2(c.y, c.x) * 60)) for i, j in zip(L.lin('#a3164e'), L.lin('#ff6aa6'))]))
        a += PI / 5
        def bb(u, v, a=a): x = (u - .5) * 2; r = .1 + 1.5 * v; w = .3 * sin(min(1, .25 + v * .75) * PI) ** .8 + .01; return Matrix.Rotation(a, 3, 'Z') @ V((r, x * w, -.16 + .1 * v - .62 * v * v * .9 + .12 * x * x))
        B['begerblad'].append(nyanse(flate(bb, 4, 6, '#4fae4a', 'sateng', .05), lambda c, q: q))
    B['pollen'] = []
    for k in range(22):
        a = k * 2.39996; r = .3 + .034 * (k % 9) + .06 * (k % 3); h = .72 + .16 * sin(k * 1.7); c0, c1 = V((cos(a) * .16, sin(a) * .16, .1)), V((cos(a) * r * 1.25, sin(a) * r * 1.25, h)); B['pollen'] += [rør([c0, c0.lerp(c1, .5) + V((0, 0, .1)), c1], .017, '#ffe9b0', 'sateng', 4, 2), flytt(kule((0, 0, 0), .075, '#ffb81c', 'matt', 6, (1.5, .75, .7)), c1, (0, 0, a + PI / 2))]
    B['midt'] = [dreid([(0, -.3), (.17, -.28), (.24, -.12), (.16, .04), (.2, .16), (.24, .3), (.18, .46), (.075, .56), (.06, .9), (0, .92)], '#86c25a', 'sateng', 16)]
    B['arr'] = [kule((0, 0, 1.0), .1, '#c8e86a', 'lakk', 12, (1, 1, .7))] + [kule((cos(q / 5 * TAU) * .12, sin(q / 5 * TAU) * .12, 1.02), .085, '#d8f07a', 'lakk', 10, (1.1, 1.1, .8)) for q in range(5)]
    hode = V((.1, -.35, 4.15)); 
    for n, l in B.items():
        for o in l: flytt(o, hode, (.98, 0, .12), .98)
    D.update(kronblad=B['kronblad'], begerblad=B['begerblad'], pollen=B['pollen'], arr=B['arr']); R += B['midt']
    D['stilk'] = [rør([(0, .05, 1.2), (-.1, .1, 2.2), (0, .2, 3.3), (.08, .05, 3.95), hode + V((0, .12, -.1))], lambda u: .11 - .02 * u, '#4a9a42', 'sateng', 12, 4)]
    def blad(P, b, a0, mt=True):  # blad med midtnerve langs en kurve
        P = myk(P, 3); N = len(P) - 1; sd = V((cos(a0), sin(a0), 0))
        def f(u, v): i = min(N, round(v * N)); x = (u - .5) * 2; w = b * (sin((.06 + .94 * v ** .75) * PI) ** .85 + .02); return P[i] + sd * (x * w) + V((0, 0, .22 * abs(x) * w + .015 * sin(v * 40) * abs(x)))
        o = nyanse(flate(f, 6, N, GR, 'sateng', .04), lambda c, q: [i * (1 + .22 * noise.noise(c * 5)) for i in q]); n = rør([p + V((0, 0, .035)) for p in P[:-1]], lambda u: .042 - .03 * u, '#b9e08a', 'sateng', 6); return o, n
    D['nerve'] = []
    for P, b, a in (([(0, .05, 1.5), (-.6, -.25, 1.95), (-1.3, -.6, 2.05), (-1.95, -.9, 1.6)], .48, 2.1), ([(0, .05, 1.8), (.6, -.2, 2.35), (1.25, -.45, 2.5), (1.95, -.7, 2.1)], .48, 1.1), ([(0, .1, 1.4), (.2, .6, 1.9), (.4, 1.2, 2.0), (.5, 1.7, 1.6)], .42, .1), ([(0, .05, 1.35), (.35, -.45, 1.6), (.7, -1.0, 1.55), (.95, -1.4, 1.2)], .34, .6)): o, n = blad(P, b, a); R.append(o); D['nerve'].append(n)
    # knopp på egen stilk
    kn = V((-1.05, .1, 3.75)); D['knopp'] = [flytt(dreid([(0, -.35), (.14, -.3), (.27, -.08), (.29, .12), (.2, .38), (.07, .56), (0, .6)], RL, 'sateng', 14), kn, (.2, -.35, 0))]
    for k in range(4): D['knopp'].append(flytt(flate(lambda u, v, a=k / 4 * TAU: (cos(a + (u - .5) * 1.5 * (1 - v * .8)) * (.06 + .27 * sin(min(1, v * 1.2 + .1) * PI * .8)), sin(a + (u - .5) * 1.5 * (1 - v * .8)) * (.06 + .27 * sin(min(1, v * 1.2 + .1) * PI * .8)), -.36 + .72 * v), 4, 5, '#4fae4a', 'sateng', .03), kn, (.2, -.35, 0)))
    R.append(rør([(-.08, .1, 2.2), (-.5, .12, 2.75), (-.88, .1, 3.2), kn + V((.1, .05, -.3))], .055, '#4a9a42', 'sateng', 8, 3))
    # krukke
    R += [dreid([(0, 0), (.78, 0), (.84, .06), (1.05, 1.0), (1.18, 1.02), (1.2, 1.06), (1.2, 1.26), (1.16, 1.3), (1.04, 1.3), (1.02, 1.2), (.98, 1.15), (0, 1.22)], '#d2683a', 'matt', 28), ring((0, 0, .55), .955, .05, '#fff1d6', 'matt', 'Z', 28, 5)] + [kule((cos(k * 2.4) * .19 * k ** .5, sin(k * 2.4) * .19 * k ** .5, 1.22), .1 + .02 * (k % 3), '#4a2e20' if k % 3 else '#6a4630', 'matt', 5) for k in range(20)] + [kule((sin(k / 12 * TAU) * 1.0, -cos(k / 12 * TAU) * 1.0, .74), .055, '#fff1d6', 'matt', 6) for k in range(12)]
    D['rest'] = R; return D

@ting
def sko():
    D, R = {}, []; LA, LM, SA = '#b8642c', '#7a3d1a', '#2a2630'
    # Støvel med snuta mot høyre. Kroppen smeltes sammen av kuler og et skaft
    kr = [kule((1.75, 0, .95), .62, LA, s=(1.35, 1.12, .82)), kule((.9, 0, 1.05), .68, LA, s=(1.2, 1.0, .95)), kule((0, 0, 1.25), .72, LA, s=(1.15, .9, 1.1)), kule((-.95, 0, 1.05), .7, LA, s=(1.0, .98, 1.05)), kule((-.75, 0, 1.75), .72, LA, s=(1.0, .88, 1.0)), L.ror((-.62, 0, 1.6), (-.62, 0, 3.05), .7, .8, LA, 24, ringer=3), kule((-.1, 0, 1.85), .6, LA, s=(1.0, .8, .9)), L.ror((1.2, 0, .5), (-.8, 0, .5), .55, .6, LA, 16)]
    o = L.slaa(kr, 'g'); L.endre(o, ('REMESH', dict(mode='VOXEL', voxel_size=.06)), ('SMOOTH', dict(factor=.6, iterations=34)))
    for v in o.data.vertices: v.co.y *= .95 + .12 * max(0, 1 - max(0, v.co.z - .4) / .6); v.co.z = max(v.co.z, .42)
    L.mal(o, LA); L.endre(o, ('DECIMATE', dict(ratio=.11))); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); K(o, 'sateng')
    from mathutils.bvhtree import BVHTree
    def tre_(ob): return BVHTree.FromPolygons([v.co for v in ob.data.vertices], [tuple(p.vertices) for p in ob.data.polygons])
    bv = tre_(o)
    def paa(p, mot, lo=.0): h = bv.ray_cast(V(p) - V(mot).normalized() * 3, V(mot).normalized()); return (h[0] + h[1] * lo) if h[0] else V(p)
    R.append(nyanse(o, lambda c, q: [i * (1 + .13 * noise.noise(c * 3) - (.25 if c.z < .75 else 0)) for i in q]))
    # tåhette og hælkappe er egne lag utenpå
    D['taahette'] = [snitt(o, [(V((1.5, 0, 1)), V((1, 0, .12)))], .05, LM, 'lakk', .07)]
    R.append(snitt(o, [(V((-.95, 0, 1)), V((-1, 0, -.35))), (V((0, 0, 1.75)), V((-.3, 0, -1)))], .045, LM, 'sateng', .07))
    # såle med knaster og egen hæl
    lav = [v.co for v in o.data.vertices if v.co.z < .85]; hel_ = []
    for k in range(40):  # sålen følger skoen hele veien rundt
        a = k / 40 * TAU; q = V((cos(a), sin(a), 0)); c = V((lerp(-1.0, 1.75, (cos(a) + 1) / 2), 0, 0)); d = max([(p - c).dot(q) for p in lav if abs((p - c).cross(q).z) < .12] or [.6]); hel_.append(((c + q * (d - .0)).x, (c + q * (d - .0)).y))
    hel_ = [((a[0] + b[0] * 2 + c[0]) / 4, (a[1] + b[1] * 2 + c[1]) / 4) for a, b, c in zip(hel_[-1:] + hel_, hel_, hel_[1:] + hel_[:1])]
    D['saale'] = [plate(hel_, .22, SA, 'matt', .06, 2, 'XY', (0, 0, .36))]; R.append(plate([(x * 1.008, y * 1.015) for x, y in hel_], .07, '#f2e2c0', 'matt', .02, 1, 'XY', (0, 0, .49)))
    D['saale'] += [boks((x, s * (.34 if x < .9 else .42), .22), (.2, .36, .2), SA, 'matt', .03, 1) for x in (.0, .42, .84, 1.26, 1.68, 2.05) for s in (-1, 1)]
    D['hael'] = [plate([(x, y) for x, y in hel_ if x < -.5], .36, '#191720', 'matt', .05, 2, 'XY', (0, 0, .16))]
    # polstret krage
    D['krage'] = [rør([V((-.62 + cos(a) * .76 - .0, sin(a) * .66, 3.02 + .1 * cos(a) - (.0 if cos(a) < .6 else .25 * (cos(a) - .6)))) for a in [.62 + k / 18 * (TAU - 1.24) for k in range(19)]], .15, '#e2b46a', 'matt', 10)]
    # snøring: maljer i to rader, lisse på kryss, pløse bak
    mid = [paa((x, 0, z), m_, 0) for x, z, m_ in ((1.12, 1.5, (-.6, 0, -.8)), (.86, 1.72, (-.6, 0, -.8)), (.6, 1.95, (-.65, 0, -.75)), (.38, 2.2, (-.75, 0, -.6)), (.2, 2.5, (-1, 0, -.25)), (.2, 2.86, (-1, 0, 0)))]
    ned = [V((-.6, 0, -.8)), V((-.6, 0, -.8)), V((-.65, 0, -.75)), V((-.75, 0, -.6)), V((-1, 0, -.25)), V((-1, 0, 0))]; rad = {}; D['maljer'], D['lisse'] = [], []; C_ = '#e23a3a'
    for i, (p, m_) in enumerate(zip(mid, ned)):
        for s in (-1, 1):
            mot = m_.normalized() + V((0, -s * .45, 0)); q = paa(p + V((0, s * (.33 + .015 * i), 0)), mot, .035); rad[i, s] = q; o2 = ring((0, 0, 0), .07, .034, '#f0c040', 'metall', 'Z', 10, 4); o2.data.transform(Matrix.Translation(q) @ (-mot).to_track_quat('Z', 'Y').to_matrix().to_4x4()); D['maljer'].append(o2)
    def over(a, b, i, h): m_ = -ned[i].normalized(); return rør([a, a.lerp(b, .25) + m_ * h * .8, a.lerp(b, .5) + m_ * h, a.lerp(b, .75) + m_ * h * .8, b], .045, C_, 'matt', 6, 2)
    D['lisse'].append(over(rad[0, -1], rad[0, 1], 0, .2))
    for i in range(5):
        for s in (-1, 1): D['lisse'].append(over(rad[i, s], rad[i + 1, -s], i, .2 + .035 * s))
    t = mid[5] + V((.26, 0, .02))
    D['lisse'].append(over(rad[5, -1], rad[5, 1], 5, .22))
    for s in (-1, 1): D['lisse'] += [rør([t, t + V((.12, s * .3, .16)), t + V((.18, s * .55, .02)), t + V((.12, s * .35, -.12)), t], .045, C_, 'matt', 5, 4), rør([t, t + V((.16, s * .2, -.22)), t + V((.24, s * .34, -.55))], .045, C_, 'matt', 6, 3), rør([t + V((.24, s * .34, -.55)), t + V((.25, s * .36, -.7))], .052, '#f0c040', 'metall', 6)]
    D['lisse'].append(kule(t, .1, C_, 'matt', 8))
    tb = myk([mid[0] + V((.1, 0, -.06))] + [p - m_.normalized() * .05 for p, m_ in zip(mid, ned)] + [V((.3, 0, 3.25)), V((.42, 0, 3.6)), V((.46, 0, 3.78))], 2)
    def plose(u, v): i = round(v * (len(tb) - 1)); x = (u - .5) * 2; w = .24 + .2 * v if v < .93 else .3; return tb[i] + V((-.1 * x * x, x * w, -.05 * x * x))
    D['tunge'] = [flate(plose, 6, len(tb) - 1, '#e2b46a', 'matt', .1)]
    # hempe bak
    D['hempe'] = [rør([(-1.42, 0, 2.7), (-1.6, 0, 2.95), (-1.68, 0, 3.3), (-1.5, 0, 3.52), (-1.34, 0, 3.35), (-1.3, 0, 3.05)], .13, C_, 'matt', 8, 4, flat=.3, opp=(1, 0, 0))]
    for s in (-1, 1):  # sømmer
        R.append(rør([paa((x, s * 1, z), (0, -s, 0), .012) for x, z in ((-.1, 2.75), (-.02, 2.3), (.2, 1.95), (.7, 1.6), (1.05, 1.35))], .022, '#f2dcae', 'matt', 5, 2))
    D['rest'] = R; return D

@ting
def symaskin():
    D, R = {}, []; SV, GU = '#1c1d2b', '#e8b84a'
    R += [boks((0, 0, .2), (5.6, 2.3, .4), '#8a4a22', 'sateng', .07, 3), boks((0, 0, .46), (5.35, 2.05, .16), '#a86030', 'sateng', .04), boks((0, .05, .66), (4.9, 1.6, .28), SV, 'lakk', .1, 3)]; tre(R[0], 3, 0, .3); tre(R[1], 3, 0, .3)
    # søyle, arm og hode i én myk form
    P = [(2.05, .8), (2.1, 1.5), (2.02, 2.3), (1.75, 2.85), (1.2, 3.12), (.4, 3.12), (-.6, 3.1), (-1.5, 3.12), (-1.95, 3.1)]; Q = myk([(x, .05, z) for x, z in P], 3); w = tabell([(0, .62, .5), (.15, .5, .4), (.4, .44, .42), (.55, .42, .38), (.8, .36, .32), (1, .42, .36)])
    def arm(u, v): i = min(len(Q) - 1, round(v * (len(Q) - 1))); t = (Q[min(i + 1, len(Q) - 1)] - Q[max(i - 1, 0)]).normalized(); s = V((-t.z, 0, t.x)); a = u * TAU; r, d = w(v); return Q[i] + s * sup(cos(a), .7) * r + V((0, sup(sin(a), .7) * d, 0))
    R.append(flate(arm, 20, len(Q) - 1, SV, 'lakk', 0, True, True))
    R += [boks((-1.98, .05, 2.85), (.66, .74, 1.15), SV, 'lakk', .14, 3), boks((-2.33, .05, 2.8), (.05, .56, .95), '#dfe6ee', 'metall', .02)]
    # gullpynt: ranker på arm og bunnplate
    for x0, z0, s, y in ((.9, 3.1, 1, -.315), (-.5, 3.1, -1, -.29)):
        for sg in (-1, 1): R.append(rør([(x0 + cos(a) * (.05 + a * .035) * s, y - .04 * (1 - abs(z0 - 3.1)), z0 + sg * sin(a) * (.05 + a * .035)) for a in [k * .5 for k in range(14)]], .018, GU, 'metall', 5))
    R += [rør([(-2.3, -.76, .78), (2.3, -.76, .78)], .018, GU, 'metall', 5), rør([(-1.2, -.33, 2.86), (1.5, -.36, 2.78)], .018, GU, 'metall', 5), rør([(-1.2, -.33, 3.36), (1.2, -.36, 3.42)], .018, GU, 'metall', 5)]
    for x in (-1.9, 1.95): R += [rør([(x + cos(k / 16 * TAU) * .16, -.77, .66 + sin(k / 16 * TAU) * .08) for k in range(17)], .014, GU, 'metall', 4)]
    for k in range(6): a = k / 6 * TAU; R.append(kule((2.1 + cos(a) * .15, -.36, 1.75 + sin(a) * .15), .06, GU, 'metall', 7, (1, .4, 1)))
    # nål, trykkfot, stang og stingplate
    R += [rør([(-1.98, -.02, 1.2), (-1.98, -.02, 2.4)], .055, KROM, 'metall', 10), boks((-1.98, -.02, 1.78), (.16, .18, .16), KROM, 'metall', .03), rør([(-1.98, .2, 1.05), (-1.98, .2, 2.4)], .055, KROM, 'metall', 10), boks((-1.98, .0, .815), (1.0, 1.0, .05), KROM, 'metall', .02)]
    D['naal'] = [rør([(-1.98, -.02, 1.74), (-1.98, -.02, 1.3), (-1.98, -.02, .86)], lambda u: .042 * (1 - u * .75), '#f4f8ff', 'metall', 8, 2)]
    D['trykkfot'] = [boks((-1.98, .17, 1.12), (.2, .16, .3), KROM, 'metall', .03), *[plate([(-.35, .0), (.28, .0), (.28, .07), (-.18, .07), (-.42, .2), (-.45, .14)], .13, KROM, 'metall', .02, 2, p=(-1.98 + s * .14, -.02, .875), r=(0, 0, PI / 2)) for s in (-1, 1)], boks((-1.98, .17, .93), (.4, .16, .09), KROM, 'metall', .02)]
    D['trykkfot'][1:3] = [flytt(plate([(-.42, .2), (-.38, .26), (-.18, .08), (.3, .08), (.3, 0), (-.2, 0)], .13, KROM, 'metall', .02), (-1.98 + s * .14, 0, .875), (0, 0, PI / 2)) for s in (-1, 1)]
    # stoffet som sys
    def sto(u, v): return (lerp(-2.75, -1.35, u), lerp(-1.7, 1.2, v), .86 + .03 * sin(v * 9 + u * 3) - (.55 * ((.32 - v) / .32) ** 1.6 if v < .32 else 0))
    for t in (0, 1): R.append(K(L.objekt('st', [sto((i + a) / 9, (j + b) / 18) for i in range(9) for j in range(18) if (i + j) % 2 == t for a, b in ((0, 0), (1, 0), (1, 1), (0, 1))], [tuple(range(q * 4, q * 4 + 4)) for q in range(81)], '#ffffff' if t else '#e8384c')))
    R.append(flate(lambda u, v: V(sto(u, v)) - V((0, 0, .02)), 5, 12, '#c02a3c', 'matt', .02))
    # snelle på toppen, trådstrammer og tråd
    D['snelle'] = [dreid([(0, 0), (.24, 0), (.26, .03), (.24, .08), (.12, .12), (.12, .6), (.24, .64), (.26, .69), (.24, .72), (.05, .72), (.04, .84), (0, .85)], '#e2a86a', 'sateng', 20, p=(.55, .05, 3.42)), dreid([(.12, .1), (.21, .13), (.225, .36), (.21, .59), (.12, .62)], '#2aa8e0', 'matt', 20, p=(.55, .05, 3.42))]
    D['strammer'] = [dreid([(0, 0), (.05, .0), (.05, .04), (.2, .05), (.22, .09), (.07, .12), (.22, .15), (.2, .19), (.05, .2), (.05, .3), (.09, .31), (.09, .4), (0, .42)], KROM, 'metall', 20, '-Y', (-1.35, -.3, 2.98))]
    tr = '#2aa8e0'; R += [rør([(.33, .0, 3.8), (-.6, -.1, 3.62), (-1.35, -.42, 3.2), (-1.5, -.42, 2.98)], .014, tr, 'matt', 4, 3), rør([(-1.35, -.42, 2.77), (-1.75, -.42, 3.1), (-1.95, -.42, 3.3)], .014, tr, 'matt', 4, 2), rør([(-1.95, -.42, 3.3), (-1.98, -.2, 2.0), (-1.98, -.06, 1.0)], .014, tr, 'matt', 4, 2)]
    D['lofter'] = [rør([(-1.98, -.33, 3.12), (-1.96, -.42, 3.3)], .04, KROM, 'metall', 7)]
    R += D.pop('lofter')
    # håndhjul med sveiv
    hx = 2.75; D['hjul'] = [ring((hx, .05, 2.95), .78, .1, SV, 'lakk', 'X', 34, 8), ring((hx + .06, .05, 2.95), .79, .035, GU, 'metall', 'X', 34, 5), dreid([(0, -.3), (.16, -.3), (.2, -.05), (.24, 0), (.24, .1), (0, .14)], KROM, 'metall', 18, 'X', (hx, .05, 2.95))] + [rør([(hx, .05 + cos(k / 5 * TAU) * .15, 2.95 + sin(k / 5 * TAU) * .15), (hx, .05 + cos(k / 5 * TAU) * .74, 2.95 + sin(k / 5 * TAU) * .74)], .06, SV, 'lakk', 8) for k in range(5)]
    R.append(rør([(1.9, .05, 2.95), (hx, .05, 2.95)], .16, KROM, 'metall', 12))
    D['sveiv'] = [rør([(hx + .16, .05, 2.95), (hx + .26, -.25, 2.72), (hx + .3, -.72, 2.36)], .07, KROM, 'metall', 9, 3), kule((hx + .3, -.72, 2.36), .1, KROM, 'metall', 10), dreid([(0, 0), (.07, 0), (.12, .12), (.14, .3), (.1, .46), (0, .5)], '#c0392b', 'lakk', 14, 'X', (hx + .34, -.72, 2.36))]
    for l in list(D.values()) + [R]:
        for o in l: flytt(o, (-.25, 0, 0), s=1.12)
    D['rest'] = R; return D

@ting
def fly():
    D, R = {}, []; GUL, BL, HV = '#ffc22e', '#1f5fae', '#ffffff'; zb = 2.1
    # Nesa peker mot høyre. Høyvinget småfly på ski? nei, på hjul
    T_ = tabell([(-3.6, .1, .2, .34), (-2.8, .16, .26, .28), (-1.6, .32, .42, .14), (-.5, .52, .6, .02), (.6, .58, .66, 0), (1.5, .55, .6, -.04), (2.1, .5, .52, -.06), (2.42, .42, .44, -.06), (2.5, .3, .32, -.06)])
    def F(x, a, u=0): w, h, c = T_(x); return V((x, sup(cos(a), .72) * (w + u), zb + c + sup(sin(a), .72) * (h + u)))
    n = 24; xs = [-3.6, -3.2, -2.6, -1.8, -1.0, -.4, .2, .8, 1.4, 1.9, 2.2, 2.4, 2.48, 2.5]
    kr = K(rett(L.objekt('k', [F(x, k / n * TAU) for x in xs for k in range(n)], [(i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k) for i in range(len(xs) - 1) for k in range(n)] + [tuple(range(n)), tuple((len(xs) - 1) * n + k for k in range(n))], GUL)), 'lakk')
    R.append(kr); 
    for s in (-1, 1): R.append(flate(lambda u, v, s=s: F(lerp(-3.45, 2.35, v), (lerp(-.3, .12, u) if s > 0 else PI - lerp(-.3, .12, u)), .015), 4, 16, BL, 'lakk', .02))
    # vinge på taket
    zv = zb + .98; VX, VS = .55, 3.75
    def ving(x0, x1, y0, y1, th=.13, farge=GUL, z=zv, vri=0, tips=False):  # vingestykke med profil mellom to korder
        pr = [(0, 0), (.04, .5), (.14, .85), (.32, 1), (.6, .75), (.85, .35), (1, .06), (.85, -.12), (.5, -.3), (.2, -.35), (.05, -.25)]
        c0 = VX + .72; kor = 1.55; P = []
        for y in (y0, y1):
            for t, h in pr: P.append((c0 - kor * t, y, z + th * h))
        return P
    def stykke(t0, t1, y0, y1, farge, m='lakk', heng=0, drop=0, th=.16, c0=VX + .75, kor=1.6, z=zv, nn=6, ys=2):
        hh = lambda t: th * (2.6 * (t ** .5) * (1 - t) ** .9); lo = lambda t: -th * .5 * (t ** .5) * (1 - t); ts = [lerp(t0, t1, k / nn) for k in range(nn + 1)]; r = [(t, hh(t)) for t in ts] + [(t, lo(t) - .012) for t in ts[::-1]]; m_ = len(r); ve = []
        for j in range(ys):
            y = lerp(y0, y1, j / (ys - 1))
            for t, h in r: d = (t - t0) * kor; ve.append((c0 - kor * t0 - d * cos(heng), y, z + h - sin(heng) * d))
        fa = [(j * m_ + k, j * m_ + (k + 1) % m_, (j + 1) * m_ + (k + 1) % m_, (j + 1) * m_ + k) for j in range(ys - 1) for k in range(m_)] + [tuple(range(m_)), tuple((ys - 1) * m_ + k for k in range(m_))]
        return K(skarp(rett(L.objekt('v', ve, fa, farge)), 40), m)
    R.append(stykke(0, .72, -VS, VS, GUL, nn=9)); D['balanse'], D['flaps'] = [], []
    for s in (-1, 1):
        R.append(stykke(.72, 1, s * .02, s * .55, GUL, nn=2)); D['flaps'].append(stykke(.735, 1, s * .58, s * 1.95, '#f2f4f8', heng=.42, nn=3)); D['balanse'].append(stykke(.735, 1, s * 2.02, s * 3.55, '#e8432f', heng=-.2 * s, nn=3)); R.append(stykke(.72, 1, s * 3.6, s * VS, GUL, nn=2))
        t = kopi(stykke(0, 1, 0, .001, GUL, nn=8)); L.D.objects.remove(t)
        R.append(flate(lambda u, v, s=s: (VX + .75 - 1.6 * u, s * (VS + .24 * sin(v * PI / 2 * 0 + 0) + .22 * cos((v - .5) * PI) * (u * (1 - u) * 4) ** .5), zv + lerp(-.02, .16 * 2.6 * u ** .5 * (1 - u) ** .9, v)), 10, 4, '#e8432f', 'lakk', .02))
        R += [rør([F(.55, (-.2 if s > 0 else PI + .2)), (.62, s * 2.2, zv + .02)], .05, HV, 'metall', 8), rør([F(-.05, (-.2 if s > 0 else PI + .2)), (.1, s * 2.2, zv + .02)], .04, HV, 'metall', 8)]
        R.append(kule((VX + .3, s * (VS + .2), zv + .12), .07, '#ff3030' if s < 0 else '#30e070', 'glod', 8))
    # førerhus: ruter
    G = '#16283a'; HU = tabell([(-1.9, .2, -.1), (-.95, .36, .16), (-.4, .47, .3), (.3, .5, .36), (.9, .5, .36), (1.25, .49, .2), (1.55, .46, .0)])
    def Cc(u, x): w, h = HU(x); a = u * PI; return V((x, sup(cos(a), .5) * w, zb + .5 + sup(sin(a), .5) * (h + .16)))
    R.append(flate(lambda u, v: Cc(u * 2, lerp(-1.9, 1.55, v)), 26, 14, GUL, 'lakk', 0, True, True))
    D['cockpit'] = [flate(lambda u, v: Cc(lerp(.1, .9, u), lerp(1.0, 1.52, v)) + V((.025, 0, .025)), 12, 4, G, 'glass', .02)]
    for s in (0, 1):
        for x0, x1 in ((.28, .92), (-.45, .2)): D['cockpit'].append(flate(lambda u, v, s=s: (lambda p: V((p.x, p.y * 1.05, p.z)))(Cc((lerp(.035, .3, u) if s else 1 - lerp(.035, .3, u)), lerp(x0, x1, v))), 5, 4, G, 'glass', .02))
    # haleparti
    xh = -3.15
    D['finne'] = [plate([(-.95 + .5, 0), (.75, 0), (.15, .55), (-.2, 1.25), (-.45, 1.32)], .1, GUL, 'lakk', .04, 3, p=(xh, 0, zb + .45))]
    D['sideror'] = [plate([(-.48, -.32), (-.48, 1.32), (-.7, 1.28), (-.98, .9), (-1.0, .1), (-.82, -.3)], .085, '#e8432f', 'lakk', .035, 3, p=(xh, 0, zb + .45), r=(0, 0, 0))]
    R.append(plate([(xh + .55, -1.5), (xh + .55, 1.5), (xh + .0, 1.62), (xh - .3, 1.62), (xh - .3, -1.62), (xh + .0, -1.62)], .09, GUL, 'lakk', .035, 2, 'XY', (0, 0, zb + .42)))
    D['hoyderor'] = [flytt(plate([(-.0, s * .14), (-.0, s * 1.62), (-.3, s * 1.55), (-.42, s * 1.2), (-.42, s * .4), (-.25, s * .14)], .08, '#2f7fd0', 'lakk', .03, 2, 'XY'), (xh - .33, 0, zb + .42), (0, -.18, 0)) for s in (-1, 1)]
    # motor, spinner og propell
    R += [dreid([(0, .02), (.3, .02), (.33, .0), (.3, -.05)], '#2a2630', 'matt', 22, 'X', (2.5, 0, zb - .06)), *[kule((2.44, s * .24, zb + .06), .09, '#14141c', 'matt', 10, (.5, 1.3, .8)) for s in (-1, 1)], *[rør([(1.7, s * .4, zb - .5), (1.45, s * .5, zb - .68), (1.1, s * .5, zb - .72)], .055, '#aab2be', 'metall', 8, 2) for s in (-1, 1)]]
    D['spinner'] = [dreid([(.2, 0), (.2, .08), (.16, .24), (.08, .36), (0, .4)], '#e8432f', 'lakk', 20, 'X', (2.58, 0, zb - .06))]
    D['propell'] = []
    for k in (0, 1):
        def bl(u, v, k=k): r = .1 + 1.3 * v; b = .13 * (sin((.18 + .74 * v) * PI) ** .6); a = lerp(1.0, .3, v); x = (u - .5) * 2; q = V((sin(a) * x * b, cos(a) * x * b, r)); q = Matrix.Rotation(.5 + k * PI, 3, 'X') @ q; return q + V((2.68, 0, zb - .06))
        o = flate(bl, 5, 10, '#3a3a48', 'lakk', .05); D['propell'].append(nyanse(o, lambda c, q: L.lin('#ffe14a') if math.hypot(c.y, c.z - zb + .06) > 1.2 else q))
    # understell
    D['understell'] = []
    for s in (-1, 1): D['understell'] += [rør([(.55, s * .4, zb - .5), (.62, s * .85, zb - .95), (.68, s * 1.05, .42)], .075, HV, 'metall', 9, 3), dreid([(.12, -.13), (.3, -.13), (.37, -.07), (.37, .07), (.3, .13), (.12, .13)], GUMMI, 'matt', 22, 'Y', (.68, s * 1.2, .38)), dreid([(0, -.1), (.17, -.1), (.17, .1), (0, .12)], KROM, 'metall', 16, 'Y', (.68, s * 1.2, .38))]
    D['understell'] += [rør([(-3.2, 0, zb + .15), (-3.4, 0, zb - .25), (-3.45, 0, zb - .42)], .04, HV, 'metall', 7), dreid([(.05, -.05), (.13, -.05), (.15, 0), (.13, .05), (.05, .05)], GUMMI, 'matt', 14, 'Y', (-3.47, 0, zb - .46))]
    R += [rør([(-3.47, 0, .0), (-3.47, 0, zb - .62)], .05, '#d8b04a', 'metall', 8), dreid([(0, 0), (.34, 0), (.3, .08), (0, .1)], '#5a3018', 'sateng', 18, p=(-3.47, 0, 0))]
    D['rest'] = R; return D

@ting
def ski():
    D, R = {}, []; RO, HV, BL = '#e2323f', '#ffffff', '#1f5fae'
    D['tupp'], D['binding'], D['trinse'], D['pigg'], D['reim'], D['handtak'], D['spor'] = [], [], [], [], [], [], []
    # To ski stående i snøen, litt på skrå, med staver i kryss foran
    def bane(z): return V((0, -.12 * max(0, z - 4.7) ** 1.6 + .06 * sin(z), z))
    for s in (-1, 1):
        def fl(u, v, z0=0, z1=4.85, s=s): z = lerp(z0, z1, v); w = .3 - .04 * sin(min(1, z / 5) * PI) if z < 5 else .3 * max(0, 1 - ((z - 5) / .92) ** 2) ** .5 + .012; return bane(z) + V(((u - .5) * 2 * w, 0, 0))
        A = L.slaa([flate(lambda u, v, a=a, b=b: fl(u, v, a, b), 4, n, f, 'lakk', .09) for a, b, n, f in ((0, .9, 2, RO), (.9, 1.35, 1, HV), (1.35, 3.4, 4, RO), (3.4, 3.66, 1, HV), (3.66, 4.1, 2, BL), (4.1, 4.3, 1, HV), (4.3, 4.72, 2, RO))], 'a')
        T = flate(lambda u, v: fl(u, v, 4.74, 5.9), 6, 12, '#ff5a4a', 'lakk', .09)
        b = [boks((0, -.1, 2.3), (.4, .1, .95), '#2a2630', 'sateng', .03), boks((0, -.18, 2.62), (.34, .12, .28), '#3a3a48', 'lakk', .04), rør([(-.16, -.2, 2.72), (-.17, -.34, 2.62), (0, -.36, 2.58), (.17, -.34, 2.62), (.16, -.2, 2.72)], .035, KROM, 'metall', 8, 3), boks((0, -.17, 2.14), (.3, .07, .36), '#5a606c', 'matt', .02), boks((0, -.2, 2.82), (.22, .12, .14), '#ffc22e', 'lakk', .03)] + [boks((0, -.21, 2.02 + k * .09), (.26, .03, .03), '#2a2630', 'matt', 0) for k in range(4)]
        for l, o in [(R, A), (D['tupp'], T)] + [(D['binding'], q) for q in b]: flytt(o, (s * .62, .25, .1), (.02, s * .1, 0)); l.append(o)
    for s in (-1, 1):  # stavene
        def st(o, s=s): return flytt(o, (s * 1.35, -.72 - .1 * s, 1.0), (.0, -s * .5, 0))
        R.append(st(rør([(0, 0, -.35), (0, 0, 3.7)], lambda u: .055 + .012 * u, '#2f3a4a', 'metall', 10))); R.append(st(rør([(0, 0, 1.2), (0, 0, 2.2)], .068, RO, 'lakk', 10)))
        D['pigg'].append(st(rør([(0, 0, -.34), (0, 0, -.5), (.0, 0, -.78)], lambda u: .05 * (1 - u) + .006, '#eef4fa', 'metall', 9)))
        tr = [dreid([(.055, -.1), (.1, -.1), (.12, .02), (.09, .16), (.055, .16)], '#ffc22e', 'lakk', 14, p=(0, 0, -.16)), ring((0, 0, -.2), .37, .045, '#ffc22e', 'lakk', 'Z', 26, 7)] + [rør([(cos(a) * .09, sin(a) * .09, -.12), (cos(a) * .36, sin(a) * .36, -.2)], .04, '#ffc22e', 'lakk', 7) for a in [k / 5 * TAU for k in range(5)]]
        D['trinse'] += [st(o) for o in tr]
        D['handtak'].append(st(dreid([(0, 3.42), (.085, 3.42), (.1, 3.6), (.085, 3.8), (.105, 4.0), (.13, 4.06), (.12, 4.14), (0, 4.16)], '#a86a3a', 'matt', 14)))
        D['reim'].append(st(rør([(0, -.08, 4.06), (.12, -.26, 3.85), (.18, -.36, 3.4), (.05, -.38, 3.12), (-.06, -.33, 3.3), (-.04, -.2, 3.75), (0, -.09, 4.02)], .085, '#1f5fae', 'matt', 8, 4, flat=.3, opp=(0, 1, 0))))
    sn = L.snolag([kule((x, y, 0), r, '#fff', s=(1.5, 1.1, .5)) for x, y, r in ((0, .2, 1.0), (-1.5, -.1, .8), (1.5, -.1, .8), (.7, -.4, .7), (-.8, -.5, .7))], .3, .16, 420, .08)
    for v in sn.data.vertices: v.co.z = max(0, v.co.z)
    R.append(K(sn))
    del D['spor']; D['rest'] = R; return D

@ting
def hest():
    D, R = {}, []; KR, LY, MO = '#e6bd7a', '#fff0d2', '#33291f'
    # Fjordhest: kraftig, blakk, med stående tofarget man. Snuta mot høyre
    k = lambda x, y, z, r, s=(1, 1, 1): kule((x, y, z), r, KR, seg=20, s=s)
    G = [k(0, 0, 2.85, .98, (1.5, .84, .95)), k(1.05, 0, 2.95, .9, (.95, .84, 1.02)), k(-1.2, 0, 3.0, .95, (1.0, .92, .98)), k(.95, 0, 3.55, .48, (1.5, .7, .8)), rør([(1.15, 0, 3.0), (1.75, 0, 3.75), (2.15, 0, 4.45), (2.3, 0, 4.85)], lambda u: lerp(.92, .44, u ** .8), KR, n=16, glatt=3, opp=(0, 1, 0), flat=.68), rør([(2.15, 0, 4.92), (2.55, 0, 4.72), (3.0, 0, 4.3), (3.3, 0, 3.98)], lambda u: lerp(.46, .27, u), KR, n=16, glatt=3, flat=.76), k(2.5, 0, 4.5, .36, (1, .82, 1.1)), k(3.3, 0, 3.96, .29, (1.05, .92, .95))]
    for s in (-1, 1):
        G += [rør([(1.2, s * .45, 2.9), (1.2, s * .5, 2.2), (1.22, s * .5, 1.5), (1.2, s * .5, .8), (1.22, s * .5, .5), (1.32, s * .5, .3)], lambda u: [.5, .36, .245, .175, .19, .24][min(5, round(u * 5))], KR, n=12, glatt=3), rør([(-1.4, s * .42, 3.0), (-1.25, s * .52, 2.2), (-1.55, s * .52, 1.5), (-1.55, s * .52, .85), (-1.52, s * .52, .52), (-1.4, s * .52, .3)], lambda u: [.72, .5, .24, .18, .19, .24][min(5, round(u * 5))], KR, n=12, glatt=3)]
        G.append(rør([(2.2, s * .2, 5.1), (2.18, s * .27, 5.35), (2.2, s * .24, 5.58)], lambda u: .15 * (1 - u) ** .7 + .02, KR, n=10, glatt=2))
    o = smelt(G, .06, 26, .1, .6, KR, 'sateng'); a_ = [L.lin(q) for q in (KR, LY, MO, '#8a7466')]
    def fg(c, q):
        b = max(0, min(1, (2.4 - c.z) / 1.2)) * (1 if c.z > 1.6 else 0); f = [lerp(a_[0][i], a_[1][i], b * .7) for i in range(3)]
        t = max(0, min(1, (1.45 - c.z) * 2.2)); f = [lerp(f[i], a_[2][i], t * .75) for i in range(3)]
        n = max(0, min(1, (c.x - 2.95) * 3.2)) if c.z > 3.2 else 0; f = [lerp(f[i], a_[3][i], n) for i in range(3)]
        if abs(c.y) < .1 and c.z > 3.3 and c.x < .9: f = list(a_[2])
        return f
    nyanse(o, fg); R.append(o)
    D['mule'] = [snitt(o, [(V((3.08, 0, 4.1)), V((.72, 0, -.7))), (V((0, 0, 3.3)), V((0, 0, 1)))], .02, '#7a6458', 'sateng')]
    D['manke'] = [snitt(o, [(V((.42, 0, 3)), V((1, 0, .1))), (V((1.3, 0, 3.7)), V((-1, 0, .28))), (V((.9, 0, 3.5)), V((0, 0, 1)))], .008)]
    D['kode'] = [snitt(o, [(V((0, 0, .27)), V((0, 0, 1))), (V((0, 0, .62)), V((0, 0, -1)))], .008)]
    for n in ('manke', 'kode'): nyanse(D[n][0], fg)
    D['hov'] = [dreid([(0, 0), (.33, 0), (.33, .04), (.25, .34), (0, .36)], '#4a4048', 'lakk', 18, p=(x + .06, s * y, 0)) for x, y in ((1.28, .5), (-1.44, .52)) for s in (-1, 1)]
    # mana: tre lag, lyst ytterst og mørkt i midten
    P = myk([(2.62, 0, 5.12), (2.25, 0, 5.42), (1.98, 0, 5.05), (1.7, 0, 4.52), (1.35, 0, 3.98), (1.02, 0, 3.72)], 4); D['man'] = []
    for y, h, f in ((-.09, .30, LY), (0, .40, MO), (.09, .30, LY)):
        def mn(u, v, y=y, h=h): i = min(len(P) - 1, round(u * (len(P) - 1))); t = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized(); q = V((-t.z, 0, t.x)) * (1 if t.x < 0 else 1); q = q if q.z > 0 else -q; e = sin(min(1, .12 + u * .95) * PI) ** .4; return P[i] + V((0, y, 0)) + q * (-.12 + (h * e + .12 + (.05 if i % 2 else 0)) * v)
        D['man'].append(flate(mn, len(P) - 1, 3, f, 'sateng', .1))
    D['man'].append(flate(lambda u, v: (2.5 + .42 * v, (u - .5) * (.34 - .16 * v), 5.12 - .5 * v - .12 * v * v + .1 * sin(v * PI)), 5, 6, LY, 'sateng', .07))
    D['hale'] = [rør([(-2.0, 0, 3.45), (-2.35, 0, 3.35), (-2.55, 0, 2.6), (-2.5, .02, 1.6), (-2.62, 0, .8)], lambda u: .1 + .24 * sin(min(1, u * 1.1 + .06) * PI) ** .7, MO, 'sateng', 12, 5)] + [rør([(-2.02, s * .1, 3.42), (-2.36, s * .16, 3.3), (-2.56, s * .22, 2.5), (-2.52, s * .2, 1.5), (-2.62, s * .1, .95)], lambda u: .06 + .13 * sin(min(1, u * 1.1 + .06) * PI), LY, 'sateng', 8, 4) for s in (-1, 1)]
    for s in (-1, 1): R += [kule((2.68, s * .3, 4.75), .1, '#1a1210', 'glass', 12, (1, .6, 1.1)), kule((2.71, s * .35, 4.79), .025, '#ffffff', 'glod', 6), kule((3.47, s * .15, 4.02), .06, '#1a1210', 'matt', 8, (.8, .7, 1.1))]
    R.append(rør([(3.2, -.27, 3.82), (3.38, -.2, 3.78), (3.5, 0, 3.8), (3.38, .2, 3.78), (3.2, .27, 3.82)], .016, '#3a2a24', 'matt', 5, 2))
    for l in list(D.values()) + [R]:
        for q in l: flytt(q, (-.4, 0, .1), s=.92)
    gr = L.snolag([kule((x, y, 0), r, '#fff', s=(1.5, 1.1, .3)) for x, y, r in ((0, .1, 1.3), (-1.4, -.1, .9), (1.3, -.1, .9))], .3, .16, 260, .05)
    for v in gr.data.vertices: v.co.z = max(0, min(.16, v.co.z))
    L.mal(gr, '#5aa84a'); R.append(K(gr)); D['rest'] = R; return D

@ting
def verksted():
    """Tavle med verktøy og hylle, til sidene av scenen. Ikke noe av dette er med i spørsmålene."""
    R = []; TR, TM = '#8a5a34', '#6e4526'
    for k in range(6): R.append(boks((0, .1, 1.35 + k * .72), (5.2, .16, .69), TR if k % 2 else TM, 'matt', .03, 1))
    R += [boks((0, -.45, .8), (5.6, 1.3, .18), '#a86f3e', 'sateng', .04, 1), *[boks((s * 2.3, -.3, .35), (.2, .8, .8), TM, 'matt', .03, 1) for s in (-1, 1)], boks((0, -.35, 5.55), (5.6, 1.0, .16), '#a86f3e', 'sateng', .04, 1)]
    def st(o, x, z, r=0): R.append(flytt(o, (x, -.12, z), (0, r, 0)))
    for o in (rør([(0, 0, -1.1), (0, 0, .5)], .09, '#d99a4e', 'sateng', 8), boks((.05, 0, .55), (.75, .22, .26), '#8d95a4', 'metall', .05, 1), boks((-.38, 0, .55), (.2, .28, .32), '#6a7282', 'metall', .04, 1)): st(o, -1.9, 3.7, .12)
    st(plate([(-1.0, 0), (.95, -.22), (.95, .12), (-1.0, .52)], .05, '#c8ced8', 'metall', 0), -.05, 4.4, -.05); st(plate([(-1.45, -.12), (-.95, -.02), (-.95, .5), (-1.35, .62), (-1.6, .3)], .14, '#d8452e', 'lakk', .04, 1), -.05, 4.4, -.05)
    n = [(cos(a) * .3, 1.0 + sin(a) * .3) for a in [PI / 2 + .55 + k / 9 * (TAU - 1.1) for k in range(10)]]; st(plate([(-.1, -.8), (.1, -.8), (.1, .72)] + [(.12, 1.18), (0, .95), (-.12, 1.18)][:0] + [(.3, .85), (.3, 1.25), (.13, 1.3), (.13, 1.0), (-.13, 1.0), (-.13, 1.3), (-.3, 1.25), (-.3, .85), (-.1, .72)], .1, '#aab2c0', 'metall', .02, 1), 1.75, 3.6, -.14)
    for k, f in enumerate(('#e8b02a', '#2f8fd0', '#d8452e')): x = -.55 + k * .5; st(rør([(0, 0, .1), (0, 0, .62)], lambda u: .11 - .02 * u, f, 'lakk', 8), x, 3.0); st(rør([(0, 0, .1), (0, 0, -.62)], .035, '#c8ced8', 'metall', 6), x, 3.0)
    for k, (f, h) in enumerate((('#d8452e', .55), ('#2f8f6a', .45), ('#e8b02a', .6))): R += [dreid([(0, 0), (.28, 0), (.28, h), (.3, h), (.3, h + .05), (0, h + .05)], '#c8ced8', 'metall', 14, p=(-2.1 + k * .68, -.45, .89)), dreid([(.285, .1), (.285, h - .08)], f, 'matt', 14, p=(-2.1 + k * .68, -.45, .89))]
    R += [boks((1.5, -.45, 1.3), (.95, .8, .8), '#2f6fc0', 'matt', .04, 1), boks((1.5, -.45, 1.3), (.98, .18, .83), '#ffd23f', 'sateng', .01, 1), *[K(o, 'sateng') for o in L.sloyfe(1.5, -.45, 1.7, .5, '#ffd23f')]]
    for x, f in ((-2.0, '#c8384a'), (-1.2, '#3f9a5a'), (1.9, '#e8b02a')): R += [boks((x, -.35, 5.9), (.6, .6, .56), f, 'matt', .04, 1), boks((x, -.35, 5.9), (.62, .14, .58), '#fff6e2', 'sateng', .01, 1)]
    R += [dreid([(0, 0), (.26, 0), (.26, .06), (.2, .08)], '#3a2a30', 'metall', 12, p=(.3, -.35, 5.63)), dreid([(.17, .06), (.21, .3), (.17, .55), (0, .56)], '#ffb84a', 'glod', 12, p=(.3, -.35, 5.63)), dreid([(.24, .54), (.1, .72), (0, .74)], '#3a2a30', 'metall', 12, p=(.3, -.35, 5.63))]
    return dict(rest=R)

# ---------------------------------------------------------------- samling
def bygg(L_):
    global L; L = L_; ut = []; valgt = [x for x in os.environ.get('DELEN', '').split(',') if x] or list(TING)
    for navn in valgt:
        random.seed(7); D = TING[navn](); obs = []
        for d, R in D.items():
            if R: obs.append(L.slaa(R, f'delen_{navn}_{d}'))
        for o in ut: o.hide_render = True
        # Skallene på hesten ligger tett utenpå kroppen og ville skygget den, så de er ikke med når skyggen bakes
        skall = [o for o in obs if o.name in ('delen_hest_manke', 'delen_hest_kode')]; ut += skall; obs = [o for o in obs if o not in skall]
        for o in skall: o.hide_render = True
        # Lag.py lar punkter med alfa under 1 være uskygget, så materialkoden legges til side mens skyggen bakes
        for o in obs: o.hide_render = False
        koder = []
        for o in obs:
            a = o.data.color_attributes['Col'].data; c = np.empty(len(a) * 4, np.float32); a.foreach_get('color', c); koder.append(c.reshape(-1, 4).copy()); c[3::4] = np.where(c[3::4] < .05, .5, 1); a.foreach_set('color', c)
        L.ao(obs, .8, .8, samples=24)
        for o, k in zip(obs, koder):
            a = o.data.color_attributes['Col'].data; c = np.empty(len(a) * 4, np.float32); a.foreach_get('color', c); c = c.reshape(-1, 4)
            # Skyggen rundes av til 14 trinn. Det synes ikke mellom punktene, men gjør fila mye mindre
            i = np.argmax(k[:, :3], 1); r = np.arange(len(k)); sky = (np.array((.30, .20, .42)) * .55)[i]; q = np.clip((c[r, i] / np.maximum(k[r, i], 1e-4) - sky) / (1 - sky), 0, 1); q = np.round(q * 14)[:, None] / 14
            k[:, :3] = np.where(k[:, 3:] < .05, k[:, :3], k[:, :3] * (q + (1 - q) * np.array((.30, .20, .42)) * .55)); a.foreach_set('color', k.astype(np.float32).ravel()); o.hide_render = True
        ut += obs
    return ut
