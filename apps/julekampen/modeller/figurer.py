# Figurene i Julekampen: tolv håndsydde filtfigurer og Kullnissen. Kjøres fra apps/julekampen:
#   python modeller/figurer.py [0,1,2 …] [lett|full]     skriver .gen/fig-<nr>.glb (lett) og .gen/fig-x<nr>.glb (full)
#   node modeller/pakk-fig.mjs                            pakker dem til modeller/ut/
# Hver figur blir til: f{i}k (kropp med føtter), f{i}h (hode med ansikt, nullpunkt i halsen), f{i}a (venstre arm, speiles), og f{i}p og f{i}q (pynt på kropp og hode: sting og småting).
# Tallene for øyne, bryn, munn og løse deler ligger som ekstradata på hodet, og scene/figurer.js bruker dem til å bevege ansiktet.
import sys, os
import json, struct, math
import numpy as np
import bpy  # må lastes før mathutils
from mathutils.bvhtree import BVHTree

# === Verktøykassa: små byggeklosser i numpy (kurver, dreide former, slanger, puter, filtlapper, sting, pels, øyne og munn) ===
# Alt bygges som punktnett med y opp og ansiktet mot +z, akkurat som i Three.js, så ingenting må snus på veien ut. Blender (bpy) brukes bare til
# strålene som finner overflater og baker skygge. Hvert punkt har farge (alfa under 1 = lyser selv, se scene/stoff.js) og vekter til knoklene under.
# Knoklene. Rekkefølgen må være den samme i scene/figurer.js.
HOFTE, TORSO, HODE, AV, UV, AH, UH, BV, BH, IV, IH, LV, LH, NV, NH, YV, YH, MV, MH, MO, MU, DA, DB, SV = range(24)
SPEIL = {AV: AH, UV: UH, BV: BH, IV: IH, LV: LH, NV: NH, YV: YH, MV: MH, DA: DB}
SPEIL.update({b: a for a, b in list(SPEIL.items())})
TETT = [1.0]  # tettheten på nettet: 1 er den lette utgaven, 1,5 den fulle
rng = np.random.default_rng(7)

def ant(x, minst=3, jevn=1): return max(minst, int(round(x * TETT[0] / jevn)) * jevn)
def lin(h):
    if not isinstance(h, str): return np.asarray(h, float)
    c = np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) / 255
    return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def alfa(glod): return 1 - (glod - 1) / 3
def glatt(a, b, x): t = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def norm(v): v = np.asarray(v, float); return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
def rot(akse, v):
    a = norm(akse); c, s = math.cos(v), math.sin(v); x, y, z = a
    return np.array([[c + x * x * (1 - c), x * y * (1 - c) - z * s, x * z * (1 - c) + y * s], [y * x * (1 - c) + z * s, c + y * y * (1 - c), y * z * (1 - c) - x * s], [z * x * (1 - c) - y * s, z * y * (1 - c) + x * s, c + z * z * (1 - c)]])

class Bolger:
    """Mykt tilfeldig mønster: en sum av sinusbølger. Gir hver figur sine egne små ujevnheter."""
    def __init__(s, frekvens, n=7):
        s.k = norm(rng.normal(size=(n, 3))) * frekvens * rng.uniform(.6, 1.5, (n, 1)); s.f = rng.uniform(0, 6.28, n)
    def __call__(s, p): return np.sin(p @ s.k.T + s.f).sum(1) / len(s.f) * 1.7

def normaler(p, f):
    _, i = np.unique(np.round(p, 4), axis=0, return_inverse=True); i = i.ravel(); a = np.cross(p[f[:, 1]] - p[f[:, 0]], p[f[:, 2]] - p[f[:, 0]])
    N = np.zeros((i.max() + 1, 3))
    for k in range(3): np.add.at(N, i[f[:, k]], a)
    return norm(N[i])

class Nett:
    """Et stykke av figuren: punkter, trekanter, farger, vekter og hvor mye bakt skygge det skal ta imot."""
    def __init__(s, p, f, c='#ffffff', bein=TORSO, glod=1, ao=1, n=None, hindrer=True):
        s.p = np.asarray(p, float).reshape(-1, 3); s.f = np.asarray(f, int).reshape(-1, 3); s.n = normaler(s.p, s.f) if n is None else np.asarray(n, float)
        k = len(s.p); s.c = np.ones((k, 4)); s.farge(c, glod); s.b = np.zeros((k, 4), int); s.b[:, 0] = bein; s.w = np.zeros((k, 4)); s.w[:, 0] = 1; s.ao = np.full(k, float(ao)); s.hindrer = hindrer
    def farge(s, c, glod=None):
        """c: '#hex', eller en funksjon av punktene som gir lineær farge."""
        v = c(s.p) if callable(c) else lin(c); s.c[:, :3] = v
        if glod is not None: s.c[:, 3] = alfa(glod)
        return s
    def toning(s, akse, stopp):
        """Fargeovergang langs en akse (0, 1, 2) eller en funksjon: stopp = [(verdi, '#hex'), …]"""
        x = akse(s.p) if callable(akse) else s.p[:, akse]; v = [a for a, _ in stopp]; k = np.array([lin(h) for _, h in stopp])
        s.c[:, :3] = np.stack([np.interp(x, v, k[:, i]) for i in range(3)], 1); return s
    def flekk(s, styrke=.07, frekvens=9): s.c[:, :3] *= 1 + styrke * Bolger(frekvens)(s.p)[:, None]; return s
    def ujevn(s, hoyde=.006, frekvens=9): s.p = s.p + s.n * (hoyde * Bolger(frekvens)(s.p))[:, None]; return s.nye_normaler()
    def nye_normaler(s): s.n = normaler(s.p, s.f); return s
    def flytt(s, x=0, y=0, z=0): s.p = s.p + [x, y, z]; return s
    def skaler(s, x, y=None, z=None): k = np.array([x, x if y is None else y, x if z is None else z], float); s.p = s.p * k; s.n = norm(s.n / k); return s
    def roter(s, akse, v, om=(0, 0, 0)): R = rot(akse, v); s.p = (s.p - om) @ R.T + om; s.n = s.n @ R.T; return s
    def form(s, fn): s.p = fn(s.p.copy()); return s.nye_normaler()
    def bein(s, b): s.b[:] = 0; s.b[:, 0] = b; s.w[:] = 0; s.w[:, 0] = 1; return s
    def vekt(s, fn):
        """fn(p) gir {knokkel: vekt}. Det som mangler på 1 går til knokkelen stykket hadde fra før."""
        q = fn(s.p); gammel = s.b[:, 0].copy(); sm = sum(np.broadcast_to(v, len(s.p)) for v in q.values()); l = [(np.full(len(s.p), k), np.broadcast_to(v, len(s.p))) for k, v in q.items()] + [(gammel, np.clip(1 - sm, 0, 1))]
        l = l[:4]; s.b = np.zeros((len(s.p), 4), int); s.w = np.zeros((len(s.p), 4))
        for i, (b, v) in enumerate(l): s.b[:, i] = b; s.w[:, i] = v
        s.w /= np.maximum(s.w.sum(1, keepdims=True), 1e-9); s.b[s.w < 1e-4] = 0; return s
    def kopi(s): q = object.__new__(Nett); [setattr(q, k, v.copy() if isinstance(v, np.ndarray) else v) for k, v in s.__dict__.items()]; return q
    def speil(s): q = s.kopi(); q.p[:, 0] *= -1; q.n[:, 0] *= -1; q.f = q.f[:, ::-1]; q.b = np.vectorize(lambda b: SPEIL.get(b, b))(q.b); return q

def samle(l):
    l = [x for x in flat(l) if len(x.f)]; q = object.__new__(Nett); n = np.cumsum([0] + [len(x.p) for x in l]); q.f = np.concatenate([x.f + d for x, d in zip(l, n)]); q.hindrer = True
    for k in 'pncbw': setattr(q, k, np.concatenate([getattr(x, k) for x in l]))
    q.ao = np.concatenate([x.ao for x in l]); return q
def flat(l): return [y for x in l for y in flat(x)] if isinstance(l, (list, tuple)) else [l]
def par(x): return [x, x.speil()] if isinstance(x, Nett) else [x, [q.speil() for q in flat(x)]]

def kurve(P, m, lukket=False):
    """Myk kurve gjennom punktene, delt i m like lange steg. Kolonner etter de tre første (tykkelse, vridning) følger med."""
    P = np.asarray(P, float); k = min(3, P.shape[1])
    if lukket: P = np.concatenate([P[-2:], P, P[:3]])
    if len(P) == 2: return P[0] + (P[1] - P[0]) * np.linspace(0, 1, m)[:, None]
    t = np.concatenate([[0], np.cumsum(np.maximum(np.linalg.norm(np.diff(P[:, :k], axis=0), axis=1), 1e-6) ** .5)]); d = np.diff(t)[:, None]; s = np.diff(P, axis=0) / d
    T = np.empty_like(P); T[1:-1] = (s[:-1] * d[1:] + s[1:] * d[:-1]) / (d[:-1] + d[1:]); T[0] = 1.5 * s[0] - .5 * T[1]; T[-1] = 1.5 * s[-1] - .5 * T[-2]
    a, b = (t[2], t[-3]) if lukket else (t[0], t[-1]); u = np.linspace(a, b, 40 * len(P)); i = np.clip(np.searchsorted(t, u, 'right') - 1, 0, len(P) - 2); h = d[i]; x = ((u - t[i])[:, None]) / h
    Q = (2 * x ** 3 - 3 * x ** 2 + 1) * P[i] + (x ** 3 - 2 * x ** 2 + x) * h * T[i] + (-2 * x ** 3 + 3 * x ** 2) * P[i + 1] + (x ** 3 - x ** 2) * h * T[i + 1]
    L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(Q[:, :k], axis=0), axis=1))]); v = np.linspace(0, L[-1], m + 1)[:-1] if lukket else np.linspace(0, L[-1], m)
    return np.stack([np.interp(v, L, Q[:, j]) for j in range(P.shape[1])], 1)

def gitter(P, rundt=True, behold=False, **k):
    """Rader med punkter blir til et nett. Rundt: raden biter seg selv i halen."""
    m, n, _ = P.shape; i = np.arange(m * n).reshape(m, n); p = P.reshape(-1, 3); a, b = (i, np.roll(i, -1, 1)) if rundt else (i[:, :-1], i[:, 1:]); a, b, d, c = a[:-1].ravel(), b[:-1].ravel(), a[1:].ravel(), b[1:].ravel()
    kort = np.linalg.norm(p[a] - p[c], axis=1) <= np.linalg.norm(p[b] - p[d], axis=1) + 1e-9
    f = np.concatenate([np.where(kort[:, None], np.stack([a, b, c], 1), np.stack([a, b, d], 1)), np.where(kort[:, None], np.stack([a, c, d], 1), np.stack([b, c, d], 1))])
    if not behold: f = f[np.linalg.norm(np.cross(p[f[:, 1]] - p[f[:, 0]], p[f[:, 2]] - p[f[:, 0]]), axis=1) > 1e-9]
    return Nett(p, f, **k)

def dreid(prof, n=24, m=12, sx=1, sz=1, mod=None, start=0, **k):
    """Dreid form: prof = [(radius, y), …] nedenfra og opp. mod(vinkel, del, r, y) gir (r, y). Vinkel 0 er rett fram."""
    n, m = ant(n, 6, 2), ant(m, 3); P = kurve(prof, m); th = (np.arange(n) / n * 2 * math.pi + start)[None]; r, y = np.maximum(P[:, :1], 0), P[:, 1:2]; v = np.linspace(0, 1, m)[:, None]
    if mod: r, y = mod(th, v, r, y)
    r, y = np.broadcast_to(r, (m, n)), np.broadcast_to(y, (m, n)); return gitter(np.stack([r * np.sin(th) * sx, y, r * np.cos(th) * sz], 2), **k)

def egg(midt, r, n=18, m=11, e=2.0, **k):
    """Avlang kule. e over 2 gir en mykt firkantet form."""
    n, m = ant(n, 6, 2), ant(m, 4); r = np.broadcast_to(np.asarray(r, float), 3); a = np.linspace(-math.pi / 2, math.pi / 2, m)[:, None]; t = (np.arange(n) / n * 2 * math.pi)[None]; f = lambda x: np.sign(x) * np.abs(x) ** (2 / e)
    P = np.stack([f(np.cos(a)) * f(np.sin(t)), np.broadcast_to(f(np.sin(a)), (m, n)), f(np.cos(a)) * f(np.cos(t))], 2); P[0] = [0, -1, 0]; P[-1] = [0, 1, 0]; return gitter(P * r + np.asarray(midt, float), **k)

def rammer(P, opp=None):
    """Retning langs kurven og to tverretninger som ikke vrir seg."""
    T = norm(np.gradient(P, axis=0)); a = np.asarray(opp if opp is not None else ((0, 0, 1) if abs(T[0][2]) < .8 else (0, 1, 0)), float); N = [norm(a - T[0] * (a @ T[0]))]
    for i in range(1, len(P)): v = N[-1] - T[i] * (N[-1] @ T[i]); N.append(norm(v))
    N = np.array(N); return T, N, np.cross(T, N)

def slange(pkt, r, n=8, m=8, flat=1, opp=None, ender=True, vri=0, mod=None, lukket=False, **k):
    """Rør langs en myk kurve. r er én tykkelse eller én per punkt. flat under 1 gir et flatt bånd (tynt langs den andre tverretningen)."""
    pkt = np.asarray(pkt, float); r = np.broadcast_to(np.asarray(r, float), len(pkt)); n, m = ant(n, 3), ant(m, 2); K = kurve(np.column_stack([pkt, r]), m, lukket); P, R = K[:, :3], np.maximum(K[:, 3], 1e-5)
    if lukket: T = norm(np.roll(P, -1, 0) - np.roll(P, 1, 0)); o = np.asarray(opp if opp is not None else (0, 1, 0), float); N = norm(o - T * (T @ o)[:, None]); B = np.cross(T, N)
    else: T, N, B = rammer(P, opp)
    s = np.linspace(0, 1, m, endpoint=not lukket)
    if ender and not lukket:  # runde ender
        for i, sg in ((0, -1), (-1, 1)):
            if R[i] < .004: continue
            q = [math.radians(v) for v in ((30, 60, 90) if R[i] > .05 or TETT[0] > 1.2 else (45, 90))]
            Pe = np.array([P[i] + T[i] * sg * R[i] * min(1, max(flat, .5)) * math.sin(v) for v in q]); Re = np.array([max(R[i] * math.cos(v), 1e-5) for v in q]); Te, Ne, Be = (np.repeat(X[i][None], len(q), 0) for X in (T, N, B)); se = np.full(len(q), s[i])
            if i == 0: P, R, N, B, s = np.concatenate([Pe[::-1], P]), np.concatenate([Re[::-1], R]), np.concatenate([Ne, N]), np.concatenate([Be, B]), np.concatenate([se, s]); T = np.concatenate([Te, T])
            else: P, R, N, B, s = np.concatenate([P, Pe]), np.concatenate([R, Re]), np.concatenate([N, Ne]), np.concatenate([B, Be]), np.concatenate([s, se]); T = np.concatenate([T, Te])
    t = np.arange(n)[None] / n * 2 * math.pi + (vri * s)[:, None]; R2 = R[:, None] * (mod(s[:, None], t) if mod else 1); G = P[:, None] + N[:, None] * (np.cos(t) * R2)[..., None] + B[:, None] * (np.sin(t) * R2 * flat)[..., None]
    if lukket: G = np.concatenate([G, G[:1]]); s = np.append(s, 1)
    q = gitter(G, **k); q.u = np.repeat(s, G.shape[1]); return q

def mot(o):
    """Sørger for at et omriss går mot klokka, så forsida vender ut."""
    o = np.asarray(o, float); return o if (o[:, 0] * np.roll(o[:, 1], -1) - np.roll(o[:, 0], -1) * o[:, 1]).sum() > 0 else o[::-1]

def pute(o, tykk, ringer=5, senter=None, bak=1, hvelv=.5, bris=None, **k):
    """Stoppet form fra et omriss (x, y): forside og bakside møtes i en søm. bris(x, y) flytter hele puta i z."""
    o = mot(o); c = o.mean(0) if senter is None else np.asarray(senter, float); t = np.sin(np.linspace(1, 0, ant(ringer, 3)) * math.pi / 2); lag = []
    for sg, h in ((1, tykk), (-1, tykk * bak)):
        G = np.stack([np.column_stack([c + (o - c) * v, np.full(len(o), sg * h * (1 - v * v) ** hvelv)]) for v in t]); G[-1, :, :2] = c; lag.append(G if sg > 0 else G[::-1])
    P = np.concatenate([lag[1][:-1], lag[0]])
    if bris: P[..., 2] += bris(P[..., 0], P[..., 1])
    return gitter(P, **k)

def sirkel(n, rx, ry=None, c=(0, 0), e=2.0):
    t = np.arange(n) / n * 2 * math.pi; f = lambda x: np.sign(x) * np.abs(x) ** (2 / e); return np.column_stack([f(np.cos(t)) * rx + c[0], f(np.sin(t)) * (ry or rx) + c[1]])
