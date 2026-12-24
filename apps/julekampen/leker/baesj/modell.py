"""Dyrene, utedoen og bæsjen til «Hvem har størst bæsj?». Blender har z opp. Dyrene ser mot +x, og det som vender mot spillets +z, er -y her.
Hvert dyr er ett objekt: klumper smeltes til én hud, fargene skjæres skarpt langs kantene, og ansiktet legges utenpå.
BAESJ_BARE=elefant,ku bygger bare noen på nytt (resten hentes fra .gen/baesj-lager), så fila alltid er hel. BAESJ_BILDE=<mappe> tegner prøvebilder (BAESJ_HVA=ark,portrett,ting)."""
import bpy, bmesh, math, os, random, numpy as np
from mathutils import Vector as V, Matrix as M4, Euler, noise
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree
GULL, SVART, TANN, SNO, MORK = '#ffc93c', '#171226', '#fff4dc', '#f4f8ff', '#33202a'
DYR = 'elefant blaahval flodhest neshorn panda ku hest sau gaas hone pingvin vombat dovendyr mus bjorn sjiraff papegoyefisk'.split()
TING = 'do dor planke rull gullrull ruke kule perle terning klatt polse sprut krill sand'.split()
LAGER = '.gen/baesj-lager'; L = None; TAU = math.tau

# ---------------------------------------------------------------- verktøy
def lerp(a, b, u): return a + (b - a) * u
def trinn(a, b, x): x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x)
def bland(a, b, u): return [x + (y - x) * u for x, y in zip(a, b)]
def lin(h): return L.lin(h) if isinstance(h, str) else h
def kurv(P, m=5):  # myk kurve gjennom punktene
    P = [V(p) for p in P]; ut = []
    for i in range(len(P) - 1):
        a, b, c, d = P[max(0, i - 1)], P[i], P[i + 1], P[min(len(P) - 1, i + 2)]
        for k in range(m): f = k / m; ut.append(b + (c - a) * (.5 * f) + (a * 2 - b * 5 + c * 4 - d) * (.5 * f * f) + (b * 3 - c * 3 + d - a) * (.5 * f ** 3))
    return ut + [P[-1]]
def egg(p, r, rot=(0, 0, 0)): return L.klump(p, r, rot)
def rekke(P, R, tett=.42, m=9):  # kuler på en snor: smeltes til et bein, en hals eller en snabel
    Q = kurv(P, m); ut = []; sist = None
    for i, p in enumerate(Q):
        u = i / m; j = min(len(R) - 2, int(u)); r = lerp(R[j], R[j + 1], u - j)
        if sist is None or (p - sist).length > r * tett or i == len(Q) - 1: ut.append(egg(p, r)); sist = p
    return ut
SP = M4.Diagonal((1, -1, 1, 1))
def par(*Ms): return [q for M in Ms for q in (M, SP @ M @ SP)]  # samme klump på begge sider
def begge(Ms): return par(*Ms)
def stoff(bunn, topp=None, z0=0, z1=1, stoy=.09, frek=9):  # filt: mørkere nede, lysere oppe og litt ujevn
    a, b = lin(bunn), lin(topp or bunn); return lambda p: [x * (1 + stoy * noise.noise(p * frek)) for x in bland(a, b, trinn(z0, z1, p.z))]
def flytt(o, p=(0, 0, 0), rot=(0, 0, 0), s=1): o.data.transform(M4.LocRotScale(V(p), Euler(rot), V((s, s, s)) if not hasattr(s, '__len__') else V(s))); return o
def treet(o): return BVHTree.FromPolygons([v.co.copy() for v in o.data.vertices], [tuple(p.vertices) for p in o.data.polygons])
def skjaer(Vl, Fl, tag, f, nr):  # deler trekantene langs f = 0, så fargekanten blir skarp. Inni er f < 0
    d = [f(v) for v in Vl]; kant = {}; ny = []
    def kryss(a, b):  # a er inni og b utenfor
        if (a, b) not in kant:
            p, q = Vl[a], Vl[b]; lo, hi = 0., 1.
            for _ in range(9):
                mi = (lo + hi) / 2
                if f(p.lerp(q, mi)) < 0: lo = mi
                else: hi = mi
            x = p.lerp(q, min(.94, max(.06, lo))); Vl.extend((x, x.copy())); tag.extend((nr, tag[b])); kant[a, b] = len(Vl) - 2
        return kant[a, b]
    for t in Fl:
        inn = [d[i] < 0 for i in t]; n = sum(inn)
        if n in (0, 3): ny.append(t); continue
        k = inn.index(n == 1); a, b, c = t[k], t[(k + 1) % 3], t[(k + 2) % 3]
        if n == 1: p, q = kryss(a, b), kryss(a, c); ny += [(a, p, q), (p + 1, b, c), (p + 1, c, q + 1)]
        else: p, q = kryss(b, a), kryss(c, a); ny += [(a, p + 1, q + 1), (p, b, c), (p, c, q)]
    for i, x in enumerate(d):
        if x < 0: tag[i] = nr
    return ny
def hud(Ms, tri, farge, soner=(), vox=.04, glatt=6, faktor=.55, pels=0, frek=12, form=None, flat=True, ekstra=(), glod=1, fin=.07, tust=1, runder=2):
    """Smelter klumpene til én hud, tynner den ut og låner normalene fra den fine utgaven, så få trekanter likevel ser runde ut. Gir (objekt, tre).
    soner: [(f, farge)] der f < 0 er inni. fin: lengste kant langs fargekantene. tust: under 1 drar pelsen ut i loddrette tuster."""
    o = L.klumper(Ms, 16, 11) if Ms else None; o = L.slaa([*([o] if o else []), *ekstra], 'm'); L.endre(o, ('REMESH', dict(mode='VOXEL', voxel_size=vox)), ('SMOOTH', dict(factor=faktor, iterations=glatt))); m = o.data
    if pels:
        N = [v.normal.copy() for v in m.vertices]
        for v, n in zip(m.vertices, N): q = V((v.co.x, v.co.y, v.co.z * tust)) * frek; v.co += n * pels * (noise.noise(q) + .5 * noise.noise(q * 2.3))
    if form:
        N = [v.normal.copy() for v in m.vertices]
        for v, n in zip(m.vertices, N): v.co = form(v.co, n)
    if flat:
        for v in m.vertices:
            if v.co.z < 0: v.co.z = 0
    m.update(); fi = [(v.co.copy(), v.normal.copy()) for v in m.vertices]; kd = KDTree(len(fi)); [kd.insert(p, i) for i, (p, _) in enumerate(fi)]; kd.balance(); tre = treet(o)
    n = sum(len(p.vertices) - 2 for p in m.polygons); L.endre(o, ('DECIMATE', dict(ratio=min(1, tri / max(1, n)), use_collapse_triangulate=True))); m = o.data
    Vl = [v.co.copy() for v in m.vertices]; Fl = [(p.vertices[0], p.vertices[k], p.vertices[k + 1]) for p in m.polygons for k in range(1, len(p.vertices) - 1)]; fn = [farge if callable(farge) else stoff(farge)]
    for f, c in soner: Fl = finere(Vl, Fl, f, tre, fin, runder)
    tag = [0] * len(Vl)
    for f, c in soner: fn.append(c if callable(c) else stoff(c)); Fl = skjaer(Vl, Fl, tag, f, len(fn) - 1)
    L.D.objects.remove(o); q = L.objekt('hud', Vl, Fl, '#ffffff', glod); a = np.array([(*fn[t](p)[:3], 1 - (glod - 1) / 3) for p, t in zip(Vl, tag)], np.float32); q.data.color_attributes['Col'].data.foreach_set('color', a.ravel())
    q.data.normals_split_custom_set_from_vertices([sum((fi[i][1] for _, i, _ in kd.find_n(p, 3)), V()).normalized() for p in Vl]); return q, tre
def snor(P, r, farge, n=5, m=4, glod=1, spiss=.12, s=1):  # et mykt rør med avrundede ender: munn, bryn, folder og haler
    P = kurv(P, m) if m else [V(p) for p in P]; N = len(P); f = lambda u: (max(.04, 1 - max(0, u - 1 + spiss) ** 2 / spiss ** 2) ** .5) * (max(.04, 1 - max(0, spiss - u) ** 2 / spiss ** 2) ** .5)
    return L.snor(P, [(r(i / (N - 1)) if callable(r) else r) * f(i / (N - 1)) for i in range(N)], farge, n, glod)
def paa(tre, c, d, ut=0):  # punktet på huden når vi ser fra c i retning d, og normalen der
    d = V(d).normalized(); h = tre.ray_cast(V(c) + d * 4, -d, 8); return (h[0] + h[1] * ut, h[1]) if h[0] else (V(c), d)
def ret(yaw, pitch=0, s=1): return V((math.cos(yaw) * math.cos(pitch), s * math.sin(yaw) * math.cos(pitch), math.sin(pitch)))
def farger(o, F, glod=1): q = np.array([(*c[:3], 1 - (glod - 1) / 3) for c in F], np.float32); o.data.color_attributes['Col'].data.foreach_set('color', q.ravel()); return o
def oye(c, r, b, iris='#8a5a2c', lokk=.25, lokkf='#999999', s=1, skjev=0, pup=.52, ir=.86, hoy=1.14, n=13, under=None, klem=False):
    """Øyet er en blank kule der pupill, iris og hvitt er ringer rundt blikket. lokk: 0 vidåpent, 1 lukket. skjev: over 0 er sint, under 0 er bekymret. klem: knepet igjen."""
    c = V(c); w = V(b).normalized(); u = V((0, 0, 1)).cross(w).normalized(); v = w.cross(u); ve, fa, fg = [], [], []; I = lin(iris); D = []
    def ringer(ths, f):
        i0 = len(ve)
        for th in ths:
            for k in range(n): a = k / n * TAU; ve.append(c + (u * (math.cos(a) * math.sin(th)) + v * (math.sin(a) * math.sin(th) * hoy) + w * math.cos(th)) * r); fg.append(f(th, math.sin(a)))
        for j in range(len(ths) - 1): fa.extend((i0 + j * n + k, i0 + (j + 1) * n + k, i0 + (j + 1) * n + (k + 1) % n, i0 + j * n + (k + 1) % n) for k in range(n))
        return i0
    if not klem:
        i0 = ringer([.22, pup], lambda th, h: lin('#0d0914')); fa.append(tuple(range(i0, i0 + n)))
        ringer([pup, (pup + ir) / 2, ir], lambda th, h: [x * (1.15 - .75 * h) * (1.1 if th < ir - .01 else .55) for x in I]); hv = lin('#fbf6ec'); ringer([ir, 1.25, 1.75], lambda th, h: hv)
        D = [farger(L.objekt('oye', ve, fa, '#fff'), fg, 1.12)]; op = v * .50 - u * .42; g1, g2 = (w * .86 + op).normalized(), (w * .9 - op * .62).normalized(); D += [glimt(c + g1 * r * 1.05, g1, r * .21), glimt(c + g2 * r * 1.04, g2, r * .11, 1.35)]
    def lokket(akse, th1, f, br=1.09, q=11, m=4):
        a1 = akse.orthogonal().normalized(); a2 = akse.cross(a1); ve, fa = [], []
        for j in range(m + 1): th = min(j, m - 1) / (m - 1) * th1; R = r * (br if j < m else .97); ve += [(lambda d: c + d * R + v * (d.dot(v) * R * (hoy - 1)))((a1 * math.cos(k / q * TAU) + a2 * math.sin(k / q * TAU)) * math.sin(max(.02, th)) + akse * math.cos(th)) for k in range(q)]
        fa = [(j * q + k, (j + 1) * q + k, (j + 1) * q + (k + 1) % q, j * q + (k + 1) % q) for j in range(m) for k in range(q)]; g = lin(f); o = L.objekt('lokk', ve, fa, '#fff'); return farger(o, [[x * (.72 if i >= (m - 1) * q else 1) for x in g] for i in range(len(ve))])
    if klem:  # ett kast med hele ansiktet: > eller <
        P = lambda A, E: c + (w * (math.cos(E) * math.cos(A)) + u * (s * math.sin(A) * math.cos(E)) + v * (math.sin(E) * hoy)) * r * 1.10
        return [lokket(w, 1.7, lokkf, m=5), snor([P(.80, .42), P(.15, .16), P(-.50, .0)], r * .10, MORK, 5, 3), snor([P(.80, -.44), P(.15, -.17), P(-.50, .0)], r * .10, MORK, 5, 3)]
    if lokk is not None: D.append(lokket((v - w * .32 - u * (s * skjev)).normalized(), lerp(.95, 2.35, lokk), lokkf))
    if under: D.append(lokket((-v - w * .30).normalized(), lerp(.95, 2.3, under), lokkf, 1.07))
    return D
def oyne(tre, c, yaw, pitch, r, iris, lokk, lokkf, inn=.42, blikk=(.10, .03), skjev=0, bryn=None, brynf=MORK, vink=0, klem=0, hoy=1.14, tykk=1, **kw):
    """To øyne på huden, og bryn som ligger tett over dem. bryn: hvor høyt de sitter (radianer fra blikket). vink: over 0 er innerste ende lavest. klem: 1 eller -1 er siden som kniper."""
    D = []
    for i, s in enumerate((1, -1)):
        lo = lokk[i] if hasattr(lokk, '__len__') else lokk; p, _ = paa(tre, c, ret(yaw, pitch, s)); d = ret(yaw, pitch, s); m = p - d * r * inn; w = V((1, s * blikk[0], blikk[1])).normalized(); D += oye(m, r, w, iris, lo, lokkf, s, skjev, hoy=hoy, klem=klem == s, **kw)
        if bryn is not None:
            v = vink[i] if hasattr(vink, '__len__') else vink; E = bryn[i] if hasattr(bryn, '__len__') else bryn; ut = V((0, 0, 1)).cross(w).normalized() * s; opp = w.cross(ut * s)
            P = lambda A, e, k: m + (w * (math.cos(e) * math.cos(A)) + ut * (math.sin(A) * math.cos(e)) + opp * (math.sin(e) * hoy)) * r * k
            D.append(snor([P(-.62, E - .40 * v, 1.20), P(-.02, E + .10 - .06 * v, 1.24), P(.78, E - .26 + .30 * v, 1.20)], lambda q: r * tykk * lerp(.20, .12, q), brynf, 5, 3, spiss=.25))
    return D
