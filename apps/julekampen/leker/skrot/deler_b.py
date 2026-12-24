"""Skrotdelene 18 til 32 og de tre rekvisittene (haugen, setet og rampa). Én rute er 1,0. Blender har z opp, og kameraet ser fra -y.
SKROT_BARE=tv,sofa bygger bare noen av dem (brukes under arbeidet)."""
import bmesh, bpy, math, os, random, numpy as np
from mathutils import Vector as V, Matrix, Euler, noise
from mathutils.bvhtree import BVHTree
TAU = math.tau; GULL, SNO = '#ffc93c', '#f4f8ff'
GUL, STAAL, TRE, TAU_ = '#ffe066', '#c3cede', '#b9743c', '#dcb887'  # GUL er malt gul: like ved gull, men ikke metall
BLANK = 1.12  # glod som gir blank lakk, glass og gummi

KULER = [V((math.cos(k * 2.39996) * (1 - z * z) ** .5, math.sin(k * 2.39996) * (1 - z * z) ** .5, z)) for k in range(90) for z in [1 - 2 * (k + .5) / 90]]
def lerp(a, b, u): return a + (b - a) * u
def trinn(a, b, x): x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x)

class Verksted:
    def __init__(s, L): s.L = L
    def far(s, h): return s.L.lin(h) if isinstance(h, str) else h
    def snu(s, obs, p=(0, 0, 0), r=(0, 0, 0), k=1):  # flytter, dreier og skalerer én ting eller en liste
        M = Matrix.Translation(p) @ Euler(r).to_matrix().to_4x4() @ (Matrix.Diagonal((*k, 1)) if isinstance(k, tuple) else Matrix.Scale(k, 4))
        for o in (obs if isinstance(obs, list) else [obs]): o.data.transform(M)
        return obs
    def boks(s, p, m, farge, fas=.04, r=(0, 0, 0), glod=1, seg=1):
        o = s.L.kasse((0, 0, 0), m, farge, fas=0)
        if fas: s.L.endre(o, ('BEVEL', dict(width=min(fas, min(m) * .49), segments=seg)))
        return s.snu(s.L.mal(o, farge, glod), p, r)
    def kule(s, p, r, farge, glod=1, seg=8, k=(1, 1, 1), rot=None):
        o = s.L.kule((0, 0, 0), r, farge, glod, seg, k); return s.snu(o, p, rot or (0, 0, 0))
    def flate(s, fn, us, vs, farge, glod=1, ring_u=False, ring_v=False, tykk=0):  # flate av punktene fn(u, v). farge kan være en funksjon av (u, v)
        nu, nv = len(us), len(vs); ve = [V(fn(u, v)) for u in us for v in vs]
        fa = [(i * nv + j, ((i + 1) % nu) * nv + j, ((i + 1) % nu) * nv + (j + 1) % nv, i * nv + (j + 1) % nv) for i in range(nu if ring_u else nu - 1) for j in range(nv if ring_v else nv - 1)]
        o = s.L.objekt('f', ve, fa, '#ffffff' if callable(farge) else farge, glod)
        if callable(farge):
            a = o.data.color_attributes['Col'].data
            for q, (u, v) in enumerate((u, v) for u in us for v in vs): a[q].color = (*s.far(farge(u, v)), 1 - (glod - 1) / 3)
        bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.00008); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free()
        if tykk: s.L.endre(o, ('SOLIDIFY', dict(thickness=tykk, offset=0)))
        return o
    def drei(s, P, farge, n=16, glod=1, f=None):  # dreid form om z. P = [(radius, høyde[, farge])], f(vinkel, nr) ganger radien
        return s.flate(lambda a, j: (math.cos(a) * P[j][0] * (f(a, j) if f else 1), math.sin(a) * P[j][0] * (f(a, j) if f else 1), P[j][1]), [k / n * TAU for k in range(n)], range(len(P)), (lambda a, j: P[j][2] if len(P[j]) > 2 else farge), glod, ring_u=True)
    def kurv(s, P, m=4):
        P = [V(p) for p in P]; ut = []
        for i in range(len(P) - 1):
            a, b, c, d = P[max(0, i - 1)], P[i], P[i + 1], P[min(len(P) - 1, i + 2)]
            for k in range(m): f = k / m; ut.append(b + (c - a) * (.5 * f) + (a * 2 - b * 5 + c * 4 - d) * (.5 * f * f) + (b * 3 - c * 3 + d - a) * (.5 * f ** 3))
        return ut + [P[-1]]
    def bane(s, P, r, farge, n=5, glod=1, lukk=False, flat=1):  # rør langs punkter. r og farge kan være funksjoner av hvor langt vi er kommet
        P = [V(p) for p in P]; m = len(P); ve, fa, q0 = [], [], None
        for i, p in enumerate(P):
            t = ((P[(i + 1) % m] - P[i - 1]) if lukk else (P[min(m - 1, i + 1)] - P[max(0, i - 1)])).normalized()
            x = t.orthogonal().normalized() if q0 is None else (q0 - t * q0.dot(t)).normalized(); q0 = x; y = t.cross(x); rr = r(i / (m - 1)) if callable(r) else r
            ve += [p + x * (math.cos(k / n * TAU) * rr) + y * (math.sin(k / n * TAU) * rr * flat) for k in range(n)]
        for i in range(m if lukk else m - 1): fa += [(i * n + k, i * n + (k + 1) % n, ((i + 1) % m) * n + (k + 1) % n, ((i + 1) % m) * n + k) for k in range(n)]
        if not lukk: fa += [tuple(range(n))[::-1], tuple((m - 1) * n + k for k in range(n))]
        o = s.L.objekt('b', ve, fa, farge if isinstance(farge, str) else '#fff', glod)
        if callable(farge):
            a = o.data.color_attributes['Col'].data
            for q in range(len(ve)): a[q].color = (*s.far(farge((q // n) / (m - 1))), 1 - (glod - 1) / 3)
        return o
    def ror(s, a, b, r, farge, n=6, glod=1, r1=None): return s.L.ror(a, b, r, r if r1 is None else r1, farge, n, glod)
    def plate(s, poly, tykk, farge, fas=0, glod=1):  # flat form i xz-planet, tykk i y
        n = len(poly); o = s.L.objekt('p', [(x, y, z) for y in (-tykk / 2, tykk / 2) for x, z in poly], [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(k, n + k, n + (k + 1) % n, (k + 1) % n) for k in range(n)], farge, glod)
        bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free()
        if fas: s.L.endre(o, ('BEVEL', dict(width=fas, segments=1, limit_method='ANGLE', angle_limit=1.0)))
        return s.L.mal(o, farge, glod)
    def stjerne(s, r, tykk, farge, glod=1, inn=.48): return s.plate([(math.sin(k * math.pi / 5) * r * (1 if k % 2 == 0 else inn), math.cos(k * math.pi / 5) * r * (1 if k % 2 == 0 else inn)) for k in range(10)], tykk, farge, glod=glod)
    def myk(s, obs, vox, tri, farge, f=None, glod=1, glatt=7, stoy=0, frek=9):  # smelter klumper sammen til én myk form
        L = s.L; o = L.slaa(obs, 'm'); L.endre(o, ('REMESH', dict(mode='VOXEL', voxel_size=vox)), ('SMOOTH', dict(factor=.6, iterations=glatt)))
        if stoy:
            N = [v.normal.copy() for v in o.data.vertices]
            for v, n in zip(o.data.vertices, N): v.co += n * stoy * noise.noise(v.co * frek)
        L.endre(o, ('DECIMATE', dict(ratio=min(1, tri / max(1, len(o.data.polygons) * 2)), use_collapse_triangulate=True))); return L.mal(o, farge, glod, f)
    def sno(s, kl, tri=60, vox=.03): return s.myk([s.kule(p, r, SNO, seg=8, k=k) for p, r, k in kl], vox, tri, SNO, glatt=4, stoy=.012)
    def tre_(s, o): return BVHTree.FromPolygons([v.co.copy() for v in o.data.vertices], [tuple(p.vertices) for p in o.data.polygons])
    def paa(s, tre, x, z, ut=.01, y0=3): h = tre.ray_cast(V((x, -y0, z)), V((0, 1, 0)), 9)[0]; return V((x, (h.y if h else 0) - ut, z))  # punktet på forsiden av noe
    def lapp(s, tre, poly, farge, ut=.012, glod=1, midt=None, traad=None):  # lapp som følger forsiden, med sting rundt
        c = midt or (sum(p[0] for p in poly) / len(poly), sum(p[1] for p in poly) / len(poly)); n = len(poly); pt = lambda f: [s.paa(tre, c[0] + (x - c[0]) * f, c[1] + (z - c[1]) * f, ut if f < .99 else .002) for x, z in poly]
        o = s.L.objekt('l', [s.paa(tre, *c, ut)] + pt(.55) + pt(.93) + pt(1), [(0, 1 + k, 1 + (k + 1) % n) for k in range(n)] + [(1 + j * n + k, 1 + (j + 1) * n + k, 1 + (j + 1) * n + (k + 1) % n, 1 + j * n + (k + 1) % n) for j in range(2) for k in range(n)], farge, glod)
        for p in o.data.polygons:
            if p.normal.y > 0: p.flip()
        R = [o]
        if traad:
            for k in range(n):
                a, b = V((*poly[k], 0)), V((*poly[(k + 1) % n], 0)); m = max(1, round((b - a).length / .085))
                for q in range(m): e = a.lerp(b, (q + .5) / m); t = V((e.x - c[0], e.y - c[1], 0)).normalized() * .03; R.append(s.bane([s.paa(tre, e.x + t.x * f, e.y + t.y * f, ut + .008) for f in (-1, 1)], .011, traad, 3))
        return R
    def bar(s, p, r, farge, glod=1, k=(1, 1, 1)):  # billig liten kule med 20 trekanter
        f = (1 + 5 ** .5) / 2; o = s.L.objekt('ba', [V(q).normalized() * r for q in ((-1, f, 0), (1, f, 0), (-1, -f, 0), (1, -f, 0), (0, -1, f), (0, 1, f), (0, -1, -f), (0, 1, -f), (f, 0, -1), (f, 0, 1), (-f, 0, -1), (-f, 0, 1))], [(0, 11, 5), (0, 5, 1), (0, 1, 7), (0, 7, 10), (0, 10, 11), (1, 5, 9), (5, 11, 4), (11, 10, 2), (10, 7, 6), (7, 1, 8), (3, 9, 4), (3, 4, 2), (3, 2, 6), (3, 6, 8), (3, 8, 9), (4, 9, 5), (2, 4, 11), (6, 2, 10), (8, 6, 7), (9, 8, 1)], farge, glod); return s.snu(o, p, (0, 0, 0), k)
    def rens(s, o, langt=1.5, unna=None):  # fjerner flater ingen kan se: ingen fri sikt ut fra midten, hjørnene eller kantene
        tr = s.tre_(o); m = o.data; vekk = []
        for p in m.polygons:
            n = p.normal; c = p.center; h = [m.vertices[k].co for k in p.vertices]; pkt = [c + (q - c) * .93 for q in h] + [c + ((a + b) / 2 - c) * .9 for a, b in zip(h, h[1:] + h[:1])]
            if unna and n.dot(unna) > .55 or not any(tr.ray_cast(q + n * .003, d, langt)[0] is None for q in [c, *pkt] for d in KULER if d.dot(n) > .1): vekk.append(p.index)
        if vekk: bm = bmesh.new(); bm.from_mesh(m); bm.faces.ensure_lookup_table(); bmesh.ops.delete(bm, geom=[bm.faces[k] for k in vekk], context='FACES'); bm.to_mesh(m); bm.free()
        return o
    def ferdig(s, obs, navn, avstand=.4, styrke=.85, vinkel=42):  # slår sammen, jevner normaler og baker skygge (også på det som er blankt)
        L = s.L; o = s.rens(L.slaa(obs, 'skrot_' + navn), *((1.2, V((0, 0, -1))) if navn == 'haug' else ())); m = o.data; m.polygons.foreach_set('use_smooth', [True] * len(m.polygons)); m.set_sharp_from_angle(angle=math.radians(vinkel))
        L.endre(o, ('WEIGHTED_NORMAL', dict(keep_sharp=True, weight=50, mode='FACE_AREA_WITH_ANGLE'))); m = o.data; n = len(m.vertices) * 4
        c = np.empty(n, np.float32); a = m.color_attributes['Col'].data; a.foreach_get('color', c); alfa = c[3::4].copy(); c[3::4] = np.where(alfa > .905, 1, alfa); a.foreach_set('color', c)
        L.ao([o], avstand, styrke, samples=32); a = m.color_attributes['Col'].data; a.foreach_get('color', c); c[3::4] = alfa; a.foreach_set('color', c)
        o.data.name = o.name = 'skrot_' + navn; o.hide_render = True; return o

# ================================================================ delene
def juletre(v):
    R = [v.drei([(0, -1), (.2, -1), (.255, -.70), (.30, -.70), (.30, -.62), (.25, -.62), (.23, -.66), (0, -.66)], '#d8242f', 14, BLANK), v.ror((0, 0, -.68), (.0, 0, -.35), .06, '#8a5a34', 6)]
    R += [v.kule((.0, 0, -.65), .22, SNO, seg=8, k=(1, 1, .2))]
    lag = [(-.56, .49, .62), (-.18, .42, .56), (.17, .34, .5), (.48, .25, .44)]; rnd = random.Random(3); mork, lys = v.far('#1c6b44'), v.far('#49b266')
    for i, (z, r, h) in enumerate(lag):
        n = 2 * [11, 10, 9, 7][i]; hopp = [rnd.uniform(.82, 1.04) for _ in range(n)]; dz = [rnd.uniform(-.05, .05) for _ in range(n)]; lut = .03 * i
        def p(k, j, i=i, z=z, r=r, h=h, hopp=hopp, dz=dz, n=n):
            a = (k + i * .7) / n * TAU; tag = k % 2 == 0
            rr, zz = [(0, h), (.36 * r, h * .56), (r * (hopp[k] if tag else .72), 0 + dz[k] - (.03 if tag else -.07)), (.3 * r, .1 * h)][j]; x = math.cos(a) * rr + .02 * i * i; return (x + (.05 if i == 3 and j == 0 else 0), math.sin(a) * rr, z + zz)
        R.append(v.flate(p, range(n), range(4), lambda k, j, n=n: [x + (y - x) * [.55, .3, (1 if k % 2 == 0 else .35), -.0][j] for x, y in zip(mork, lys)], ring_u=True))
    def rad(z):  # hvor langt ut treet går i høyden z
        return max([r * (1 - (z - z0) / h) for z0, r, h in lag if z0 <= z < z0 + h] or [.05])
    skjev = lambda z: .18 * max(0, (z + .45) / 1.0) ** 2
    glr = lambda z: max(rad(z) * .9, lerp(.40, .07, (z + .5) / 1.0)) + .02
    sp = [(-.48 + .98 * q / 52, 1.2 + q / 52 * TAU * 3.4) for q in range(53)]
    R.append(v.bane([(math.cos(a) * glr(z) + skjev(z), math.sin(a) * glr(z), z + .02 * math.sin(a * 3)) for z, a in sp], .026, GULL, 4))
    f = ['#ff3b4d', '#3f9bff', GUL, '#ff7ac8', '#ffffff']
    for q, (x, z) in enumerate([(-.33, -.5), (.02, -.45), (.34, -.52), (-.16, -.2), (.22, -.14), (-.27, -.02), (.05, .13), (-.12, .36), (.2, .42), (.06, .62)]):
        y = -math.sqrt(max(.01, (rad(z) * .95 + .02) ** 2 - x * x)); R.append(v.kule((x + skjev(z), y, z), .075 if q < 6 else .064, f[q % 5], BLANK, 8))
    for q in range(3): a = .5 + q * .9; R.append(v.kule((math.cos(a) * .36, math.sin(a) * .36, -.42 + q * .3), .07, f[q], BLANK, 6))
    R.append(v.snu(v.stjerne(.125, .07, GULL), (.21, 0, .915), (0, .25, 0)))
    return R

def ballong(v):
    R = []; kn = V((0, 0, -.72))
    for q, (x, y, z, r, f, w) in enumerate([(-.0, .16, .69, .27, '#ff4fa3', .0), (-.265, .1, .42, .27, '#ff2f3f', -.25), (.265, .06, .45, .27, '#2f8bff', .25), (-.14, -.19, .06, .27, GUL, -.12), (.2, -.12, .0, .25, '#35c46a', .22)]):
        P = [(0, 1.1), (.42, 1.02), (.78, .74), (.98, .3), (.98, -.1), (.80, -.52), (.5, -.9), (.17, -1.2), (.07, -1.27), (.15, -1.4), (0, -1.36)]; c = v.far(f)
        o = v.drei([(a, b, [min(1, k * lerp(.78, 1.12, (b + 1.3) / 2.4)) for k in c]) for a, b in P], f, 12, BLANK); g = [o, v.kule((-.5, -.72, .55), .17, '#ffffff', 1.25, 6, (.8, .35, 1.35), (0, .55, -.6))]
        v.snu(g, (x, y, z), (0, w, 0), r); R += g; b = V((x, y, z)) + Matrix.Rotation(w, 3, 'Y') @ V((0, 0, -1.37 * r)); R.append(v.bane(v.kurv([b, b.lerp(kn, .5) + V((.03 * (-1) ** q, 0, 0)), kn], 3), .0125, '#fff2dc', 3))
    R += [v.kule(kn, .06, '#ff2f3f', seg=8), v.bane(v.kurv([kn, (.05, -.03, -.84), (-.03, 0, -.93), (.03, 0, -1)], 3), .02, '#fff2dc', 4)]
    for sg in (-1, 1): R += [v.bane(v.kurv([kn, (sg * .13, -.03, -.62), (sg * .19, -.03, -.72), (sg * .11, -.03, -.79), kn], 3), .028, '#ff2f3f', 4, flat=.6), v.bane([kn, (sg * .09, -.03, -.87), (sg * .13, -.03, -.93)], .026, '#ff2f3f', 4, flat=.5)]
    return R

def madrass(v):
    m = 5; us = []; ros, hv = '#ff6fae', '#fff3f0'; e = .012
    for q in range(m): us += [q + e, q + .2, q + .5, q + .8, q + 1 - e]
    vs = [0, .02, .06] + list(np.linspace(.125, .94, 14)) + [1]; bak = [0, .02, .06, .2, .35, .5, .65, .8, .94, 1]; us[0], us[-1] = 0, m; zb, zt = -1.49, .93
    def p(sd):
        def f(u, t):
            q = u - math.floor(u); b = math.sin(math.pi * q) ** .55 if 0 < q < 1 else 0; kn = 1 - .34 * (.5 + .5 * math.cos((t - .065) * 4 * TAU)) ** 3 * (sd < 0); en = min(1, (max(0, math.sin(math.pi * min(1, max(0, t)))) * 5.5)) ** .5
            x = (u / m - .5) * .98; s_ = 1 - .05 * (1 - en); return (x * s_, sd * (.03 * (0 < u < m) + .235 * b * kn * en) * (1 if en > 0 else .3), lerp(zb, zt, t) + (.05 * (1 - b) * (1 if t < .5 else -1) * (1 - en)))
        return f
    fa = lambda u, t: ros if min(m - 1, int(u)) % 2 == 0 else hv
    R = [v.flate(p(-1), us, vs, fa, BLANK), v.flate(p(1), us, bak, fa, BLANK)]
    # puta: ett tykt kammer på tvers, med søm langs midten
    n = 14; xs = [-1, -.985, -.93, -.8, -.5, 0, .5, .8, .93, .985, 1]
    R.append(v.flate(lambda x, k: (x * .49, math.sin(k / n * TAU) * .275 * (1 - abs(x) ** 6) ** .5 * (1 - .18 * math.exp(-((abs(x) - .33) * 9) ** 2)), 1.185 + math.cos(k / n * TAU) * .305 * (1 - abs(x) ** 8) ** .4), xs, range(n), '#ff4f97', BLANK, ring_v=True))
    R += [v.flate(lambda x, k: (x * .492, math.sin(k / n * TAU) * .283 * (1 - abs(x) ** 6) ** .5 * (1 - .18 * math.exp(-((abs(x) - .33) * 9) ** 2)), 1.185 + math.cos(k / n * TAU) * .31), [a, b], range(n), hv, BLANK, ring_v=True) for a, b in ((-.72, -.58), (.58, .72))]
    R += [v.ror((.30, -.20, 1.32), (.33, -.31, 1.36), .035, hv, 8, BLANK), v.kule((.33, -.32, 1.36), .045, '#38b6ff', BLANK, 8)]
    return R

def isopor(v):
    R = []; rnd = random.Random(5); hv = v.far('#f2f7fb')
    def side(P0, ex, ez, nx, nz):  # kornete flate
        ko = lambda i, j: (i / nx, j / nz)
        return v.flate(lambda i, j: V(P0) + V(ex) * (i / nx + (rnd.uniform(-.3, .3) / nx if 0 < i < nx else 0)) + V(ez) * (j / nz + (rnd.uniform(-.3, .3) / nz if 0 < j < nz else 0)), range(nx + 1), range(nz + 1), lambda i, j: (lambda k: [c * k for c in hv])(rnd.choice((1, 1, .95, .87, .76))))
    R.append(v.boks((0, 0, -.19), (.94, .84, .60), '#f2f7fb', .03)); R.append(side((-.445, -.424, -.465), (.89, 0, 0), (0, 0, .55), 12, 8)); R.append(side((.474, -.395, -.465), (0, .79, 0), (0, 0, .55), 8, 6)); R.append(side((-.474, .395, -.465), (0, -.79, 0), (0, 0, .55), 8, 6))
    R += [v.boks((0, 0, .1), (1.0, .9, .07), '#dfeaf3', .025), v.boks((0, 0, .105), (.8, .7, .08), '#57718f', 0)]
    lk = [v.boks((.49, 0, .06), (1.0, .92, .13), '#7cc8f5', .04, seg=2), v.boks((.49, 0, .14), (.74, .64, .07), '#9ddaff', .03), v.boks((.49, -.02, .185), (.3, .13, .05), '#5aaee6', .02)]
    R += v.snu(lk, (-.485, 0, .135), (0, -.44, 0))
    # fisken stikker halen ut i glipa
    P = v.kurv([(.0, -.12, .0), (.13, -.22, .12), (.25, -.34, .20), (.325, -.42, .30), (.335, -.43, .42)], 3); b, l = v.far('#7fa6c4'), v.far('#f2f8fc')
    R.append(v.bane(P, lambda u: lerp(.17, .06, u ** .8), lambda u: [lerp(x, y, .35 + .3 * math.sin(u * 40)) for x, y in zip(b, l)], 8, BLANK, flat=1))
    hale = v.plate([(0, -.05), (.06, .02), (.19, .11), (.24, .25), (.1, .2), (0, .14), (-.1, .2), (-.24, .25), (-.19, .11), (-.06, .02)], .05, '#ff6a4d', .012, BLANK); R += [v.snu(hale, (.335, -.43, .40), (0, .10, .1), 1.3)]
    R += [v.snu(v.bane([(x * .3, -.03, .03), (x, -.034, .17 - abs(x) * .1 + .03)], .009, '#ffd0bd', 3), (.335, -.43, .40), (0, .10, .1), 1.3) for x in (-.15, -.08, .08, .15)]
    R += [v.kule((.36, -.44, .08), .035, '#8fd4ff', BLANK, 6, (1, .5, 1.5))]
    return R

def badeand(v):
    k = v.kule; gul = GUL
    kr = v.myk([k((-.03, 0, -.22), .33, gul, seg=16, k=(1.28, 1.12, .84)), k((-.30, 0, -.10), .18, gul, seg=12, k=(1, 1, 1)), k((-.41, 0, .03), .085, gul, seg=10, k=(1, 1.1, 1.3)), k((.10, 0, .0), .2, gul, seg=12), k((.11, 0, .15), .285, gul, seg=16)], .03, 560, GUL, lambda co, c: [x * lerp(.92, 1.10, trinn(-.5, .3, co.z)) for x in c], BLANK, 6)
    R = [kr]
    for s in (-1, 1): R += [v.snu(v.drei([(0, .06), (.5, .05), (.86, .02), (1, -.02), (.9, -.06)], '#ffd062', 12, BLANK), (-.12, s * .33, -.17), (-s * math.pi / 2 + s * .12, .25, 0), (.24, .15, .9))] + [v.bane(v.kurv([(-.30, s * .39, -.13), (-.2, s * .405, -.09), (-.08, s * .405, -.12)], 2), .012, '#f09a3a', 3)]
    # nebb
    or_ = '#ff7d1f'; R += [k((.385, 0, .15), .145, or_, BLANK, 10, (1.0, 1.1, .36), (0, -.25, 0)), k((.37, 0, .085), .115, '#e8601a', BLANK, 10, (1, 1, .32), (0, .16, 0))]
    for s in (-1, 1): R += [k((.265, s * .20, .235), .068, '#ffffff', BLANK, 8, (.8, .5, 1.1), (0, 0, s * .6)), k((.29, s * .226, .235), .046, '#171226', 1, 8, (.8, .5, 1.1), (0, 0, s * .6)), k((.305, s * .25, .258), .016, '#ffffff', 1.5, 5), k((.25, s * .235, .12), .042, '#ff9d6a', 1, 6, (1, .3, .7), (0, 0, s * .5))]
    lue = [v.bane(v.kurv([(0, 0, -.02), (-.01, 0, .10), (-.07, 0, .19), (-.17, 0, .19), (-.215, 0, .10)], 3), lambda u: lerp(.17, .035, u ** .8), '#e02a35', 10), v.snu(v.L.ring((0, 0, 0), .155, .048, '#ffffff', akse='Z', n=14, k=6, f=lambda a, t: 1 + .12 * math.sin(a * 5 + t * 2))), k((-.225, 0, .055), .062, '#ffffff', seg=8)]
    R += v.snu(lue, (.06, 0, .355), (0, -.2, 0), (1.05, 1.05, .80))
    return R

def tonne(v):
    bl, mo = '#2f86ea', '#1f63c4'; P = [(0, -.5), (.40, -.5), (.435, -.475), (.445, -.40), (.45, -.26, bl), (.475, -.235), (.475, -.20), (.45, -.175), (.452, .08), (.477, .105), (.477, .14), (.45, .165), (.44, .27), (.40, .325), (.36, .34, mo), (0, .34, mo)]
    R = [v.drei(P, bl, 22, BLANK)]; sv = '#34304a'
    R += [v.drei([(.385, .33), (.41, .345), (.41, .43), (.385, .455), (0, .455)], sv, 22, 1.1)] + [v.boks((math.cos(a) * .412, math.sin(a) * .412, .388), (.035, .05, .085), '#4d4868', .01, (0, 0, a)) for a in [k / 10 * TAU for k in range(10)]] + [v.boks((0, 0, .452), (.52, .085, .055), '#4d4868', .02)]
    for s in (-1, 1): R.append(v.bane(v.kurv([(s * .43, -.09, .2), (s * .49, -.08, .24), (s * .49, .08, .24), (s * .43, .09, .2)], 3), .026, sv, 5))
    # dråpemerket, og litt snø på lokket
    n = 18
    dr = [(.15 * math.sin(t) * math.sin(t / 2) ** 1.2, .195 * math.cos(t)) for t in [k / n * TAU for k in range(n)]]
    cyl = lambda x, z, r: (x, -math.sqrt(max(0, r * r - x * x)), z)
    for sk, r, f in ((1.32, .458, '#ffffff'), (1.08, .464, GUL)): R.append(v.L.objekt('d', [cyl(0, -.08, r)] + [cyl(x * sk * .55, -.05 + (z - .03) * sk * .55, r) for x, z in dr] + [cyl(x * sk, -.03 + z * sk * .86, r) for x, z in dr] + [cyl(x * sk, -.03 + z * sk * .86, r - .02) for x, z in dr], [(0, 1 + (k + 1) % n, 1 + k) for k in range(n)] + [(1 + j * n + k, 1 + j * n + (k + 1) % n, 1 + (j + 1) * n + (k + 1) % n, 1 + (j + 1) * n + k) for j in range(2) for k in range(n)], f, BLANK))
    for o in R[-2:]:
        for p in o.data.polygons:
            if p.normal.y > 0: p.flip()
    R.append(v.sno([((-.2, -.05, .46), .13, (1.3, 1.3, .42)), ((-.05, .1, .47), .12, (1.3, 1, .4)), ((-.3, .1, .45), .09, (1, 1.3, .5))], 90)); return R

def trampoline(v):
    A, B, he = .90, .56, .62; bl = '#2f8bff'
    def p(a, k, h=0, m=(0, 0, 0)): y, z = math.sin(a) * B * k, h; return V((math.cos(a) * A * k, y * math.cos(he) - z * math.sin(he), y * math.sin(he) + z * math.cos(he) + .06))
    n = 28; R = []; an = [k / n * TAU for k in range(n)]; tv = [(1.09, -.02), (1.10, .045), (1.02, .085), (.92, .065), (.90, .0), (1.0, -.05)]
    R.append(v.flate(lambda q, j: p(an[q], *tv[j]), range(n), range(6), bl, BLANK, True, True))
    for q in range(8): a = (q + .5) / 8 * TAU; R.append(v.bane([p(a, k, h + .008) for k, h in ((1.10, .02), (1.03, .087), (.92, .067))], .013, '#ffffff', 4))  # sømmer
    duk = lambda k: -.09 * (1 - k / .70) ** 2 * 1.4
    R.append(v.flate(lambda q, j: p(an[q], [0, .25, .5, .66, .70, .705, .68, .4, 0][j], [duk(0), duk(.25), duk(.5), duk(.66), .0, -.02, -.03, duk(.4) - .03, duk(0) - .03][j]), range(0, n, 2), range(9), lambda q, j: '#6a5fc0' if j < 3 else '#544aa6' if j == 3 else GUL if j < 6 else '#3b3578', ring_u=True))
    st = [(math.sin(k * math.pi / 5) * .34 * (1 if k % 2 == 0 else .48), math.cos(k * math.pi / 5) * .34 * (1 if k % 2 == 0 else .48)) for k in range(10)]
    def ps(x, z, o=.012): a = math.atan2(z, x); k = math.hypot(x, z); return p(a, k, duk(k) + o)
    R.append(v.L.objekt('s', [ps(0, 0)] + [ps(x, z) for x, z in st], [(0, 1 + (k + 1) % 10, 1 + k) for k in range(10)], GUL))
    for q in range(18):  # fjærene
        a = (q + .5) / 18 * TAU; t = V((-math.sin(a), math.cos(a))); P = []
        for j in range(6): k = lerp(.70, .92, j / 5); w = p(a, k, .01); e = p(a + .001, k, .01) - w; P.append(w + e.normalized() * (.03 * (-1) ** j if 0 < j < 5 else 0))
        R.append(v.bane(P, .018, '#eef3fa', 3))
    ben = '#b9c6d8'
    for a in (3.75, 5.67, 2.45, .69): q = p(a, 1.0, -.03); R += [v.ror(q, (q.x * 1.06, q.y, -.47), .032, ben, 6, BLANK), v.kule((q.x * 1.06, q.y, -.47), .042, '#ff5a4a', 1, 6, (1.1, 1.1, .75))]
    for s in (-1, 1): x0, x1 = p(3.75, 1), p(2.45, 1); R.append(v.ror((-s * x0.x * 1.03, x0.y, -.4), (-s * x1.x * 1.03, x1.y, -.4), .025, ben, 5))
    return R

def fjaer(v):
    R = [];
    for s in (-1, 1): R += [v.drei([(0, s * .5), (.43, s * .5), (.47, s * .478), (.47, s * .41), (.43, s * .385), (0, s * .385)], '#e0342f', 20), v.drei([(.474, s * .462), (.474, s * .428)], '#fff1df', 20), v.drei([(0, s * .33), (.12, s * .335), (.13, s * .39)], '#8d99ad', 10)]
    n = 60; P = [];
    for q in range(n + 1): u = q / n; a = u * TAU * 3.75 + 2.6; r = .37 - .055 * math.sin(math.pi * u); P.append((math.cos(a) * r, math.sin(a) * r, lerp(-.355, .355, trinn(-.02, .06, u) * .08 + .84 * u + .08 * trinn(.94, 1.02, u))))
    R.append(v.bane(P, .062, '#cfdaea', 7, BLANK))
    R += [v.kule((x, y, .5), .035, GULL, seg=6, k=(1, 1, .5)) for x, y in ((-.3, -.2), (.3, -.2), (0, .33))]; return R

def hjul(v):
    R = []
    for s in (-1, 1):
        y = s * .30; foran = s < 0; R += [v.L.ring((0, y, 0), .42, .074, '#f7f3ea', n=24, k=6), v.L.ring((0, y, 0), .345, .03, '#ee3a4a', n=24, k=4, glod=BLANK)]
        m = 12 if foran else 8
        for q in range(m): a = (q + (0 if foran else .5)) / m * TAU; c = V((math.cos(a), 0, math.sin(a))); R.append(v.ror(c * .05 + V((0, y + s * .035, 0)), c * .335 + V((0, y, 0)), .015, '#e3eaf5', 3, BLANK))
        R.append(v.snu(v.drei([(0, .085), (.035, .083), (.055, .06), (.06, .03), (.095, .03), (.105, .015), (.105, -.03), (0, -.03)], '#ffffff', 14, BLANK), (0, y, 0), (math.pi / 2 if s < 0 else -math.pi / 2, 0, 0)))
        a = R[-1].data; v.L.mal(R[-1], '#2fb7a8', BLANK)
        R.append(v.snu(v.drei([(0, .11), (.03, .105), (.045, .08), (.045, .05)], GULL, 10), (0, y, 0), (math.pi / 2 if s < 0 else -math.pi / 2, 0, 0)))
    R += [v.ror((0, -.3, 0), (0, .3, 0), .045, '#aab6c8', 8, BLANK)]
    return R

def akebrett(v):
    ro = '#ec2f3a'; us = [-.98, -.95, -.5, .0, .36, .48, .58, .67, .75, .82, .88, .93, .97, .985]; ts = [-1, -.93, -.86, -.72, -.4, 0, .4, .72, .86, .93, 1]
    def p(u, t):
        b = .47 * (1 - .30 * max(0, (u - .4) / .6) ** 2.4); y = t * b; ve = trinn(.70, .97, abs(t)); fr = trinn(.42, 1.0, u); bak = trinn(-.9, -.98, u) * .06
        z = -.47 + .205 * ve * (1 - .3 * fr) + .385 * fr ** 1.7 + bak * (1 - ve); y *= 1 + .06 * ve; return (u, y, z)
    o = v.flate(p, us, ts, lambda u, t: '#ff5a5f' if abs(t) in (.93, 1) else ro, BLANK, tykk=.045); R = [o]
    for t in (-.38, 0, .38): R.append(v.bane([V(p(u, t)) + V((0, 0, .03)) for u in (-.85, -.4, .1, .45, .7, .85)], .028, '#ff6a6a', 4, BLANK))
    for s in (-1, 1): R += [v.boks((-.35, s * .492, -.335), (.30, .03, .065), '#7a1024', .02), v.boks((-.35, s * .47, -.33), (.24, .04, .04), '#4a0a1c', 0), v.kule((.80, s * .30, -.13), .038, '#7a1024', seg=6)]
    P = v.kurv([(.84, .27, -.14), (.93, .22, -.1), (.98, .05, -.04), (.90, -.2, -.06), (.78, -.34, -.09), (.5, -.5, -.2), (.22, -.525, -.29), (-.02, -.50, -.22), (-.16, -.42, -.17), (-.12, -.25, -.33), (.05, -.12, -.40)], 3)
    R.append(v.bane(P, .027, lambda u: GUL if int(u * 30) % 2 else '#fff0c0', 5)); R.append(v.kule((.05, -.12, -.40), .045, GUL, seg=6))
    R.append(v.sno([((-.75, .12, -.43), .15, (1.3, 1.4, .5)), ((-.6, .26, -.42), .12, (1.3, 1, .6)), ((-.86, -.12, -.42), .1, (1, 1.4, .6))], 100)); return R

def badekar(v):
    hv = '#fbfaf6'; n = 22; an = [k / n * TAU for k in range(n)]
    P = [(.0, -.36, 0), (.5, -.36, 0), (.66, -.31, 0), (.80, -.18, 0), (.88, .0, .3), (.92, .14, .8), (1.0, .155, 1), (1.02, .195, 1), (.99, .235, 1), (.93, .225, 1), (.885, .16, 1), (.82, .08, .5), (0, .08, 0)]
    def p(q, j):
        a = an[q]; k, z, l = P[j]; c, s = math.cos(a), math.sin(a); e = .72; x = math.copysign(abs(c) ** e, c) * (.96 if k > .85 else .96) * k; y = math.copysign(abs(s) ** e, s) * .47 * k
        return (x, y, z + l * .10 * trinn(-.35, -1, x))
    R = [v.flate(p, range(n), range(len(P)), lambda q, j: '#cfe9f7' if j > 10 else '#e9f1f6' if j < 2 else hv, BLANK, ring_u=True)]
    rnd = random.Random(8); sk = ['#ffffff', '#dff3ff', '#ffffff', '#ffe3f2', '#ecf8ff']
    for q, (x, y, z, r) in enumerate([(-.62, -.05, .28, .17), (-.36, -.16, .27, .17), (-.42, .14, .33, .18), (-.1, .02, .34, .20), (.12, -.2, .26, .15), (.17, .12, .31, .18), (.42, -.08, .25, .15), (-.2, -.24, .25, .12), (-.14, .06, .46, .11), (.55, .14, .22, .13), (.32, -.24, .23, .1), (-.55, -.24, .24, .11)]): R.append(v.kule((x, y, z - .02), r, sk[q % 5], BLANK, 7 if r < .16 else 8))
    R.append(v.kule((.0, -.44, .12), .06, '#dff3ff', BLANK, 6)); R.append(v.kule((.04, -.47, .03), .035, '#ffffff', BLANK, 6))
    for x in (-.66, .66):
        for s in (-1, 1): R += [v.bane(v.kurv([(x * .92, s * .22, -.28), (x * 1.06, s * .33, -.27), (x * 1.07, s * .37, -.38), (x * 1.0, s * .36, -.45)], 1), lambda u: lerp(.085, .05, u), GULL, 6), v.kule((x, s * .385, -.455), .075, GULL, seg=8, k=(1.1, 1, .6))] + [v.bar((x + d * .055, s * (.44 - .012 * abs(d)), -.465), .036, GULL) for d in (-1, 0, 1)]
    # krana
    R += [v.bane(v.kurv([(.86, 0, .16), (.86, 0, .40), (.80, 0, .47), (.70, 0, .46), (.66, 0, .38)], 3), .04, GULL, 7), v.ror((.86, -.17, .32), (.86, .17, .32), .03, GULL, 6)]
    for s in (-1, 1): R += [v.ror((.86, s * .17, .29), (.86, s * .17, .38), .035, GULL, 7), v.boks((.86, s * .17, .39), (.13, .035, .03), GULL, .012), v.boks((.86, s * .17, .39), (.035, .13, .03), GULL, .012)]
    # langkosten
    b = [v.bane([(0, 0, -.12), (0, 0, .2), (0, 0, .28)], .026, '#d08a4a', 6), v.boks((0, 0, .36), (.10, .09, .2), '#d08a4a', .04, seg=2), v.boks((-.075, 0, .36), (.07, .07, .16), '#fff3da', .015)]
    R += v.snu(b, (-.76, -.12, .2), (0, -.35, 0), .82); return R

def sofa(v):
    s1, s2, pi_ = '#e0962c', '#d5871f', '#b86a16'; R = [v.boks((0, .02, -.24), (1.84, .84, .24), s2, .05)]
    for x in (-.8, .8):
        for y in (-.32, .36): R.append(v.ror((x, y, -.33), (x * 1.04, y * 1.04, -.5), .062, '#8a4f28', 7, r1=.038))
    for s in (-1, 1): R.append(v.boks((s * .365, -.07, -.05), (.725, .80, .22), s1, .075, seg=3))
    kn = [(x, z) for x in (-.57, -.19, .19, .57) for z in (.33,)] + [(x, z) for x in (-.38, 0, .38) for z in (.17,)]
    def rygg(x, t):
        if abs(x) > .842: return (x, .30, .2)
        a = t; z = lerp(-.05, .5, min(1, a)) if a <= 1 else .5; bue = 1 - (abs(x) / .82) ** 4 * .16; d = sum(math.exp(-(((x - kx) / .085) ** 2 + ((lerp(-.05, .5, min(1, a)) - kz) / .075) ** 2)) for kx, kz in kn)
        prof = [(.22, .0), (.115, .1), (.10, .25), (.095, .42), (.10, .55), (.10, .7), (.12, .84), (.17, .95), (.27, 1.0), (.42, .97), (.47, .85), (.47, -.3)]
        y, h = prof[t]; return (x * .82 / .82, y + .075 * sum(math.exp(-(((x - kx) / .10) ** 2 + ((-.05 + .55 * h - kz) / .085) ** 2)) for kx, kz in kn) * (t < 8) - .02, (-.05 + .55 * h) * (bue if h > .5 else 1))
    xs = [-.845, -.84, -.80, -.70, -.57, -.475, -.38, -.285, -.19, -.095, 0, .095, .19, .285, .38, .475, .57, .70, .80, .84, .845]
    R.append(v.flate(rygg, xs, range(12), s1))
    R += [v.kule((x, .15, -.05 + (z + .05) * 1.0), .032, pi_, seg=6, k=(1, .6, 1)) for x, z in kn]
    for s in (-1, 1):  # armlener med rull
        R += [v.boks((s * .855, 0, -.08), (.22, .86, .42), s1, .05), v.snu(v.drei([(0, .465), (.10, .462), (.135, .445), (.148, .42), (.148, -.42), (.12, -.45), (0, -.45)], s1, 14), (s * .85, 0, .15), (math.pi / 2, 0, 0)), v.L.ring((s * .85, -.452, .15), .112, .014, pi_, n=14, k=4), v.kule((s * .85, -.466, .15), .03, GULL, seg=6, k=(1, .6, 1))]
    pu = v.flate(lambda a, b: (a * .19 * (1 + .1 * a * a * b * b), -.085 * ((1 - a * a) * (1 - b * b)) ** .6, b * .19 * (1 + .1 * a * a * b * b)), [-1, -.6, 0, .6, 1], [-1, -.6, 0, .6, 1], '#2fa866')
    for p in pu.data.polygons:  # åpne flater kan bli snudd feil vei
        if p.normal.y > 0: p.flip()
    pu3 = v.flate(lambda a, b: (a * .19 * (1 + .1 * a * a * b * b), .06 * (1 - a * a) * (1 - b * b), b * .19 * (1 + .1 * a * a * b * b)), [-1, 0, 1], [-1, 0, 1], '#2fa866')
    R += v.snu([pu, pu3, v.kule((0, -.085, 0), .025, GUL, seg=6)], (.46, -.10, .22), (-.28, .6, 0), 1.1); return R

def tv(v):
    tre = '#b8692f'; lt = v.far(tre); R = [v.L.mal(v.boks((0, .02, -.055), (.98, .74, .73), tre, .06, seg=2), tre, f=lambda co, c: [x * (1 + .2 * noise.noise(V((co.x * 2, co.y * 3, co.z * 14)))) for x in lt])]
    R.append(v.boks((0, -.345, -.055), (.88, .06, .62), '#fff0d2', .028, seg=1))
    n = 24
    def sk(a, k, y, ex=.5): c, s = math.cos(a), math.sin(a); return (-.115 + math.copysign(abs(c) ** ex, c) * .295 * k, y, -.05 + math.copysign(abs(s) ** ex, s) * .255 * k)
    an = [k / n * TAU for k in range(n)]
    R.append(v.flate(lambda a, j: sk(a, [1.0, .96, .90, .84][j], [-.37, -.405, -.40, -.37][j]), an, range(4), '#5b3a2c', ring_u=True))
    R.append(v.flate(lambda a, j: sk(a, [.9, .7, .4, 0][j], [-.372, -.395, -.41, -.415][j], .5 + .1 * j), an, range(4), lambda a, j: ['#38a9e6', '#5cc6f5', '#8fe0ff', '#b6efff'][j], 1.55, ring_u=True))
    R.append(v.snu(v.boks((0, 0, 0), (.035, .012, .15), '#f2fdff', .005, glod=2.0), (-.29, -.40, .07), (0, .5, 0)))
    R.append(v.snu(v.boks((0, 0, 0), (.03, .012, .07), '#f2fdff', .005, glod=2.0), (-.235, -.405, .10), (0, .5, 0)))
    for z in (.13, -.03): R += [v.snu(v.drei([(0, .06), (.05, .06), (.062, .045), (.068, 0)], '#e0342f' if z > 0 else '#2fb7a8', 12, BLANK), (.315, -.375, z), (math.pi / 2, 0, 0)), v.boks((.315, -.437, z + .025), (.016, .012, .05), '#fff', .0)]
    R += [v.boks((.315, -.378, -.16 - q * .045), (.15, .012, .02), '#8a4f28', 0) for q in range(4)]
    for x in (-.36, .36):
        for y in (-.24, .28): R.append(v.ror((x, y, -.40), (x * 1.12, y * 1.1, -.5), .042, '#7a4526', 7, r1=.026))
    R += [v.kule((0, 0, .31), .095, '#4a4468', 1.1, 10, (1.2, 1, .7))]
    for s, x, z in ((-1, -.34, .60), (1, .40, .585)): R += [v.ror((s * .03, 0, .35), (x, 0, z), .017, '#e3eaf5', 5, BLANK, r1=.011), v.kule((x, 0, z), .035, '#ff4a4a', BLANK, 7)]
    return R

def sekk(v):
    li = '#8a5cc8'; n = 20; P = [(0, -.5), (.32, -.5), (.44, -.43), (.485, -.28), (.475, -.08), (.41, .08), (.29, .20), (.165, .265), (.135, .30), (.17, .345), (.25, .42), (.29, .49), (.24, .485), (.12, .37), (0, .33)]; c = v.far(li)
    def f(a, j): return 1 + (.045 * math.sin(a * 3 + 1) + .03 * math.sin(a * 5 + j * .7)) * (1 if 1 < j < 6 else 0) + (.10 * math.sin(a * 6) if 5 <= j <= 9 else 0) * (.6 if j < 9 else 1) + (.13 * math.sin(a * 6) if j >= 10 else 0)
    o = v.drei([(r, z, [k * lerp(.72, 1.1, (z + .5)) for k in c]) for r, z in P], li, n, f=f); R = [o]; t = v.tre_(o)
    R += [v.L.ring((0, 0, .285), .175, .034, TAU_, akse='Z', n=16, k=5), v.L.ring((0, 0, .325), .165, .03, TAU_, akse='Z', n=16, k=5)]
    R += [v.bane(v.kurv([(.10, -.17, .30), (.16, -.27, .24), (.2, -.36, .12), (.17, -.44, .0)], 3), .026, TAU_, 5), v.bane(v.kurv([(.06, -.18, .30), (.03, -.28, .22), (.05, -.36, .13)], 3), .026, TAU_, 5), v.kule((.09, -.2, .30), .05, TAU_, seg=6), v.kule((.17, -.44, -.01), .04, TAU_, seg=6), v.kule((.05, -.365, .12), .04, TAU_, seg=6)]
    # rift i stoffet med to øyne inni
    m = 14; rift = [(-.115 + math.cos(k / m * TAU) * .265, -.09 + math.sin(k / m * TAU) * .125 * (1 + .12 * (-1) ** k)) for k in range(m)]
    R += v.lapp(t, rift, '#2a1c4a', .006)
    R.append(v.bane([v.paa(t, x, z, .008) for x, z in rift], .022, '#a77ae0', 5, lukk=True))
    for x in (-.215, -.02): q = v.paa(t, x, -.09, .012); R += [v.kule(q, .075, '#ffea66', 2.0, 10, (1, .4, 1.05)), v.kule(q + V((.014, -.028, -.004)), .036, '#171226', 1, 7, (.75, .4, 1.25)), v.kule(q + V((-.012, -.045, .03)), .013, '#ffffff', 1.6, 4)]
    R += v.lapp(t, [(.17, -.12), (.36, -.09), (.385, -.28), (.19, -.31)], '#ff8a3c', .014, traad='#fff2dc'); R += v.lapp(t, [(-.30, -.45), (-.09, -.46), (-.08, -.29), (-.28, -.27)], '#3fbfa8', .014, traad='#fff2dc')
    return R

def laken(v):
    ma = -.30; R = [v.bane([(ma, .12, -.72), (ma, .12, 0), (ma + .02, .12, .97)], .038, '#d08a4a', 7), v.kule((ma + .02, .12, .97), .042, '#e0342f', seg=8)]
    st = '#edc98a'
    R += [v.drei([(0, -.66), (.055, -.62), (.085, -.70), (.155, -.82), (.21, -1.0), (0, -.98)], st, 14, f=lambda a, j: 1 + (.10 * math.cos(a * 7) if j > 2 else 0)), v.drei([(.085, -.67), (.105, -.685), (.108, -.72), (.098, -.735)], '#e0342f', 12), v.drei([(.14, -.775), (.158, -.785), (.165, -.815), (.155, -.83)], '#e0342f', 12)]
    v.snu(R[2:], (ma, .12, 0), (0, 0, 0), (1.05, 1.05, 1))
    R += [v.ror((-.47, .06, .80), (.49, -.06, .80), .027, '#b9743c', 6), v.ror((-.47, .06, -.40), (.49, -.06, -.40), .027, '#b9743c', 6)]
    R += [v.kule((x, y, z), .04, '#e0342f', seg=6) for x, y in ((-.47, .06), (.49, -.06)) for z in (.80, -.40)]
    kn = [.12, .30, .48, .66, .84]; e = .012; br = .075; us = [0]
    for k in kn: us += [k - br / 2 - e, k - br / 2, k + br / 2, k + br / 2 + e]
    us += [1]; blaa = lambda u: any(abs(u - k) < br / 2 + e / 2 for k in kn); vs = [0, .06, .18, .34, .5, .66, .82, .94, 1]
    def p(u, t):
        b = math.sin(math.pi * t) ** .75; y0 = lerp(.05, -.06, u); x = lerp(-.44, .42, u) + b * (.02 + .10 * u) + (.012 * math.sin(t * 9 + u * 5)); return (x + .0, y0 - .02 - b * (.36 * (.30 + .7 * math.sin(math.pi * min(1, .12 + u * .80)))) + .014 * math.sin(u * 26) * (1 - b), lerp(-.41, .82, t) + (.03 * math.sin(u * 5 * math.pi) ** 2) * (-1 if t > .9 else 1 if t < .1 else 0))
    R.append(v.flate(p, us, vs, lambda u, t: '#3f86e8' if blaa(u) else '#fdf8ee', tykk=.022))
    for q, u in enumerate((.04, .5, .96)):
        for z in (.80, -.40): x = lerp(-.44, .42, u); y = lerp(.055, -.055, u); g = [v.boks((0, d * .035, .0), (.05, .035, .17), ['#ff5a4a', GUL, '#35b46a'][q], .01, (d * -.12, 0, 0)) for d in (-1, 1)] + [v.boks((0, 0, .025), (.056, .1, .022), '#dfe7f2', 0)]; R += v.snu(g, (x, y - .01, z + (.01 if z > 0 else -.0)))
    return R

# ================================================================ rekvisittene
def sete(v):
    ro, mo = '#e0342f', '#b8242c'; R = []
    # brusklasse opp ned: hjørnestolper og sprosser
    for x in (-.45, .45):
        for y in (-.40, .40): R.append(v.boks((x, y, -.29), (.09, .09, .42), ro, .02))
    for z in (-.46, -.31, -.15):
        for y in (-.415, .415): R.append(v.boks((0, y, z), (.9, .05, .085), ro if z != -.31 else '#f04a42', .018))
        for x in (-.465, .465): R.append(v.boks((x, 0, z), (.05, .82, .085), ro if z != -.31 else '#f04a42', .018))
    for x in (-.15, .15): R.append(v.boks((x, -.415, -.3), (.07, .045, .34), ro, .015))
    R += [v.boks((0, 0, -.12), (.94, .86, .05), mo, .015), v.boks((0, .06, -.34), (.8, .66, .1), '#7a1a2a', 0)]
    # pute med knapp, og ryggplanker
    R += [v.boks((0, -.03, -.045), (.84, .76, .15), '#3f86e8', .065, seg=3)] + [v.bane(v.kurv([(-.42, -.41, -.045), (0, -.425, -.05), (.42, -.41, -.045)], 3), .016, '#fff2dc', 4)] + [v.kule((x, -.415, -.045), .03, '#fff2dc', seg=6, k=(1, .4, 1)) for x in (-.25, 0, .25)]
    for q, x in enumerate((-.34, -.115, .115, .34)): R.append(v.boks((x, .405, .14), (.21, .055, [.56, .66, .62, .54][q]), ['#c98548', '#b9743c', '#d2925a', '#bd7a42'][q], .02))
    R += [v.boks((0, .37, .22), (.90, .035, .09), '#8a5530', .012)] + [v.kule((x, .35, .22), .022, GULL, seg=6) for x in (-.34, -.115, .115, .34)]
    for s in (-1, 1): R += [v.boks((s * .465, .05, .07), (.06, .66, .07), '#c98548', .02), v.boks((s * .465, -.22, -.03), (.055, .07, .18), '#b9743c', .015), v.L.ring((s * .465, -.27, .07), .045, .016, GULL, n=10, k=4)]
    # tausele med messingspenne
    for s in (-1, 1): R.append(v.bane(v.kurv([(s * .465, -.30, .06), (s * .36, -.42, .02), (s * .2, -.465, -.0), (s * .06, -.475, .0)], 4), lambda u: .030 + .004 * math.sin(u * 60), lambda u: TAU_ if int(u * 12) % 2 else '#c89a5e', 6))
    R += [v.boks((0, -.478, .0), (.15, .035, .12), GULL, .02), v.boks((0, -.495, .0), (.08, .02, .055), '#8a5a1a', 0)]
    return R

def rampe(v):
    R = []; n = 12
    for q in range(n): R.append(v.boks(((q + .5) * 3 / n, 0, -.05), (3 / n - .012, 1.34, .1), '#e0342f' if q % 2 == 0 else '#fff6ea', .014))
    for s in (-1, 1):
        R += [v.boks((1.5, s * .735, -.045), (3, .13, .27), '#c98548', 0), v.boks((1.5, s * .735, .10), (3, .15, .035), '#e0342f', 0), v.boks((1.5, s * .45, -.16), (3, .12, .13), '#8a5530', 0)]
        R += [v.kule((x, s * .802, -.045), .04, GULL, seg=8, k=(1, .55, 1)) for x in (.25, .75, 1.25, 1.75, 2.25, 2.75)] + [v.bar((x, s * .60, .002), .028, GULL, 1, (1, 1, .5)) for x in [(q + .5) * 3 / n for q in range(0, n, 2)]]
        R += [v.ror((1.5, s * .735, .11), (1.5, s * .735, .22), .035, '#8a5530', 6), v.drei([(.075, .22), (.085, .24), (.085, .26), (0, .26)], GULL, 10), v.kule((0, 0, .335), .075, '#ffd27a', 2.6, 8, (1, 1, 1.15)), v.drei([(.10, .40), (.06, .45), (0, .47)], '#e0342f', 10)]; v.snu(R[-3:], (1.5, s * .735, 0))
        rnd = random.Random(4 + s); kl = [((x, s * (.74 + rnd.uniform(-.02, .02)), .125), rnd.uniform(.07, .1), (1.7, .9, .55)) for x in (.12, .3, .47, .62, 2.3, 2.45, 2.62, 2.8, 2.92) if rnd.random() < .85]; R.append(v.sno(kl, 200, .025))
        R.append(v.sno([((.9, s * .56, .01), .09, (1.6, 1, .45)), ((1.05, s * .60, .01), .08, (1.4, 1, .5))], 60)); R.append(v.sno([((2.1, s * .60, .01), .08, (1.6, .9, .45)), ((1.95, s * .62, .01), .06, (1.4, 1, .5))], 50))
    for x in (.5, 2.5): R.append(v.boks((x, 0, -.27), (.14, 1.56, .12), '#a5622f', .02))
    return R

def haug(v, F):
    R = []; L = v.L; rnd = random.Random(21)
    def kopi(navn, tri, p, r=(0, 0, 0), k=1.0):  # forenklet kopi av en del
        o0 = F[navn]; o = o0.copy(); o.data = o0.data.copy(); bpy.context.scene.collection.objects.link(o); o.hide_render = False
        bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.002); bm.to_mesh(o.data); bm.free()
        t = sum(len(q.vertices) - 2 for q in o.data.polygons); L.endre(o, ('DECIMATE', dict(ratio=min(1, tri / t), use_collapse_triangulate=True))); R.append(v.snu(o, p, r, k))
    hoyde = lambda x, y: 2.55 * max(0, 1 - (abs(x) / 4.45) ** 2.4) ** .8 * max(0, 1 - (abs(y - .25) / 1.95) ** 2.4) ** .8
    def foran(x, z): return next((y for y in np.linspace(-1.7, .25, 40) if hoyde(x, y) >= z), .25)  # hvor forsiden av haugen er i høyden z
    # kjernen: mørk haug med snø der det er flatt. Nesten alt av den er dekket av skrot
    ho, sn = v.far('#5f4c86'), v.far(SNO); xs = list(np.linspace(-4.4, 4.4, 17)); ys = list(np.linspace(-1.7, 2.0, 9))
    g = lambda x, y: (x, y, max(-.05, hoyde(x, y) * .97 + .22 * noise.noise(V((x * 1.1, y * 1.3, 7))) * (hoyde(x, y) > .1)))
    R.append(v.flate(g, xs, ys, lambda x, y: [lerp(a, b, trinn(1.7, 2.3, g(x, y)[2]) + (y > .6) * .5 * (g(x, y)[2] < 1.7)) for a, b in zip(ho, sn)]))
    def eske(p, m, f, r=(0, 0, 0), baand=None, fas=.03): R.append(v.boks(p, m, f, fas, r)); baand and R.append(v.boks(p, (m[0] * .22, m[1] * 1.02, m[2] * 1.02), baand, 0, r))
    # fyll: esker, bøker og planker i alle farger, tett i tett langs hele forsiden
    ff = ['#d99b62', '#e0457a', '#3f9bff', '#c9905a', '#2fb7a8', '#e6c497', '#ff8a3c', '#8a6fe0', '#1f9a63', '#f0d2a6', '#d8353f']; q = 0; sn_ = []
    for z in (.25, .8, 1.35, 1.9, 2.35):
        x = -4.3 + rnd.random() * .4
        while x < 4.2:
            if hoyde(x, .25) > z - .15: m = (rnd.uniform(.55, .95), rnd.uniform(.5, .7), rnd.uniform(.3, .62)); eske((x, foran(x, z) + .14, z), m, ff[q % 11], (rnd.uniform(-.25, .25), rnd.uniform(-.5, .5), rnd.uniform(-.5, .5)), fas=0)
            if hoyde(x, .25) > z - .15 and q % 3 == 0: sn_.append(((x, foran(x, z) + .12, z + m[2] * .5), .17, (1.6, 1.15, .42)))
            q += 1; x += rnd.uniform(.62, .85)
    def dekk(x, z, r=(0, 0, 0), k=.85, f='#5d5780', y=None): R.extend(v.snu([v.L.ring((0, 0, 0), .42, .17, f, n=12, k=5), v.L.ring((0, 0, 0), .27, .05, '#d5deea', n=10, k=3), v.snu(v.drei([(.25, 0), (.08, .06), (0, .08)], '#e0342f', 8), (0, 0, 0), (math.pi / 2, 0, 0))], (0, 0, 0), (0, 0, 0))); v.snu(R[-3:], (x, foran(x, z) - .22 if y is None else y, z), r, k)
    def lite_hjul(R_, p, r, n=16): R_ += [v.L.ring(p, r, r * .16, '#f7f3ea', n=n, k=5), v.L.ring(p, r * .82, r * .07, '#ee3a4a', n=n, k=3)] + [v.ror((p[0] + math.cos(a) * r * .8, p[1], p[2] + math.sin(a) * r * .8), (p[0] - math.cos(a) * r * .8, p[1], p[2] - math.sin(a) * r * .8), r * .04, '#eef3fa', 3) for a in (0, .785, 1.571, 2.356)] + [v.bar((p[0], p[1] - .03, p[2]), r * .2, '#2fb7a8')]
    def gryte(x, z, f, r, k=1): R.extend(v.snu([v.drei([(0, -.25), (.36, -.24), (.4, .2), (.43, .22), (.38, .22), (.34, .0), (0, .0)], f, 14, BLANK), v.L.ring((.44, 0, .1), .09, .03, '#5d5780', n=7, k=3), v.L.ring((-.44, 0, .1), .09, .03, '#5d5780', n=7, k=3)], (x, foran(x, z) - .25, z), r, k))
    def ved(navn, tri, x, z, r=(0, 0, 0), k=1, inn=.12): kopi(navn, tri, (x, foran(x, z) - inn, z), r, k)
    # nederst
    R.extend(v.snu([v.drei([(.46, -.5), (.46, -.24), (.5, -.2), (.46, -.16), (.46, .1), (.5, .14), (.46, .18), (.44, .3), (.40, .34)], '#2f86ea', 14, BLANK), v.drei([(.43, .32), (.43, .45), (0, .46)], '#4d4868', 14, 1.1), v.sno([((-.12, 0, .47), .2, (1.5, 1.3, .4))], 40, .05)], (-3.75, foran(-3.75, .62) - .12, .62), (.05, -.16, .25), 1.15)); ved('sofa', 390, -2.05, .62, (.06, -.10, .10), 1.15, .3); ved('isopor', 220, -.35, .46, (0, .08, -.12), .95, .25); ved('tv', 320, .78, .60, (-.05, .12, -.1), 1.15, .2)
    dekk(1.85, .45, (0, 0, -.25), .85, y=-1.85); hj = []; lite_hjul(hj, (0, 0, 0), .52); R.extend(v.snu(hj, (2.85, -1.72, .58), (-.16, 0, .15))); eske((3.75, -1.2, .36), (.72, .7, .66), '#1f9a63', (0, .06, .3), GULL); gryte(-1.0, .24, '#ff8a3c', (1.0, .5, 0), .7)
    eske((4.2, -.55, .95), (.6, .6, .5), '#3f9bff', (.1, .25, -.2), fas=0)
    # midten
    dekk(-3.55, 1.5, (-.2, 0, .3), .78, y=-.62); gryte(-2.75, 1.55, '#2fb7a8', (.45, -.45, 0), .8); ved('sekk', 300, -1.72, 1.62, (0, -.12, .1), .95, .15); ved('badekar', 560, .35, 1.52, (.08, .10, .06), 1.2, .05); ved('badeand', 340, .38, 2.32, (0, -.06, .1), 1.02, .2)
    ved('akebrett', 240, 2.75, 1.50, (.45, -.25, -.12), 1.0, .3); eske((1.75, foran(1.75, 1.35) - .2, 1.28), (.62, .6, .5), '#8a4bc4', (0, .3, .2), GUL); gryte(3.75, 1.15, '#eef3fa', (.9, -.4, .4), .72)
    # øverst
    ved('juletre', 420, -2.45, 2.55, (.05, -.38, .2), .92, -.1); ved('fjaer', 340, -1.05, 2.72, (.1, .22, 0), .95, .1); kopi('madrass', 260, (-.15, .75, 2.1), (-.25, .62, .1), .88)
    st = [v.boks((s * .26, 0, 0), (.09, .1, 2.6), '#f0b06a', 0) for s in (-1, 1)] + [v.boks((0, 0, z), (.5, .06, .08), '#d2844a', 0) for z in np.linspace(-1.1, 1.1, 7)]; R.extend(v.snu(st, (-3.2, .25, 1.75), (-.2, -.62, .1)))
    s_ = [v.boks((0, 0, 0), (.75, .7, .09), '#3f9bff', .03)] + [v.ror((x * .3, y * .28, 0), (x * .34, y * .32, .72), .05, '#2f7fd8', 5) for x in (-1, 1) for y in (-1, 1)] + [v.boks((x, .32, -.4), (.09, .07, .8), '#2f7fd8', 0) for x in (-.32, .32)] + [v.boks((0, .32, z), (.62, .05, .14), '#3f9bff', 0) for z in (-.68, -.4)]; R.extend(v.snu(s_, (1.55, -.1, 2.72), (.35, .42, .5), .95))
    R.extend(v.snu([v.bane([(0, 0, -.9), (0, 0, .5)], .045, GULL, 6), v.drei([(.46, .25), (.25, .78), (.22, .78), (.42, .27)], '#ffcf8a', 14, 1.45), v.drei([(.475, .24), (.465, .32)], '#e0342f', 14), v.bar((0, 0, .42), .14, '#fff0c0', 2.6)], (-.25, .1, 2.72), (.1, -.12, 0), .9))
    vg = [v.flate(lambda a, t: (math.cos(a) * .55 * math.sin(t), math.sin(a) * .33 * math.sin(t), -.42 * math.cos(t)), [k / 12 * TAU for k in range(12)], [0, .5, 1.0, math.pi / 2], '#7d62d8', ring_u=True, tykk=.03), v.flate(lambda a, t: (-.02 - .54 * math.cos(a), -.34 * math.cos(t), .5 * math.sin(a) * math.sin(t)), [0, .45, .9, 1.35], np.linspace(0, math.pi, 7), '#b49cff', tykk=.03), v.bane(v.kurv([(.45, 0, 0), (.75, 0, .2), (.88, 0, .3)], 2), .035, '#eef3fa', 5)]
    for x in (-.32, .32): lite_hjul(vg, (x, -.27, -.55), .2, 12); vg.append(v.ror((x, -.2, -.55), (-x * .3, -.1, -.3), .03, '#eef3fa', 4))
    R.extend(v.snu(vg, (2.75, -.25, 2.45), (.05, .16, -.15), 1.0))
    # litt snø på det som stikker opp, og en kant nederst
    for kl, tr in (([((-.9, .45, 2.75), .36, (1.6, 1.1, .4))], 60), ([((.75, .45, 2.5), .5, (1.6, 1.2, .6))], 60), ([((2.4, .6, 2.05), .42, (1.7, 1.2, .4))], 60), ([((-2.35, -1.25, 1.33), .15, (2, .8, .5)), ((-1.9, -1.22, 1.33), .13, (1.8, .8, .5))], 60), ([((-3.8, -.6, 1.24), .2, (1.5, 1.2, .4))], 40), ([((3.75, -1.2, .72), .2, (1.4, 1.3, .4))], 40), ([((-3.5, -.62, 1.92), .16, (1.5, .8, .5))], 40), ([(((k - 8.5) * .52, -1.85 + .22 * (abs(k - 8.5) / 8.5) ** 2 + .06 * math.sin(k * 2.1), .0), .24 + .06 * math.sin(k * 3.3), (1.5, .75, .5)) for k in range(18)], 300)): R.append(v.sno(kl, tr, .06))
    R += [v.sno([k_], 20, .06) for k_ in sn_]
    # lyslenke
    P = v.kurv([(-4.2, -.85, 1.1), (-3.3, -1.35, 1.22), (-2.6, -1.35, 1.72), (-1.7, -1.75, 1.2), (-.8, -1.55, 1.72), (.3, -2.0, 1.15), (1.35, -1.85, 1.72), (2.1, -1.75, 1.12), (3.0, -1.5, 1.62), (4.2, -1.1, 1.0)], 4); R.append(v.bane(P, .024, '#2f8a5c', 3))
    for q, p in enumerate(P[1:-1:2]): R.append(v.bar(p + V((0, -.03, -.09)), .095, ['#ff4a4a', '#ffd257', '#4ab0ff', '#5ae08a', '#ff7ad0'][q % 5], 2.1, (1, 1, 1.35)))
    return R

DELER = dict(juletre=juletre, ballong=ballong, madrass=madrass, isopor=isopor, badeand=badeand, tonne=tonne, trampoline=trampoline, fjaer=fjaer, hjul=hjul, akebrett=akebrett, badekar=badekar, sofa=sofa, tv=tv, sekk=sekk, laken=laken, sete=sete, rampe=rampe)
def deler_b(L):
    v = Verksted(L); ut = []; F = {}; bare = [b for b in os.environ.get('SKROT_BARE', '').split(',') if b]
    skjult = [o for o in bpy.data.objects if not o.hide_render]
    for o in skjult: o.hide_render = True
    for navn, lag in DELER.items():
        if bare and navn not in bare and 'haug' not in bare: continue
        o = v.ferdig(lag(v), navn, .6 if navn == 'rampe' else .4); F[navn] = o
        if not bare or navn in bare: ut.append(o)
    if not bare or 'haug' in bare: ut.append(v.ferdig(haug(v, F), 'haug', .9, .9, 62))
    for o in skjult: o.hide_render = False
    for o in ut: o.hide_render = False
    return ut