def omriss(pkt, n): return kurve(np.asarray(pkt, float), n, lukket=True)

class Flate:
    """Overflaten av ett eller flere stykker, så lapper, sting og knapper kan legges nøyaktig oppå."""
    def __init__(s, *l): q = samle(list(l)); s.p, s.f, s.n, s.c = q.p, q.f, q.n, q.c; s.t = BVHTree.FromPolygons(s.p.tolist(), s.f.tolist())
    def _myk(s, i, p):
        a, b, c = s.p[s.f[i]]; v0, v1, v2 = b - a, c - a, p - a; d00, d01, d11, d20, d21 = v0 @ v0, v0 @ v1, v1 @ v1, v2 @ v0, v2 @ v1; q = d00 * d11 - d01 * d01 or 1e-12; v = (d11 * d20 - d01 * d21) / q; w = (d00 * d21 - d01 * d20) / q
        return norm(s.n[s.f[i]].T @ np.clip([1 - v - w, v, w], 0, 1))
    def skudd(s, O, D):
        """Skyter straler mot flata. Bommer strålen, brukes det nærmeste punktet."""
        O = np.atleast_2d(O); D = np.broadcast_to(norm(D), O.shape); P, N = np.empty_like(O, float), np.empty_like(O, float)
        for i, (o, d) in enumerate(zip(O, D)):
            h = s.t.ray_cast(o, d)
            if h[0] is None:
                h = s.t.find_nearest(o + d * 1.7)
                for _ in range(3): h = s.t.find_nearest(o + d * float((np.asarray(h[0]) - o) @ d))
            P[i] = h[0]; N[i] = s._myk(h[2], P[i])
        return P, N
    def naer(s, O):
        O = np.atleast_2d(O); P, N = np.empty_like(O, float), np.empty_like(O, float)
        for i, o in enumerate(O): h = s.t.find_nearest(o); P[i] = h[0]; N[i] = s._myk(h[2], P[i])
        return P, N
    def farge(s, P): return np.array([s.c[s.f[s.t.find_nearest(p)[2]], :3].mean(0) for p in P])
    def foran(s, xy, z=2.0): xy = np.atleast_2d(xy); return s.skudd(np.column_stack([xy, np.full(len(xy), z)]), (0, 0, -1))

def plan(retn, opp=(0, 1, 0)): r = norm(retn); h = norm(np.cross(opp, r)); return h, np.cross(r, h), r

def lapp(fl, o, tykk=.014, midt=(0, 0, 0), retn=(0, 0, 1), opp=(0, 1, 0), ringer=4, buk=0, **k):
    """Filtlapp med tykkelse og ren kant, sydd oppå en flate. Omrisset o ligger i planet på tvers av retn, rundt midt."""
    o = mot(o); h, v, r = plan(retn, opp); c = o.mean(0); T = [(1.0, -.006), (1.0, tykk * .55), (.965, tykk)] + [(x, tykk + buk * (1 - x * x)) for x in np.linspace(.86, 0, ant(ringer, 2))]; G = []; siste = None
    for t, d in T:
        q = c + (o - c) * t; O = np.asarray(midt, float) + q[:, :1] * h + q[:, 1:] * v + r * 2
        if t == 0: p, n = fl.skudd(O[:1], -r); p, n = np.repeat(p, len(o), 0), np.repeat(n, len(o), 0)
        elif siste is not None and siste[0] == t: p, n = siste[1:]
        else: p, n = fl.skudd(O, -r)
        siste = (t, p, n); G.append(p + n * d)
    return gitter(np.array(G), **k)

def korn(a, b, n, r, **k):
    """Ett sting: et avlangt korn fra a til b med normal n. Åtte trekanter."""
    a, b, n = (np.asarray(x, float) for x in (a, b, n)); t = b - a; s = norm(np.cross(t, n)); m = (a + b) / 2 + n * r * .5; w = np.broadcast_to(np.asarray(r, float), a.shape[:1])[:, None] if a.ndim > 1 else r
    P = np.stack([a, m + s * w, m + n * w, m - s * w, m - n * w, b], -2); f0 = np.array([[0, 2, 1], [0, 3, 2], [0, 4, 3], [0, 1, 4], [5, 1, 2], [5, 2, 3], [5, 3, 4], [5, 4, 1]]); K = P.reshape(-1, 6, 3); f = (f0[None] + np.arange(len(K))[:, None, None] * 6).reshape(-1, 3); q = Nett(K.reshape(-1, 3), f, **k)
    if np.einsum('ij,ij->i', q.n[2::6], np.broadcast_to(np.atleast_2d(n), (len(K), 3))).mean() < 0: q.f = q.f[:, ::-1]; q.nye_normaler()
    return q

def sting(fl, o, n, lengde=.05, r=.008, tvers=False, midt=(0, 0, 0), retn=(0, 0, 1), opp=(0, 1, 0), inn=0, loft=.003, lukket=True, del_=(0, 1), **k):
    """En rad sting langs et omriss. tvers: teppesting som griper over kanten. inn: hvor langt innenfor omrisset (andel)."""
    o = mot(o) if lukket else np.asarray(o, float); h, v, r0 = plan(retn, opp); c = o.mean(0); K = kurve(c + (o - c) * (1 - inn), 400, lukket) if lukket else kurve(o, 400); L = len(K); n = ant(n, 3); u = del_[0] + (np.arange(n) + .5) / n * (del_[1] - del_[0]); i = (u * L).astype(int) % L
    fram = norm(K[(i + 3) % L] - K[(i - 3) % L]) if lukket else norm(K[np.minimum(i + 3, L - 1)] - K[np.maximum(i - 3, 0)]); ut = np.column_stack([fram[:, 1], -fram[:, 0]]); d = (ut if tvers else fram) * lengde / 2; m = K[i]
    p = [fl.skudd(np.asarray(midt, float) + q[:, :1] * h + q[:, 1:] * v + r0 * 2, -r0) for q in (m - d, m + d)]; N = norm(p[0][1] + p[1][1]); return korn(p[0][0] + p[0][1] * loft, p[1][0] + p[1][1] * loft, N, r, **k)

def dusker(P, N, D, lengde, bredde, krum=.35, myk=.6, spre=.25, **k):
    """Pels: små krumme dusker fra punktene P. D er retningen de er strøket. Normalene trekkes mot flata under, så pelsen blir myk og ikke piggete."""
    n = len(P); L = np.broadcast_to(lengde, n) * rng.uniform(.75, 1.25, n); W = np.broadcast_to(bredde, n) * rng.uniform(.85, 1.2, n); D = norm(np.broadcast_to(D, P.shape) + rng.normal(0, spre, P.shape)); D = norm(D - N * np.einsum('ij,ij->i', D, N)[:, None] * .4); S = norm(np.cross(D, N)); O = np.cross(S, D)
    a = np.array([90, 210, 330]) * math.pi / 180; ring = lambda c, w: np.stack([c + S * (np.cos(x) * w)[:, None] + O * (np.sin(x) * w * .7)[:, None] for x in a], 1)
    b = P - N * .012; m = P + D * (L * .5)[:, None] + N * (L * krum * .45)[:, None]; t = P + D * L[:, None] + N * (L * krum * .12)[:, None]; G = np.concatenate([ring(b, W), ring(m, W * .82), t[:, None]], 1); f0 = [[0, 1, 4], [0, 4, 3], [1, 2, 5], [1, 5, 4], [2, 0, 3], [2, 3, 5], [3, 4, 6], [4, 5, 6], [5, 3, 6]]
    q = Nett(G.reshape(-1, 3), (np.array(f0)[None] + np.arange(n)[:, None, None] * 7).reshape(-1, 3), **k); s = np.sign(np.einsum('ij,ij->i', q.n.reshape(n, 7, 3)[:, 3], ring(m, W)[:, 0] - m)).mean()
    if s < 0: q.f = q.f[:, ::-1]; q.nye_normaler()
    q.n = norm(q.n * (1 - myk) + np.repeat(N, 7, 0) * myk); q.c[:, :3] *= np.tile(np.array([.72, .72, .72, .95, .95, .95, 1.06]), n)[:, None] ** (1 if k.get('ao', 1) else 0); return q

def spred(nett, n, hvor=None, runder=6):
    """Jevnt fordelte punkter på et stykke. hvor(p, n) velger hvor det skal ligge noe."""
    a = np.cross(nett.p[nett.f[:, 1]] - nett.p[nett.f[:, 0]], nett.p[nett.f[:, 2]] - nett.p[nett.f[:, 0]]); A = np.linalg.norm(a, axis=1); M = n * 14; i = rng.choice(len(A), M, p=A / A.sum()); u = rng.random((M, 2)); u = np.where(u.sum(1, keepdims=True) > 1, 1 - u, u); w = np.column_stack([1 - u.sum(1), u])
    P = np.einsum('ij,ijk->ik', w, nett.p[nett.f[i]]); N = norm(np.einsum('ij,ijk->ik', w, nett.n[nett.f[i]]))
    if hvor is not None: m = hvor(P, N); P, N = P[m], N[m]
    if len(P) <= n: return P, N
    valgt = [0]; d = np.linalg.norm(P - P[0], axis=1)
    for _ in range(n - 1): j = int(d.argmax()); valgt.append(j); d = np.minimum(d, np.linalg.norm(P - P[j], axis=1))
    return P[valgt], N[valgt]

def pels(nett, n, lengde, bredde, retn=(0, -1, 0), hvor=None, hvert=False, **k):
    P, N = spred(nett, n if hvert else ant(n), hvor); D = retn(P, N) if callable(retn) else np.broadcast_to(np.asarray(retn, float), P.shape); return dusker(P, N, D, lengde, bredde, **k)

def ull(q, storrelse=.06, hoyde=.03, retn=(0, -1, 0), strekk=1.7, morke=.24, hvor=None):
    """Ull og pels: flata bules ut i tette, avlange dotter som ligger i retningen de er strøket. Ingen ekstra trekanter, og kantene blir myke."""
    A = np.linalg.norm(np.cross(q.p[q.f[:, 1]] - q.p[q.f[:, 0]], q.p[q.f[:, 2]] - q.p[q.f[:, 0]]), axis=1).sum() / 2; P, N = spred(q, max(6, int(A / (storrelse ** 2 * strekk * .85))), hvor)
    D = retn(P, N) if callable(retn) else np.broadcast_to(np.asarray(retn, float), P.shape); D = D + rng.normal(0, .25, P.shape); D = norm(D - N * np.einsum('ij,ij->i', D, N)[:, None]); u, inv = np.unique(np.round(q.p, 4), axis=0, return_inverse=True)
    X = u[:, None] - P[None]; l = np.einsum('ijk,jk->ij', X, D); d2 = np.maximum((X ** 2).sum(2) - l * l * (1 - 1 / strekk ** 2), 0) / storrelse ** 2; h = np.sqrt(np.maximum(1 - d2.min(1) * .62, 0))[inv.ravel()]; v = 1 if hvor is None else hvor(q.p, q.n).astype(float)
    q.p = q.p + q.n * ((h - .55) * hoyde * v)[:, None]; q.nye_normaler(); q.c[:, :3] *= (1 - morke * v * (1 - glatt(.25, .85, h)))[:, None]; return q

def krans(bane, r, c='#ffffff', dotter=16, n=7, bein=TORSO, flat=1.0, tett=4, dyp=.34, lukket=True, opp=None, **k):
    """Pelskant (lue, erme, frakk): en tvunnet rad med ulldotter i litt ulik størrelse, med mørkere ull i fuglene mellom dem."""
    st = rng.uniform(.82, 1.12, dotter + 2); f = rng.uniform(-.12, .12, dotter + 2); lagret = {}
    def mod(s, t):
        u = s * dotter + .20 * np.sin(t + 1); i = np.floor(u).astype(int) % dotter; h = np.abs(np.sin(math.pi * (u + 0 * f[i]))) ** .65; lagret['h'] = h * np.ones_like(t); return (1 - dyp) + dyp * 1.25 * h * st[i]
    q = slange(bane, r, n, dotter * (tett + (TETT[0] > 1.2)) / TETT[0], lukket=lukket, flat=flat, bein=bein, c=c, mod=mod, ender=False, opp=opp, **k); h = lagret['h']; h = np.concatenate([h, h[:1]]) if lukket else h; q.c[:, :3] *= (.80 + .20 * h.ravel())[:, None]; return q

def ring(r, y=0, c=(0, 0), n=16, sz=None, tilt=0, start=0):
    t = np.arange(n) / n * 2 * math.pi + start; z = np.cos(t) * (sz or r); return np.column_stack([np.sin(t) * r + c[0], y - z * math.tan(tilt), z + c[1]])