def munnbane(tre, c, b, z, lft, ut, n=14, skjev=0, pot=2.2): return [paa(tre, (c[0], 0, z + lft * abs(k / (n / 2) - 1) ** pot + skjev * (k / (n / 2) - 1)), ret((k / (n / 2) - 1) * b), ut)[0] for k in range(n + 1)]
def smil(tre, c, b, z, lft, tykk=.02, farge=MORK, skjev=0, n=12, groper=True):  # stolt smil rundt mulen, med små smilehull
    P = munnbane(tre, c, b, z, lft, tykk * .2, n, skjev); D = [snor(P, tykk, farge, 5, 0)]
    if groper: D += [snor([p + V((0, 0, tykk * 2.4)), p, p + V((0, 0, -tykk * 2.4))], tykk * .8, farge, 4, 1) for p in (P[0], P[-1])]
    return D
def bolge(tre, c, b, z, h, tykk=.02, farge=MORK, n=16, topper=3): return [snor([paa(tre, (c[0], 0, z + h * math.sin((k / n * 2 - 1) * math.pi * topper / 1.0 / 2 * 1.0 + math.pi / 2)), ret((k / n * 2 - 1) * b), tykk * .25)[0] for k in range(n + 1)], tykk, farge, 5, 0)]  # sammenbitt, bølgete munn
def glis(tre, c, b, z, h, tykk=.016, farge=MORK, n=10, tenner=5, lft=0):  # biter tennene sammen: hvit gard med streker
    pr = lambda u: (1 - abs(u) ** 3.2) ** .5 * .82 + .18; pt = lambda u, v, ut: paa(tre, (c[0], 0, z + lft * u * u + v * h / 2 * pr(u)), ret(u * b), ut)[0]; U = [k / n * 2 - 1 for k in range(n + 1)]; ve = [pt(u, v, .016) for v in (-1, 0, 1) for u in U]; q = n + 1
    D = [L.objekt('gard', ve, [(j * q + k, j * q + k + 1, (j + 1) * q + k + 1, (j + 1) * q + k) for j in range(2) for k in range(n)], TANN, 1.08)]; O = [pt(u, 1, .016) for u in U] + [pt(u, -1, .016) for u in U[::-1]]
    D.append(L.snor(O, tykk, farge, 5, lukket=True)); D.append(snor([pt(u, 0, .017) for u in U], tykk * .55, farge, 3, 0))
    for k in range(1, tenner): u = k / tenner * 2 - 1; D.append(snor([pt(u, v, .017) for v in (-.98, 0, .98)], tykk * .55, farge, 3, 0, spiss=.01))
    return D
def nesebor(tre, c, yaw, pitch, r, farge=MORK, s=(.5, 1, .8)): return [L.kule(paa(tre, c, ret(yaw, pitch, k), -r * .1)[0], r, farge, seg=8, s=s) for k in (1, -1)]
def draape(p, s, rot=0): o = L.dreid([(.01, -.5), (.26, -.42), (.36, -.22), (.32, .02), (.17, .28), (.04, .56), (.005, .62)], '#bfe6ff', 8, glod=1.12); return flytt(o, p, (rot, 0, 0), s)  # svettedråpe
def ore(l, b, tykk, farge, inni, tri=170, hul=1.1, spiss=.5, vox=None):  # øre langs +z, åpningen mot +x
    f = lambda p: max(-p.x - tykk * .1, (p.y / (b * .66)) ** 2 + ((p.z - l * .5) / (l * .40)) ** 2 - 1); F = lambda p, n: p - V((tykk * hul * max(0, min(1, -f(p) * 1.6)), 0, 0)) if n.x > .1 else p
    return hud([egg((0, 0, l * .46), (tykk, b, l * .50)), egg((0, 0, l * .80), (tykk * .8, b * spiss, l * .26)), egg((-tykk * .2, 0, l * .06), (tykk * 1.2, b * .55, l * .16))], tri, farge, [(f, inni)], vox or max(.014, b * .11), 4, form=F, flat=False)[0]
def stolpe(x, y, h, r0, r1, fot=1.12, dx=0): return rekke([(x, y, h), (x + dx, y, h * .5), (x, y, r1 * .55)], [r0, lerp(r0, r1, .6), r1], .5) + [egg((x + r1 * .12, y, r1 * .35), (r1 * fot, r1 * fot, r1 * .62))]
def negler(x, y, r, farge, n=3, z=.09, st=.3, s=1):  # halve egg foran på foten
    D = []; m = 8 if st > .25 else 5
    for k in range(n):
        a = (k - (n - 1) / 2) * .62; f = V((math.cos(a), math.sin(a), 0)); q = V((-math.sin(a), math.cos(a), 0)); c = V((x, y, z)) + f * (r - r * st * .55); R = r * st; ve = [c + q * (math.cos(j / m * TAU) * R * w) + V((0, 0, math.sin(j / m * TAU) * R * w * .95)) + f * (R * h) for w, h in ((1, 0), (.90, .60)) for j in range(m)] + [c + f * R * 1.12]
        for v in ve: v.z = max(0, v.z)
        D.append(L.objekt('negl', ve, [(j, (j + 1) % m, m + (j + 1) % m, m + j) for j in range(m)] + [(m + j, m + (j + 1) % m, 2 * m) for j in range(m)], farge))
    return D
def dusk(p, r, farge, n=5, l=2, rot=(0, 0, 0)): return hud([egg((0, 0, -l * r * .4), (r * .8, r * .8, l * r * .6))] + [egg((math.cos(a) * r * .5, math.sin(a) * r * .5, -l * r * (.55 + .12 * (k % 2))), (r * .42, r * .42, l * r * .42)) for k in range(n) for a in [k / n * TAU]], 110, farge, vox=r * .2, glatt=3, flat=False)[0]

def finere(Vl, Fl, f, tre, kant, runder=2):  # små trekanter der fargekanten går, så den blir myk
    for _ in range(runder):
        d = [f(v) < 0 for v in Vl]; midt = {}; ny = []
        for t in Fl:
            if len({d[i] for i in t}) > 1:
                for a, b in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])):
                    k = (min(a, b), max(a, b))
                    if k not in midt and (Vl[a] - Vl[b]).length > kant: m = (Vl[a] + Vl[b]) / 2; h = tre.find_nearest(m)[0]; midt[k] = len(Vl); Vl.append(h if h and (h - m).length < kant * .5 else m)
        if not midt: break
        for a, b, c in Fl:
            m = [midt.get((min(p, q), max(p, q))) for p, q in ((a, b), (b, c), (c, a))]; n = sum(x is not None for x in m)
            if n == 0: ny.append((a, b, c))
            elif n == 3: ny += [(a, m[0], m[2]), (m[0], b, m[1]), (m[2], m[1], c), (m[0], m[1], m[2])]
            else:
                while m[0] is None or (n == 2 and m[1] is None): a, b, c = b, c, a; m = m[1:] + m[:1]
                ny += [(a, m[0], c), (m[0], b, c)] if n == 1 else [(m[0], b, m[1]), (a, m[0], m[1]), (a, m[1], c)]
        Fl = ny
    return Fl
def jevn(o):  # avfasede klosser: hvert hjørne låner normalen fra den største flata si. Ser avrundet ut og sparer tre av fire punkter
    m = o.data; best = [(0, V((0, 0, 1)))] * len(m.vertices)
    for p in m.polygons:
        for i in p.vertices:
            if p.area > best[i][0]: best[i] = (p.area, p.normal.copy())
    m.polygons.foreach_set('use_smooth', [True] * len(m.polygons)); m.normals_split_custom_set_from_vertices([n for _, n in best]); return o
def rundtore(r, tykk, farge, inni, tri=200, vox=None, R=.72):  # rundt øre langs +z, litt hult, åpningen mot +x
    k = r * R; f = lambda p: max(-p.x - tykk * .1, ((p.y / k) ** 2 + ((p.z - r * .94) / k) ** 2 - 1) * r * .5); g = lambda p, n: p - V((tykk * .85 * max(0, 1 - (p.y / (k * 1.1)) ** 2 - ((p.z - r * .94) / (k * 1.1)) ** 2), 0, 0)) if n.x > .1 else p
    return hud([egg((0, 0, r * .92), (tykk, r, r)), egg((0, 0, r * .12), (tykk * 1.15, r * .45, r * .42))], tri, farge, [(f, inni)], vox or r * .1, 3, flat=False, form=g, fin=r * .42)[0]
def ringfolder(tre, P, us, b, r, farge, foran=(1, 0, .25), n=4):  # folder på tvers av en snabel: buer på forsiden, funnet innenfra og ut
    D = []
    for u in us:
        i = min(len(P) - 2, max(1, round(u * (len(P) - 1)))); c = P[i]; t = (P[i + 1] - P[i - 1]).normalized(); a = V(foran); a = (a - t * a.dot(t)).normalized(); q = t.cross(a); pk = []
        for k in range(n + 1): v = (k / n * 2 - 1) * b; h = tre.ray_cast(c, a * math.cos(v) + q * math.sin(v), 1); (pk.append(h[0] + h[1] * .002) if h[0] else None)
        if len(pk) > 2: D.append(snor(pk, r, farge, 3, 2))
    return D
def glimt(c, d, r, styrke=1.5):  # lite, rundt lysglimt utenpå øyet
    d = V(d).normalized(); a = d.orthogonal().normalized(); b = d.cross(a); p = V(c) - d * r * .35; ve = [p + (a * math.cos(k / 8 * TAU) + b * math.sin(k / 8 * TAU)) * r for k in range(8)] + [p + d * r * .62]; return L.objekt('gl', ve, [(k, (k + 1) % 8, 8) for k in range(8)], '#ffffff', styrke)
def ferdig(D, navn, avstand=.7, styrke=.85, etter=None):
    o = L.slaa(D, 'baesj_' + navn); g = L.kasse((0, 0, -.51), (14, 14, 1), '#ffffff', fas=0); L.skygge([o], avstand, styrke, 20, (.30, .20, .42), .046); L.D.objects.remove(g)
    if etter: etter(o)
    o.hide_render = True; return o
def avrund(o):  # fargene legges på 256 trinn, så pakkingen (12 biter) får tomme lave biter: rundt 100 kB mindre glb
    m = o.data.color_attributes['Col'].data; c = np.empty(len(m) * 4, np.float32); m.foreach_get('color', c); c = c.reshape(-1, 4); q = np.clip(c[:, :3], 0, 1); c[:, :3] = np.where(q > .0012, np.clip(np.round(q * 4095 / 16) * 16, 16, 4095), 0) / 4095; m.foreach_set('color', c.ravel())
def blank(o, a=.981, bare=None):  # halvblankt, som sjokolade: alfa rett under 1 er lakk i scene/stoff.js
    m = o.data.color_attributes['Col'].data; n = len(m); c = np.empty(n * 4, np.float32); m.foreach_get('color', c); c = c.reshape(-1, 4); c[:, 3] = np.where(c[:, 3] > .985, a, c[:, 3]); m.foreach_set('color', c.ravel())

# ---------------------------------------------------------------- dyrene
def elefant():
    G, GL, R = '#8a93b0', '#aab2c9', '#ea9aa8'; ms = [egg((-.45, 0, 1.40), (.86, .82, .86)), egg((.02, 0, 1.45), (.66, .76, .78)), egg((-.86, 0, 1.34), (.54, .70, .74))]
    for s in (1, -1): ms += stolpe(.16, s * .42, 1.1, .32, .30) + stolpe(-.88, s * .42, 1.1, .34, .30)
    ms += [egg((.56, 0, 2.14), (.60, .64, .64)), *par(egg((.50, .24, 2.50), (.38, .34, .34)), egg((.82, .34, 1.88), .29)), egg((.86, 0, 1.60), (.27, .24, .16))]
    sn = [(.98, 0, 2.02), (1.27, 0, 1.76), (1.40, 0, 1.32), (1.42, 0, .86), (1.60, 0, .52), (1.90, 0, .56), (1.98, 0, .88)]; ms += rekke(sn, [.35, .30, .245, .205, .18, .165, .17])
    f = stoff(G, GL, .4, 2.7); kinn = lin(R); farge = lambda p: bland(f(p), kinn, .55 * trinn(.24, .05, min((p - V((.98, s * .44, 1.92))).length for s in (1, -1))))
    o, t = hud(ms, 1350, farge, [(lambda p: (p - V((2.0, 0, .98))).length - .125, R)], .045); D = [o]; C = (.56, 0, 2.1)
    for s in (1, -1):
        e = lambda p: max(-p.x, ((p.y / .36) ** 2 + ((p.z + .08) / .45) ** 2 - 1) * .2)
        F = lambda p, n: p + V((-.05 * max(0, min(1, -e(p) * 10)) if n.x > .1 else 0, 0, 0)); a, _ = hud([egg((0, 0, .06), (.08, .46, .50)), egg((0, s * .02, -.36), (.07, .30, .34)), egg((0, -s * .36, .10), (.09, .18, .34))], 300, stoff(G, GL, -.5, .6), [(e, R)], .034, 4, form=F, flat=False, fin=.13)
        D.append(flytt(a, (.36, s * .92, 2.20), (s * .10, 0, s * .38))); D.append(snor([(.86, s * .27, 1.72), (1.10, s * .34, 1.55), (1.34, s * .36, 1.60), (1.48, s * .34, 1.80)], lambda u: lerp(.088, .035, u), TANN, 8, 4)); D += negler(.20, s * .42, .31, '#f2e6d4') + negler(-.84, s * .42, .31, '#f2e6d4', 2)
        D.append(snor([paa(t, (.62, 0, z), ret(a, 0, s), .004)[0] for a, z in ((.52, 1.60), (.72, 1.59), (.92, 1.64), (1.06, 1.73))], .022, '#4d3048', 5, 3))  # smilet stikker fram på hver side av snabelen
    D += oyne(t, C, .50, .12, .205, '#7a4a28', .36, G, bryn=.92, brynf='#5d6480', vink=-.3); D += ringfolder(t, kurv(sn, 9), [.21, .30, .39, .48, .57, .66, .75], 1.15, .014, '#6b7392')
    D += [snor([(-1.30, 0, 1.62), (-1.50, .03, 1.40), (-1.52, .06, 1.10), (-1.46, .08, .92)], .045, G, 6), flytt(dusk((0, 0, 0), .085, '#5d6480'), (-1.45, .08, .98))]
    return D