# --- Ansiktet ---
class Ansikt:
    """Samler tallene scene/figurer.js trenger for å bevege øyne, lokk, bryn og munn."""
    def __init__(s): s.d = {}
    def oye(s, x, y, z, r, vri=.16, iris='#5a3218', hvit='#f1f3fb', lokk='#e8b48e', vipp=None, str_=.80, kattepupill=False, glimt=1.0, glod=1.09, kul=False, apen=50, under=None):
        """Ett par øyne. x, y, z er midten av det venstre (sett forfra), r er halv bredde, høyde og dybde. Hver del ligger på en kule som strekkes, så iris og lokk kan rulle riktig."""
        r = np.broadcast_to(np.asarray(r, float), 3); under = under or lokk; vipp = lin(lokk) * .09 + .005 if vipp is None else lin(vipp)
        def kalott(vinkler, rad, farger, bein, n=14, midt=(0, 0), glod=1, smal=1, ao=0):
            n = ant(n, 8, 2); t = np.arange(n) / n * 2 * math.pi; a = np.radians(np.asarray(vinkler, float))[:, None]; k = np.asarray(rad, float)[:, None]; P = np.stack([np.sin(a) * np.cos(t) * smal * k, np.sin(a) * np.sin(t) * k, np.cos(a) * np.ones(n) * k], 2)
            q = gitter(P[::-1], bein=bein, ao=ao, hindrer=False); q.p = q.p @ rot((1, 0, 0), -midt[1]).T @ rot((0, 1, 0), midt[0]).T; q.nye_normaler(); q.c[:, :3] = np.repeat(np.array([lin(h) for h in farger])[::-1], n, 0); q.c[:, 3] = alfa(glod); return q
        def skall(fra, spenn, bein, sg, kantf):  # lokk: en appelsinbåt som ruller om øyets vannrette akse
            n, m = ant(10, 8, 2), ant(4, 4); a = np.linspace(-90, 90, n + 1)[None] * math.pi / 180; kv = [fra - 3, fra - 1.5, fra + 1, fra + 8.5, fra + 9] if sg > 0 else [fra - 2, fra - .5, fra + 1]; kr = [1.0, 1.15, 1.195, 1.195, 1.19] if sg > 0 else [1.0, 1.13, 1.175]; mk = 4 if sg > 0 else 0
            b = np.radians(np.concatenate([kv, np.linspace(fra + 16, fra + spenn, m)]))[:, None] * sg; k = np.concatenate([kr, np.full(m, 1.185)])[:, None]; hud = lin(under if sg < 0 else lokk)
            P = np.stack([np.sin(a) * (1 + (k - 1) * .75), np.cos(a) * np.sin(b) * k, np.cos(a) * np.cos(b) * k], 2); q = gitter(P if sg > 0 else P[::-1], rundt=False, bein=bein, ao=0, hindrer=False); f = np.array([lin(kantf)] * mk + [hud] * (len(kv) - mk + m)); q.c[:, :3] = np.repeat(f if sg > 0 else f[::-1], n + 1, 0); return q
        def ett(sg):
            iv, lv, nv = (IV, LV, NV) if sg < 0 else (IH, LH, NH); ut = []
            if kul: ut += [kalott([0, 22, 45, 68, 90, 112], [1] * 6, ['#120e1c'] * 6, iv, 16)]  # blank perle uten hvitt (snømannens kull)
            else:
                ut += [kalott([0, 40, 72, 100], [1] * 4, [hvit] * 4, HODE, 14, glod=glod, ao=.35)]; a = 58 * str_
                if kattepupill: ut += [kalott([0, a * .5, a * .93, a, a + 3], [1.05, 1.045, 1.03, 1.015, .985], [iris, iris, iris, '#1a1220', '#1a1220'], iv, 16, glod=1.12), kalott([0, a * .5, a * .84, a * .9], [1.075, 1.07, 1.055, 1.03], ['#0c0912'] * 4, iv, 10, smal=.36)]
                else:
                    q = kalott([0, a * .56, a * .60, a * .93, a * .96, a + 3], [1.06, 1.05, 1.048, 1.03, 1.02, .985], ['#0d0a14', '#0d0a14', iris, iris, '#160e18', '#160e18'], iv, 14, glod=1.1); m = np.abs(q.c[:, :3] - lin(iris)).sum(1) < 1e-6; q.c[m, :3] = lin(iris) * (.55 + .75 * glatt(.35, -.5, q.p[m, 1]))[:, None]; ut += [q]
            if glimt: ut += [kalott([0, 7.5, 12], [1.105, 1.098, 1.06], ['#ffffff'] * 3, HODE, 10, (-.34, .38), glod=1.9), kalott([0, 5], [1.09, 1.06], ['#ffffff'] * 2, HODE, 8, (.32, -.34), glod=1.45)]  # samme side på begge øyne, for lyset kommer fra venstre
            R = rot((0, 1, 0), sg * vri); q = samle(ut + [skall(apen, 118, lv, 1, vipp), skall(66, 104, nv, -1, under)]); q.p = (q.p * r) @ R.T + [sg * x, y, z]; q.n = norm(q.n / r) @ R.T; q.hindrer = False; return q
        s.d['o'] = [round(float(v), 4) for v in (x, y, z, *r, vri)]; s.d['apen'] = apen; return [ett(-1), ett(1)]
    def bryn(s, fl, x, y, b=.085, tykk=.024, bue=.02, c='#ffffff', lengde=1, dusk=0, loft=.012, flat=.8, helling=0):
        """Bryn: en myk pølse (eller en rad dusker) over hvert øye."""
        u = np.linspace(-1, 1, 5); P, N = fl.foran(np.column_stack([-x + u * b, y + bue * (1 - u * u) + helling * u])); q = slange(P + N * loft, tykk * np.array([.55, .95, 1.05, .95, .55]), 6, 6, flat=flat, opp=(0, 1, 0), c=c, bein=YV, ao=.4)
        l = [q]
        if dusk: l.append(pels(q, dusk, tykk * 2.1, tykk * .75, lambda p, n: np.column_stack([-np.ones(len(p)) * .9, np.full(len(p), .35), np.zeros(len(p))]), lambda p, n: n[:, 2] > -.2, c=c, bein=YV, ao=.4, myk=.6))
        s.d['b'] = [round(float(v), 4) for v in (-P[2][0], P[2][1], P[2][2])]; return par(samle(l))
    def munn(s, fl, y, b=.1, smil=.35, strek='#2a1018', tykk=.0105, gap='#4d1420', tunge='#e8697a', loft=.010, tenner=False, linje=True, x=0, hull=0):
        """Munn: to lepper som ligger oppå hverandre når den er lukket. Knoklene i hjørnene og midt på åpner, smiler og surmuler."""
        n = ant(12, 10, 2); u = np.linspace(-1, 1, n + 1); kv = lambda u: np.column_stack([x + b * u, y + smil * b * (u * u - .4)]); P, N = fl.foran(kv(u)); e = lambda u: np.abs(u) ** 2.8; vk = lambda u, v: {MV: np.where(u < 0, e(u), 0), MH: np.where(u > 0, e(u), 0), MO: (1 - e(u)) * (1 - v), MU: (1 - e(u)) * v}
        gl = lambda u, v: hull * b * np.sqrt(np.maximum(1 - u * u, 0)) * (.5 - v) * 2
        def flate(vs, l, c, u0=u, P0=P, N0=N, **k):
            m = len(vs); G = np.stack([P0 + N0 * l] * m); q = gitter(G, rundt=False, behold=True, c=c, bein=HODE, ao=0, hindrer=False, **k); U = np.tile(u0, m); V = np.concatenate(vs) if np.ndim(vs[0]) else np.repeat(vs, len(u0)); q.p[:, 1] += gl(U, V); q.vekt(lambda p: vk(U, V)); q.n = np.tile(N0, (m, 1)); q.f = q.f[:, ::-1]; return q
        l = [flate([0, .5, 1], loft * .55, gap)]
        ut = np.linspace(-.62, .62, 9); Pt, Nt = fl.foran(kv(ut)); topp = .52 + .48 * (ut / .62) ** 2; l.append(flate([topp, (topp + 1) / 2, np.ones(9)], loft * .85, tunge, ut, Pt, Nt))
        if tenner: ut = np.linspace(-.86, .86, 9); Pt, Nt = fl.foran(kv(ut)); l.append(flate([np.zeros(9), .34 - .1 * ut ** 2], loft * .8, '#f6f4ec', ut, Pt, Nt))
        if linje:
            for v in (0, 1):
                q = slange(P + N * loft, tykk * np.array([.8 if i in (0, n) else 1 for i in range(n + 1)]), 5, (n + 1) / TETT[0], c=strek, bein=HODE, ao=0, hindrer=False); U = np.clip((q.p[:, 0] - x) / b, -1, 1); q.p[:, 1] += gl(U, float(v)); q.vekt(lambda p: vk(U, np.full(len(U), float(v)))); l.append(q)
        i = n // 2; h = P[i] - fl.foran([[x, P[i][1] - b * .8]])[0][0]; s.d['m'] = [round(float(v), 4) for v in (*P[i], b, h[2] / max(h[1], .02))]; s.fl, s.my, s.mb = fl, P[i], b; return [samle(l)]
    def myk(s, q, kjeve=.5, kinn=.4, r=None):
        """Lar huden rundt munnen følge litt med når den åpnes og smiler."""
        m, b = s.my, s.mb; r = r or b * 1.5
        def fn(p):
            under = np.exp(-(((p[:, 0] - m[0]) / (r * 1.1)) ** 2 + ((p[:, 1] - (m[1] - b * .9)) / (r * .8)) ** 2)) * glatt(m[2] - r * 2.2, m[2] - r * .6, p[:, 2]) * glatt(m[1] + b * .15, m[1] - b * .5, p[:, 1]); side = lambda sg: np.exp(-(((p[:, 0] - sg * b * 1.5) / (r * .7)) ** 2 + ((p[:, 1] - m[1] - b * .5) / (r * .7)) ** 2)) * glatt(m[2] - r * 2.2, m[2] - r * .6, p[:, 2])
            return {MU: under * kjeve, MV: side(-1) * kinn * (1 - under * kjeve), MH: side(1) * kinn * (1 - under * kjeve)}
        return q.vekt(fn)

def rodme(fl, x, y, r=.07, c='#f0776a', n=16, styrke=.85, sy=.82, bein=HODE):
    """Rødme i kinnene: en tynn, rund flekk som tones ut i fargen til flata under."""
    n = ant(n, 10, 2); G, C = [], []
    for t in (1.0, .78, .55, .3, 0): o = sirkel(n, r * t + 1e-6, (r * t + 1e-6) * sy, (-x, y)); P, N = fl.foran(o); G.append(P + N * (.0015 + .004 * (1 - t))); a = glatt(1.0, .3, t) * styrke; C.append(fl.farge(P) * (1 - a) + lin(c) * a)
    q = gitter(np.array(G), bein=bein, hindrer=False); q.c[:, :3] = np.concatenate(C); return par(q)

# --- Bakt skygge ---
_ret = None
def skygge(nett, hinder, rekkevidde=.45, straler=40, styrke=.82, gulv=None):
    """Skygge i krokene: straler ut fra hvert punkt, og fargen mørknes der de treffer noe nær."""
    global _ret
    if _ret is None or len(_ret) != straler: i = np.arange(straler) + .5; z = np.sqrt(1 - i / straler); a = i * 2.399963; q = np.sqrt(i / straler); _ret = np.column_stack([np.cos(a) * q, np.sin(a) * q, z])
    H = samle([x for x in flat(hinder) if x.hindrer]); t = BVHTree.FromPolygons(H.p.tolist(), H.f.tolist())
    for x in flat(nett):
        m = np.flatnonzero(x.ao > 0); u, inv = np.unique(np.round(np.column_stack([x.p[m], x.n[m] * .5]), 3), axis=0, return_inverse=True); inv = inv.ravel(); forst = np.zeros(len(u), int); forst[inv[::-1]] = m[::-1]; s = np.empty(len(u))
        for j, i in enumerate(forst):
            n = x.n[i]; h = norm(np.cross(n, (0, 1, 0) if abs(n[1]) < .9 else (1, 0, 0))); D = _ret @ np.stack([h, np.cross(n, h), n]); o = x.p[i] + n * .011; sm = 0.
            for d in D.tolist():
                q = t.ray_cast(o, d, rekkevidde)[3]
                if q is not None: sm += 1 - (q / rekkevidde) ** .7
                elif gulv is not None and d[1] < 0 and (o[1] - gulv) / -d[1] < rekkevidde: sm += .6
            s[j] = 1 - sm / len(D)
        a = np.ones(len(x.p)); a[m] = s[inv]; k = (1 - styrke * x.ao * (1 - np.clip(a * 1.12, 0, 1)))[:, None]
        # Skyggen er varm i farget filt, som lys som slipper gjennom, og kald i hvit ull. Den blir aldri så mørk at filten blir til glass (se stoff.js).
        fr = x.c[:, :3].max(1); hv = glatt(.6, .8, x.c[:, :3].min(1) / np.maximum(fr, 1e-6))[:, None]; x.c[:, :3] *= k ** (np.array([.88, 1.03, 1.0]) * (1 - hv) + np.array([1.12, 1.0, .82]) * hv); et = x.c[:, :3].max(1); l = (fr > .037) & (et < .041); x.c[l, :3] *= (np.minimum(.041, fr[l]) / et[l])[:, None]
    return nett

# --- Ut ---
def skriv(sti, noder):
    """Skriver en liten glb: noder = {navn: (nett, tilleggstall)}"""
    buf, views, acc, meshes, nodes = bytearray(), [], [], [], []
    def legg(a, ct, typ, maal, **k):
        while len(buf) % 4: buf.append(0)
        views.append({'buffer': 0, 'byteOffset': len(buf), 'byteLength': a.nbytes, 'target': maal}); buf.extend(a.tobytes()); acc.append({'bufferView': len(views) - 1, 'componentType': ct, 'count': len(a) if typ != 'SCALAR' else a.size, 'type': typ, **k}); return len(acc) - 1
    for navn, (q, ekstra) in noder.items():
        p = q.p.astype('<f4'); w = np.round(q.w * 255).astype(int); w[np.arange(len(w)), w.argmax(1)] += 255 - w.sum(1); at = {'POSITION': legg(p, 5126, 'VEC3', 34962, min=p.min(0).tolist(), max=p.max(0).tolist()), 'NORMAL': legg(q.n.astype('<f4'), 5126, 'VEC3', 34962), 'COLOR_0': legg(np.clip(q.c, 0, 1).astype('<f4'), 5126, 'VEC4', 34962), 'JOINTS_0': legg(np.where(w > 0, q.b, 0).astype('u1'), 5121, 'VEC4', 34962), 'WEIGHTS_0': legg(w.astype('u1'), 5121, 'VEC4', 34962, normalized=True)}
        meshes.append({'name': navn, 'primitives': [{'attributes': at, 'indices': legg(q.f.astype('<u4').ravel(), 5125, 'SCALAR', 34963)}]}); nodes.append({'name': navn, 'mesh': len(meshes) - 1, **({'extras': ekstra} if ekstra else {})})
    while len(buf) % 4: buf.append(0)
    j = json.dumps({'asset': {'version': '2.0', 'generator': 'julekampen figurer.py'}, 'scene': 0, 'scenes': [{'nodes': list(range(len(nodes)))}], 'nodes': nodes, 'meshes': meshes, 'accessors': acc, 'bufferViews': views, 'buffers': [{'byteLength': len(buf)}]}, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4)
    with open(sti, 'wb') as f: f.write(struct.pack('<III', 0x46546C67, 2, 28 + len(j) + len(buf)) + struct.pack('<II', len(j), 0x4E4F534A) + j + struct.pack('<II', len(buf), 0x004E4942) + buf)

# === Figurene ===
HALS, SKULDER = .86, (.4, .76)

# --- Felles deler ---
def boy(p): t = glatt(.24, .52, p[:, 1]); return {HOFTE: 1 - t, TORSO: t}
def albue(p): t = glatt(-.12, -.27, p[:, 1]); return {AV: 1 - t, UV: t}
PAERE = [(0, .175), (.16, .178), (.30, .215), (.385, .32), (.41, .44), (.385, .58), (.335, .72), (.265, .83), (.16, .905), (0, .93)]

def kropp(c, prof=PAERE, sz=.92, n=30, m=17, uj=.005, flekk=.05, **k): return dreid(prof, n, m, 1, sz, c=c, **k).ujevn(uj, 7).flekk(flekk).vekt(boy)
def hode(c, r=(.41, .40, .385), y=.41, z=0, n=26, m=17, e=2.12, uj=.004, **k): return egg((0, y, z), r, n, m, e, c=c, bein=HODE, **k).ujevn(uj, 6).flekk(.04)
def bein(c, x=.165, r=.1): return slange([(-x * .9, .36, 0), (-x, .24, 0), (-x, .12, .0)], [r * 1.1, r, r], 10, 5, c=c, bein=BV, ender=False).vekt(lambda p: {HOFTE: glatt(.15, .30, p[:, 1])})
def stovel(c, x=.165, r=.104, topp=.215, sale='#2a1a1e', la=.185, bl=.112, **k_):
    f = egg((-x, .085, .045), (bl, .09, la), 14, 9, 2.35, c=c, bein=BV).form(lambda p: np.column_stack([p[:, 0] + (p[:, 0] + x) * .16 * glatt(-.05, .2, p[:, 2]), np.maximum(p[:, 1], .02), p[:, 2]]))
    s = dreid([(r * .8, .07), (r, .12), (r * 1.0, topp - .02), (r * .97, topp), (r * .7, topp + .004), (0, topp - .02)], 12, 7, c=c, bein=BV).flytt(-x, 0, -.012)
    l = [f, s]
    if sale: o = sirkel(ant(16, 12), bl * .97, la * .97, e=2.4); o[:, 0] *= 1 + .16 * glatt(-.1, .16, o[:, 1]); l.append(pute(o, .026, 3, c=sale, bein=BV, hvelv=.25).roter((1, 0, 0), -math.pi / 2).form(lambda p: p * [1, 1, -1]).flytt(-x, .026, .045)); l[-1].f = l[-1].f[:, ::-1]; l[-1].nye_normaler()
    return l
SKULDERBANE = [(.075, .018, 0), (.015, -.035, 0), (0, -.12, .002), (0, -.2, .006), (0, -.31, .022)]
def arm(c, vott, tykk=.106, tommel=True, hand=(.088, .115, .08), n=12, **k):
    l = [slange(SKULDERBANE, np.array([.80, .98, 1.0, .94, .98]) * tykk, n, 9, c=c, bein=AV, opp=(0, 0, 1), **k).ujevn(.003, 12).vekt(albue), egg((0, -.392, .032), hand, 12, 8, 2.2, c=vott, bein=UV, **k).ujevn(.003, 14)]
    if tommel: l.append(slange([(.035, -.335, .07), (.05, -.365, .112), (.045, -.405, .132)], [.034, .037, .029], 7, 4, c=vott, bein=UV, **k))
    return l
def mansjett(c, y=-.3, r=.108, h=.05, ribber=11, z=.02): return dreid([(r * .8, -h), (r, -h * .8), (r * 1.06, 0), (r, h * .8), (r * .8, h)], ribber * 2 / TETT[0], 5, c=c, bein=UV, mod=lambda t, v, rr, yy: (rr * (1 + .05 * np.cos(ribber * t)), yy)).flytt(0, y, z)

def belte(fl, y, h, tykk, c, n=36, kant=1, **k):
    """Et bånd som ligger inntil kroppen hele veien rundt."""
    n = ant(n, 12, 2); t = np.arange(n) / n * 2 * math.pi; ut = np.column_stack([np.sin(t), t * 0, np.cos(t)]); pr = [(-1, 0), (-1, .75), (-.8, 1), (.8, 1), (1, .75), (1, 0)]; G = []
    for v, d in pr: P, N = fl.skudd(ut * 2 + [0, y + v * h / 2, 0], -ut); G.append(P + norm(N * [1, .2, 1]) * (tykk * d - .003))
    return gitter(np.array(G), c=c, **k)
def knapp(fl, x, y, r=.035, c='#ffc93c', hull=True, h=.018, trad='#7a3a20', glod=1, **k):
    P, N = fl.foran([[x, y]]); hv, v, n = plan(N[0]); q = dreid([(0, 0), (r * .9, 0), (r, h * .5), (r * .86, h), (r * .62, h * .72), (0, h * .7)], 12, 7, c=c, glod=glod, **k); M = np.stack([hv, n, -v], 1); q.p = q.p @ M.T + P[0] - n * .003; q.n = q.n @ M.T; l = [q]
    if hull: s = r * .3; a, b = P[0] + n * h * .78, n; l.append(korn(np.array([a - hv * s - v * s, a - hv * s + v * s]), np.array([a + hv * s + v * s, a + hv * s - v * s]), np.array([n, n]), r * .1, c=trad, ao=0, **k))
    return l

def skjerf(c, stripe, y=.875, R=.262, r=.074, sz=.95, hale=1, x=.15, fl=None, frynse=True, ribber=20, halebein=SV):
    """Tykt ribbestrikket skjerf: to vindinger rundt halsen og en hale med striper og frynser, som svinger for seg selv."""
    v = lambda s, t: 1 + .11 * np.cos(s * 2 * math.pi * ribber + np.sin(t) * 1.4); m = ribber * 2 / min(TETT[0], 1)
    ringer = [slange(ring(R + d, y + dy, (0, dz), 14, (R + d) * sz, tilt), r * k, 7, m / TETT[0] * (1 if TETT[0] < 1.2 else 1.5), .92, lukket=True, mod=v, c=c) for d, dy, dz, tilt, k in ((.0, .018, .0, .06, .92), (.022, -.052, .008, -.07, 1.0))]
    for q in ringer: q.c[:, :3] *= (.76 + .24 * glatt(-.4, .9, np.cos(np.arctan2(q.p[:, 0], q.p[:, 2] / sz) * ribber)))[:, None]
    ut = ringer
    if hale:
        z0 = (R + .03) * sz + r * .55; b = .078; L = .30; hl = lambda x0, L, vri, z=0: _hale(c, stripe, x0, y - .06, z0 + z, b, L, vri, fl, frynse, halebein); ut += [egg((x, y - .045, z0 + .012), (.082, .07, .05), 11, 7, 2.4, c=c), hl(x + .012, L, .10), hl(x - .055, L * .72, -.16, -.022)]
    return ut
def _hale(c, stripe, x, y, z, b, L, vri, fl, frynse, hb):
    n = 7; s = np.linspace(0, 1, n); P = np.column_stack([x + vri * L * s, y - L * s, np.zeros(n) + z])
    if fl is not None: H, N = fl.foran(P[:, :2]); P[:, 2] = np.maximum(H[:, 2] + .035, z - .05 * s)
    q = slange(P, b, 8, 14, .30, opp=(1, 0, 0), c=c, bein=hb); k = ((q.u > .50) & (q.u < .66)) | ((q.u > .74) & (q.u < .90)); q.c[k, :3] = lin(stripe); ut = [q]
    if frynse:
        e, t = P[-1], norm(P[-1] - P[-2]); d = np.arange(8) - 3.5; f = np.column_stack([d * b * .25, d * 0, d * 0]); g = lambda v, c_: korn(e + f[v] - t * .012, e + f[v] * 1.10 + t * (.085 + .012 * np.cos(d[v] * 2.3))[:, None], np.array([(0, 0, 1.)] * len(v)), .0105, c=c_, bein=hb, ao=0); ut += [g(np.arange(0, 8, 2), c), g(np.arange(1, 8, 2), stripe)]
    return ut

# --- Småting som flere av figurene bruker ---
def lokk(fl, x, y, L, r, retn=None, krum=(0, 0, 0), c='#ffffff', n=6, m=5, flat=.72, loft=.012, bein=HODE, spiss=.0035, fra=None):
    """En hårlokk som ligger inntil flata: starter inne i den, blir tykk og ender i en krum spiss."""
    Q, N = fl.foran([[x, y]]) if fra is None else fl.skudd([np.asarray([x, y, 0]) + np.asarray(fra, float) * 2], -np.asarray(fra, float)); q, n0 = Q[0], N[0]; d = np.asarray(retn if retn is not None else (x * 1.2, -1, .05), float); d = norm(d - n0 * (d @ n0) * .8); k = np.asarray(krum, float); o = norm(np.cross(d, n0))
    return slange([q - d * r * .3 + n0 * loft * .2, q + d * L * .3 + n0 * (loft + r * .30) + k * .1, q + d * L * .66 + n0 * (loft + r * .22) + k * .45, q + d * L + n0 * loft * .5 + k], [r * .8, r * 1.05, r * .74, spiss], n, m, flat, opp=o, ender=False, c=c, bein=bein)
def skulder(c, x=.285, y=.735, r=(.120, .105, .118), **k): return egg((-x, y, 0), r, 12, 8, c=c, bein=TORSO, **k)
def plasser(l, p=(0, 0, 0), x=0, y=0, z=0):
    """Vrir en ferdig ting om x, y og z (i den rekkefølgen) og setter den på plass."""
    for q in flat(l): q.roter((1, 0, 0), x).roter((0, 1, 0), y).roter((0, 0, 1), z).flytt(*p)
    return l
def paa(fl, x, y, l, inn=.004, vri=0, fra=(0, 0, 1)):
    """Setter en ting som ser mot +z rett på overflata, så den følger skråningen der."""
    r = np.asarray(fra, float); P, N = fl.skudd(np.array([[x, y, 0]]) + r * 2, -r); h, v, n = plan(N[0]); M = np.stack([h, v, n], 1)
    for q in flat(l):
        if vri: q.roter((0, 0, 1), vri)
        q.p = q.p @ M.T + P[0] - n * inn; q.n = q.n @ M.T
    return l
def ore(o, c, inni, tykk=.05, kopp=.05, n=18, inn=.66, bein=HODE, ringer=4):
    """Øre: stoppet lapp med lysere filt inni. Står opp fra nullpunktet og ser framover."""
    o = omriss(o, ant(n, 12)); b = np.abs(o[:, 0]).max(); sk = lambda x, y: kopp * (x / b) ** 2; l = [pute(o, tykk, ringer, c=c, bein=bein, bris=sk)]
    if inni: l.append(pute(o.mean(0) + (o - o.mean(0)) * inn, tykk * .30, 3, c=inni, bein=bein, ao=.4, bris=lambda x, y: sk(x, y) + tykk * .80))
    return l
def sloyfe(c, b=.15, h=.11, knute=.042, glod=1, bein=TORSO, haler=.16):
    """Sløyfe med to puter, knute og haler. Ligger i planet og ser framover."""
    o = omriss([(.0, .018), (.055, .05), (b * .72, h * .78), (b, h * .45), (b * .93, -h * .2), (b * .78, -h * .72), (.055, -.045), (.0, -.018)], ant(16, 12)); l = [pute(o, .046, 4, c=c, glod=glod, bein=bein), pute(o * [-1, 1], .046, 4, c=c, glod=glod, bein=bein), egg((0, 0, .02), (knute, knute * 1.15, knute * .9), 10, 7, 2.4, c=c, glod=glod, bein=bein)]
    if haler: l += [slange([(sg * .01, -.01, 0), (sg * .05, -haler * .5, .012), (sg * .085, -haler, .004)], [.022, .034, .040], 6, 5, .28, opp=(1, 0, 0), c=c, glod=glod, bein=bein) for sg in (-1, 1)]
    return l
def bjelle(r=.06, bein=TORSO, c='#ffc93c'):
    """Gullbjelle med spalte, hengende fra nullpunktet."""
    return [egg((0, -r, 0), r, 12, 8, c=c, bein=bein), slange(ring(r * 1.0, -r * 1.08, n=10), r * .13, 5, 14, lukket=True, c=c, bein=bein), egg((0, -r * 1.75, r * .28), (r * .2, r * .3, r * .55), 8, 5, c='#1a1220', bein=bein, ao=0), slange(ring(r * .22, 0, n=8) @ np.array([[1, 0, 0], [0, 0, 1], [0, 1, 0]]), r * .08, 4, 8, lukket=True, c=c, bein=bein)]
def mage(under, o, c, trad, midt=(0, .47, 0), antall=22, tykk=.016, ringer=5, **k):
    """Lys lapp på magen, festet med teppesting. Gir (lappen, stingene)."""
    fl = Flate(under); o = omriss(o, ant(24, 16)); m = lapp(fl, o, tykk, midt, ringer=ringer, c=c, **k).vekt(boy); f = Flate(under, m); return m, sting(f, o, antall, .05, .0085, tvers=True, midt=midt, inn=.05, c=trad, ao=.3).vekt(boy)
def tone(q, c, hvor): w = np.clip(hvor(q.p), 0, 1)[:, None]; q.c[:, :3] = q.c[:, :3] * (1 - w) + lin(c) * w; return q
def fotpute(o, c, tykk=.036, x=.165, y=.0, bein=BV, glod=1): return pute(o, tykk, 4, c=c, bein=bein, glod=glod, hvelv=.4).form(lambda p: np.column_stack([p[:, 0] - x, np.maximum(p[:, 2] + tykk * .9 + y, .004), p[:, 1]])).roter((1, 0, 0), 0)
def snu_ut(q):
    """Snur trekantene hvis de vender innover."""
    v = np.einsum('ij,ij->i', q.p[q.f[:, 0]] - q.p.mean(0), np.cross(q.p[q.f[:, 1]] - q.p[q.f[:, 0]], q.p[q.f[:, 2]] - q.p[q.f[:, 0]])).sum()
    if v < 0: q.f = q.f[:, ::-1]; q.nye_normaler()
    return q

# --- Figurene ---
def nissen():
    A = Ansikt(); R, H, S = '#d3202c', '#fbf6ee', '#ffcfae'
    k = [kropp(R, [(0, .20), (.2, .2), (.375, .205), (.402, .30), (.408, .43), (.388, .57), (.35, .70), (.285, .81), (.17, .885), (0, .91)], n=28, m=14)]; fl = Flate(k[0])
    k += par([bein('#8f1420'), stovel('#1b1418'), skulder(R)]) + [belte(fl, .435, .092, .02, '#1b1418').vekt(boy)]
    fr = np.linspace(.27, .74, 7); P, N = fl.foran(np.column_stack([fr * 0, fr])); k += [krans(P + N * .012, .050, H, 6, 8, flat=.62, lukket=False, opp=(1, 0, 0), dyp=.26).vekt(boy), krans(ring(.392, .222, sz=.362), .064, H, 19, bein=HOFTE)]
    b = Flate(*k[-3:-1]); z = b.foran([[0, .435]])[0][0][2]; o = omriss([(-.092, -.062), (0, -.066), (.092, -.062), (.096, 0), (.092, .062), (0, .066), (-.092, .062), (-.096, 0)], 16)
    k += [slange(np.column_stack([o[:, 0], o[:, 1] + .435, z + .008 - np.abs(o[:, 0]) ** 2 * 1.4]), .0195, 7, 20, lukket=True, c='#ffc93c', opp=(0, 0, 1)), slange([(-.082, .435, z + .010), (0, .435, z + .022), (.02, .435, z + .022)], [.012, .012, .011], 5, 4, c='#ffc93c')]
    # Hodet: hud, nese, ører, skjegg i tre lag, bart, buskete bryn og lue som henger
    hd = hode(S, (.405, .40, .378), .40, n=24, m=14); grunn = [ull(egg((0, .185, .05), (.402, .275, .345), 22, 13, c=H, bein=HODE), .085, .034, strekk=1.6), egg((0, .0, .15), (.24, .20, .19), 12, 7, c=H, bein=HODE)]; hf = Flate(hd, *grunn); s = Flate(hd); lk = []
    for x, y, L, r, kx in [(0, -.05, .20, .085, .03), (.10, -.03, .19, .078, .04), (.05, .055, .21, .082, .02), (.15, .07, .20, .078, .05), (.245, .13, .19, .072, .06), (.325, .20, .18, .064, .06), (0, .150, .17, .078, .02), (.098, .165, .185, .078, .045), (.19, .215, .185, .074, .05), (.275, .275, .17, .068, .055), (.342, .345, .155, .058, .05)]:
        lk += [lokk(hf, sg * x, y, L, r, krum=(sg * kx, .012, .022), c=H, n=6, m=6) for sg in ((1,) if x == 0 else (-1, 1))]
    bart = par(slange([(.0, .325, .418), (-.075, .318, .436), (-.165, .312, .410), (-.25, .335, .352), (-.312, .405, .29)], [.040, .062, .060, .040, .010], 7, 8, .85, opp=(0, 1, 0), c=H, bein=HODE))
    mn = A.munn(hf, .235, .088, .25, linje=False); my = lambda q: A.myk(q, .85, .3, .16)
    tone(hd, H, lambda p: glatt(.0, -.07, p[:, 2])); har = []
    for rad, (y, m_, L, r) in enumerate(((.40, 8, .235, .088), (.60, 9, .25, .088))):
        for i in range(m_): th = math.pi + ((i + .5) / m_ - .5) * 2.95; d = np.array([math.sin(th), 0, math.cos(th)]); har.append(lokk(s, 0, y, L * rng.uniform(.92, 1.12), r, (d[0] * .2 + rng.uniform(-.16, .16), -1, d[2] * .2), d * .035, H, n=6, m=5, fra=d))
    h = [my(hd), har, [my(q) for q in grunn], [my(q) for q in lk], [q.vekt(lambda p: {MV: .35 * glatt(-.02, -.2, p[:, 0]), MH: .35 * glatt(.02, .2, p[:, 0])}) for q in bart], mn, egg((0, .405, .405), (.09, .080, .078), 12, 8, c='#f0806a', bein=HODE, glod=1.03).flekk(.05), par(egg((-.405, .44, -.01), (.05, .085, .06), 9, 7, c=S, bein=HODE))]
    h += A.oye(.152, .505, .315, (.092, .110, .07), .2, '#34588c', lokk='#eeb294', under='#f3bd9f', apen=46) + rodme(s, .255, .405, .085) + A.bryn(s, .165, .632, .088, .034, .022, H, loft=.026, flat=.85, helling=.014)
    B, D = .705, -.12; lue = slange([(0, .66, -.02), (.0, .78, -.035), (.035, .93, -.055), (.13, 1.055, -.06), (.265, 1.07, -.045), (.375, .965, -.02), (.42, .83, .005)], [.36, .32, .225, .160, .112, .078, .052], 20, 16, c=R, bein=HODE, ender=False, opp=(0, 0, 1)).ujevn(.009, 8).flekk(.05)
    lue.vekt(lambda p: (lambda a, b: {DB: b, DA: a * (1 - b)})(glatt(.0, .16, p[:, 0] - .02) * glatt(.88, 1.02, p[:, 1] + np.maximum(p[:, 0] - .1, 0) * 1.5), glatt(.2, .34, p[:, 0])))
    h += [lue, ull(egg((.428, .76, .012), .092, 14, 10, c=H, bein=DB), .055, .035, lambda P, N: np.cross(N, (0, 1, .3)), 1.3), krans(ring(.350, B, (0, -.012), 16, .337, D), .078, H, 17, bein=HODE)]
    vott = '#2a9468'; a = arm(R, vott, hand=(.096, .122, .086)) + [krans(ring(.108, -.288, (0, .02), 10), .046, H, 8, 6, bein=UV, tett=3)]
    # Hjemmesøm: lapp på frakken med teppesting, sting langs kantbåndet og en liten lapp på lua
    o = omriss([(-.055, -.058), (.055, -.052), (.06, .05), (-.05, .058)], 14); m = (-.225, .315, 0); ry = (-.55, 0, .83); lp = lapp(fl, o, .012, m, ry, ringer=2, c='#2f7d5b').vekt(boy); p = [lp, sting(Flate(k[0], lp), o, 12, .036, .007, tvers=True, midt=m, retn=ry, inn=.06, c='#f3d9a0', ao=0).vekt(boy)]
    p += [sting(fl, np.column_stack([np.full(9, sg * .078), np.linspace(.50, .74, 9)]), 7, .022, .0055, lukket=False, c='#8f1420', ao=0).vekt(boy) for sg in (-1, 1)]
    lf = Flate(lue); o2 = omriss([(-.05, -.045), (.05, -.05), (.045, .05), (-.048, .045)], 14); m2 = (-.10, .885, 0); r2 = (-.35, .35, .9); l2 = lapp(lf, o2, .011, m2, r2, ringer=2, c='#2f7d5b', bein=HODE); ph = [l2, sting(Flate(lue, l2), o2, 10, .034, .0065, tvers=True, midt=m2, retn=r2, inn=.06, c='#f3d9a0', ao=0, bein=HODE)]
    A.d.update(da=[.085, 1.0, -.05], db=[.25, 1.075, -.045], sv=[0, .5, 0], kjede=1)
    # Verten har mikrofon i høyre hånd, med showets merke på halsen
    nett_ = egg((0, 0, 0), (.080, .080, .084), 16, 11, c='#aeb6c8', bein=UV, glod=1.08); fi, th = np.arcsin(np.clip(nett_.p[:, 1] / .08, -1, 1)), np.arctan2(nett_.p[:, 0], nett_.p[:, 2]); nett_.c[:, :3] *= np.where((np.round(fi * 7) + np.round(th * 16 / (2 * math.pi))) % 2 > 0, .42, 1)[:, None]
    mk = [slange([(0, -.392, -.155), (0, -.396, .0), (0, -.412, .13), (0, -.418, .20)], [.030, .028, .034, .040], 10, 6, c='#1a1624', bein=UV), slange([(0, -.418, .195), (0, -.421, .235)], .050, 10, 2, c='#ffc93c', bein=UV), nett_.flytt(0, -.426, .305), slange(ring(.082, 0, n=12) @ np.array([[1, 0, 0], [0, 0, 1], [0, 1, 0]]) + [0, -.426, .305], .011, 5, 16, lukket=True, c='#ffc93c', bein=UV), egg((0, -.415, .165), (.060, .060, .034), 12, 7, 6, c='#d3202c', bein=UV, glod=1.08)]
    a2 = arm(R, vott, hand=(.092, .105, .09), tommel=False) + [krans(ring(.108, -.288, (0, .02), 10), .046, H, 8, 6, bein=UV, tett=3)] + [slange([(-.085, -.40 + d, .0), (-.075, -.41 + d, .085), (0, -.42 + d, .105), (.06, -.41 + d, .075)], .032, 7, 6, c=vott, bein=UV) for d in (.045, -.02)]
    return dict(k=k, h=h, a=a, p=p, ph=ph, A=A, mik=[q.speil() for q in flat(a2 + mk)])