def blaahval():
    B, BL, LYS = '#3b6fb4', '#5b93d2', '#d9e9ee'; ms = [egg((1.25, 0, .82), (.88, .92, .74)), egg((.62, 0, .92), (1.12, 1.05, .90)), egg((-.2, 0, .84), (1.05, .88, .78)), egg((-.95, 0, .72), (.80, .60, .56))]
    ms += rekke([(-1.2, 0, .74), (-1.65, 0, .90), (-1.92, 0, 1.22), (-2.02, 0, 1.55)], [.46, .33, .24, .19]); ms += par(egg((-2.08, .30, 1.72), (.24, .42, .085), (.30, -.35, -.35)), egg((-2.02, .66, 1.90), (.17, .34, .06), (.45, -.35, -.55)))
    ms += par(egg((.35, 1.12, .40), (.30, .52, .085), (-.45, .1, .45)), egg((.12, 1.42, .24), (.20, .34, .06), (-.35, .1, .65))) + [egg((-.98, 0, 1.32), (.26, .05, .20), (0, -.6, 0))]
    mz = lambda x: .80 + .30 * trinn(1.35, .55, x) - .75 * trinn(.75, -.9, x); f0 = stoff(B, BL, .7, 1.8, .10, 3.2); f = lambda p: bland(f0(p), lin('#8fbce6'), .7 * trinn(.30, .42, noise.noise(p * 4.2 + V((3, 1, 7)))) * trinn(1.0, 1.3, p.z))
    o, t = hud(ms, 1450, f, [(lambda p: p.z - mz(p.x) if p.x > -1.3 and abs(p.y) < 1.06 else .2, stoff('#c3d8e2', LYS, 0, .8, .04, 3))], .06, 6, fin=.26); D = [o]
    for k in range(9):  # furene i strupen
        a = (k - 4) * .30; P = []
        for j in range(8): x = 2.0 - j * .27; h = t.ray_cast(V((x, math.sin(a) * 2, .75 - math.cos(a) * 2 * .55)), V((-.0, -math.sin(a), math.cos(a) * .55)).normalized(), 4); (P.append(h[0] + h[1] * .004) if h[0] and h[0].z < mz(h[0].x) - .07 else None)
        if len(P) > 2: D.append(snor(P, .015, '#9ab8c9', 3, 1))
    P = []
    for k in range(27):  # munnen går hele veien rundt
        u = k / 13 - 1; d = ret(u * 1.62); z = .8
        for _ in range(4): p, n = paa(t, (.72, 0, z), d, .006); z = mz(p.x) + .01
        P.append(p)
    D.append(snor(P, .030, '#24406f', 5, 0)); D += oyne(t, (.9, 0, 1.12), .66, .16, .255, '#2f8f96', .24, B, inn=.40, blikk=(.26, .04), bryn=.92, brynf='#24406f', vink=-.25)
    for s in (1, -1): c, n = paa(t, (.9, 0, .98), ret(1.05, -.02, s)); D.append(L.kule(c - n * .05, .15, '#e88fa0', seg=8, s=(1, 1, .7)))
    b, n = paa(t, (.55, 0, 1), (0, 0, 1)); D += [L.ring(b + V((0, 0, .0)), .10, .035, '#24406f', 'Z', 12, 5)]
    for a, h, r in ((0, .62, .055), (1.9, .46, .045), (4.2, .50, .045), (3.1, .34, .04)): c, s = math.cos(a), math.sin(a); D.append(snor([b, b + V((c * .04, s * .04, h * .6)), b + V((c * .16, s * .16, h)), b + V((c * .30, s * .30, h * .92)), b + V((c * .36, s * .36, h * .70))], lambda u, r=r: lerp(r, r * 1.5, u), '#c9ecff', 6, 2, 1.12, .2))
    return D
def flodhest():
    F, FL, R = '#8c7391', '#a68ba6', '#e59aa4'; ms = [egg((-.45, 0, 1.02), (.98, .84, .82)), egg((.10, 0, 1.06), (.62, .78, .76))]
    for s in (1, -1): ms += stolpe(.18, s * .42, .7, .31, .28, 1.14) + stolpe(-.95, s * .42, .7, .33, .28, 1.14)
    ms += [egg((.62, 0, 1.55), (.50, .52, .48)), egg((1.12, 0, 1.34), (.52, .62, .42)), *par(egg((1.42, .30, 1.44), (.26, .30, .28)), egg((.70, .29, 1.92), .17), egg((1.40, .27, 1.70), (.13, .13, .08))), egg((1.02, 0, 1.02), (.54, .54, .24))]
    f = stoff(F, FL, .3, 2.0); r = lin(R); farge = lambda p: bland(f(p), r, max(.75 * trinn(1.12, .85, p.z) * trinn(.5, 1.0, p.x), .6 * trinn(.7, .25, p.z) * trinn(.5, .2, abs(p.x + .4)), .55 * trinn(.22, .05, min((p - V((1.10, s * .60, 1.42))).length for s in (1, -1)))))
    o, t = hud(ms, 1500, farge, [], .045); D = [o]
    D += [L.kule(paa(t, (1.36, s * .25, 1.4), (.55, 0, 1), -.012)[0], .075, '#4a3048', seg=8, s=(.95, .8, .5)) for s in (1, -1)]; D += oyne(t, (.60, 0, 1.78), .52, .24, .205, '#6b4326', (.20, .34), F, bryn=(1.02, .86), brynf='#5b4560', vink=(-.2, .35))
    D += smil(t, (.95, 0), 1.45, 1.16, .16, .024, '#5a2f46', n=14)
    for s in (1, -1):
        p, n = paa(t, (.95, 0, 1.17), ret(.42, 0, s), -.02); D.append(flytt(L.dreid([(.075, -.06), (.08, .10), (.07, .17), (.035, .20)], TANN, 9), p, (0, .10, 0)))
        D.append(flytt(rundtore(.125, .045, F, R, 130), (.50, s * .36, 1.96), (-s * .75, 0, s * .35))); D += negler(.22, s * .42, .29, '#e9d6c8') + negler(-.91, s * .42, .29, '#e9d6c8', 2)
    D.append(snor([(-1.38, 0, 1.15), (-1.50, 0, 1.0), (-1.50, .02, .82)], .05, F, 6)); D.append(draape(paa(t, (.60, 0, 1.75), ret(1.05, .45, -1), .03)[0], .15, .45)); return D
def neshorn():
    N, NL, HO = '#8f8a86', '#aca69f', '#e2cfa6'; ms = [egg((-.45, 0, 1.12), (.98, .78, .80)), egg((.12, 0, 1.42), (.58, .66, .66)), egg((-.95, 0, 1.16), (.52, .70, .74))]
    for s in (1, -1): ms += stolpe(.16, s * .38, .85, .29, .27, 1.14) + stolpe(-.95, s * .38, .85, .31, .27, 1.14)
    ms += [egg((.72, 0, 1.42), (.50, .48, .46)), egg((1.18, 0, 1.18), (.44, .42, .36)), egg((1.44, 0, 1.12), (.28, .36, .28)), *par(egg((.92, .30, 1.28), .24))]
    f = stoff(N, NL, .3, 2.0, .13, 7); r = lin('#e08d8a'); farge = lambda p: bland(f(p), r, .5 * trinn(.22, .05, min((p - V((1.06, s * .44, 1.28))).length for s in (1, -1))))
    o, t = hud(ms, 1450, farge, [], .045); D = [o]
    def horn(P, R, tri): return hud(rekke(P, R, .3), tri, lambda p: [x * (.80 + .2 * math.sin(p.z * 34)) * lerp(.8, 1.1, trinn(P[0][2], P[-1][2], p.z)) for x in lin(HO)], vox=.03, glatt=2, flat=False)[0]
    D += [horn([(1.48, 0, 1.28), (1.64, 0, 1.56), (1.70, 0, 1.84), (1.64, 0, 2.12)], [.175, .13, .08, .03], 230), horn([(1.14, 0, 1.52), (1.21, 0, 1.70), (1.20, 0, 1.86)], [.13, .085, .03], 120)]
    for x, a in ((.40, .15), (-.62, -.12)):  # foldene i panseret
        P = []
        for k in range(13): v = (k / 12 - .5) * 3.3; d = V((a * math.cos(v), math.sin(v), math.cos(v))); h = t.ray_cast(V((x, 0, 1.15)) + d * 3, -d, 6); P.append(h[0] - h[1] * .006)
        D.append(snor(P, .045, NL, 6, 1, spiss=.3)); D.append(snor([p + V((.045, 0, 0)) - (p - V((x, 0, 1.15))).normalized() * .006 for p in P], .02, '#625c5c', 4, 1, spiss=.3))
    D += [L.kule(paa(t, (1.3, 0, 1.12), ret(.80, .20, s), -.012)[0], .062, '#3f3034', seg=8, s=(.8, .75, 1)) for s in (1, -1)]; D += oyne(t, (.72, 0, 1.45), .70, .16, .185, '#5d8a3a', (.26, .26), N, blikk=(.12, .03), bryn=.90, brynf='#5a5452', vink=.35)
    D += glis(t, (1.1, 0), .80, .985, .13, .016, '#4a3038', tenner=6)
    for s in (1, -1): D.append(flytt(ore(.36, .125, .06, N, '#d99a94', 140), (.52, s * .27, 1.80), (-s * .42, .05, s * .35))); D += negler(.20, s * .38, .28, '#e9dcc8') + negler(-.91, s * .38, .28, '#e9dcc8', 2)
    D += [snor([(-1.42, 0, 1.30), (-1.56, 0, 1.08), (-1.54, .02, .84)], .042, N, 6), flytt(dusk((0, 0, 0), .07, '#5a5452'), (-1.54, .02, .92))]; return D
def panda():
    H, S = '#f6f0e4', '#3d3742'; ms = [egg((-.02, 0, .70), (.64, .70, .72)), egg((-.10, 0, 1.02), (.50, .60, .42)), egg((.10, 0, .58), (.60, .62, .55)), egg((.10, 0, 1.52), (.54, .64, .52)), *par(egg((.28, .30, 1.38), (.32, .32, .28))), egg((.56, 0, 1.36), (.20, .25, .17))]
    f = stoff('#e9dfce', H, .1, 1.2, .05); farge = lambda p: bland(f(p), lin('#f2a0a0'), .6 * trinn(.19, .05, min((p - V((.52, s * .42, 1.36))).length for s in (1, -1))))
    def flekk(p):  # de svarte flekkene rundt øynene heller utover
        if p.x < .2 or p.z < 1.2: return 1
        y, z = abs(p.y) - .275, p.z - 1.545; a = .55; y, z = y * math.cos(a) + z * math.sin(a), -y * math.sin(a) + z * math.cos(a); return ((y / .155) ** 2 + (z / .215) ** 2 - 1) * .1
    o, t = hud(ms, 950, farge, [(flekk, S)], .038, fin=.085); D = [o]; st = stoff(S, '#4a4350', .2, 1.2, .1)
    for s in (1, -1):
        ben, tb = hud(rekke([(.05, s * .46, .32), (.45, s * .54, .29), (.72, s * .56, .30)], [.27, .25, .24]) + [egg((.82, s * .56, .36), (.13, .23, .27))], 200, st, [], .035); D.append(ben)
        D += [L.kule(paa(tb, (.6, s * .56 + y, z), (1, 0, 0), -r * .16)[0], r, '#ee9fae', seg=9, s=(.35, 1, 1)) for y, z, r in ((0, .28, .105), (-.115, .455, .045), (0, .50, .048), (.115, .455, .045))]
        arm, _ = hud(rekke([(-.08, s * .52, 1.12), (.20, s * .72, .92), (.50, s * .52, .82), (.66, s * .24, .90)], [.22, .20, .175, .17]), 200, st, [], .035); D.append(arm); D.append(hud([egg((-.02, s * .46, 1.96), (.13, .20, .20))], 100, st, [], .034, 4)[0])
    D += oyne(t, (.10, 0, 1.52), .45, .06, .145, '#7a4a28', .20, S, bryn=None); nese, _ = hud([egg((.735, 0, 1.435), (.05, .095, .058)), egg((.745, 0, 1.40), (.04, .05, .05))], 90, '#2a2230', vox=.018, glatt=3); D.append(nese)
    D += smil(t, (.40, 0), .62, 1.285, .055, .016, n=10); D.append(snor([(.755, 0, 1.36), (.757, 0, 1.30)], .012, MORK, 4, 1))
    p, q = V((.80, .62, .74)), V((.86, -.74, 1.06)); D.append(L.ror(p, q, .045, .038, '#7fb24a', 7)); D += [flytt(L.ring((0, 0, 0), .043, .013, '#5f9236', 'Y', 8, 4), p.lerp(q, k), (0, 0, 0)) for k in (.12, .5, .80)]  # bambus
    D += [flytt(L.kule((0, 0, .20), .2, c, seg=6, s=(.30, .10, 1)), p.lerp(q, u), (a, b, 0)) for u, a, b, c in ((.80, .35, .2, '#86c052'), (.86, 1.1, -.1, '#5fa03c'), (.93, .75, .3, '#86c052'), (.98, 1.65, .1, '#6db045'), (.98, 2.3, .25, '#5fa03c'), (.90, 2.6, -.1, '#86c052'))]; return D