def reinen():
    A = Ansikt(); B, L, M, Hv = '#a8764a', '#f3dfc0', '#5a3828', '#3a271f'
    k0 = kropp(B, m=15).toning(1, [(.2, '#8a5c38'), (.5, B), (.9, '#b38253')]).flekk(.06); fl = Flate(k0); m, st = mage(k0, [(0, -.215), (.15, -.175), (.20, -.02), (.165, .16), (0, .235), (-.165, .16), (-.20, -.02), (-.15, -.175)], L, M)
    klauv = [egg((-.165 + d, .078, .045), (.064, .078, .125), 12, 8, 2.3, c=Hv, bein=BV, glod=1.07).form(lambda p: np.column_stack([p[:, 0], np.maximum(p[:, 1], .004), p[:, 2]])) for d in (-.05, .05)]
    k = [k0, m] + par([bein('#8a5c38', r=.092), klauv, krans(ring(.098, .165, (-.165, 0), 8), .042, '#c79a6c', 7, 6, bein=BV, tett=3), skulder(B)]) + skjerf('#1f7a4d', '#ffd870', fl=Flate(k0, m))
    k += [ull(egg((0, .40, -.37), (.085, .115, .07), 12, 9, c='#8a5c38', bein=HOFTE).roter((1, 0, 0), -.5, (0, .36, -.34)), .06, .03), egg((0, .365, -.405), (.05, .07, .05), 8, 6, c=L, bein=HOFTE)]
    hd = hode(B, (.378, .39, .365), .42, n=24, m=15); tone(hd, '#e3bd8a', lambda p: glatt(.34, .12, np.hypot(p[:, 0], (p[:, 1] - .33) * .9)) * glatt(.1, .25, p[:, 2])); sn = egg((0, .285, .245), (.232, .172, .215), 20, 12, 2.1, c=L, bein=HODE).ujevn(.004, 8); s = Flate(hd); f2 = Flate(hd, sn)
    mn = A.munn(f2, .232, .088, .5, '#4a2318', tykk=.011); h = [A.myk(hd, .3, .3), A.myk(sn, .8, .35, .15), egg((0, .385, .462), (.098, .086, .08), 14, 10, c='#e2202c', bein=HODE, glod=1.13)] + mn
    h += A.oye(.150, .530, .285, (.088, .106, .072), .2, '#5b2f17', lokk='#94633a', under='#a8764a', apen=52) + rodme(Flate(hd, sn), .262, .40, .075, '#e2654a', styrke=.6) + A.bryn(s, .155, .672, .070, .021, .022, '#6e421f', helling=.012)
    h += par(plasser(ore([(0, -.01), (.065, .06), (.092, .16), (.062, .27), (0, .335), (-.062, .27), (-.092, .16), (-.065, .06)], '#9a6a40', '#f2c9b0', bein=DA, n=16), (-.325, .60, -.04), x=.15, y=-.25, z=1.72))
    G, T = '#8c5f38', '#e6cba0'; gev = [slange([(-.12, .74, -.03), (-.165, .86, -.045), (-.245, .965, -.04), (-.295, 1.08, -.02), (-.275, 1.185, .01)], [.052, .045, .040, .035, .022], 8, 9, c=G, bein=HODE), slange([(-.175, .875, -.04), (-.115, .965, .0), (-.10, 1.05, .03)], [.034, .029, .018], 7, 5, c=G, bein=HODE), slange([(-.262, .99, -.04), (-.35, 1.035, -.02), (-.405, 1.115, .01)], [.032, .028, .017], 7, 5, c=G, bein=HODE)]
    for q, a, b in zip(gev, (.98, .95, 1.02), (1.19, 1.06, 1.13)): q.ujevn(.004, 20).toning(1, [(a, G), (b, T)])
    h += par(gev) + [lokk(s, x, y, L_, r, (x * 1.6, -.7, .75), (x * .5, .02, .035), '#7a4826', bein=HODE, flat=.8) for x, y, L_, r in ((-.075, .765, .15, .044), (.07, .77, .165, .046), (0, .79, .20, .052), (-.02, .74, .13, .038))]
    a = arm(B, B, hand=(.085, .10, .08), tommel=False) + [egg((0, -.425, .045), (.092, .088, .092), 12, 8, 2.4, c=Hv, bein=UV, glod=1.07), krans(ring(.092, -.335, (0, .028), 8), .040, '#c79a6c', 7, 6, bein=UV, tett=3)]
    A.d.update(da=[-.325, .60, -.04], db=[.325, .60, -.04], sv=[0, .82, .28]); return dict(k=k, h=h, a=a, p=[st], ph=[], A=A)

def snomannen():
    A = Ansikt(); V, R, K = '#eff4fc', '#c9242f', '#15121a'
    k0 = dreid([(0, .165), (.21, .17), (.352, .235), (.412, .345), (.395, .46), (.322, .555), (.318, .62), (.315, .71), (.255, .82), (.15, .89), (0, .91)], 28, 17, 1, .96, c=V).ujevn(.012, 5).ujevn(.004, 17).vekt(boy); fl = Flate(k0)
    k = [k0] + par([bein(V), stovel('#23684c', sale='#e8d9b0'), slange(ring(.106, .21, (-.165, -.012), 10), .022, 6, 14, lukket=True, c='#e8d9b0', bein=BV), skulder(V, .305, .745, (.125, .110, .118))]) + skjerf(R, '#f7f0e4', fl=fl)
    k += [paa(fl, x, y, egg((0, 0, .012), (.040, .037, .030), 7, 5, 2.6, c=K, ao=.2), vri=v).vekt(boy) for x, y, v in ((-.03, .635, .2), (-.028, .505, .9), (-.022, .375, .5))]
    hd = hode(V, (.402, .388, .385), .40, n=24, m=15).ujevn(.007, 6); s = Flate(hd); mn = A.munn(s, .262, .135, .42, '#241a24', tykk=.008, gap='#5a1c26'); hd = A.myk(hd, .8, .3, .17); h = [hd] + mn
    for u in np.linspace(-1, 1, 7): v = .262 + .42 * .135 * (u * u - .4) - .012 * (1 - u * u); h.append(paa(s, .135 * u * 1.06, v, egg((0, 0, .010), (.0215, .020, .016), 7, 5, c=K, ao=0, hindrer=False)).vekt(lambda p, u=u: {MV: abs(u) ** 2.8 if u < 0 else 0, MH: abs(u) ** 2.8 if u > 0 else 0, MU: 1 - abs(u) ** 2.8}))
    h += A.oye(.148, .515, .325, (.066, .084, .052), .2, lokk='#dfe8f6', under='#e6eefa', vipp='#4a4658', kul=True, apen=60) + rodme(s, .262, .375, .08, '#f0a3ac', styrke=.75) + [q for q in A.bryn(s, .150, .652, .072, .017, .022, '#5b3a26', loft=.012, flat=1, helling=.010)]
    gul = slange([(0, .405, .345), (0, .402, .45), (.004, .405, .54), (.014, .422, .635)], [.070, .056, .036, .008], 10, 9, c='#ee7a1e', bein=HODE, mod=lambda s_, t: 1 + .05 * np.sin(s_ * 40)).flekk(.08, 25); h.append(gul)
    # Flosshatt: litt skakk, litt klemt, med gullbånd, kristtorn og snø på toppen
    F = '#39333f'; br = lambda t, v, r, y: (r, y + .022 * np.cos(2 * t) * glatt(.25, .42, r)); krum = lambda p: p + np.column_stack([.10 * p[:, 1] ** 2 * 1.4, p[:, 1] * 0, -.05 * p[:, 1] ** 2])
    hat = [dreid([(0, -.01), (.25, -.012), (.40, -.004), (.428, .012), (.40, .028), (.262, .032)], 26, 8, c=F, bein=HODE, mod=br), dreid([(.262, .02), (.256, .10), (.262, .22), (.288, .335), (.286, .362), (.20, .374), (0, .366)], 24, 11, c=F, bein=HODE).ujevn(.008, 7), dreid([(.262, .036), (.275, .045), (.273, .112), (.258, .122)], 24, 4, c='#ffc93c', bein=HODE), dreid([(.288, .325), (.304, .335), (.310, .368), (.285, .398), (.20, .418), (.08, .425), (0, .426)], 26, 8, c='#f6f9ff', bein=HODE, mod=lambda t, v, r, y: (r * (1 + .025 * np.sin(5 * t)), y - glatt(.5, 0, v) * .030 * (1 + np.sin(4 * t + 1))))]
    ko = [plasser(pute(omriss([(0, 0), (.035, .025), (.05, .062), (.085, .06), (.10, .10), (.06, .115), (.05, .15), (0, .17), (-.05, .15), (-.06, .115), (-.10, .10), (-.085, .06), (-.05, .062), (-.035, .025)], 22) * .72, .012, 3, c='#2c8a4f', bein=HODE, bris=lambda x, y: -np.abs(x) * .3), (.15, .085, .235), y=.55, z=v) for v in (.9, -1.3)] + [egg((.15 + a, .085 + b, .262 - a * .4), .024, 8, 6, c='#d8202c', bein=HODE, glod=1.12) for a, b in ((0, .015), (.032, -.01), (-.022, -.018))]
    h += plasser([q.form(krum) for q in flat(hat + ko)], (-.012, .705, -.02), x=-.10, z=.10)
    gr = lambda *q, r: slange(q, r, 6, 6, c='#6d4529', bein=AV).ujevn(.005, 25)
    a = [gr((.06, .0, 0), (0, -.02, 0), (.014, -.11, 0), (-.012, -.21, .006), (0, -.33, .022), r=[.050, .048, .041, .038, .036]).vekt(albue), gr((-.006, -.16, 0), (-.055, -.125, .02), (-.075, -.065, .03), r=[.020, .017, .009]).vekt(albue), egg((0, -.392, .032), (.096, .122, .086), 12, 8, 2.2, c=R, bein=UV).ujevn(.003, 14), slange([(.035, -.335, .07), (.05, -.365, .112), (.045, -.405, .132)], [.034, .037, .029], 7, 5, c=R, bein=UV), mansjett('#f7f0e4', -.30, .082, .052)]
    A.d.update(da=[0, .9, 0], db=[0, .9, 0], sv=[0, .82, .28]); return dict(k=k, h=h, a=a, p=[], ph=[], A=A)

def pepperkaka():
    A = Ansikt(); C, G, M = '#a75c2a', '#fff4e2', '#74380f'; kant = lambda q: tone(q, M, lambda p: 1 - glatt(.15, .75, np.abs(q.n[:, 2])))
    glas = lambda P, r, n=6, m=24, lukket=False, bein=TORSO, mod=None, **k: slange(P, r, n, m, .85, lukket=lukket, c=G, glod=1.06, bein=bein, mod=mod, opp=(0, 0, 1), **k)
    k0 = kant(pute(omriss([(0, .175), (.18, .175), (.325, .225), (.372, .35), (.345, .48), (.322, .60), (.325, .71), (.285, .81), (.16, .885), (0, .90), (-.16, .885), (-.285, .81), (-.325, .71), (-.322, .60), (-.345, .48), (-.372, .35), (-.325, .225), (-.18, .175)], ant(34, 20)), .165, 7, (0, .52), hvelv=.42, c=C).ujevn(.007, 9).flekk(.09, 8)).vekt(boy); fl = Flate(k0)
    fo = kant(egg((-.17, .118, .012), (.128, .122, .135), 16, 11, 2.35, c=C, bein=BV).ujevn(.005, 9).flekk(.08, 8)); fo.p[:, 1] = np.maximum(fo.p[:, 1], .003); ff = Flate(fo); t = np.linspace(0, 2 * math.pi, 25)[:-1]; P, N = ff.skudd(np.column_stack([np.sin(t) * 2 - .17, .15 + .022 * np.cos(6 * t), np.cos(t) * 2 + .012]), np.column_stack([-np.sin(t), t * 0, -np.cos(t)]))
    lar = kant(slange([(-.150, .34, 0), (-.165, .24, .0), (-.170, .12, .006)], [.100, .100, .096], 11, 5, .86, c=C, bein=BV, ender=False, opp=(1, 0, 0)).flekk(.08, 9)).vekt(lambda p: {HOFTE: glatt(.13, .30, p[:, 1])})
    k = [k0] + par([kant(egg((-.325, .742, 0), (.128, .105, .098), 12, 8, 2.1, c=C).flekk(.08, 9)), lar, fo, glas(P + N * .004, .0165, 5, 26, True, BV)])
    for y, c in ((.665, '#d62330'), (.525, '#1f9a55'), (.385, '#f2b632')): k += [paa(fl, 0, y, plasser(dreid([(.0, 0), (.050, 0), (.053, .018), (.044, .042), (.022, .054), (0, .056)], 12, 7, c=c, glod=1.13), x=math.pi / 2)).vekt(boy)]
    k += plasser(sloyfe('#d3202c', .165, .105, .045, haler=0), (0, .872, .185), x=-.12)
    hd = kant(pute(sirkel(ant(32, 20), .412, .402, (0, .415)), .185, 8, hvelv=.40, c=C, bein=HODE).ujevn(.006, 9).flekk(.09, 8)); s = Flate(hd); mn = A.munn(s, .272, .112, .55, G, tykk=.0145, gap='#4d1a12', loft=.012); A.myk(hd, .35, .2)
    t = np.linspace(0, 2 * math.pi, 49)[:-1]; P, N = s.foran(np.column_stack([.342 * np.cos(t), .415 + .332 * np.sin(t)])); nb = 22; h = [hd, glas(P + N * .006, .031, 6, nb * 4 / TETT[0] * (1.25 if TETT[0] > 1.2 else 1), True, HODE, lambda s_, t_: .70 + .42 * np.abs(np.sin(math.pi * nb * s_)) ** .6)] + mn
    h.append(lapp(s, omriss([(0, -.046), (.030, -.016), (.044, .012), (.034, .036), (.014, .038), (0, .020), (-.014, .038), (-.034, .036), (-.044, .012), (-.030, -.016)], 22), .020, (0, .662, 0), (0, 0, 1), ringer=3, c=G, bein=HODE, ao=.5))  # et lite hjerte av glasur, godt klar av brynene
    h += A.oye(.140, .455, .134, (.088, .106, .072), .06, '#4a2412', lokk='#9c5524', under='#a85e29', apen=54) + rodme(s, .238, .335, .066, '#ee4f52', styrke=.9) + [q for q in A.bryn(s, .145, .600, .058, .014, .016, G, loft=.010, helling=.010)]
    a = [kant(slange(SKULDERBANE, np.array([.085, .105, .112, .105, .108]), 12, 9, .84, c=C, bein=AV, opp=(1, 0, 0)).ujevn(.004, 12).flekk(.08, 9)).vekt(albue), kant(egg((0, -.385, .03), (.108, .118, .092), 13, 9, 2.2, c=C, bein=UV).ujevn(.004, 12).flekk(.08, 9))]; af = Flate(*a); t = np.linspace(0, 2 * math.pi, 25)[:-1]; P, N = af.skudd(np.column_stack([np.sin(t) * 2, -.315 + .018 * np.cos(6 * t), np.cos(t) * 2 + .02]), np.column_stack([-np.sin(t), t * 0, -np.cos(t)])); a.append(glas(P + N * .004, .0155, 5, 26, True, UV))
    A.d.update(sv=[0, .5, 0]); return dict(k=k, h=h, a=a, p=[], ph=[], A=A)