def ku():
    H, S, R = '#f5efe4', '#403842', '#f0a3a6'; ms = [egg((-.48, 0, 1.18), (.86, .62, .58)), egg((.05, 0, 1.24), (.52, .56, .56)), egg((-.98, 0, 1.24), (.42, .54, .52))]
    for s in (1, -1): ms += stolpe(.14, s * .30, .95, .20, .155, 1.2) + stolpe(-1.0, s * .32, .95, .23, .155, 1.2)
    ms += rekke([(.15, 0, 1.40), (.50, 0, 1.62)], [.44, .36]) + [egg((.66, 0, 1.74), (.36, .37, .38)), egg((.88, 0, 1.58), (.32, .32, .30)), egg((1.10, 0, 1.46), (.25, .35, .23))]
    F = [((-.95, .55, 1.40), .44), ((-.35, -.60, 1.42), .42), ((.10, .62, 1.20), .34), ((-1.10, -.50, 1.00), .32), ((-.45, .5, 1.75), .34), ((-1.35, 0, 1.3), .28), ((.2, -.6, 1.05), .24), ((-.98, .4, .62), .20)]
    flekk = lambda p: min((p - V(c)).length - r * (1 + .30 * noise.noise(p * 3.1)) for c, r in F) if p.x < .42 else ((p - V((.62, .34, 1.86))).length - .30) if p.y > .02 else 1
    f = stoff('#e6dccd', H, .2, 1.4, .06); farge = lambda p: bland(f(p), lin('#ee8f8f'), .55 * trinn(.17, .04, min((p - V((.96, s * .36, 1.60))).length for s in (1, -1))))
    o, t = hud(ms, 1150, farge, [(flekk, stoff(S, '#4c4450', .4, 1.6)), (lambda p: (1.02 + .05 * abs(p.y) + .12 * (p.z - 1.46) - p.x) if p.z > 1.15 else 1, R), (lambda p: p.z - .155, '#5a4650')], .038, fin=.17); D = [o]
    D += nesebor(t, (1.05, 0, 1.50), .42, .22, .05, '#b05c6c', (.7, .9, 1.1)); D += oyne(t, (.62, 0, 1.74), .56, .10, .165, '#6a4326', .34, '#dcd0c0', bryn=.95, brynf=S, vink=-.35)
    D += smil(t, (.92, 0), 1.05, 1.36, .10, .018, '#8a3f50', n=12)
    for s in (1, -1):
        D.append(flytt(ore(.36, .125, .06, S if s > 0 else H, R, 140), (.56, s * .32, 1.84), (-s * 1.55, 0, s * .25))); D.append(snor([(.56, s * .20, 2.02), (.55, s * .36, 2.12), (.60, s * .42, 2.30)], lambda u: lerp(.075, .028, u), '#ecdcb8', 7, 4))
    D.append(hud([egg((.56, 0, 2.08), (.13, .16, .11)), egg((.70, .05, 2.00), (.09, .08, .12)), egg((.70, -.06, 2.02), (.09, .08, .10))], 100, S, vox=.03, glatt=2)[0])  # pannelugg
    D.append(hud([egg((-.78, 0, .70), (.28, .27, .20)), *[egg((-.78 + a * .12, b * .13, .52), (.045, .045, .09)) for a in (1, -1) for b in (1, -1)]], 190, R, vox=.028, glatt=3)[0])
    D += [snor([(-1.36, 0, 1.55), (-1.55, .02, 1.40), (-1.58, .05, 1.0), (-1.50, .06, .72)], .04, H, 6), flytt(dusk((0, 0, 0), .09, S), (-1.50, .06, .80))]
    D += [flytt(L.ring((0, 0, 0), .40, .05, '#c9232f', 'Z', 16, 5), (.34, 0, 1.44), (0, .85, 0), (1, 1.02, 1)), flytt(L.dreid([(.03, .13), (.07, .12), (.085, .04), (.12, -.11), (.13, -.13), (.10, -.12)], GULL, 12), (.76, 0, 1.13), (0, -.1, 0)), L.kule((.765, 0, .99), .035, '#b57a1a', seg=6)]; return D
def hest():
    B, BL, M_ = '#a5562a', '#c27440', '#f0d6a0'; ms = [egg((-.48, 0, 1.36), (.80, .54, .54)), egg((.02, 0, 1.42), (.46, .50, .54)), egg((-.94, 0, 1.44), (.42, .50, .52))]
    for s in (1, -1): ms += stolpe(.12, s * .26, 1.15, .20, .145, 1.25) + stolpe(-.96, s * .28, 1.15, .23, .145, 1.25, dx=-.07)
    ms += rekke([(.10, 0, 1.62), (.36, 0, 1.96), (.56, 0, 2.20)], [.42, .32, .29]) + [egg((.66, 0, 2.20), (.34, .33, .32)), egg((.88, 0, 2.02), (.32, .28, .27)), egg((1.12, 0, 1.86), (.25, .27, .22))]
    f = stoff(B, BL, .4, 2.2); mule = lin('#e2b58e'); farge = lambda p: bland(bland(f(p), mule, trinn(.98, 1.18, p.x + (1.9 - p.z) * .3) * .85 if p.z > 1.5 else 0), lin('#e87a62'), .5 * trinn(.16, .04, min((p - V((.90, s * .30, 2.00))).length for s in (1, -1))))
    o, t = hud(ms, 1250, farge, [(lambda p: abs(p.y) - .085 + .03 * math.sin(p.z * 9) if p.x > .72 and p.z > 1.92 - (p.x - .9) * .5 and p.z < 2.44 else 1, '#fbf3e4'), (lambda p: p.z - .42 - .035 * math.sin(p.y * 24 + p.x * 16), '#f6ecdc'), (lambda p: p.z - .165, '#5b4038')], .037, fin=.16); D = [o]
    D += nesebor(t, (1.1, 0, 1.88), .48, .25, .045, '#7a4034', (.8, .8, 1)); D += oyne(t, (.64, 0, 2.20), .60, .08, .165, '#6a4420', .16, B, bryn=1.0, brynf='#6b3416', vink=-.4); D += glis(t, (.98, 0), .82, 1.755, .115, .015, '#6b2f2c', tenner=6)
    for s in (1, -1): D.append(flytt(ore(.32, .10, .05, B, '#e9b39a', 130), (.50, s * .17, 2.42), (-s * .28, .08, s * .3)))
    mn = []
    for k in range(9): u = k / 8; p = V((.46, 0, 2.56)).lerp(V((-.20, 0, 1.78)), u) + V((-.10 * math.sin(u * math.pi), 0, .02)); mn += [egg(p, (.13, .075, .17), (0, .7, 0)), egg(p + V((-.02, -.12 - .10 * u, -.12)), (.10, .07, .20), (.35, .25, 0)), egg(p + V((-.02, -.19 - .12 * u, -.28 - .05 * (k % 2))), (.085, .055, .16), (.2, .2, 0))]
    mn += [egg((.62, 0, 2.55), (.16, .13, .10), (0, .4, 0)), egg((.78, .03, 2.47), (.09, .10, .16), (0, .5, 0)), egg((.86, -.05, 2.41), (.06, .08, .14), (0, .4, 0))]
    D.append(hud(mn, 400, stoff('#dcb878', M_, 1.6, 2.5, .22, 14), [], .032, 2)[0]); D.append(hud(rekke([(-1.28, 0, 1.70), (-1.56, 0, 1.62), (-1.66, .02, 1.20), (-1.58, .04, .72)], [.10, .15, .17, .07]) + [egg((-1.62, .10, 1.0), (.10, .10, .36)), egg((-1.70, -.06, 1.04), (.09, .10, .34))], 220, stoff('#dcb878', M_, .6, 1.8, .22, 14), [], .034, 2)[0]); return D
def sau():
    U, B, R = '#f7f1e6', '#6e4c40', '#eea0a4'; random.seed(7); ms = [egg((-.28, 0, .86), (.62, .50, .46))]
    for k in range(58):
        z = 1 - 2 * (k + .5) / 58; a = k * 2.39996; q = (1 - z * z) ** .5; p = V((-.28 + q * math.cos(a) * .67, q * math.sin(a) * .54, .88 + z * .50))
        if not (p.x > .28 and .75 < p.z): ms.append(egg(p, .150 + .035 * random.random()))
    o, _ = hud(ms, 1250, stoff('#dccfc0', U, .4, 1.1, .05), [], .030, 1); D = [o]
    hm = [egg((.48, 0, 1.18), (.29, .28, .31)), egg((.64, 0, 1.04), (.24, .22, .20)), egg((.76, 0, .99), (.16, .19, .15))]; f = stoff(B, '#7d594b', .8, 1.5)
    farge = lambda p: bland(bland(f(p), lin('#a57f6c'), .6 * trinn(.66, .84, p.x)), lin('#e07a72'), .6 * trinn(.15, .04, min((p - V((.66, s * .22, 1.07))).length for s in (1, -1)))); h, t = hud(hm, 520, farge, [], .028); D.append(h)
    bn = []; [bn.extend(stolpe(x, s * .24, .55, .11, .095, 1.2)) for s in (1, -1) for x in (.08, -.62)]; D.append(hud(bn, 300, f, [(lambda p: p.z - .11, '#43302e')], .032)[0])
    D.append(hud([egg((.40, 0, 1.48), (.24, .25, .15)), *[egg((.42 + math.cos(a) * .17, math.sin(a) * .20, 1.46), .125) for a in (0, .9, 1.8, 2.8, 3.8, 4.6, 5.5)], egg((.42, 0, 1.58), .15)], 270, stoff('#e9dfd0', U, 1.3, 1.6, .05), [], .026, 1)[0])
    for s in (1, -1): D.append(flytt(ore(.30, .10, .05, B, R, 130), (.42, s * .24, 1.28), (-s * 1.85, 0, s * .2)))
    D += oyne(t, (.48, 0, 1.18), .56, .10, .135, '#c98a2c', .24, B, bryn=.92, brynf='#4a302a', vink=.28); D.append(hud([egg((.905, 0, 1.055), (.035, .075, .042)), egg((.91, 0, 1.03), (.03, .04, .04))], 70, '#f0909a', vox=.016, glatt=2)[0])
    D += bolge(t, (.62, 0), .66, .935, .016, .014, '#3a2020', topper=5); D.append(hud([egg((-.98, 0, .98), (.12, .12, .15))], 80, U, [], .036, 2)[0]); return D
def gaas():
    H, HS, O = '#f7f3ea', '#dcd8d6', '#f08a1e'; ms = [egg((-.22, 0, .70), (.58, .42, .40)), egg((.14, 0, .78), (.34, .36, .36)), egg((-.70, 0, .90), (.28, .21, .13), (0, .5, 0)), egg((-.90, 0, 1.03), (.14, .14, .06), (0, .6, 0))]
    ms += rekke([(.20, 0, .92), (.43, 0, 1.18), (.38, 0, 1.46), (.36, 0, 1.70)], [.25, .135, .105, .13]) + [egg((.42, 0, 1.78), (.235, .22, .205))]
    o, t = hud(ms, 900, stoff(HS, H, .3, .8, .04), [], .026, 4); D = [o]
    for s in (1, -1):
        v = [egg((-.24, s * .39, .80), (.44, .075, .23), (0, .18, 0)), egg((-.60, s * .35, .92), (.28, .06, .13), (0, .42, 0)), egg((-.58, s * .36, .79), (.26, .055, .10), (0, .30, 0)), egg((-.48, s * .365, .67), (.22, .05, .08), (0, .22, 0))]; D.append(hud(v, 240, stoff('#cfcdd2', '#efebe4', .55, .95, .05), [], .024, 2)[0])
        D.append(L.ror((-.08, s * .16, .38), (-.04, s * .17, .05), .045, .038, O, 7))
        fot = [egg((-.02, s * .17, .035), (.07, .06, .035))] + [e for a in (-.55, 0, .55) for e in rekke([(-.02, s * .17, .035), (-.02 + math.cos(a) * .26, s * .17 + math.sin(a) * .26, .03)], [.04, .038])] + [egg((.10, s * .17, .018), (.15, .14, .018))]; D.append(hud(fot, 130, O, [], .018, 2)[0])
    D += oyne(t, (.42, 0, 1.78), .66, .16, .120, '#3f7fc0', .38, HS, inn=.38, bryn=.95, brynf='#8a8590', vink=.12)
    nb = [egg((.69, 0, 1.735), (.19, .115, .060)), egg((.62, 0, 1.775), (.11, .105, .075)), egg((.84, 0, 1.72), (.075, .10, .042))]; n, nt = hud(nb, 180, O, [], .016, 3); D.append(n); D.append(hud([egg((.67, 0, 1.657), (.155, .088, .036))], 80, '#d06c12', [], .016, 3)[0]); D += [L.kule((.76, s * .036, 1.79), .014, '#7a3a10', seg=5) for s in (1, -1)]
    D += [snor([(.51, s * .10, 1.71), (.67, s * .11, 1.696), (.84, s * .085, 1.692)], .010, '#7a3a10', 4, 2) for s in (1, -1)]; [flytt(o, s=.83) for o in D]; return D
def hone():
    B, BL, R, G = '#b5622c', '#e0a058', '#d8242e', '#f2a92a'; ms = [egg((-.10, 0, .60), (.46, .42, .40)), egg((.14, 0, .70), (.32, .35, .36)), *rekke([(.16, 0, .84), (.24, 0, 1.0)], [.27, .22]), egg((.25, 0, 1.04), (.225, .215, .21))]
    f = stoff(B, BL, .35, 1.1, .16, 11); farge = lambda p: bland(f(p), lin('#f0c07c'), .8 * trinn(.10, .42, p.x) * trinn(1.0, .7, p.z)); o, t = hud(ms, 850, farge, [], .026); D = [o]
    hl = []
    for a, l in ((-1.0, .42), (-.62, .55), (-.2, .62), (.2, .62), (.62, .55), (1.0, .42)): d = V((-.62, math.sin(a) * .62, math.cos(a) * .85)).normalized() * l; hl += rekke([(-.38, math.sin(a) * .08, .72), V((-.38, 0, .72)) + d * .6, V((-.38, 0, .72)) + d], [.10, .115, .095], .35)
    D.append(hud(hl, 360, stoff('#7a3c1e', '#a85a30', .7, 1.3, .15), [], .024, 1)[0])
    for s in (1, -1):
        D.append(hud([egg((-.16, s * .39, .64), (.27, .07, .19), (0, .22, 0)), egg((-.36, s * .37, .74), (.17, .055, .10), (0, .45, 0)), egg((-.34, s * .375, .63), (.17, .05, .08), (0, .3, 0)), egg((-.28, s * .375, .54), (.14, .05, .07), (0, .2, 0))], 210, stoff('#8a4622', '#b8703c', .45, .85, .14), [], .022, 2)[0]); D.append(L.ror((-.02, s * .14, .30), (0, s * .15, .05), .034, .03, G, 7))
        D.append(hud([e for a in (-.6, 0, .6, math.pi) for e in rekke([(0, s * .15, .03), (math.cos(a) * (.17 if a < 3 else .10), s * .15 + math.sin(a) * .17, .026)], [.034, .028])], 130, G, [], .016, 2)[0])
    D.append(hud([egg((.36, 0, 1.24), (.075, .035, .075)), egg((.25, 0, 1.30), (.08, .035, .095)), egg((.13, 0, 1.27), (.075, .035, .08)), egg((.25, 0, 1.22), (.17, .03, .05))], 150, R, [], .016, 3)[0]); D.append(hud([egg((.44, s * .045, .87), (.035, .04, .075)) for s in (1, -1)], 100, R, [], .014, 2)[0])
    D += oyne(t, (.25, 0, 1.04), .64, .12, .115, '#d9861e', .10, B, inn=.36, bryn=1.02, brynf='#6b3416', vink=-.5); nb, _ = hud([egg((.52, 0, 1.00), (.10, .065, .045)), egg((.46, 0, 1.01), (.06, .075, .06)), egg((.60, 0, .985), (.035, .03, .03))], 100, G, [], .013, 2); D.append(nb); D.append(hud([egg((.50, 0, .945), (.075, .05, .022))], 60, '#d07f14', [], .012, 2)[0]); return D
def pingvin():
    S, H, O = '#39405c', '#f7f2e8', '#f28a1c'; ms = [egg((0, 0, .60), (.42, .44, .52)), egg((.05, 0, .48), (.42, .42, .42)), egg((.04, 0, 1.06), (.36, .385, .34)), egg((-.36, 0, .16), (.14, .14, .07), (0, -.5, 0))]
    def hvit(p):  # magen og ansiktet, med hjertefasong rundt øynene
        if p.x < -.05: return .1
        return min(((p.y / .345) ** 2 + ((p.z - .46) / .47) ** 2 - 1) * .12 if p.z < .92 else 1, (((abs(p.y) - .14) / .185) ** 2 + ((p.z - 1.08) / .185) ** 2 - 1) * .08, ((p.y / .27) ** 2 + ((p.z - .95) / .125) ** 2 - 1) * .08)
    f = stoff(S, '#49527a', .2, 1.3, .1); hf = lambda p: bland(bland(lin(H), lin('#f6b23a'), .85 * trinn(.76, .88, p.z) * trinn(1.0, .90, p.z)), lin('#f0908c'), .55 * trinn(.10, .02, min((p - V((.36, s * .24, .985))).length for s in (1, -1)))); o, t = hud(ms, 950, f, [(hvit, hf)], .028, fin=.085); D = [o]
    for s in (1, -1):
        D.append(hud(rekke([(-.02, s * .40, .84), (.0, s * .58, .66), (.02, s * .70, .44)], [.09, .10, .055]), 170, f, [], .024, 3, form=lambda p, n: V((p.x * .62, p.y, p.z)))[0])
        D.append(hud([egg((.12, s * .19, .05), (.17, .12, .055)), *[egg((.26, s * .19 + q * .085, .045), (.075, .042, .045)) for q in (-1, 0, 1)]], 150, O, [], .02, 2)[0])
    D += oyne(t, (.04, 0, 1.08), .42, .06, .125, '#4a6fb0', .16, '#e6dfd6', inn=.45, bryn=1.0, brynf='#2f3550', vink=.42); D.append(hud([egg((.46, 0, 1.005), (.13, .085, .05)), egg((.42, 0, 1.02), (.08, .09, .06)), egg((.57, 0, .99), (.04, .04, .032))], 120, O, [], .015, 2)[0]); D.append(hud([egg((.44, 0, .945), (.09, .06, .022))], 60, '#d06c12', [], .013, 2)[0]); D.append(draape(paa(t, (.04, 0, 1.08), ret(.75, .75, -1), .02)[0], .12, .4)); return D
def vombat():
    B, BL = '#8f7768', '#b09684'; ms = [egg((-.28, 0, .52), (.60, .46, .43)), egg((-.62, 0, .52), (.32, .42, .42)), egg((.06, 0, .54), (.40, .42, .40)), egg((.38, 0, .70), (.38, .41, .35)), *par(egg((.52, .22, .58), (.24, .21, .20))), egg((.70, 0, .62), (.21, .27, .18))]
    for s in (1, -1): ms += stolpe(.12, s * .27, .34, .16, .145, 1.2) + stolpe(-.62, s * .27, .34, .18, .15, 1.2)
    f = stoff(B, BL, .1, 1.0, .14, 11); farge = lambda p: bland(bland(f(p), lin('#d6c0ab'), .75 * trinn(.62, .80, p.x)), lin('#e8857a'), .65 * trinn(.15, .03, min((p - V((.66, s * .34, .60))).length for s in (1, -1)))); o, t = hud(ms, 1200, farge, [], .03, pels=.008, frek=16, tust=.4); D = [o]
    D.append(hud([egg((.905, 0, .73), (.055, .145, .075)), egg((.915, 0, .69), (.05, .10, .06))], 130, '#4b3438', vox=.018, glatt=3)[0]); D += [L.kule((.965, s * .062, .712), .022, '#1f1620', seg=6, s=(.6, 1, .8)) for s in (1, -1)]
    D += oyne(t, (.40, 0, .74), .52, .12, .135, '#6a4628', .08, B, bryn=(1.0, .86), brynf='#5a4334', vink=(-.35, .7), klem=-1); D += glis(t, (.60, 0), .74, .525, .09, .012, '#4a2a2c', tenner=5)
    for s in (1, -1): D.append(flytt(rundtore(.125, .04, B, '#dfa598', 130), (.28, s * .25, .96), (-s * .40, 0, s * .35))); D += negler(.15, s * .27, .16, '#3d2c2c', 4, .04, .22) + negler(-.59, s * .27, .165, '#3d2c2c', 3, .04, .22)
    D.append(L.kule((-.95, 0, .60), .05, B, seg=6)); D.append(draape(paa(t, (.40, 0, .74), ret(1.05, .50, -1), .02)[0], .12, .45)); D.append(draape(paa(t, (.40, 0, .74), ret(.98, .85, 1), .02)[0], .085, -.5)); return D
def dovendyr():
    B, BL, A = '#8d7356', '#b0946e', '#efdcb8'; ms = [egg((-.06, 0, .56), (.44, .48, .54)), egg((.02, 0, .42), (.46, .48, .40)), egg((.02, 0, 1.10), (.40, .42, .37)), egg((-.05, 0, .86), (.36, .40, .30)), egg((.06, 0, 1.44), (.16, .15, .09)), egg((.17, .05, 1.41), (.10, .06, .05), (0, .6, 0)), egg((.17, -.06, 1.42), (.10, .06, .05), (0, .6, 0))]
    def ans(p): return ((p.y / .325) ** 2 + ((p.z - 1.08) / .265) ** 2 - 1) * .12 if p.x > .15 else 1
    def maske(p):
        if p.x < .1 or p.z < .8: return 1
        y, z = abs(p.y) - .235, p.z - 1.085; a = .50; y, z = y * math.cos(a) - z * math.sin(a), y * math.sin(a) + z * math.cos(a); return ((y / .195) ** 2 + (z / .100) ** 2 - 1) * .07  # stripa går fra øyet og skrått ned
    f = stoff(B, BL, .1, 1.3, .2, 13); hm = lambda p: bland(lin(A), lin('#ee9a84'), .6 * trinn(.12, .03, min((p - V((.38, s * .23, .965))).length for s in (1, -1))))
    o, t = hud(ms, 1050, f, [(ans, hm), (maske, '#5b4234')], .028, 5, pels=.020, frek=15, tust=.35, fin=.075); D = [o]
    for s in (1, -1):
        arm = [(-.05, s * .38, .88), (.12, s * .62, .62), (.36, s * .56, .34), (.52, s * .36, .16)] if s > 0 else [(-.05, s * .38, .90), (.10, s * .66, 1.08), (.16, s * .72, 1.42), (.18, s * .66, 1.66)]
        D.append(hud(rekke(arm, [.17, .145, .125, .12]), 210, f, [], .028, 4, pels=.020, frek=15, tust=.35)[0]); e = V(arm[-1]); d = (e - V(arm[-2])).normalized()
        D += [snor([e + q, e + d * .16 + q * 1.25 + V((.05, 0, 0)), e + d * .25 + q * 1.3 + V((.13, 0, -.02))], lambda u: lerp(.036, .014, u), '#e9dcc0', 6, 3) for k in (-1, 0, 1) for q in [V((.0, k * .075, 0))]]
        D.append(hud(rekke([(.0, s * .34, .22), (.34, s * .44, .16), (.52, s * .46, .18)], [.19, .15, .13]), 150, f, [], .03, 4, pels=.016, frek=15)[0]); D += [snor([(.60, s * .46 + k * .065, .20), (.72, s * .46 + k * .075, .22), (.80, s * .46 + k * .08, .16)], lambda u: lerp(.036, .014, u), '#e9dcc0', 6, 3) for k in (-1, 0, 1)]
    D += oyne(t, (.02, 0, 1.10), .48, .02, .118, '#8a5c34', .46, '#5b4234', inn=.36, bryn=None, skjev=-.30); D.append(hud([egg((.44, 0, 1.045), (.045, .085, .052)), egg((.45, 0, 1.02), (.04, .05, .04))], 90, '#3a2628', vox=.016, glatt=2)[0]); D += smil(t, (.10, 0), .66, .935, .085, .016, '#4a2a26', n=12); return D
def mus():
    G, GL, R = '#9a9aa8', '#b9b8c4', '#f0a0ae'; ms = [egg((-.10, 0, .26), (.27, .25, .25)), egg((-.02, 0, .30), (.22, .22, .24)), egg((.10, 0, .56), (.22, .215, .195)), egg((.25, 0, .51), (.15, .13, .115)), egg((.34, 0, .50), (.08, .08, .07))]
    f = stoff(G, GL, .05, .7, .08, 14); farge = lambda p: bland(bland(f(p), lin('#f0ebe4'), .85 * trinn(.04, .14, p.x) * trinn(.42, .32, p.z)), lin('#f08f96'), .6 * trinn(.09, .02, min((p - V((.26, s * .125, .50))).length for s in (1, -1)))); o, t = hud(ms, 850, farge, [], .018); D = [o]
    for s in (1, -1):
        D.append(flytt(rundtore(.165, .036, G, R, 170, .016), (.05, s * .145, .665), (-s * .52, -.05, s * .30)))
        D.append(hud([egg((.12, s * .13, .035), (.13, .06, .035)), *[egg((.23, s * .13 + q * .035, .028), (.04, .02, .025)) for q in (-1, 0, 1)]], 100, R, [], .012, 2)[0]); D.append(hud(rekke([(.04, s * .20, .38), (.15, s * .17, .31), (.23, s * .07, .32)], [.055, .045, .04]), 90, f, [], .015, 2)[0]); D.append(L.kule((.255, s * .045, .325), .034, R, seg=7))
        for k in (-1, 0, 1): D.append(snor([(.35, s * .07, .495 + k * .014), (.38, s * .17, .505 + k * .05), (.36, s * .26, .50 + k * .09)], .006, '#5f5c6c', 3, 1))
    D += oyne(t, (.10, 0, .56), .52, .22, .088, '#5a3a2a', .05, G, inn=.40, bryn=1.05, brynf='#5f5c6c', vink=-.5); D.append(L.kule((.425, 0, .525), .036, '#ee7f92', seg=9, s=(.8, 1.1, .9))); D += smil(t, (.24, 0), .85, .462, .03, .009, n=8, groper=False)
    D += [L.kasse((.395, s * .0165, .435), (.018, .030, .05), '#fffaf0', fas=.006) for s in (1, -1)]; D.append(snor([(-.30, 0, .10), (-.48, .05, .06), (-.60, .16, .08), (-.62, .20, .24), (-.52, .16, .38), (-.56, .10, .50)], lambda u: lerp(.034, .012, u), R, 6, 4)); return D