def grisen():
    A = Ansikt(); C, D, S, R = '#f3a9ae', '#e98a94', '#3b1c10', '#d4202c'; J = 1.05
    k0 = kropp(C, [(r * 1.04, y) for r, y in PAERE], uj=.003, flekk=.03, glod=J, m=15); sj = dreid([(0, .155), (.20, .158), (.335, .20), (.425, .295), (.460, .405), (.468, .440), (.452, .452), (.430, .440)], 48, 8, 1, .93, c=S, glod=1.14, mod=lambda t, v, r, y: (r, y + glatt(.4, .95, v) * (.036 * np.sin(5 * t + .5) + .020 * np.sin(7 * t)))).vekt(boy); fl = Flate(k0)
    tr = [egg((-.165 + d, .08, .035), (.066, .08, .118), 12, 8, 2.3, c=S, bein=BV, glod=1.14).form(lambda p: np.column_stack([p[:, 0], np.maximum(p[:, 1], .004), p[:, 2]])) for d in (-.05, .05)]
    bn = slange(ring(.268, .872, (0, .0), 14, .25, .10), .040, 7, 26, .55, lukket=True, c=R, glod=1.05); k = [k0, sj] + par([slange([(-.15, .30, 0), (-.165, .12, 0)], [.10, .095], 10, 3, c=S, glod=1.14, bein=BV, ender=False), tr, skulder(C, glod=J)]) + [bn] + plasser(bjelle(.062), (0, .845, .325), x=-.15)
    t = np.linspace(0, 1, 15); hale = slange(np.column_stack([.065 * np.sin(t * 11), .47 + .065 * np.cos(t * 11) * (1 - t * .3), -.37 - .13 * t]), np.interp(t, [0, 1], [.026, .014]), 7, 22, c=D, glod=J, bein=HOFTE); k.append(hale)
    hd = hode(C, (.425, .395, .385), .41, n=24, m=15, uj=.003, glod=J); s = Flate(hd); try_ = plasser(dreid([(0, -.03), (.120, -.03), (.140, .02), (.140, .062), (.122, .088), (.070, .094), (0, .090)], 20, 9, 1, .80, c=D, glod=J, bein=HODE), (0, .372, .352), x=math.pi / 2 - .06)
    f2 = Flate(hd, try_); mn = A.munn(s, .225, .098, .5, '#8a2f3c', tykk=.0105, gap='#6a1a28'); A.myk(hd, .7, .35, .16); h = [hd, try_] + [egg((sg * .047, .374, .440), (.020, .032, .012), 9, 6, c='#8c3442', bein=HODE, ao=0) for sg in (-1, 1)] + mn
    h += A.oye(.160, .535, .300, (.086, .104, .070), .2, '#3d2a6a', lokk='#e98f98', under='#ee9ca4', apen=54) + rodme(s, .285, .370, .088, '#ee5f74', styrke=.7) + A.bryn(s, .160, .672, .062, .015, .018, '#d8707e', helling=.010)
    fold = lambda p: (lambda u: np.column_stack([p[:, 0], .10 + np.where(u > 0, np.sin(np.minimum(u, .25) * 7.5) / 7.5, p[:, 1] - .10), p[:, 2] + np.where(u > 0, (1 - np.cos(np.minimum(u, .25) * 7.5)) / 7.5, 0)]))(p[:, 1] - .10)
    h += par(plasser([q.form(fold) for q in ore([(-.115, -.02), (-.125, .09), (-.065, .22), (0, .275), (.065, .22), (.125, .09), (.115, -.02)], C, '#f0929c', .040, .03, 22, bein=DA, ringer=5)], (-.255, .680, .0), x=-.10, y=-.25, z=.48)) + plasser(sloyfe(R, .185, .125, .05, 1.05, HODE, .13), (.0, .845, .075), x=-.30, z=-.06)
    a = arm(C, S, hand=(.090, .105, .086), tommel=False); [q.farge(lambda p: np.where((p[:, 1:2] < -.318), lin(S), lin(C))) for q in a[:1]]; a[0].c[:, 3] = 1 - .05 / 3; a[1].c[:, 3] = 1 - .14 / 3
    A.d.update(da=[-.245, .685, 0], db=[.245, .685, 0], dv=[.8, .8, 1], sv=[0, .5, 0]); return dict(k=k, h=h, a=a, p=[], ph=[], A=A)

def pingvinen():
    A = Ansikt(); C, W, O, G = '#2c3b66', '#f8f4ec', '#f28a24', '#238a5a'
    k0 = kropp(C, [(r * 1.03, y) for r, y in PAERE], m=15); fl = Flate(k0); o = omriss([(0, -.255), (.165, -.235), (.262, -.09), (.262, .08), (.205, .235), (.10, .33), (0, .35), (-.10, .33), (-.205, .235), (-.262, .08), (-.262, -.09), (-.165, -.235)], ant(28, 18)); m = lapp(fl, o, .013, (0, .47, 0), ringer=6, c=W).vekt(boy)
    fo = [(0, -.085), (.06, -.07), (.085, .02), (.128, .155), (.095, .185), (.045, .150), (0, .205), (-.045, .150), (-.095, .185), (-.128, .155), (-.085, .02), (-.06, -.07)]; lab = snu_ut(fotpute(omriss(fo, ant(26, 18)), O, .042))
    k = [k0, m] + par([slange([(-.15, .30, 0), (-.165, .06, 0)], [.075, .062], 9, 3, c=O, bein=BV, ender=False).vekt(lambda p: {HOFTE: glatt(.12, .28, p[:, 1])}), lab, skulder(C)]) + skjerf(G, '#f4f1e6', fl=Flate(k0, m)) + [slange([(0, .30, -.32), (0, .22, -.42), (0, .20, -.50)], [.11, .085, .02], 9, 5, .4, opp=(1, 0, 0), c=C, bein=HOFTE)]
    hd = hode(C, (.41, .395, .385), .41, n=24, m=15); s = Flate(hd); o = omriss([(0, .575), (.07, .655), (.165, .69), (.262, .645), (.312, .53), (.300, .40), (.225, .27), (.11, .185), (0, .165), (-.11, .185), (-.225, .27), (-.300, .40), (-.312, .53), (-.262, .645), (-.165, .69), (-.07, .655)], ant(32, 22)); mk = lapp(s, o, .013, ringer=6, c=W, bein=HODE); f2 = Flate(hd, mk)
    over = slange([(0, .418, .325), (0, .414, .43), (0, .396, .515), (0, .372, .565)], [.095, .072, .040, .008], 11, 8, .62, opp=(1, 0, 0), c=O, bein=HODE); under = slange([(0, .356, .335), (0, .344, .42), (0, .350, .495)], [.066, .052, .010], 10, 6, .40, opp=(1, 0, 0), c='#d9701a', bein=MU); mn = A.munn(f2, .372, .092, .42, '#d9701a', tykk=.0125, gap='#7c1c2a', tunge='#ee7080', loft=.011)
    h = [hd, mk, over, under] + mn
    h += A.oye(.150, .515, .312, (.090, .108, .070), .2, '#4a2c1a', lokk='#dfe0ea', under='#ece6da', vipp='#232f55', apen=54) + rodme(f2, .222, .385, .058, '#f58b74', styrke=.75) + A.bryn(f2, .155, .652, .060, .016, .018, C, helling=.012)
    rb = 18; rib = lambda t, v, r, y: (r * (1 + .028 * np.cos(rb * t) * glatt(1, .8, v)), y); lue = dreid([(.352, .0), (.380, .05), (.372, .13), (.325, .225), (.225, .30), (.10, .335), (0, .342)], rb * 2 / min(TETT[0], 1), 11, 1, .97, c=G, bein=HODE, mod=rib); lue.c[:, :3] *= (.80 + .20 * glatt(-.6, .9, np.cos(rb * np.arctan2(lue.p[:, 0], lue.p[:, 2] / .97))))[:, None]
    bk = 24; br = dreid([(.350, -.055), (.392, -.045), (.408, .0), (.402, .055), (.372, .075), (.35, .06)], bk * 2 / TETT[0] * (1 if TETT[0] < 1.2 else 1), 8, 1, .97, c=W, bein=HODE, mod=lambda t, v, r, y: (r * (1 + .024 * np.cos(bk * t)), y)); br.c[:, :3] *= (.84 + .16 * glatt(-.6, .9, np.cos(bk * np.arctan2(br.p[:, 0], br.p[:, 2] / .97))))[:, None]
    h += plasser([lue, br, ull(egg((0, .40, 0), .115, 16, 11, c=W, bein=DA), .058, .05, lambda P, N: np.cross(N, (.2, 1, .3)), 1.2)], (0, .705, -.035), x=-.16)
    a = [slange([(.03, .035, 0), (0, -.06, 0), (0, -.20, .004), (0, -.34, .018), (0, -.45, .03), (0, -.49, .035)], [.075, .118, .125, .112, .070, .02], 12, 11, .42, opp=(0, 0, 1), c=C, bein=AV).vekt(albue)]; tone(a[0], '#8fa0cc', lambda p: glatt(.012, .035, p[:, 0]) * glatt(-.02, -.12, p[:, 1]) * .55)
    A.d.update(da=[0, 1.06, -.09], db=[0, 1.06, -.09], kjede=1, dv=[1.3, 1, 1], sv=[0, .82, .28]); return dict(k=k, h=h, a=a, p=[], ph=[], A=A)

def krone(y0, r0, y1, r1, antall, b, farger, faser=0, sno=0, bein=TORSO, tykk=.30, n=6, m=5, midt=(0, 0), apent=0):
    """En rad filtblader som henger utover som grankvister, med litt snø ytterst."""
    l = []
    for i in range(antall):
        th = 2 * math.pi * (i + faser) / antall
        if abs((th + math.pi) % (2 * math.pi) - math.pi) < apent: continue  # plass til ansiktet
        d = np.array([math.sin(th), 0, math.cos(th)]); u = rng.uniform(-.018, .018); P = [d * (r0 * .92) + [0, y0, 0], d * (r0 + (r1 - r0) * .38) + [0, y0 + (y1 - y0) * .30, 0], d * (r0 + (r1 - r0) * .80) + [0, y0 + (y1 - y0) * .74 + u, 0], d * (r1 + u) + [0, y1 + u, 0]]
        q = slange(np.array(P) + [midt[0], 0, midt[1]], [b * .55, b * .96, b * .92, .004], n, m, tykk, opp=(d[2], 0, -d[0]), ender=False, c=farger[i % len(farger)], bein=bein); q.c[:, :3] *= (.82 + .30 * glatt(y0, y1, q.p[:, 1]))[:, None]
        if sno: tone(q, '#f3f8ff', lambda p: sno * glatt(y1 + .085, y1 + .02, p[:, 1] - u) * (q.n[:, 1] > -.2))
        l.append(q)
    return l

def grana():
    A = Ansikt(); G1, G2, G3, B = '#1f7044', '#2b8a55', '#17593a', '#7a4a2a'; F = [G2, G1]
    k0 = dreid([(0, .20), (.30, .20), (.36, .225), (.32, .38), (.24, .56), (.17, .78), (0, .84)], 18, 9, c=G3).vekt(boy)
    k = [k0, dreid([(.11, .10), (.12, .16), (.115, .25)], 10, 3, c=B, bein=HOFTE)] + [q.vekt(boy) for q in krone(.42, .32, .165, .505, 12, .112, F, 0, .9) + krone(.60, .235, .345, .435, 11, .104, F[::-1], .5) + krone(.80, .15, .535, .355, 10, .092, F, .25)]
    k += par([bein(B, r=.082), stovel(B, r=.095, topp=.20, sale='#4a2a18')])
    ans = dreid([(0, -.12), (.33, -.125), (.415, -.07), (.425, .06), (.400, .20), (.345, .335), (.255, .47), (.15, .60), (0, .66)], 26, 15, 1, .97, c='#2f8f5a', bein=HODE).ujevn(.004, 7).flekk(.05); s = Flate(ans); mn = A.munn(s, .030, .092, .5, '#0f3020', tykk=.012, gap='#4a1622'); A.myk(ans, .6, .3, .18)
    h = [ans] + mn + krone(.02, .37, -.185, .515, 12, .112, F, .5, .9, HODE) + krone(.19, .385, -.005, .530, 13, .108, F[::-1], 0, .6, HODE, apent=1.15) + krone(.35, .325, .150, .480, 12, .100, F, .5, .4, HODE, apent=1.05) + krone(.50, .235, .315, .420, 11, .088, F, .5, .55, HODE) + krone(.645, .155, .45, .325, 9, .086, F[::-1], 0, 0, HODE) + krone(.80, .085, .585, .245, 8, .076, F, .5, .75, HODE) + krone(.935, .03, .735, .160, 6, .066, F[::-1], 0, 0, HODE) + [dreid([(.17, .60), (.10, .78), (.03, .95), (0, .97)], 10, 5, c=G3, bein=HODE)]
    h += A.oye(.158, .195, .335, (.092, .110, .072), .22, '#5a3416', lokk='#23764a', under='#2a8451', apen=54) + rodme(s, .268, .065, .070, '#ee6a5c', styrke=.75) + A.bryn(s, .160, .335, .062, .018, .016, '#134a2e', helling=.010, loft=.02)
    st = lambda R, r: np.array([(math.sin(i * math.pi / 5) * (r if i % 2 else R), math.cos(i * math.pi / 5) * (r if i % 2 else R)) for i in range(10)]); h.append(pute(np.repeat(st(.155, .070), 2, 0) * np.tile([[1, 1], [.985, .985]], (10, 1)), .058, 3, (0, 0), hvelv=.75, c='#ffd070', glod=2.2, bein=DA).flytt(0, 1.045, 0))
    kf, hf = Flate(*[q for q in flat(k) if q.p[:, 1].min() > .12]), Flate(*h[:-1])
    for x, y, c, r in ((-.21, .30, '#d6202c', .058), (.10, .245, '#ffc93c', .052), (.30, .285, '#3f78d8', .056), (-.05, .455, '#3f78d8', .048), (.20, .50, '#d6202c', .050)): P, N = kf.foran([[x, y]]); k += [egg(P[0] + N[0] * r * .55 - [0, r * .35, 0], r, 11, 8, c=c, glod=1.13 if c != '#ffc93c' else 1).vekt(boy), egg(P[0] + N[0] * r * .55 + [0, r * .68, 0], r * .24, 6, 4, c='#ffc93c').vekt(boy)]
    for x, y, c, r in ((-.155, .505, '#ffc93c', .040), (.135, .535, '#d6202c', .042), (.0, .70, '#3f78d8', .036)): P, N = hf.foran([[x, y]]); h += [egg(P[0] + N[0] * r * .5, r, 10, 7, c=c, glod=1.13 if c != '#ffc93c' else 1, bein=HODE)]
    a = arm(G1, B, .088, hand=(.088, .112, .08)) + [q.bein(UV) for q in krone(-.215, .055, -.325, .150, 7, .062, F, 0, .6, UV, midt=(0, .018), m=4)]
    A.d.update(da=[0, .93, 0], db=[0, .93, 0], dv=[.6, .4, 1], sv=[0, .5, 0], fr=.06); return dict(k=k, h=h, a=a, p=[], ph=[], A=A)

def stjernepkt(R, r, n=5, rund=.10, midt=(0, 0), start=math.pi / 2):
    """Omrisset av en stjerne med runde tupper."""
    l = []
    for i in range(n): a = start + i * 2 * math.pi / n; l += [(a - rund, R * .945), (a, R), (a + rund, R * .945), (a + math.pi / n, r)]
    return np.array([(math.cos(a) * d + midt[0], math.sin(a) * d + midt[1]) for a, d in l])

def stjerna():
    A = Ansikt(); C, N_, G, D = '#ffdb7c', '#2f4590', '#ffc93c', '#f4b56e'
    k0 = kropp(N_, m=15); fl = Flate(k0); k = [k0] + par([bein(N_), stovel(G, sale='#8a5a22'), skulder(D)]) + skjerf('#ffd675', '#fbf6ee', fl=fl)
    p = []
    for x, y, r, v in ((-.19, .60, .055, .2), (-.05, .40, .070, -.15), (.215, .37, .060, .3), (-.265, .36, .045, 0), (.06, .245, .045, .5), (.245, .57, .040, .1), (-.16, .235, .038, .3)): o = stjernepkt(r, r * .48, rund=.16, start=math.pi / 2 + v); p.append(lapp(fl, o, .010, (x, y, 0), (x * 1.6, 0, 1), ringer=2, c='#ffe19a', ao=.4).vekt(boy))
    sp = np.array(stjernepkt(.535, .315, midt=(0, .465)), float); sp[np.argmin(np.abs(sp[:, 0]) + 9 * (sp[:, 1] > .465))] = 0, .075  # hakket nederst gjemmes bak skjerfet, ellers ser det ut som en ekstra munn
    o = kurve(sp, ant(60, 40), lukket=True); hd = pute(o, .205, 8, (0, .465), hvelv=.52, c=C, bein=HODE, glod=1.0).ujevn(.004, 7).flekk(.03); tone(hd, '#ffc978', lambda p: glatt(.45, .05, np.abs(hd.n[:, 2])) * .8); hd.ao *= .55; s = Flate(hd)
    mn = A.munn(s, .335, .098, .55, '#7a3a1c', tykk=.0125, gap='#5a1c1c'); A.myk(hd, .5, .3, .15); h = [hd] + mn; ph = [sting(s, o, 46, .034, .0075, inn=.115, c='#e08a3c', bein=HODE, ao=0)]; h.append(slange(np.column_stack([(o - [0, .465]) * 1.012 + [0, .465], o[:, 0] * 0]), .0165, 6, 64, lukket=True, opp=(0, 0, 1), c='#ffc93c', bein=HODE))
    h += A.oye(.128, .535, .135, (.082, .102, .072), .06, '#5a3214', lokk='#f2c063', under='#f8cd72', apen=54) + rodme(s, .205, .420, .062, '#f58268', styrke=.8) + A.bryn(s, .130, .668, .050, .014, .016, '#c9803a', helling=.010)
    a = arm(D, '#fbf6ee', hand=(.094, .118, .084)) + [mansjett('#fbf6ee', -.295, .106, .042)]
    A.d.update(sv=[0, .82, .28]); return dict(k=k, h=h, a=a, p=p, ph=ph, A=A)