def bjorn():
    B, BL, LY = '#7a4a2a', '#97613a', '#d9ab78'; ms = [egg((-.48, 0, 1.02), (.80, .66, .62)), egg((.05, 0, 1.18), (.55, .62, .62)), egg((-.92, 0, 1.02), (.44, .62, .60))]
    for s in (1, -1): ms += stolpe(.16, s * .38, .85, .27, .24, 1.22) + stolpe(-.92, s * .38, .85, .29, .24, 1.22)
    ms += [egg((.58, 0, 1.52), (.50, .54, .48)), *par(egg((.72, .28, 1.38), (.30, .28, .27))), egg((1.0, 0, 1.36), (.25, .27, .20))]
    f = stoff(B, BL, .2, 1.8, .15, 9); def_ = lambda p: bland(bland(f(p), lin(LY), .95 * trinn(.86, .98, p.x + .25 * (1.40 - p.z))), lin('#e0705a'), .5 * trinn(.20, .05, min((p - V((.94, s * .40, 1.42))).length for s in (1, -1))))
    o, t = hud(ms, 1450, def_, [], .04, pels=.012, frek=12, tust=.45); D = [o]; D += [flytt(rundtore(.185, .075, B, LY, 170), (.42, s * .36, 1.78), (-s * .55, 0, s * .30)) for s in (1, -1)]
    D.append(hud([egg((1.235, 0, 1.46), (.06, .12, .075)), egg((1.24, 0, 1.42), (.05, .07, .06))], 120, '#33232a', vox=.02, glatt=3)[0]); D += oyne(t, (.56, 0, 1.55), .46, .10, .165, '#6a4020', .22, B, bryn=.92, brynf='#4a2a16', vink=.30); D += glis(t, (.88, 0), .72, 1.225, .115, .015, '#4a2020', tenner=5)
    for s in (1, -1): D += negler(.22, s * .38, .27, '#33262a', 4, .06, .17) + negler(-.86, s * .38, .27, '#33262a', 3, .06, .17)
    D.append(hud([egg((-1.34, 0, 1.22), (.13, .13, .13))], 70, B, [], .036, 2)[0]); return D
def sjiraff():
    G, GL, FL = '#efc06a', '#f8dca0', '#a8622e'; X = V((.40, 0, 2.52)); h = lambda *p: X + (V(p) - V((.42, 0, 2.86))) * 1.30; ms = [egg((-.42, 0, 1.38), (.62, .46, .44)), egg((-.06, 0, 1.46), (.40, .42, .44)), egg((-.74, 0, 1.36), (.34, .42, .42))]
    for s in (1, -1): ms += stolpe(.04, s * .23, 1.22, .175, .12, 1.3) + stolpe(-.76, s * .25, 1.22, .195, .12, 1.3)
    hals = [(.02, 0, 1.64), (.22, 0, 1.98), (.34, 0, 2.32), (.40, 0, 2.58)]; ms += rekke(hals, [.34, .245, .215, .25]) + [egg(h(.50, 0, 2.94), (.40, .39, .365)), egg(h(.72, 0, 2.82), (.35, .31, .27)), egg(h(.92, 0, 2.74), (.255, .305, .22))]
    q, _ = hud(ms, 900, G); pk = [v.co.copy() for v in q.data.vertices if .50 < v.co.z < 2.42 and v.co.x < .56]; L.D.objects.remove(q); P = [pk[0]]; d = [(p - P[0]).length for p in pk]
    for _ in range(41): i = max(range(len(pk)), key=lambda j: d[j]); P.append(pk[i]); d = [min(x, (p - pk[i]).length) for x, p in zip(d, pk)]  # flekkene: jevnt spredte celler på huden
    kd = KDTree(len(P)); [kd.insert(p, i) for i, p in enumerate(P)]; kd.balance()
    def flekk(p):
        if p.z < .50 or p.z > 2.46 or p.x > .60: return .1
        q = kd.find_n(p, 2); return .078 + .015 * noise.noise(p * 9) - (q[1][2] - q[0][2]) + .5 * trinn(.72, .50, p.z) + .5 * trinn(2.34, 2.46, p.z)
    f = stoff(G, GL, .2, 2.7, .06); farge = lambda p: bland(bland(f(p), lin('#fff0d2'), .7 * trinn(.78, 1.02, p.x)), lin('#ee8a70'), .55 * trinn(.19, .05, min((p - h(.74, s * .25, 2.80)).length for s in (1, -1)))); o, t = hud(ms, 1150, farge, [(flekk, stoff(FL, '#bd7436', .5, 2.6)), (lambda p: p.z - .13, '#6b4632')], .034, fin=.14, runder=1); D = [o]
    D += nesebor(t, h(.88, 0, 2.76), .40, .35, .045, '#8a5a3c', (.8, .8, 1)); D += oyne(t, h(.48, 0, 2.94), .62, .10, .18, '#6a4326', .34, G, bryn=1.0, brynf='#8a5a30', vink=-.3); D += smil(t, h(.76, 0, 0)[:2], 1.0, h(0, 0, 2.665).z, .09, .019, '#7a3f34', n=12)
    for s in (1, -1):
        D.append(flytt(ore(.40, .125, .06, G, '#f2b49a', 130), h(.36, s * .24, 3.0), (-s * 1.25, 0, s * .25))); D += [L.ror(h(.40, s * .12, 3.10), h(.36, s * .15, 3.32), .058, .05, G, 7), L.kule(h(.355, s * .152, 3.35), .088, '#7a4a2a', seg=9)]
        p, _ = paa(t, h(.48, 0, 2.94), ret(.62, .10, s)); D += [snor([p + V((.05, s * (.10 + .04 * k), .155)), p + V((.06, s * (.18 + .06 * k), .22)), p + V((.06, s * (.23 + .08 * k), .26 - .015 * k * k))], .012, '#4a2c1e', 4, 2) for k in (-1, 0, 1)]
    mk = kurv(hals, 5); D.append(hud([egg(p + (V((-1, 0, .55)).normalized() * lerp(.33, .225, min(1, i / 9))), (.085, .05, .095)) for i, p in enumerate(mk)] + [egg(h(.20, 0, 3.08), (.10, .055, .10))], 200, '#9a5a2c', [], .026, 2)[0])
    D += [snor([(-1.06, 0, 1.48), (-1.20, .02, 1.28), (-1.20, .04, .98)], .032, G, 6), flytt(dusk((0, 0, 0), .07, '#7a4a2a'), (-1.20, .04, 1.04))]; return D
def papegoyefisk():
    T_, TL, R, Y = '#1fa7a8', '#46c8b4', '#f0709a', '#ffdc84'; ms = [egg((-.05, 0, .60), (.66, .34, .50)), egg((.26, 0, .60), (.40, .345, .44)), egg((.44, 0, .60), (.24, .24, .27)), egg((-.45, 0, .59), (.36, .22, .32)), *rekke([(-.62, 0, .59), (-.82, 0, .61)], [.20, .15])]
    f = stoff(T_, TL, .1, 1.0, .07); fg = lambda p: bland(bland(bland(f(p), lin('#3a78d8'), .75 * trinn(.74, 1.04, p.z)), lin(R), .8 * trinn(.39, .14, p.z)), lin(Y), .85 * trinn(.18, .05, abs(p.z - .60 + .10 * math.sin(p.x * 5))) * trinn(.05, -.35, p.x))
    o, t = hud(ms, 1050, fg, [], .026); D = [o]
    for j in range(6):  # skjell: små, myke halvmåner i rader
        for i in range(5):
            x = .08 - i * .165 - (j % 2) * .082; z = .30 + j * .118
            for s in (1, -1):
                h = t.ray_cast(V((x, s * 2, z)), V((0, -s, 0)), 4)
                if h[0] and abs(h[1].y) > .45: c = h[0] + h[1] * .001; D.append(snor([c + V((-.01, 0, .060)), c + V((-.072, -s * .004, 0)), c + V((-.01, 0, -.060))], .013, '#f58ab0' if (i + j) % 3 else '#ffe39a', 3, 2, spiss=.3))
    lp = L.ring((0, 0, 0), .165, .050, R, 'Z', 16, 6); D.append(flytt(lp, (.615, 0, .565), (0, 1.45, 0), (.92, 1, 1)))  # leppene rundt nebbet
    D.append(hud([egg((.67, 0, .625), (.18, .135, .110)), egg((.80, 0, .580), (.085, .100, .085), (0, .6, 0)), egg((.855, 0, .505), (.040, .050, .060), (0, .3, 0))], 190, stoff('#f2d592', '#fff3d0', .46, .68, .02), [], .016, 2)[0]); D.append(hud([egg((.645, 0, .455), (.135, .115, .070)), egg((.735, 0, .455), (.065, .075, .045))], 130, '#e8c884', [], .016, 2)[0])
    D += [snor([(.62, s * .142, .535), (.70, s * .125, .520), (.775, s * .070, .490)], .010, '#7a5a4a', 4, 3) for s in (1, -1)]; D.append(snor([paa(t := treet(D[-4]), (.66, 0, .60), (math.cos(a), 0, math.sin(a)), .002)[0] for a in (.9, .6, .3, 0, -.3)], .007, '#bfa684', 4, 1)); t = treet(o)
    D += oyne(t, (.26, 0, .76), .70, .18, .150, '#f08a2a', .16, T_, inn=.42, blikk=(.30, .03), bryn=.95, brynf='#136a78', vink=-.35)
    fin = lambda ms_, tri, f_, **k: hud(ms_, tri, f_, [], .022, 1, **k)[0]
    D.append(fin([egg((.10 - .11 * k, 0, 1.07 + .07 * math.sin(k * .62)), (.075, .035, .13), (0, -.45, 0)) for k in range(8)], 240, stoff(Y, R, 1.04, 1.22, .05))); D.append(fin([egg((-1.0, 0, .61), (.10, .045, .16)), *[egg((-1.10 - .05 * abs(k), 0, .61 + k * .115), (.13, .04, .075), (0, k * .34, 0)) for k in (-2, -1, 0, 1, 2)]], 240, lambda p: bland(lin(R), lin(Y), trinn(-1.0, -1.2, p.x))))
    for s in (1, -1):
        D.append(fin([egg((.02 - .05 * k, s * (.40 + .035 * abs(k)), .46 + .055 * k), (.17, .03, .05), (s * .0, -.25 * k + .25, s * -.55)) for k in (-1, 0, 1)], 140, lambda p: bland(lin('#ff9a4a'), lin(Y), trinn(0, -.2, p.x))))
        D.append(fin([egg((.22 - .06 * k, s * (.24 + .03 * (1 - abs(k))), .10), (.075, .17, .035), (s * -.62, 0, s * .28 * k)) for k in (-1, 0, 1)], 130, lambda p: bland(lin('#e0609a'), lin('#ffb45e'), trinn(.18, .40, abs(p.y)))))
    D.append(fin(rekke([(-.38, 0, .34), (-.55, 0, .16), (-.72, 0, .06)], [.07, .06, .04]), 80, R)); return D

# ---------------------------------------------------------------- utedoen
ROD = '#b3242b'
def fjol(p, s, farge, var=.10, fas=.018, rot=0): o = L.kasse(p, s, farge, rot, fas=fas); k = 1 + random.uniform(-var, var); g = random.random() * 9; L.mal(o, farge, f=lambda co, c: [x * k * (1 + .10 * noise.noise(V((co.x * 7 + g, co.y * 7, co.z * 1.6)))) for x in c]); return jevn(o) if fas else o
def do_():
    random.seed(3); D = []; H = '#f4eee4'; I = '#4a322c'
    for s in (1, -1):
        for k in range(6): D.append(fjol((s * .94, -.80 + k * .32, 1.27), (.07, .305, 2.34), ROD))
        D += [fjol((s * .955, y, 1.27), (.13, .13, 2.40), H, .02) for y in (-.955, .955)]; D.append(fjol((s * .78, -.955, 1.20), (.29, .07, 2.20), ROD)); D.append(fjol((s * .655, -.985, 1.17), (.085, .09, 2.16), H, .02))
    D.append(fjol((0, .94, 1.27), (1.90, .07, 2.34), ROD))
    D += [fjol((0, -.955, 2.36), (1.86, .07, .20), ROD), fjol((0, -.985, 2.27), (1.40, .09, .085), H, .02)]
    inn = L.kasse((0, .02, 1.25), (1.78, 1.80, 2.36), I, fas=0); bm = bmesh.new(); bm.from_mesh(inn.data); bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.normal.y < -.5], context='FACES'); bmesh.ops.reverse_faces(bm, faces=bm.faces); bm.to_mesh(inn.data); bm.free(); L.mal(inn, I); D.append(inn)
    D += [fjol((0, 0, .05), (2.02, 2.02, .10), '#8a5a38'), fjol((0, -1.12, .035), (1.5, .30, .07), '#8a5a38')]
    D += [fjol((0, .36, .72), (1.76, 1.0, .07), '#c08a58'), *[fjol((-.72 + k * .29, -.12, .40), (.28, .05, .60), '#a06c42') for k in range(6)]]; D += [L.ring((0, .30, .765), .235, .045, '#e6c9a0', 'Z', 18, 6), flytt(L.dreid([(.19, 0), (.19, .012)], '#1f1418', 16), (0, .30, .757))]
    D += [flytt(L.dreid([(.04, -.09), (.13, -.09), (.13, .09), (.04, .09)], '#fbf7ef', 12), (.62, .02, .87)), snor([(.62, -.02, 1.45), (.62, -.02, 1.25)], .012, '#6a4a34', 4, 1)]
    for k in range(6): x = -.80 + k * .32; h = .62 * (1 - abs(x) / 1.02); D.append(fjol((x, -.955, 2.45 + h / 2), (.305, .07, max(.08, h)), ROD))  # gavlen
    D.append(L.objekt('bak', [(-1, .955, 2.4), (1, .955, 2.4), (0, .955, 3.02)], [(0, 2, 1)], ROD, glatt=False))
    a = math.atan2(.72, 1.12); lg = 1.42
    for s in (1, -1):
        D.append(flytt(fjol((0, 0, 0), (lg, 2.36, .07), '#6b4632', .05), (s * .60, 0, 2.74), (0, s * a, 0))); D += [flytt(fjol((0, 0, 0), (lg, .07, .15), H, .02), (s * .60, y, 2.72), (0, s * a, 0)) for y in (-1.20, 1.20)]
    D.append(flytt(hjerte(.115, .05, H), (0, -1.01, 2.62)))
    random.seed(9); ms = [egg((s * u * 1.16, y, 3.09 - .70 * u), (.24, .24, .125), (0, s * a, 0)) for s in (1, -1) for u in (.10, .32, .54, .76, .97) for y in np.linspace(-1.12, 1.12, 9)] + [egg((0, y, 3.12), (.30, .22, .14)) for y in np.linspace(-1.12, 1.12, 9)] + [egg((s * 1.20, y + random.uniform(-.05, .05), 2.36 - random.uniform(0, .04)), (.12, .17, .10)) for s in (1, -1) for y in np.linspace(-1.08, 1.08, 6)]
    sn, _ = hud(ms, 700, stoff('#cfdcf2', SNO, 2.2, 2.7, .03), [], .06, 5, pels=.012, frek=4, flat=False); D.append(sn)
    for k in range(9): x = lerp(-1.12, 1.12, k / 8); z = 3.0 - .66 * abs(x); l = random.uniform(.12, .30); D.append(L.objekt('t', [(x + math.cos(q / 5 * TAU) * .034, -1.20 + math.sin(q / 5 * TAU) * .034, z - .02) for q in range(5)] + [(x, -1.20, z - .05 - l)], [((q + 1) % 5, q, 5) for q in range(5)], '#dff0ff', 1.12))
    fn = [egg((s * .98, y, .0), (.26, .30, .15)) for s in (1, -1) for y in np.linspace(-.9, .9, 5)] + [egg((x, 1.0, 0), (.30, .24, .16)) for x in np.linspace(-.8, .8, 4)]; D.append(hud(fn, 260, stoff('#cfdcf2', SNO, 0, .15, .03), [], .06, 4)[0])
    D += [L.ror((-.86, -1.04, 2.02), (-.86, -1.20, 2.06), .014, .014, '#33262a', 5), L.kasse((-.86, -1.20, 1.90), (.12, .12, .17), '#ffc25a', glod=1.55, fas=.02), L.kasse((-.86, -1.20, 2.00), (.16, .16, .035), '#33262a', fas=.01), L.kasse((-.86, -1.20, 1.80), (.15, .15, .03), '#33262a', fas=.01)]; return D
HJ = [(16 * math.sin(t) ** 3 / 17, (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) / 17) for t in [k / 26 * TAU for k in range(26)]]
def hjerte(r, tykk, farge): n = len(HJ); o = L.objekt('h', [(x * r, y, z * r) for y in (-tykk / 2, tykk / 2) for x, z in HJ], [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(k, n + k, n + (k + 1) % n, (k + 1) % n) for k in range(n)], farge, glatt=False); L.rett(o); return L.mal(L.endre(o, ('BEVEL', dict(width=tykk * .28, segments=1, limit_method='ANGLE'))), farge)
def dor_():
    """Døra har hengselet i origo: den går fra x = 0 til 1,22, og utsiden vender mot -y (spillets +z)."""
    B, H, t = 1.22, 2.10, .06; cx, cz, r = B / 2, 1.52, .205; bm = bmesh.new(); ytre = [bm.verts.new((x, 0, z)) for x, z in ((0, 0), (B / 4, 0), (B / 2, 0), (B * .75, 0), (B, 0), (B, H / 3), (B, H * .66), (B, H), (B * .75, H), (B / 2, H), (B / 4, H), (0, H), (0, H * .66), (0, H / 3))]; hj = [bm.verts.new((cx + x * r, 0, cz + z * r)) for x, z in HJ]
    E = [bm.edges.new((q[k], q[(k + 1) % len(q)])) for q in (ytre, hj) for k in range(len(q))]; bmesh.ops.triangle_fill(bm, use_beauty=True, edges=E)
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if (f.calc_center_median() - V((cx, 0, cz))).length < r * .55], context='FACES_ONLY'); g = bmesh.ops.extrude_face_region(bm, geom=list(bm.faces)); bmesh.ops.translate(bm, vec=(0, t, 0), verts=[v for v in g['geom'] if isinstance(v, bmesh.types.BMVert)]); bmesh.ops.translate(bm, vec=(0, -t / 2, 0), verts=bm.verts); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    m = L.D.meshes.new('dor'); bm.to_mesh(m); bm.free(); o = L.D.objects.new('dor', m); L.C.scene.collection.objects.link(o); L.mal(o, ROD); D = [o]; random.seed(4)
    for k in (1, 2, 3):
        x = B * k / 4
        for z0, z1 in (((.02, cz - .22), (cz + .13, H - .02)) if k == 2 else ((.02, H - .02),)): D += [L.kasse((x, s * (t / 2 + .001), (z0 + z1) / 2), (.016, .006, z1 - z0), '#6a1218', fas=0) for s in (-1, 1)]
    D += [snor([(cx + x * (r + .022), -t / 2 - .012, cz + z * (r + .022)) for x, z in HJ + HJ[:1]], .026, '#f4eee4', 5, 0, spiss=.01)]; W = '#f4eee4'
    D += [fjol((B / 2, -t / 2 - .02, z), (B - .02, .045, .13), W, .02) for z in (.24, 1.06, 1.94)]; dx, dz = B - .20, .82 - .14; D.append(flytt(fjol((0, 0, 0), (math.hypot(dx, dz), .04, .11), W, .02), (B / 2, -t / 2 - .018, .65), (0, -math.atan2(dz, dx), 0)))
    D += [L.kule((B - .11, -t / 2 - .085, 1.06), .055, GULL, seg=10), L.ror((B - .11, -t / 2 - .03, 1.06), (B - .11, -t / 2 - .08, 1.06), .022, .022, GULL, 6)]; D += [fjol((.13, -t / 2 - .048, z), (.26, .016, .06), '#33262a', 0, .006) for z in (.24, 1.94)]; D.append(fjol((B / 2, t / 2 + .015, .24), (B - .1, .03, .12), '#8f1c22', .03)); D.append(fjol((B / 2, t / 2 + .015, 1.94), (B - .1, .03, .12), '#8f1c22', .03)); return D
def planke():
    """En løs fjøl: rett ende med en rest av den hvite lista til venstre, brukket ende med lyst treverk til høyre."""
    m = lambda P, f, z0=0, z1=.075: (lambda n: jevn(L.mal(L.endre(L.objekt('p', [(x, y, z) for z in (z0, z1) for x, y in P], [tuple(range(n))[::-1], tuple(range(n, 2 * n))] + [(k, (k + 1) % n, n + (k + 1) % n, n + k) for k in range(n)], f, glatt=False), ('BEVEL', dict(width=.012, segments=1, limit_method='ANGLE'))), f, f=lambda co, c: [x * (1 + .16 * noise.noise(V((co.x * 2, co.y * 16, 3)))) for x in c])))(len(P))
    kant = [(.60, -.15), (.68, -.10), (.57, -.05), (.71, .02), (.60, .07), (.66, .15)]; brudd = [(.62, -.142), (.80, -.095), (.655, -.05), (.86, .015), (.675, .07), (.76, .142)]
    return [m([(-.80, -.15), (-.3, -.15), (.2, -.15), *kant, (.2, .15), (-.3, .15), (-.80, .15)], ROD), m([(.48, -.142), *brudd, (.48, .142)], '#e0b080', .012, .063), m([(-.74, -.165), (-.62, -.165), (-.60, .165), (-.72, .165)], '#f4eee4', .06, .105), *[L.kule((x, y, z), .020, '#5a4a50', seg=6, s=(1, 1, .5)) for x, y, z in ((-.68, -.08, .106), (-.67, .08, .106), (.30, -.07, .076), (.31, .07, .076))]]
def rull_(gull=False):
    F, M_ = (GULL, '#e0a010') if gull else ('#fbf8f1', '#ddd6ca'); n = 28; Ro, Ri, h = .46, .17, .44; f = lambda a, z: 1 if gull else 1 + .010 * math.sin(a * 12) * math.sin(z * 22); pr = [(Ri, -h), (Ro - .05, -h), (Ro - .01, -h + .03), *[(Ro, lerp(-h + .08, h - .08, k / (1 if gull else 5))) for k in range(2 if gull else 6)], (Ro - .01, h - .03), (Ro - .05, h), (Ri, h)]
    ve = [(math.cos(k / n * TAU) * r * (f(k / n * TAU, z) if r > Ro - .005 else 1), math.sin(k / n * TAU) * r * (f(k / n * TAU, z) if r > Ro - .005 else 1), z + h) for r, z in pr for k in range(n)]; fa = [(j * n + k, j * n + (k + 1) % n, (j + 1) * n + (k + 1) % n, (j + 1) * n + k) for j in range(len(pr) - 1) for k in range(n)]; D = [L.objekt('r', ve, fa, F)]
    ve = [(math.cos(k / 14 * TAU) * (Ri + .003) * q, math.sin(k / 14 * TAU) * (Ri + .003) * q, z) for q, z in ((1.0, 2 * h + .004), (.86, 2 * h + .004), (.86, -.002), (1.0, -.002)) for k in range(14)]; D.append(L.objekt('r', ve, [(j * 14 + k, j * 14 + (k + 1) % 14, (j + 1) * 14 + (k + 1) % 14, (j + 1) * 14 + k) for j in range(3) for k in range(14)], M_ if gull else '#c08a58')); L.rett(D[-1])
    D += [L.ring((0, 0, 2 * h - .002), q, .009 if not gull else .012, M_, 'Z', 22, 3) for q in ((.25, .33) if not gull else (.25, .34))]
    ark = kurv([V((math.cos(a) * (Ro + .012), math.sin(a) * (Ro + .012), 0)) for a in (-2.3, -1.9, -1.5)] + [V((.17, -.50, 0)), V((.33, -.54, 0)), V((.48, -.50, 0)), V((.60, -.54, 0))], 2); P = [q + V((0, 0, z)) for q in ark for z in (.03, 2 * h - .03)]; a = L.objekt('ark', P, [(2 * k, 2 * k + 2, 2 * k + 3, 2 * k + 1) for k in range(len(ark) - 1)], F); L.endre(a, ('SOLIDIFY', dict(thickness=.018, offset=0))); L.rett(a); a.data.polygons.foreach_set('use_smooth', [True] * len(a.data.polygons)); D.append(L.mal(a, F))
    if gull:  # rutemønster i relieff, og en rød sløyfe
        D += [L.snor([(math.cos(a0 + s * u * 1.15) * (Ro + .001), math.sin(a0 + s * u * 1.15) * (Ro + .001), .06 + .76 * u) for u in np.linspace(0, 1, 5)], .015, '#ffd257', 3) for s in (1, -1) for k in range(8) for a0 in [-.55 + k / 8 * 3.7 + (0 if s > 0 else 1.15)]]
        D += [L.ring((0, 0, z), Ro - .002, .022, '#ffd257', 'Z', 26, 4) for z in (.045, 2 * h - .045)]; D += L.sloyfe(0, 0, 2 * h + .01, .52, '#d8202f', 8)
    return D

# ---------------------------------------------------------------- bæsjen: blank, brun og mer morsom enn ekkel
BR, BRL, BRM = '#7a4a26', '#a3683a', '#5b3418'
def ruke():
    P, R = [], [];
    for k in range(64): u = k / 63; a = u * TAU * 3.15; r = lerp(.345, .035, u ** 1.15); P.append((math.cos(a) * r, math.sin(a) * r, .13 + .60 * u)); R.append(lerp(.165, .075, u))
    ms = [egg(p, r) for p, r in zip(P, R)] + [egg((0, 0, .12 + .1 * k), .30 - .055 * k) for k in range(5)] + rekke([P[-1], (.03, .02, .84), (.10, .0, .90)], [.075, .05, .022], .3); return [hud(ms, 1000, stoff(BRM, BRL, .0, .8, .06), [], .02, 2)[0]]
def kule_(): random.seed(2); o, t = hud([egg((0, 0, .44), (.5, .5, .455)), *[egg(V((0, 0, .44)) + V((random.gauss(0, 1), random.gauss(0, 1), random.gauss(0, 1))).normalized() * .36, .17) for _ in range(16)]], 420, stoff(BRM, BRL, 0, .8, .15), [], .035, 4); return [o, *[(lambda p, n, d: snor([p - d * .09, p + n * .012, p + d * .09], .013, '#d9b566', 4, 1))(*(lambda h: (h[0], h[1], h[1].orthogonal().normalized() @ M4.Rotation(k * 1.7, 3, h[1])))(paa(t, (0, 0, .44), (math.cos(k * 2.4), math.sin(k * 2.4), .9 - .13 * k), .004))) for k in range(10)]]
def perle(): return [hud([egg((-.12, 0, .30), (.34, .30, .30)), egg((.16, 0, .30), (.34, .27, .27)), egg((.40, 0, .32), (.10, .10, .10))], 170, stoff('#4d2f1c', '#7a4e30', 0, .6, .05), [], .04, 4)[0]]
def terning(): o = L.kasse((0, 0, .46), (.92, .92, .92), BR, fas=0); L.endre(o, ('BEVEL', dict(width=.16, segments=3)), ('SUBSURF', dict(levels=0))); L.mal(o, BR, f=lambda co, c: [x * (1 + .16 * noise.noise(co * 3.4)) for x in bland(lin(BRM), lin(BRL), trinn(0, .9, co.z))]); [setattr(v, 'co', v.co * (1 + .035 * noise.noise(v.co * 2.6))) for v in o.data.vertices]; o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); return [o]
def klatt():
    n = 34; ut_ = lambda a: 1 + .07 * math.sin(a * 3 + 1) + .05 * math.sin(a * 5 + 2) + .03 * math.sin(a * 9); pr = [(.50, 0), (.515, .045), (.47, .095), (.41, .088), (.355, .125), (.29, .112), (.235, .150), (.16, .138), (.10, .175), (.03, .16)]
    ve = [(math.cos(k / n * TAU) * r * lerp(1, ut_(k / n * TAU), min(1, r / .4)), math.sin(k / n * TAU) * r * lerp(1, ut_(k / n * TAU), min(1, r / .4)), z * (1 + .12 * math.sin(k / n * TAU * 2 + r * 9))) for r, z in pr for k in range(n)]; o = L.objekt('k', ve, [(j * n + k, j * n + (k + 1) % n, (j + 1) * n + (k + 1) % n, (j + 1) * n + k) for j in range(len(pr) - 1) for k in range(n)] + [tuple((len(pr) - 1) * n + k for k in range(n))], BR)
    return [L.mal(o, BR, f=lambda co, c: [x * (1 + .10 * noise.noise(co * 8)) for x in bland(lin('#5f4a1e'), lin('#94743a'), trinn(.02, .17, co.z))]), *[L.kule((math.cos(a) * r, math.sin(a) * r, .015), .05 * q, '#7a5f2c', seg=8, s=(1, 1, .6)) for a, r, q in ((.4, .60, 1), (2.2, .62, .7), (3.9, .61, .9), (5.1, .59, .6))]]