def katten():
    A = Ansikt(); C, D, L, R = '#574584', '#3e3163', '#ece2f3', '#cf2430'
    k0 = kropp(C, m=15); fl = Flate(k0); m, st = mage(k0, [(0, -.20), (.13, -.165), (.18, -.02), (.15, .14), (0, .21), (-.15, .14), (-.18, -.02), (-.13, -.165)], '#cdbbe2', D)
    pote = [egg((-.165, .082, .045), (.108, .085, .15), 14, 9, 2.3, c=L, bein=BV).form(lambda p: np.column_stack([p[:, 0], np.maximum(p[:, 1], .004), p[:, 2]]))]; pf = Flate(pote[0]); pote += [slange(pf.skudd(np.array([[-.165 + d, .10, 2], [-.165 + d, .065, 2]]), (0, 0, -1))[0] + [0, 0, .001], .0065, 4, 3, c=D, bein=BV, ao=0) for d in (-.035, .035)]
    k = [k0, m] + par([bein(C), pote, skulder(C)]) + skjerf(R, '#ffd870', fl=Flate(k0, m), halebein=TORSO)
    hale = slange([(0, .27, -.30), (0, .23, -.44), (.02, .30, -.57), (.04, .46, -.61), (.09, .60, -.55), (.17, .66, -.50)], [.060, .056, .054, .054, .056, .036], 10, 15, c=C, bein=SV).ujevn(.004, 10); tone(hale, L, lambda p: glatt(.55, .60, p[:, 1])); k.append(hale)
    hd = hode(C, (.425, .378, .375), .40, n=24, m=15); s = Flate(hd); mu = [egg((sg * .072, .298, .330), (.098, .078, .080), 13, 9, c=L, bein=HODE) for sg in (-1, 1)] + [egg((0, .238, .322), (.066, .050, .062), 10, 7, c=L, bein=MU)]; f2 = Flate(hd, *mu[:2]); mn = A.munn(f2, .254, .072, .55, D, tykk=.0095, gap='#5a1c30'); A.myk(hd, .5, .3)
    h = [hd] + mu + mn + [egg((0, .365, .405), (.044, .030, .026), 10, 7, c='#f28aa0', bein=HODE, glod=1.05), slange([(0, .345, .415), (0, .300, .405)], .006, 4, 2, c=D, bein=HODE, ao=0)] + [slange([(sg * .13, .312 + d * .5, .385), (sg * .29, .325 + d, .375), (sg * .43, .305 + d * 1.9, .325)], [.0065, .0055, .002], 4, 4, c='#fbf8ff', bein=HODE, ao=0, hindrer=False) for sg in (-1, 1) for d in (-.035, 0, .035)]
    h += A.oye(.165, .485, .290, (.104, .112, .078), .24, '#a9dd45', lokk='#6a539a', under='#6f589f', vipp='#1d1430', kattepupill=True, apen=54) + rodme(s, .290, .335, .058, '#c05a86', styrke=.4) + A.bryn(s, .165, .632, .062, .014, .018, D, helling=.012)
    h += par(plasser(ore([(-.125, -.03), (-.115, .09), (-.045, .245), (0, .285), (.045, .245), (.115, .09), (.125, -.03)], C, '#f0a0b4', .046, .035, bein=DA), (-.255, .665, -.02), x=.05, y=-.22, z=.30))
    ph = [lapp(s, omriss([(x - b, y), (x - b * .6, y + l_ * .6), (x, y + l_), (x + b * .6, y + l_ * .6), (x + b, y), (x, y - .02)], 12), .008, (0, 0, 0), (0, .5, .86), ringer=2, c=D, bein=HODE) for x, y, b, l_ in ((0, .30, .022, .13), (-.075, .31, .017, .09), (.075, .31, .017, .09))]
    a = arm(C, L, hand=(.090, .105, .086), tommel=False)
    A.d.update(da=[-.255, .665, -.02], db=[.255, .665, -.02], dv=[.45, .5, 1.3], sv=[0, .27, -.32]); return dict(k=k, h=h, a=a, p=[st], ph=ph, A=A)

def sauen():
    A = Ansikt(); W, D, R = '#f8f1e2', '#57464e', '#c9242f'
    def krull(q, n, r, hvor=None, bein=None):  # tette små skyer oppå formen
        P, N = spred(q, ant(n), hvor); l = [q]
        for p_, n_ in zip(P, N): u = r * rng.uniform(.84, 1.16); m_ = p_ + n_ * u * .12; e_ = egg(m_, u, 8, 6, c=W, bein=q.b[0, 0] if bein is None else bein).roter(rng.normal(size=3), rng.uniform(0, 3), m_); e_.n = norm(e_.p - m_); l.append(e_)
        for x in l: x.c[:, :3] *= rng.uniform(.93, 1.03)
        return samle(l)
    k0 = krull(dreid([(r * .95, y) for r, y in PAERE], 18, 11, 1, .95, c=W), 46, .145, lambda p, n: (p[:, 1] > .20) & (p[:, 1] < .82)).vekt(boy); fl = Flate(k0)
    kl = [egg((-.165 + d, .068, .04), (.060, .068, .112), 11, 7, 2.3, c='#2c2128', bein=BV, glod=1.06).form(lambda p: np.column_stack([p[:, 0], np.maximum(p[:, 1], .004), p[:, 2]])) for d in (-.046, .046)]; k = [k0] + par([bein(D, r=.085), kl, egg((-.30, .74, 0), (.125, .110, .12), 10, 7, c=W)])
    z = fl.foran([[0, .74]])[0][0][2]; k += plasser(sloyfe(R, .185, .125, .050, haler=.17), (0, .765, z + .045), x=-.16) + plasser(bjelle(.068), (0, .735, z + .085), x=-.10) + [krull(egg((0, .38, -.43), (.07, .07, .05), 8, 6, c=W, bein=HOFTE), 6, .06)]
    hd = hode(D, (.335, .385, .355), .40, n=22, m=15); sn = egg((0, .262, .235), (.178, .140, .165), 16, 10, 2.1, c='#7d6871', bein=HODE).ujevn(.003, 8); s = Flate(hd); f2 = Flate(hd, sn); mn = A.munn(f2, .218, .072, .5, '#33232b', tykk=.010, gap='#5a1c28'); A.myk(hd, .3, .3); A.myk(sn, .8, .35, .13)
    h = [hd, sn] + mn + [egg((0, .325, .392), (.050, .034, .030), 10, 7, c='#f08f94', bein=HODE, glod=1.04)] + [krull(egg((0, .625, -.075), (.335, .215, .315), 14, 9, c=W, bein=HODE), 19, .135, lambda p, n: (p[:, 1] > .56) & ~((p[:, 2] > .14) & (p[:, 1] < .68))), krull(egg((0, .40, -.17), (.335, .31, .225), 12, 9, c=W, bein=HODE), 13, .140, lambda p, n: (p[:, 2] < -.10) & (p[:, 1] < .62)), krull(egg((.0, .735, .20), (.10, .07, .07), 8, 6, c=W, bein=HODE), 4, .092)]
    h += A.oye(.140, .455, .285, (.088, .106, .070), .2, '#8a5a22', lokk='#46373f', under='#4f4048', apen=52) + rodme(f2, .225, .335, .055, '#d86a72', styrke=.55) + A.bryn(s, .145, .578, .052, .014, .012, '#33262d', helling=.010)
    h += par(plasser(ore([(0, -.01), (.06, .05), (.085, .14), (.058, .235), (0, .285), (-.058, .235), (-.085, .14), (-.06, .05)], D, '#e79a9c', .042, .04, bein=DA, n=16), (-.300, .545, .0), x=.10, y=-.15, z=1.98))
    a = [krull(slange([(.06, .015, 0), (0, -.06, 0), (0, -.16, .004)], [.075, .092, .080], 9, 6, c=W, bein=AV), 7, .085).vekt(albue), slange([(0, -.12, 0), (0, -.22, .008), (0, -.33, .024)], [.078, .076, .08], 10, 5, c=D, bein=AV).vekt(albue), egg((0, -.395, .035), (.088, .100, .086), 12, 8, 2.3, c='#2c2128', bein=UV, glod=1.06)]
    A.d.update(da=[-.300, .545, 0], db=[.300, .545, 0], dv=[1.1, 1, 1], sv=[0, .5, 0], fr=.09); return dict(k=k, h=h, a=a, p=[], ph=[], A=A)

def finne(o, c, tykk=.03, striper=6, n=26, bein=HODE, lys_=None, senter=(0, 0)):
    """Finne: stoppet lapp med stråler som går ut fra festet."""
    q = pute(omriss(o, ant(n, 16)), tykk, 6, hvelv=.6, c=c, bein=bein); v = np.arctan2(q.p[:, 1] - senter[1], q.p[:, 0] - senter[0]); r = np.hypot(q.p[:, 1] - senter[1], q.p[:, 0] - senter[0]); b = np.cos(v * striper * 2) * glatt(.02, .12, r); q.p[:, 2] *= 1 + .35 * b; q.nye_normaler(); q.c[:, :3] *= (1 + .16 * b)[:, None]; return tone(q, lys_ or c, lambda p: glatt(.06, .26, r) * (1 if lys_ else 0))

def rutete(fl, X, Y, farger, loft=.012, form=None, **k):
    """Rutete duk: hver rute får sin egen farge med skarp kant."""
    nx, ny = len(X) - 1, len(Y) - 1; gx, gy = np.meshgrid(X, Y); xy = np.column_stack([gx.ravel(), gy.ravel()]); xy = form(xy) if form else xy; P, N = fl.foran(xy); P = P + N * loft; p, f, c = [], [], []
    for j in range(ny):
        for i in range(nx): a = j * (nx + 1) + i; b = len(p); p += [P[a], P[a + 1], P[a + nx + 2], P[a + nx + 1]]; f += [(b, b + 1, b + 2), (b, b + 2, b + 3)]; c += [lin(farger[(i % 2) + (j % 2)])] * 4
    q = Nett(p, f, **k); q.c[:, :3] = np.array(c)
    if (q.n @ [0, 0, 1]).mean() < 0: q.f = q.f[:, ::-1]; q.nye_normaler()
    return q

def lutefisken():
    A = Ansikt(); C, D, W, Lp = '#6fb0cc', '#3d7f9e', '#eef3ea', '#ea7c93'
    k0 = kropp(C, m=15).toning(2, [(-.35, D), (.0, C), (.35, '#8cc4d8')]).flekk(.05); fl = Flate(k0); o = omriss([(0, -.22), (.15, -.19), (.215, -.04), (.19, .15), (.10, .30), (-.10, .30), (-.19, .15), (-.215, -.04), (-.15, -.19)], ant(24, 16)); m = lapp(fl, o, .013, (0, .47, 0), ringer=5, c=W).vekt(boy); f1 = Flate(k0, m)
    fo = [(0, -.09), (.06, -.07), (.08, .03), (.125, .17), (.07, .165), (.045, .205), (0, .175), (-.045, .205), (-.07, .165), (-.125, .17), (-.08, .03), (-.06, -.07)]
    k = [k0, m] + par([slange([(-.15, .32, 0), (-.165, .05, 0)], [.095, .070], 9, 4, c=C, bein=BV, ender=False).vekt(lambda p: {HOFTE: glatt(.14, .28, p[:, 1])}), snu_ut(fotpute(omriss(fo, ant(26, 18)), D, .044)), skulder(C)])
    hl = finne([(0, 0), (.05, .06), (.10, .22), (.20, .34), (.24, .30), (.20, .15), (.21, 0), (.20, -.15), (.24, -.30), (.20, -.34), (.10, -.22), (.05, -.06)], D, .032, 5, 30, SV, '#a9d8e4'); k += plasser([hl], (0, .33, -.31), y=math.pi / 2, x=.0)
    # Smekke av rutete duk, for lutefisk hører hjemme på middagsbordet
    smf = lambda q: np.column_stack([q[:, 0] * (.72 + .28 * glatt(.86, .62, q[:, 1])), q[:, 1] - .030 * (q[:, 0] / .2) ** 2]); sm = rutete(f1, np.linspace(-.215, .215, 9), np.linspace(.515, .845, 7), ('#fbf6ee', '#ee8a88', '#d3202c'), .020, smf).vekt(boy); kn = smf(np.array([(-.215, .845), (-.215, .515), (0, .515), (.215, .515), (.215, .845)])); P, N = f1.foran(np.concatenate([np.linspace(kn[i], kn[i + 1], 6)[:-1] for i in range(4)] + [kn[-1:]])); k += [sm, slange(P + N * .018, .012, 5, 26, c='#d3202c').vekt(boy), slange(ring(.245, .872, (0, .0), 14, .235, .05), .038, 7, 26, .6, lukket=True, c='#fbf6ee')]
    hd = hode(C, (.405, .40, .392), .41, n=26, m=16).toning(1, [(.05, '#dfeee9'), (.24, '#b9dbe0'), (.46, C), (.80, D)]).flekk(.05); s = Flate(hd); mn = A.munn(s, .262, .098, -.10, Lp, tykk=.033, gap='#5a1c28', loft=.014, hull=.55); A.d['ms'] = .45; A.myk(hd, .5, .3, .19); h = [hd] + mn
    h += A.oye(.200, .520, .270, (.118, .126, .105), .34, '#2f6a50', lokk='#4f93b0', under='#7fbdd2', apen=56) + rodme(s, .300, .330, .066, '#ef8f8a', styrke=.6) + A.bryn(s, .205, .700, .066, .017, .020, '#2f6480', helling=.014, loft=.03)
    h += [plasser(finne([(-.27, -.06), (-.30, .10), (-.22, .235), (-.06, .285), (.08, .235), (.17, .10), (.20, -.04)], D, .036, 7, 26, HODE, '#a9d8e4', (-.05, -.1)), (0, .765, -.03), y=math.pi / 2)]
    # Finner som ører, og gjeller: det er de som gjør at den leses som fisk forfra
    h += par(plasser([finne([(.03, -.06), (-.06, -.13), (-.155, -.17), (-.150, -.085), (-.225, -.045), (-.180, .035), (-.225, .125), (-.130, .125), (-.055, .100), (.03, .06)], D, .030, 5, 22, DA, '#b9e2ea', (.03, 0))], (-.375, .40, -.04), y=-.38, z=-.12))
    for sg in (-1, 1):
        for i in range(3): u = np.linspace(-1, 1, 5); th = sg * (1.02 + i * .115 + .10 * (1 - u * u)); d = np.stack([np.sin(th), th * 0, np.cos(th)], 1); P, N = s.skudd(d * 1.5 + np.column_stack([u * 0, .315 + u * (.085 - i * .012), u * 0]), -d); h.append(slange(P + N * .002, .0085, 4, 5, c='#3b7893', bein=HODE, ao=0, ender=False))
    ph = []; p = []
    for y0, n0, fase in ((.60, 5, 0), (.50, 6, .5), (.40, 7, 0)):
        for sg in (-1, 1):
            for i in range(3): th = sg * (1.05 + (i + fase) * .36); d = np.array([math.sin(th), 0, math.cos(th)]); T = np.array([math.cos(th), 0, -math.sin(th)]); u = np.linspace(-1, 1, 5)[:, None]; P, N = fl.skudd(d * 1.5 + [0, y0 - .5 * .1, 0] + T * u * .055 + np.array([0, 1, 0]) * (.045 * u * u), -d); p.append(slange(P + N * .002, .0065, 4, 5, c='#4f93b0', ao=0, ender=False).vekt(boy))
    a = [slange([(.03, .02, 0), (0, -.08, 0), (0, -.17, .0)], [.075, .078, .070], 10, 6, .8, opp=(0, 0, 1), c=C, bein=AV).vekt(albue)] + [q.vekt(albue) for q in plasser([finne([(0, .03), (.055, -.04), (.10, -.18), (.125, -.30), (.07, -.285), (.055, -.335), (0, -.30), (-.055, -.335), (-.07, -.285), (-.125, -.30), (-.10, -.18), (-.055, -.04)], D, .034, 5, 28, AV, '#a9d8e4')], (0, -.13, .01), y=math.pi / 2)]
    A.d.update(da=[-.375, .40, -.04], db=[.375, .40, -.04], dv=[.7, .8, 1.5], sv=[0, .33, -.30]); return dict(k=k, h=h, a=a, p=p, ph=ph, A=A)