def polse(): return [hud(rekke([(-.40, .06, .17), (-.15, -.05, .18), (.12, .05, .18), (.38, -.02, .19)], [.135, .175, .172, .13], .35) + [egg((.50, -.03, .22), (.05, .05, .05)), egg((-.50, .09, .16), (.06, .07, .07))], 380, stoff(BRM, BRL, 0, .35, .08), [], .024, 2, form=lambda p, n: p - n * (.022 * max(0, math.cos(p.x * 21)) ** 3))[0]]
def sprut():
    random.seed(6); n = 11; ms = [egg((0, 0, .02), (.24, .22, .07))]
    for k in range(n): a = k / n * TAU + random.uniform(-.14, .14); l = random.uniform(.32, .47); ms += rekke([(0, 0, .02), (math.cos(a) * l * .6, math.sin(a) * l * .6, .015), (math.cos(a) * l, math.sin(a) * l, .015)], [.07, .032, .048 + .02 * (k % 2)], .5)
    return [hud(ms, 520, stoff('#e2e4ea', '#ffffff', 0, .06, .03), [(lambda p: ((p.x - .02) ** 2 + (p.y * 1.15) ** 2) ** .5 - .105 - .03 * noise.noise(p * 9), '#6d6a4c')], .018, 3)[0], *[L.kule((math.cos(a) * r, math.sin(a) * r, .012), q, '#f4f5f8', seg=7, s=(1, 1, .5)) for a, r, q in ((.3, .56, .035), (1.7, .58, .028), (2.9, .55, .04), (4.4, .57, .03), (5.6, .56, .026))]]
def krill():
    random.seed(8); ms = [egg((0, 0, .20), (.34, .32, .20))] + [egg((math.cos(a) * .32, math.sin(a) * .30, .14), (.17, .16, .14)) for a in [k / 9 * TAU for k in range(9)]] + [egg((math.cos(a) * .17, math.sin(a) * .16, .34), (.16, .15, .13)) for a in [k / 5 * TAU + .4 for k in range(5)]] + [egg((.02, 0, .44), .13)]
    o, t = hud(ms, 700, stoff('#e0583a', '#ff9a78', 0, .5, .12), [], .026, 2); D = [o]
    for k in range(7):  # små reker stikker ut
        p, n = paa(t, (0, 0, .15), (math.cos(k * 2.4), math.sin(k * 2.4), .35 + .16 * (k % 4))); s = n.orthogonal().normalized(); D.append(snor([p - s * .07 - n * .01, p - s * .05 + n * .045, p + s * .02 + n * .06, p + s * .07 + n * .015], lambda u: lerp(.026, .012, u), '#ffc2a8', 5, 2, 1.12)); D.append(L.kule(p - s * .062 + n * .02, .010, '#2a1220', seg=5))
    return D
def sand():
    random.seed(3); ms = [egg((0, 0, .0), (.50, .48, .16)), egg((0, 0, .10), (.36, .34, .18)), egg((.0, .0, .22), (.22, .21, .16)), egg((.01, 0, .34), (.11, .11, .12)), *[egg((math.cos(a) * .40, math.sin(a) * .38, .02), (.13, .13, .07)) for a in [k / 8 * TAU + .3 for k in range(8)]]]
    o, t = hud(ms, 420, lambda p: [x * (1 + .12 * noise.noise(p * 30) + .08 * noise.noise(p * 11)) for x in bland(lin('#dcb888'), lin('#f6e2b8'), trinn(0, .4, p.z))], [], .026, 4, form=lambda p, n: p + V((0, 0, .010 * math.sin(math.hypot(p.x, p.y) * 46)))); D = [o]
    p, n = paa(t, (0, 0, .1), (.55, -.75, .45)); skj = [L.objekt('sj', [(0, 0, 0)] + [V((math.sin(a) * .115 * (1 + .06 * math.cos(a * 14)), -.02 - .022 * math.cos(a * 14), math.cos(a) * .115 * (1 + .06 * math.cos(a * 14)))) for a in np.linspace(-1.25, 1.25, 15)], [(0, k, k + 1) for k in range(1, 15)], '#f58a9a')]; L.endre(skj[0], ('SOLIDIFY', dict(thickness=.02))); L.rett(skj[0]); L.mal(skj[0], '#f58a9a'); D.append(flytt(skj[0], p + n * .01, (-.5, .2, .55))); return D

# ---------------------------------------------------------------- bygging
LAGE = {**{n: globals()[n] for n in DYR}, 'do': do_, 'dor': dor_, 'planke': planke, 'rull': rull_, 'gullrull': lambda: rull_(True), 'kule': kule_, **{n: globals()[n] for n in 'ruke perle terning klatt polse sprut krill sand'.split()}}
BLANKE = {'ruke', 'kule', 'perle', 'terning', 'klatt', 'polse', 'krill'}
SKALA = dict(hest=.88, ku=.94, sau=.92, panda=.89, hone=.90, gaas=.92, sjiraff=1.05, mus=.95)  # høydene er karikaturer, men rekkefølgen stemmer: mus .9, gås 1.5, ku 2.1, elefant 2.9, sjiraff 3.4
def bygg(L_):
    global L; L = L_; os.makedirs(LAGER, exist_ok=True); bare = [b for b in os.environ.get('BAESJ_BARE', '').split(',') if b]; ut = []
    for n in DYR + TING:
        fil = f'{LAGER}/{n}.blend'
        if bare and n not in bare and os.path.exists(fil):
            with bpy.data.libraries.load(fil) as (a, b): b.objects = list(a.objects)
            o = b.objects[0]; bpy.context.scene.collection.objects.link(o); o.name = 'baesj_' + n; o.hide_render = True; ut.append(o); continue
        random.seed(1); o = ferdig(LAGE[n](), n, *((.7, .85) if n in DYR else (.8, .9) if n == 'do' else (.25, .8)), etter=blank if n in BLANKE else (lambda q, k=SKALA[n]: flytt(q, s=k)) if n in SKALA else None); bpy.data.libraries.write(fil, {o}); ut.append(o); print('lek-laget', n, sum(len(p.vertices) - 2 for p in o.data.polygons), 'trekanter', [round(x, 2) for x in o.dimensions], flush=True)
    for o in ut: avrund(o)
    if os.environ.get('BAESJ_BILDE'): tegn({o.name[6:]: o for o in ut}, os.environ['BAESJ_BILDE'])
    return ut

def tegn(alle, mappe):
    """Prøvebilder og portretter med Cycles. Stoffet leser hjørnefargene, som i spillet: gull er metall, mørkt og lakk er blankt, resten er filt."""
    D, C = bpy.data, bpy.context; s = C.scene; os.makedirs(mappe, exist_ok=True); hva = os.environ.get('BAESJ_HVA', 'ark').split(','); hvem = [b for b in os.environ.get('BAESJ_VIS', os.environ.get('BAESJ_BARE', '')).split(',') if b]
    m = D.materials.new('vis'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; a = nt.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'Col'; nt.links.new(a.outputs['Color'], b.inputs['Base Color']); sep = nt.nodes.new('ShaderNodeSeparateColor'); nt.links.new(a.outputs['Color'], sep.inputs[0])
    def matte(op, x, y): n = nt.nodes.new('ShaderNodeMath'); n.operation = op; [nt.links.new(q, n.inputs[i]) if hasattr(q, 'links') else setattr(n.inputs[i], 'default_value', q) for i, q in enumerate((x, y))]; return n.outputs[0]
    r, g, bl = sep.outputs; gr, br = matte('DIVIDE', g, r), matte('DIVIDE', bl, r); gull = matte('MULTIPLY', matte('MULTIPLY', matte('GREATER_THAN', gr, .45), matte('LESS_THAN', gr, .88)), matte('MULTIPLY', matte('LESS_THAN', br, .12), matte('GREATER_THAN', r, .15)))
    mork = matte('LESS_THAN', matte('MAXIMUM', r, matte('MAXIMUM', g, bl)), .03); al = a.outputs['Alpha']; lakk = matte('MULTIPLY', matte('LESS_THAN', al, .99), matte('GREATER_THAN', al, .9)); nt.links.new(gull, b.inputs['Metallic']); nt.links.new(matte('SUBTRACT', .72, matte('MULTIPLY', matte('MAXIMUM', matte('MAXIMUM', gull, mork), lakk), .52)), b.inputs['Roughness'])
    b.inputs['Sheen Weight'].default_value = .35; b.inputs['Sheen Roughness'].default_value = .4; nt.links.new(a.outputs['Color'], b.inputs['Emission Color']); nt.links.new(matte('MULTIPLY', matte('MAXIMUM', 0, matte('SUBTRACT', .91, al)), 5), b.inputs['Emission Strength'])
    for o in alle.values(): o.data.materials.clear(); o.data.materials.append(m); o.hide_render = True
    s.render.engine = 'CYCLES'; s.cycles.samples = int(os.environ.get('BAESJ_PROVER', '14')); s.cycles.use_denoising = True; s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; s.view_settings.exposure = float(os.environ.get('BAESJ_LYS', '.35')); s.render.film_transparent = True; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
    w = s.world; w.use_nodes = True; bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (.24, .27, .42, 1); bg.inputs[1].default_value = .85; lamper = []
    def lampe(p, e, f, st, mot): l = D.lights.new('l', 'AREA'); l.energy = e; l.color = f; l.size = st; o = D.objects.new('l', l); o.location = p; o.rotation_euler = (V(mot) - V(p)).to_track_quat('-Z', 'Y').to_euler(); s.collection.objects.link(o); lamper.append(o)
    kam = D.objects.new('k', D.cameras.new('k')); s.collection.objects.link(kam); s.camera = kam; kam.data.type = 'ORTHO'
    def bilde(o, navn, d, px, luft=1.06, passe=None):
        o.hide_render = False; P = np.empty(len(o.data.vertices) * 3, np.float32); o.data.vertices.foreach_get('co', P); P = P.reshape(-1, 3); d = V(d).normalized(); q = d.to_track_quat('Z', 'Y'); hx, hy = np.array(q @ V((1, 0, 0))), np.array(q @ V((0, 1, 0))); x, y = P @ hx, P @ hy; mi = V((P.max(0) + P.min(0)) / 2); st = max(x.max() - x.min(), y.max() - y.min()) * luft
        k = V(hx) * ((x.max() + x.min()) / 2 - mi.dot(V(hx))) + V(hy) * ((y.max() + y.min()) / 2 - mi.dot(V(hy))); kam.location = mi + k + d * 20; kam.rotation_euler = q.to_euler(); kam.data.ortho_scale = st; R = st / 2
        for l in lamper: D.objects.remove(l)
        lamper.clear(); side = V(hx); opp = V(hy); lampe(mi + (d * 1.5 - side * 1.5 + V((0, 0, 1.7))) * R * 1.6, 95 * R * R, (1, .88, .72), R * 1.6, mi); lampe(mi + (d * 1.5 + side * 2.0 + V((0, 0, .5))) * R * 1.6, 26 * R * R, (.72, .82, 1), R * 1.6, mi); lampe(mi + (-d * 1.6 + side * .9 + V((0, 0, 1.9))) * R * 1.6, 110 * R * R, (.66, .78, 1), R * 1.2, mi)
        s.render.resolution_x = s.render.resolution_y = px; s.render.filepath = f'{mappe}/{navn}.png'; bpy.ops.render.render(write_still=True); o.hide_render = True
    for n in [n for n in DYR + TING if not hvem or n in hvem]:
        o = alle[n]
        if 'ark' in hva and n in DYR: bilde(o, f'{n}-skra', (1, -.85, .22), 330); bilde(o, f'{n}-foran', (1, -.12, .12), 330); bilde(o, f'{n}-side', (.08, -1, .10), 330)
        if 'ting' in hva and n in TING: bilde(o, f'{n}-skra', (.55, -1, .45), 330)
        if 'portrett' in hva and n in DYR: bilde(o, f'p-{n}', (1, -.72, .20), 400, 1.03)
    if 'scene' in hva:  # do med døra på gløtt og et dyr foran, for å se at målene stemmer
        for i, (hv, form) in enumerate([q.split('+') for q in os.environ.get('BAESJ_FIRE', 'elefant+kule,ku+klatt,vombat+terning,mus+perle').split(',')]):
            x = (i - 1.5) * 3.3; legg = []
            for n, p, r_, st in (('do', (x, 0, 0), 0, 1), ('dor', (x - .61, -1.0, .10), -1.95, 1), (hv, (x + .1, -3.1, 0), -math.pi / 2 + .45, .85), (form, (x + 1.1, -3.9, 0), .4, .5)): q = D.objects.new('v', alle[n].data); q.matrix_world = M4.Translation(p) @ M4.Rotation(r_, 4, 'Z') @ M4.Scale(st, 4); s.collection.objects.link(q)
        g = L.kasse((0, 0, -.05), (60, 60, .1), '#b9c6de', fas=0); g.data.materials.append(m); mi = V((0, -1.5, 1.6)); lampe((-7, -12, 9), 2600, (1, .88, .72), 5, mi); lampe((9, -9, 5), 500, (.7, .8, 1), 5, mi); lampe((3, 7, 8), 1800, (.6, .75, 1), 4, mi)
        kam.data.type = 'PERSP'; kam.data.lens = 44; kam.location = (0, -17.5, 3.6); kam.rotation_euler = (mi - V(kam.location)).to_track_quat('-Z', 'Y').to_euler(); s.render.resolution_x, s.render.resolution_y = 1100, 520; s.render.filepath = f'{mappe}/scene.png'; bpy.ops.render.render(write_still=True)