def appelsinen():
    A = Ansikt(); O, G, H, B = '#ee8219', '#1f7049', '#fbf6ee', '#6b3f22'
    k0 = kropp(G, m=16); fl = Flate(k0); p = []
    def rad(y, n, dx, dy, c=H, r=.0095, fase=0):  # strikkemønster: små masker i hvitt garn rundt hele genseren
        l = []; t = (np.arange(n) + fase) / n * 2 * math.pi
        for sg in (-1, 1): a, b = t, t + sg * dx; A_ = lambda v, yy: fl.skudd(np.column_stack([np.sin(v) * 2, np.full(n, yy), np.cos(v) * 2]), np.column_stack([-np.sin(v), v * 0, -np.cos(v)])); Pa, Na = A_(a, y); Pb, _ = A_(b, y + dy); l.append(korn(Pa + Na * .003, Pb + Na * .003, Na, r, c=c, ao=0).vekt(boy))
        return l
    p += rad(.665, 18, math.pi / 18, .055) + rad(.635, 18, math.pi / 18, .055, '#e23a3a') + rad(.525, 18, math.pi / 18, .034) + rad(.525, 18, math.pi / 18, -.034) + rad(.385, 20, math.pi / 20, .030, fase=.5)
    k = [k0] + par([bein('#4a5f8a'), stovel(B, sale='#e8d9b0'), slange(ring(.106, .205, (-.165, -.012), 10), .026, 6, 14, lukket=True, c=H, bein=BV), skulder(G)]); rb = 22
    k += [slange(ring(.245, .885, (0, 0), 14, .235, .05), .082, 9, rb * 2 / min(TETT[0], 1), .95, lukket=True, c=H, mod=lambda s_, t: 1 + .09 * np.cos(s_ * 2 * math.pi * rb)), dreid([(.30, .185), (.372, .205), (.412, .27), (.424, .305), (.40, .318)], 28 * 2 / min(TETT[0], 1) / 1.4, 6, 1, .92, c='#195c3c', mod=lambda t, v, r, y: (r * (1 + .018 * np.cos(20 * t)), y), bein=HOFTE)]
    hd = hode(O, (.425, .405, .402), .41, n=28, m=18, uj=.003).flekk(.07, 14).toning(1, [(.0, '#dd6f12'), (.4, O), (.82, '#f3912a')]); hd.p += hd.n * (.0045 * Bolger(34, 9)(hd.p))[:, None]; hd.nye_normaler(); hd.c[:, :3] *= (1 + .06 * Bolger(30, 9)(hd.p))[:, None]; s = Flate(hd); mn = A.munn(s, .268, .118, .55, '#6a2410', tykk=.013, gap='#5a1a14'); A.myk(hd, .6, .3, .17); h = [hd] + mn
    h += A.oye(.155, .490, .330, (.090, .110, .070), .2, '#5a2c12', lokk='#d9720f', under='#e67c16', apen=54) + rodme(s, .278, .365, .078, '#f0503a', styrke=.7) + A.bryn(s, .158, .640, .060, .016, .018, '#a34a10', helling=.010)
    nel = lambda: [egg((0, 0, .006), (.017, .017, .014), 6, 4, c=B, ao=0, bein=HODE, hindrer=False)] + [korn((math.cos(v) * .006, math.sin(v) * .006, .006), (math.cos(v) * .034, math.sin(v) * .034, .004), (0, 0, 1), .009, c='#4a2a16', ao=0, bein=HODE) for v in (.4, 1.97, 3.54, 5.11)]
    ph = [paa(s, 0, y, nel(), vri=y * 9, fra=(math.sin(v), 0, math.cos(v))) for v, y in [(sg * a, y) for sg in (-1, 1) for a, y in ((1.05, .52), (1.05, .30), (1.45, .41), (1.45, .62), (1.9, .52), (1.9, .30), (.62, .705), (2.35, .41), (2.35, .62))] + [(math.pi, .52), (math.pi, .30), (0, .735)]]
    h += [pute(stjernepkt(.105, .045, 6, .2), .02, 3, (0, 0), c='#3f7d3a', bein=HODE).roter((1, 0, 0), -math.pi / 2).flytt(0, .815, 0), slange([(0, .79, 0), (.004, .86, -.004), (.022, .925, -.008)], [.030, .024, .026], 7, 5, c='#6f5a2c', bein=DA)]
    bl = lambda b, L, c: pute(omriss([(0, 0), (b * .75, L * .22), (b, L * .5), (b * .6, L * .8), (0, L), (-b * .6, L * .8), (-b, L * .5), (-b * .75, L * .22)], ant(16, 12)), .016, 4, c=c, bein=DB, bris=lambda x, y: -np.abs(x) * .45 - y * y * 1.0); h += plasser([bl(.085, .27, '#2f9a4e')], (.02, .895, -.005), x=.5, z=-1.15) + plasser([bl(.060, .19, '#257f42')], (.01, .885, -.005), x=.5, z=1.05)
    a = arm(G, O, hand=(.092, .115, .084)) + [mansjett(H, -.30, .108, .045)]; af = Flate(a[0]); t = np.arange(8) / 8 * 2 * math.pi
    for sg in (-1, 1): q = [af.skudd(np.column_stack([np.sin(v) * 2, np.full(8, y), np.cos(v) * 2]), np.column_stack([-np.sin(v), v * 0, -np.cos(v)])) for v, y in ((t, -.115), (t + sg * math.pi / 8, -.075))]; a.append(korn(q[0][0] + q[0][1] * .003, q[1][0] + q[1][1] * .003, q[0][1], .0085, c=H, ao=0, bein=AV))
    A.d.update(da=[0, .82, 0], db=[.01, .89, 0], kjede=1, dv=[.7, 1, 1], sv=[0, .5, 0]); return dict(k=k, h=h, a=a, p=p, ph=ph, A=A)

def kullnissen():
    A = Ansikt(); C, D, H, R = '#464556', '#363545', '#d9c7a0', '#c01f28'
    pr = [(0, .15), (.18, .155), (.32, .195), (.41, .30), (.435, .44), (.415, .58), (.37, .71), (.30, .82), (.18, .90), (0, .93)]; k0 = dreid(pr, 22, 12, 1, .93, c=D).vekt(boy); fl = Flate(k0); tuster = []
    for rad, (y, n, L, r) in enumerate(((.37, 15, .215, .060), (.50, 15, .20, .060), (.63, 14, .19, .058), (.75, 12, .18, .056), (.85, 9, .17, .054))):
        for i in range(n): th = (i + rad % 2 * .5 + rng.uniform(-.12, .12)) / n * 2 * math.pi; d = np.array([math.sin(th), 0, math.cos(th)]); q = lokk(fl, 0, y, L * rng.uniform(.85, 1.2), r * rng.uniform(.9, 1.1), (d[0] * .25 + rng.uniform(-.28, .28), -1, d[2] * .25), d * .035 + rng.uniform(-.015, .015, 3), (C, '#514f63', D)[(i + rad) % 3], n=5, m=4, fra=d, bein=TORSO, loft=.006); tuster.append(q.vekt(boy))
    kl = [egg((-.165 + d, .078, .05), (.070, .078, .135), 11, 7, 2.3, c='#1c1518', bein=BV, glod=1.08).form(lambda p: np.column_stack([p[:, 0], np.maximum(p[:, 1], .004), p[:, 2]])) for d in (-.052, .052)]; k = [k0] + tuster + par([bein(D, r=.10), kl, krans(ring(.112, .175, (-.165, 0), 8), .052, C, 7, 6, bein=BV, tett=3), egg((-.30, .745, 0), (.13, .115, .125), 10, 7, c=C)])
    # Kjetting på skrå over brystet, og sekken med kull på ryggen
    ku = Flate(k0, *tuster); nl = 13; t = np.linspace(-1.35, 1.35, nl); P, N = ku.skudd(np.column_stack([np.sin(t) * 2, .655 - .30 * np.sin(t) ** 1 * .55 - .02, np.cos(t) * 2]), np.column_stack([-np.sin(t), t * 0, -np.cos(t)])); T = norm(np.gradient(P, axis=0))
    for i in range(nl): S = norm(np.cross(N[i], T[i])); u = S if i % 2 else N[i]; v = np.arange(8) / 8 * 2 * math.pi; k.append(slange(P[i] + N[i] * .034 + np.cos(v)[:, None] * T[i] * .046 + np.sin(v)[:, None] * u * .026, .0115, 4, 8, lukket=True, c='#868c9c', glod=1.08, opp=np.cross(T[i], u), ao=.4).vekt(boy))
    sekk = dreid([(0, .255), (.15, .262), (.245, .35), (.27, .50), (.245, .65), (.165, .775), (.10, .84)], 26, 11, 1, .76, c='#83704f', mod=lambda t, v, r, y: (r * (1 + (.03 + .09 * glatt(.45, .95, v)) * np.cos(9 * t + 2 * v)), y)).flytt(0, 0, -.42).ujevn(.010, 6).flekk(.12, 14).vekt(boy); sf = Flate(sekk); so = omriss([(-.075, -.07), (.07, -.075), (.075, .065), (-.07, .07)], 14); sl = lapp(sf, so, .010, (.05, .50, 0), (.1, 0, -1), ringer=2, c='#5d4a3a').vekt(boy); k += [sl, sting(Flate(sekk, sl), so, 10, .04, .008, tvers=True, midt=(.05, .50, 0), retn=(.1, 0, -1), inn=.06, c='#cdb98c', ao=0).vekt(boy)]; k += [sekk, krans(ring(.13, .845, (0, -.40), 12, .105), .036, '#978060', 9, 6, tett=3).vekt(boy)] + [egg((x, y, z), r, 7, 5, 2.5, c='#151117', ao=.2).vekt(boy) for x, y, z, r in ((0, .875, -.40, .075), (.07, .865, -.36, .055), (-.065, .87, -.44, .06), (-.03, .90, -.33, .045))]
    hd = hode(C, (.415, .39, .385), .41, n=24, m=14); s0 = Flate(hd); an = lapp(s0, omriss([(0, .155), (.15, .18), (.265, .29), (.295, .44), (.255, .585), (.13, .625), (0, .60), (-.13, .625), (-.255, .585), (-.295, .44), (-.265, .29), (-.15, .18)], ant(26, 18)), .012, ringer=6, c='#7d7a8a', bein=HODE); s = Flate(an); s2 = Flate(hd, an)
    mn = A.munn(s, .272, .155, .5, '#241518', tykk=.0125, gap='#4a1018', tunge='#d8303a', tenner=True); A.myk(an, .7, .35, .2); A.myk(hd, .4, .2, .2); h = [hd, an] + mn
    h += [slange([s.foran([[sg * .100, .292]])[0][0] + [0, 0, .010], s.foran([[sg * .102, .345]])[0][0] + [0, 0, .022], s.foran([[sg * .100, .385]])[0][0] + [0, 0, .020]], [.021, .016, .003], 6, 4, c='#fbf3dc', glod=1.05, bein=MU, ao=0) for sg in (-1, 1)] + [egg((0, .405, .415), (.070, .056, .060), 12, 8, c='#4e2f3a', bein=HODE, glod=1.05)]
    h += A.oye(.150, .490, .318, (.092, .096, .072), .2, '#1d0a0c', hvit='#ff4a2a', lokk='#575263', under='#635e70', vipp='#1d1418', glod=1.5, str_=.52, apen=36) + [q for q in A.bryn(s2, .155, .618, .115, .044, .012, D, dusk=0, loft=.030, flat=.8, helling=-.040)]
    kinn = [(0, .10, .20, .058, 0), (.10, .115, .19, .056, .22), (.19, .165, .20, .058, .42), (.262, .255, .20, .058, .62), (.312, .36, .19, .056, .80), (.340, .47, .17, .052, .95), (.335, .575, .15, .048, 1.1)]; h += [lokk(s2, sg * x, y, L * rng.uniform(.9, 1.15), r, (sg * v, -1, .12), (sg * .03, .01, .03), (C, '#514f63', D)[i % 3], n=5, m=4) for i, (x, y, L, r, v) in enumerate(kinn) for sg in ((1,) if x == 0 else (-1, 1))]
    for rad, (y, n, L, r) in enumerate(((.18, 9, .20, .060), (.34, 10, .20, .062), (.50, 10, .20, .062), (.65, 8, .19, .058))):  # bakhodet
        for i in range(n): th = math.pi + ((i + rad % 2 * .5) / (n - 1) - .5) * 3.7; d = np.array([math.sin(th), 0, math.cos(th)]); h.append(lokk(s2, 0, y, L * rng.uniform(.85, 1.15), r, (d[0] * .3 + rng.uniform(-.2, .2), -1, d[2] * .3), d * .03, (C, D, '#514f63')[(i + rad) % 3], n=5, m=4, fra=d))
    h += [lokk(s2, x, y, .17, .046, (x * 2.2, -.35, .9), (x * .3, .03, .05), C, n=5, m=4) for x, y in ((-.05, .755), (.06, .75), (0, .775))]
    horn = slange([(-.20, .70, -.02), (-.30, .83, -.05), (-.36, .96, -.03), (-.335, 1.09, .02), (-.27, 1.16, .05)], [.078, .066, .050, .032, .008], 9, 15, c=H, bein=HODE, mod=lambda s_, t: 1 + .07 * np.sin(s_ * 48)).toning(1, [(.70, '#a08a62'), (.95, H), (1.16, '#6b563c')]); h += par([horn, krans(ring(.082, .735, (-.215, -.02), 8), .032, D, 7, 6, bein=HODE, tett=3)])
    h += par(plasser(ore([(0, -.01), (.05, .05), (.062, .13), (.03, .22), (0, .27), (-.03, .22), (-.062, .13), (-.05, .05)], D, '#8c5560', .036, .03, bein=HODE, n=14), (-.375, .49, .0), x=.1, y=-.3, z=1.35))
    lue = slange([(0, 0, 0), (0, .09, -.005), (.03, .19, -.01), (.11, .255, .0), (.19, .215, .02)], [.165, .135, .085, .052, .034], 13, 10, c=R, bein=HODE, ender=False, opp=(0, 0, 1)).ujevn(.005, 9).flekk(.05); lue.vekt(lambda p: {DA: glatt(.05, .16, p[:, 0])}); h += plasser([lue, krans(ring(.158, .0, n=12), .042, '#e9e2d6', 10, 6, bein=HODE, tett=3), ull(egg((.205, .165, .022), .052, 10, 7, c='#e9e2d6', bein=DA), .04, .02, strekk=1.2)], (.02, .775, .05), x=.16, z=-.10)
    ab = slange(SKULDERBANE, np.array([.09, .108, .108, .098, .10]), 10, 8, c=D, bein=AV); af = Flate(ab); a = [ab.vekt(albue)] + [lokk(af, 0, y, .15, .044, (math.sin(th) * .2, -1, math.cos(th) * .2), np.array([math.sin(th), 0, math.cos(th)]) * .03, (C, '#514f63')[i % 2], n=5, m=4, fra=(math.sin(th), 0, math.cos(th)), bein=AV).vekt(albue) for rad, y in enumerate((-.02, -.12, -.215)) for i in range(5) for th in [(i + rad * .5) / 5 * 2 * math.pi]] + [egg((0, -.395, .034), (.092, .108, .084), 12, 8, 2.2, c='#6c6878', bein=UV)] + [slange([(x, -.44, .055), (x * 1.15, -.495, .07), (x * 1.1, -.53, .085)], [.030, .024, .006], 6, 4, c='#1c1518', glod=1.08, bein=UV) for x in (-.05, 0, .05)] + [slange([(.05, -.35, .07), (.07, -.39, .105), (.065, -.43, .12)], [.032, .028, .008], 6, 4, c='#6c6878', bein=UV)]
    A.d.update(da=[.07, 1.0, .05], db=[.07, 1.0, .05], kjede=1, fr=.06, dv=[.8, .8, 1], bv=.4, sv=[0, .5, 0]); return dict(k=k, h=h, a=a, p=[], ph=[], A=A)

FIGURER = [nissen, reinen, snomannen, pepperkaka, grisen, pingvinen, grana, stjerna, katten, sauen, lutefisken, appelsinen, kullnissen]

# --- Bygg ---
def bygg(i, full):
    global rng; rng = np.random.default_rng(100 + i); TETT[0] = 1.35 if full else 1.0
    d = FIGURER[i](); k, h, a, p, ph = (flat(d.get(n, [])) for n in ('k', 'h', 'a', 'p', 'ph')); opp = lambda l, s: [q.flytt(0, s * HALS, 0) for q in l]
    st = 40 if full else 28; opp(h + ph, 1); alt = k + h + p + ph; skygge(k + p, alt, straler=st, gulv=0); skygge(h + ph, alt, straler=st); skygge(a, a, straler=st); opp(h + ph, -1)
    ex = {n: ([round(float(x), 4) for x in v] if isinstance(v, (list, tuple)) else v) for n, v in d['A'].d.items()}; noder = {f'f{i}k': (samle(k), None), f'f{i}h': (samle(h), ex), f'f{i}a': (samle(a), None), f'f{i}p': (samle(p) if p else None, None), f'f{i}q': (samle(ph) if ph else None, None)}
    if 'mik' in d: skygge(flat(d['mik']), d['mik'], straler=st); noder['f0m'] = (samle(flat(d['mik'])), None)
    noder = {n: v for n, v in noder.items() if v[0] is not None}; skriv(f'.gen/fig-{"x" if full else ""}{i}.glb', noder); print(f'{i:2} {"full" if full else "lett"}', ' '.join(f'{n}:{len(q.f)}' for n, (q, _) in noder.items()), 'sum', sum(len(q.f) * (2 if n.endswith('a') else 1) for n, (q, _) in noder.items() if n != 'f0m'), flush=True)

if __name__ == '__main__':
    hvem = [int(x) for x in sys.argv[1].split(',')] if len(sys.argv) > 1 and sys.argv[1] != 'alle' else range(len(FIGURER)); os.makedirs('.gen', exist_ok=True)
    for i in hvem:
        for full in ({'lett': [False], 'full': [True]}.get(sys.argv[2] if len(sys.argv) > 2 else '', [False, True])): bygg(i, full)
