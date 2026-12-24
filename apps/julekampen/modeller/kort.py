"""Bildene til trikskortene i Julekampen: /tmp/bl/bin/python modeller/kort.py [id …] (uten id lages alle).
Alt er modellert i numpy (avstandsfelt, garn, ull og mynter) og fotografert i Cycles med makrolinse. Skriver modeller/ut/kort-<id>.webp.
  --prov        liten og rask prøve (skrives bare til KORT_TMP, ikke til modeller/ut)
  --bit 0.2,0.6,0.5,0.9   bare et utsnitt (x fra-til, y fra-til nedenfra) i full oppløsning, som prøve
  --rask        én runde i vanlig størrelse, skrives til modeller/ut
  --tid 50      stopp etter så mange sekunder med rendring. Kjør samme kommando igjen for å fortsette der den slapp."""
import bpy, hashlib, math, os, struct, sys, time, warnings
import numpy as np
D, C, f4 = bpy.data, bpy.context, np.float32; warnings.simplefilter('ignore')
HER = os.path.dirname(os.path.abspath(__file__)); UT = os.environ.get('KORT_UT', os.path.join(HER, 'ut')); TMP = os.environ.get('KORT_TMP', os.path.join(HER, '..', '.gen', 'kort'))
BIT = [float(q) for q in sys.argv[sys.argv.index('--bit') + 1].split(',')] if '--bit' in sys.argv else None; PROV = '--prov' in sys.argv; RASK = '--rask' in sys.argv; rng = np.random.default_rng(7)

# ---------------------------------------------------------------- små regnestykker
def lin(h):
    """#rrggbb til lineær farge"""
    h = h.lstrip('#'); c = np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]); return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def bl(a, b, t): t = np.asarray(t)[..., None] if np.ndim(t) else t; return np.asarray(a) * (1 - t) + np.asarray(b) * t
def glatt(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def lengde(q): return np.sqrt(np.einsum('...i,...i->...', q, q))
def norm(q): return q / np.maximum(lengde(q), 1e-9)[..., None]
def rot(x=0, y=0, z=0):
    """Dreining i grader, x først, så y, så z"""
    x, y, z = map(math.radians, (x, y, z)); cx, sx, cy, sy, cz, sz = math.cos(x), math.sin(x), math.cos(y), math.sin(y), math.cos(z), math.sin(z)
    return (np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]]) @ np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]) @ np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]])).astype(f4)
def mot(d, opp=(0, 0, 1)):
    """Dreining som legger z-aksen langs d"""
    z = norm(np.asarray(d, float)); x = np.cross(opp, z); x = norm(x) if lengde(x) > 1e-4 else np.array([1., 0, 0]); return np.stack([x, np.cross(z, x), z], 1).astype(f4)
def kurve(K, n):
    """Myk kurve (Catmull-Rom) gjennom punktene K, i n punkter. K kan ha flere kolonner enn tre, for eksempel radius."""
    K = np.asarray(K, float); K = np.concatenate([[2 * K[0] - K[1]], K, [2 * K[-1] - K[-2]]]); t = np.linspace(0, len(K) - 3 - 1e-6, n); i = t.astype(int); u = (t - i)[:, None]; a, b, c, d = (K[i + j] for j in range(4))
    return (.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3)).astype(f4)
def stoy(P, f=1., s=0):
    """Myk tilfeldig verdi fra -1 til 1 i rommet"""
    q = np.asarray(P, np.float64) * f + s * 17.31 + 1000; i = np.floor(q).astype(np.int64); u = q - i; u = u * u * (3 - 2 * u); r = 0
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1):
                n = ((i[..., 0] + a) * 73856093) ^ ((i[..., 1] + b) * 19349663) ^ ((i[..., 2] + c) * 83492791); n = ((n ^ (n >> 13)) * 1274126177) & 0x7fffffff; n = ((n ^ (n >> 16)) & 0xffff) / 32767.5 - 1
                r = r + n * (u[..., 0] if a else 1 - u[..., 0]) * (u[..., 1] if b else 1 - u[..., 1]) * (u[..., 2] if c else 1 - u[..., 2])
    return r.astype(f4)

# ---------------------------------------------------------------- rammer: alt bygges i små lokale koordinater og flyttes på plass
RAM = [np.eye(4)]
class ramme:
    def __init__(s, flytt=(0, 0, 0), R=None, skala=1): s.M = np.eye(4); s.M[:3, :3] = (np.eye(3) if R is None else R) * skala; s.M[:3, 3] = flytt
    def __enter__(s): RAM.append(RAM[-1] @ s.M); return s
    def __exit__(s, *a): RAM.pop()
def ut(P): M = RAM[-1]; return (np.asarray(P) @ M[:3, :3].T + M[:3, 3]).astype(f4)
def skala(): return float(np.cbrt(abs(np.linalg.det(RAM[-1][:3, :3]))))

# ---------------------------------------------------------------- avstandsfelt: figurene er myke klumper som smeltes sammen
def egg(P, c, r, R=None): q = P - np.asarray(c, f4); q = q if R is None else q @ R; r = np.asarray(r, f4) * np.ones(3, f4); a = lengde(q / r); return a * (a - 1) / np.maximum(lengde(q / (r * r)), 1e-5)
def kule(P, c, r): return lengde(P - np.asarray(c, f4)) - r
def stav(P, a, b, ra, rb=None): a = np.asarray(a, f4); ba = np.asarray(b, f4) - a; q = P - a; h = np.clip(q @ ba / (ba @ ba), 0, 1); return lengde(q - h[:, None] * ba) - (ra if rb is None else ra + (rb - ra) * h)
def slange(P, K, r, medt=False):
    """Rør langs punktene K med radius r. medt gir også hvor langs røret (0 til 1) og avstanden til midten."""
    K = np.asarray(K, f4); r = np.broadcast_to(np.asarray(r, f4), (len(K),)); D_ = np.full(len(P), 1e9, f4); T = np.zeros(len(P), f4)
    for i in range(len(K) - 1):
        ba = K[i + 1] - K[i]; q = P - K[i]; h = np.clip(q @ ba / max(1e-9, ba @ ba), 0, 1); d = lengde(q - h[:, None] * ba) - (r[i] + (r[i + 1] - r[i]) * h); m = d < D_; D_[m] = d[m]; T[m] = (i + h[m]) / (len(K) - 1)
    return (D_, T) if medt else D_
def boks(P, c, s, r=0, R=None): q = P - np.asarray(c, f4); q = np.abs(q if R is None else q @ R) - (np.asarray(s, f4) - r); return lengde(np.maximum(q, 0)) + np.minimum(q.max(1), 0) - r
def smultring(P, c, R_, r, R=None, s=(1, 1)): q = P - np.asarray(c, f4); q = q if R is None else q @ R; return np.sqrt((np.sqrt((q[:, 0] / s[0]) ** 2 + (q[:, 1] / s[1]) ** 2) - R_) ** 2 + q[:, 2] ** 2) - r
def sm(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)   # myk sammensmelting
def uten(a, b, k=.02): return -sm(-a, b, k)                                                                 # a der b er skåret bort

def skinn(f, lo, hi, h, b=8):
    """Overflaten til et avstandsfelt som rutenett (surface nets). Bare rutene nær overflaten regnes ut."""
    lo = np.asarray(lo, f4); n = np.maximum(1, np.ceil((np.asarray(hi) - lo) / (h * b)).astype(int)); I = np.stack(np.meshgrid(*[np.arange(k) for k in n], indexing='ij'), -1).reshape(-1, 3)
    d = f((lo + (I + .5) * b * h).astype(f4)); akt = np.abs(d) < b * h * 1.15; G = np.empty((len(I), b, b, b), f4); G[:] = np.where(d < 0, -h, h)[:, None, None, None]
    o = np.stack(np.meshgrid(*[np.arange(b)] * 3, indexing='ij'), -1).reshape(-1, 3) * h; P = (lo + I[akt][:, None] * b * h + o).reshape(-1, 3).astype(f4)
    G[akt] = np.concatenate([f(P[i:i + 300000]) for i in range(0, len(P), 300000)]).reshape(-1, b, b, b); G = G.reshape(*n, b, b, b).transpose(0, 3, 1, 4, 2, 5).reshape(*(n * b)); S = G < 0
    a, z = slice(None, -1), slice(1, None); H = [(i, j, k) for i in (0, 1) for j in (0, 1) for k in (0, 1)]; ant = sum(S[tuple(z if q else a for q in p)].astype(np.int8) for p in H); A = (ant > 0) & (ant < 8); i = np.argwhere(A); nr = np.full(A.shape, -1, np.int32); nr[A] = np.arange(len(i))
    g = {p: G[i[:, 0] + p[0], i[:, 1] + p[1], i[:, 2] + p[2]] for p in H}; X = np.zeros((len(i), 3), f4); W = np.zeros(len(i), f4)
    for p in H:
        for ax in range(3):
            if p[ax] == 0: q = tuple(1 if k == ax else p[k] for k in range(3)); u, w = g[p], g[q]; m = (u < 0) != (w < 0); t = u[m] / (u[m] - w[m]); X[m] += np.array(p, f4) + t[:, None] * np.eye(3, dtype=f4)[ax]; W[m] += 1
    V = lo + h * (i + X / W[:, None]); F = []
    for ax, (u, w) in enumerate(((1, 2), (2, 0), (0, 1))):
        s0 = tuple(a if k == ax else slice(1, -1) for k in range(3)); s1 = tuple(z if k == ax else slice(1, -1) for k in range(3)); e = np.argwhere(S[s0] != S[s1]); e += np.array([0 if k == ax else 1 for k in range(3)]); eu, ew = np.eye(3, dtype=int)[u], np.eye(3, dtype=int)[w]
        q = np.stack([nr[tuple((e - k).T)] for k in (eu + ew, ew, 0 * eu, eu)], 1); inn = S[tuple(e.T)]; q[~inn] = q[~inn][:, ::-1]; F.append(q)
    return V.astype(f4), np.concatenate(F)
def normaler(V, F):
    n = np.cross(V[F[:, 2]] - V[F[:, 0]], V[F[:, -1]] - V[F[:, 1]]); N = np.stack([sum(np.bincount(F[:, k], n[:, j], len(V)) for k in range(F.shape[1])) for j in range(3)], 1); return norm(N).astype(f4)

class Form:
    """En klump av et avstandsfelt: nettet, normalene og hvor dypt i en fold hvert punkt ligger"""
    def __init__(s, f, lo, hi, h, h0=1.7): s.f = f; s.V, s.F = skinn(f, lo, hi, h * (h0 if PROV else 1)); s.N = normaler(s.V, s.F)
    def fold(s, d=.08): return np.clip(s.f(s.V + s.N * d) / d, 0, 1)
    def vis(s, navn, stoff, farge, fold=.55, d=.08):
        c = farge(s.V, s.N) if callable(farge) else np.broadcast_to(farge, s.V.shape); c = c * (1 - fold * (1 - s.fold(d)))[:, None] if fold else c
        s.o = mesh(navn, s.V, s.F, stoff, c); return s

# ---------------------------------------------------------------- inn i Blender
def mesh(navn, V, F, stoff, farge=None, myk=True, **att):
    F = F if isinstance(F, list) else [F]; F = [np.asarray(q, np.int32) for q in F if len(q)]; m = D.meshes.new(navn); m.vertices.add(len(V)); m.vertices.foreach_set('co', ut(V).ravel()); ant = np.concatenate([np.full(len(q), q.shape[1]) for q in F]); li = np.concatenate([q.ravel() for q in F])
    m.loops.add(len(li)); m.loops.foreach_set('vertex_index', li.astype(np.int32)); m.polygons.add(len(ant)); m.polygons.foreach_set('loop_start', np.concatenate([[0], np.cumsum(ant)[:-1]]).astype(np.int32)); m.update(calc_edges=True)
    if myk: m.shade_smooth()
    if farge is not None: c = np.ones((len(V), 4), f4); c[:, :np.shape(farge)[-1]] = farge; m.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT').data.foreach_set('color', c.ravel())
    for k, q in att.items(): m.attributes.new(k, 'FLOAT_VECTOR', 'POINT').data.foreach_set('vector', np.asarray(q, f4).ravel())
    m.materials.append(stoff); o = D.objects.new(navn, m); C.scene.collection.objects.link(o); return o
def straa(navn, P, r, stoff, farge):
    """Hår og garn: P er (antall, punkter, 3), r radius, farge én per strå"""
    n, k = P.shape[:2]; h = D.hair_curves.new(navn); h.add_curves([k] * n); h.attributes['position'].data.foreach_set('vector', ut(P.reshape(-1, 3)).ravel())
    (h.attributes.get('radius') or h.attributes.new('radius', 'FLOAT', 'POINT')).data.foreach_set('value', (np.broadcast_to(r, (n, k)) * skala()).astype(f4).ravel())
    c = np.ones((n, 4), f4); c[:, :3] = farge; h.attributes.new('Col', 'FLOAT_COLOR', 'CURVE').data.foreach_set('color', c.ravel()); h.materials.append(stoff); o = D.objects.new(navn, h); C.scene.collection.objects.link(o); return o

def rotter(V, F, n, maske=None):
    """n tilfeldige punkter på flaten, tettest der masken er størst"""
    T = np.concatenate([F[:, [0, 1, 2]], F[:, [0, 2, 3]]]) if F.shape[1] == 4 else F; a, b, c = V[T[:, 0]], V[T[:, 1]], V[T[:, 2]]; A = lengde(np.cross(b - a, c - a)); A = A if maske is None else A * np.maximum(0, maske((a + b + c) / 3)); s = np.cumsum(A, dtype=np.float64)
    i = np.minimum(np.searchsorted(s, rng.random(n) * s[-1]), len(T) - 1); u, w = rng.random((2, n, 1)).astype(f4); m = (u + w > 1)[:, 0]; u[m], w[m] = 1 - u[m], 1 - w[m]; return T[i], u, w
def pels(navn, form, n, L, tykk, farge, stoff=None, retn=None, maske=None, sprik=.35, krus=0, omg=1.5, klump=0, klumper=300, tyngde=0, k=5, spiss=.35, ujevn=.35, tone=.12):
    """Ull og lo på en form. L er lengden (tall eller funksjon), krus er krøllenes radius som andel av lengden, klump hvor mye stråene samler seg i lokker."""
    V, F, N = form.V, form.F, form.N; f = .38 if PROV else 1; n = max(60, int(n * f)); tykk = tykk * (1.5 if PROV else 1); T, u, w = rotter(V, F, n, maske); ta = lambda X: X[T[:, 0]] * (1 - u - w) + X[T[:, 1]] * u + X[T[:, 2]] * w
    P, Nn = ta(V), norm(ta(N)); R = Nn if retn is None else norm(retn(P, Nn)); R = norm(R + rng.normal(size=(n, 3)) * sprik); l = (L(P, Nn) if callable(L) else np.full(n, L)) * (1 + (rng.random(n) - .6) * 2 * ujevn); l = np.maximum(l, 1e-4)
    t = np.linspace(0, 1, k); X = P[:, None] + R[:, None] * (l[:, None] * t)[..., None]; X[..., 2] -= tyngde * l[:, None] * t ** 2
    if krus: a = norm(np.cross(R, norm(rng.normal(size=(n, 3))))); b = np.cross(R, a); w_ = t[None] * omg * math.tau * (.7 + .6 * rng.random((n, 1))) + rng.random((n, 1)) * 0; am = (krus * l[:, None] * np.sqrt(t))[..., None]; X = X + am * (a[:, None] * np.sin(w_)[..., None] + b[:, None] * (np.cos(w_) - 1)[..., None])
    if klump:
        g = rng.choice(n, min(n, klumper), replace=False); nr = np.concatenate([np.argmin(((P[i:i + 4000, None] - P[g][None]) ** 2).sum(-1), 1) for i in range(0, n, 4000)]); X = X + (X[g][nr] - X + (P - P[g][nr])[:, None] * .25) * (klump * t ** .8)[None, :, None]
    c = farge(P, Nn) if callable(farge) else np.broadcast_to(farge, (n, 3)); c = c * (1 + rng.normal(size=(n, 1)) * tone); return straa(navn, X.astype(f4), tykk * (1 - (1 - spiss) * t ** 1.5)[None], stoff or S('ull'), np.clip(c, 0, 1))
def lo(navn, form, farge, n=9000, L=.022, tykk=.0011, **kw): return pels(navn + '-lo', form, n, L, tykk, farge, S('lo'), **{**dict(sprik=.9, k=4, krus=.25, omg=.5, ujevn=.6, tone=.1), **kw})  # korte fibre som står ut av filten

# ---------------------------------------------------------------- stoffer
STOFF = {}
class Noder:
    """Kort vei til et materiale: n('type', inngang=verdi eller utgang)"""
    def __init__(s, navn): s.m = D.materials.new(navn); s.m.use_nodes = True; s.t = s.m.node_tree; s.t.nodes.clear(); s.ut = s('OutputMaterial')
    def __call__(s, slag, attr=None, **inn):
        n = s.t.nodes.new('ShaderNode' + slag)
        for k, v in (attr or {}).items(): setattr(n, k, v)
        for k, v in inn.items():
            i = n.inputs[int(k[1:])] if k[0] == 'i' and k[1:].isdigit() else n.inputs[k.replace('_', ' ')]
            if isinstance(v, bpy.types.NodeSocket): s.t.links.new(v, i)
            elif isinstance(v, bpy.types.Node): s.t.links.new(v.outputs[0], i)
            else: i.default_value = (*v, 1) if i.type == 'RGBA' and len(v) == 3 else v
        return n
    def rampe(s, fak, punkter, slag='LINEAR'):
        n = s('ValToRGB', i0=fak); r = n.color_ramp; r.interpolation = slag
        while len(r.elements) < len(punkter): r.elements.new(.5)
        for e, (p, c) in zip(r.elements, punkter): e.position = p; e.color = (*c, 1) if np.ndim(c) else (c, c, c, 1)
        return n
    def regn(s, op, a, b=0., c=0.): return s('Math', dict(operation=op), i0=a, i1=b, i2=c).outputs[0]
    def attr(s, navn, vek=False): return s('Attribute', dict(attribute_name=navn)).outputs['Vector' if vek else 'Color']
    def ferdig(s, bsdf, gull=0): s.t.links.new(bsdf.outputs[0], s.ut.inputs[0]); a = s('OutputAOV', dict(aov_name='gull'), Value=float(gull)); return s.m
def S(navn):
    if navn not in STOFF: STOFF[navn] = LAG[navn]()
    return STOFF[navn]
def _filt(sheen=.5, fiber=.35, sss=0, ru=.92, skala=1, tone=False):
    def lag():
        n = Noder('filt'); g = n('NewGeometry').outputs['Position']; a = n('TexNoise', Vector=g, Scale=70. * skala, Detail=5., Roughness=.7, Distortion=1.6); b = n('TexNoise', Vector=g, Scale=9. * skala, Detail=3.); f = n.regn('MULTIPLY_ADD', a.outputs[0], .55, n.regn('MULTIPLY_ADD', b.outputs[0], .5, .47))
        c = n('Mix', dict(data_type='RGBA', blend_type='MULTIPLY'), i0=1., i6=n.attr('Col'), i7=n('CombineColor', i0=f, i1=f, i2=f)); h = n('Bump', Strength=fiber, Distance=.012 / skala, Height=a.outputs[0])
        return n.ferdig(n('BsdfPrincipled', Base_Color=c.outputs[2], Roughness=ru, Normal=h, Sheen_Weight=sheen, Sheen_Roughness=.45, Specular_IOR_Level=.25, Subsurface_Weight=sss, Subsurface_Radius=(1, .35, .2), Subsurface_Scale=.06, **(dict(Alpha=n('Attribute', dict(attribute_name='Col')).outputs['Alpha']) if tone else {})))
    return lag
def _haar(gjennom=.35, ru=.6, glans=.25):
    def lag(): n = Noder('ull'); c = n.attr('Col'); return n.ferdig(n('MixShader', i0=gjennom, i1=n('BsdfPrincipled', Base_Color=c, Roughness=ru, Specular_IOR_Level=glans, Sheen_Weight=.2), i2=n('BsdfTranslucent', Color=c)))
    return lag
def studio():
    """Rommet gullet speiler: mørkt og varmt med store lyse flater, striper og prikker, så gullet alltid har kontrast"""
    if 'studio' in D.images: return D.images['studio']
    W, H = 512, 256; u, w = np.meshgrid((np.arange(W) + .5) / W, (np.arange(H) + .5) / H); fi = (.5 - u) * math.tau; th = (1 - w) * math.pi; R = np.stack([np.sin(th) * np.cos(fi), np.sin(th) * np.sin(fi), np.cos(th)], -1); I = bl([.10, .055, .03], [.34, .25, .22], glatt(-.7, .9, R[..., 2])); g = np.random.default_rng(5)
    for ret, b, h, f in (((-1, -1.1, 1.1), .50, .34, (4.6, 3.9, 3.1)), ((.2, -1, .28), .62, .07, (2.4, 1.8, 1.3)), ((1.1, -.7, .5), .13, .8, (2.6, 2.5, 2.9)), ((-1.2, -.3, .0), .10, .7, (1.6, 1.1, .7)), ((.1, -.35, 1.2), .5, .10, (3., 2.6, 2.2)), ((1, .9, .7), .3, .6, (2.2, 2.3, 3.2)), ((0, -1, -.75), .8, .16, (.9, .55, .3))):
        M = mot(ret); q = R @ M; z = q[..., 2]; q = q / np.maximum(z[..., None], 1e-3); I = I + (glatt(b + .07, b - .07, np.abs(q[..., 0])) * glatt(h + .05, h - .05, np.abs(q[..., 1])) * (z > .05))[..., None] * np.array(f)
    for _ in range(46): d = norm(g.normal(size=3) * [1, 1, .7]); I = I + np.exp((R @ d - 1) / .0016)[..., None] * np.array([1., .8, .55]) * g.uniform(3, 9)
    im = D.images.new('studio', W, H, float_buffer=True); px = np.ones((H, W, 4), f4); px[..., :3] = I; im.pixels.foreach_set(px.ravel()); im.pack(); return im
def _gull(ru=.24, skjev=.22, farge=(1., .50, .10), skinn_=.42):
    """Ekte metall som speiler scenen, pluss speilbildet av et eget lysstudio"""
    def lag():
        n = Noder('gull'); g = n('NewGeometry').outputs['Position']; a = n('TexNoise', Vector=g, Scale=26., Detail=4., Roughness=.65); r = n.regn('MULTIPLY_ADD', a.outputs[0], skjev, ru - skjev * .5); h = n('Bump', Strength=.06, Distance=.01, Height=n('TexNoise', Vector=g, Scale=60., Detail=3.).outputs[0])
        e = n('TexEnvironment', dict(image=studio()), Vector=n('TexCoord').outputs['Reflection']); c = n('Mix', dict(data_type='RGBA', blend_type='MULTIPLY'), i0=1., i6=e.outputs[0], i7=farge)
        return n.ferdig(n('BsdfPrincipled', Base_Color=farge, Metallic=1., Roughness=r, Normal=h, Emission_Color=c.outputs[2], Emission_Strength=skinn_), 1)
    return lag
def _lakk(ru=.35, coat=.8, sss=0.):
    def lag(): n = Noder('lakk'); return n.ferdig(n('BsdfPrincipled', Base_Color=n.attr('Col'), Roughness=ru, Coat_Weight=coat, Coat_Roughness=.08, Subsurface_Weight=sss, Subsurface_Radius=(1, .3, .15), Subsurface_Scale=.05))
    return lag
def _lys(styrke):
    def lag(): n = Noder('lys'); return n.ferdig(n('Emission', Color=n.attr('Col'), Strength=float(styrke)))
    return lag
def _oye():
    """Øyet: pupill, iris med striper og mørk kant, varmhvit øyehvite. 'lok' er retningen fra midten av øyet, med blikket langs -y."""
    n = Noder('oye'); p = n('VectorMath', dict(operation='NORMALIZE'), i0=n.attr('lok', True)).outputs[0]; x = n('SeparateXYZ', i0=p); v = n.regn('DIVIDE', n.regn('ARCCOSINE', n.regn('MULTIPLY', x.outputs[1], -1.)), math.pi); iris = n.attr('Col')
    ret = n('VectorMath', dict(operation='NORMALIZE'), i0=n('CombineXYZ', X=x.outputs[0], Y=0., Z=x.outputs[2])).outputs[0]; st = n('TexNoise', Vector=ret, Scale=7., Detail=2.); lysere = n.regn('MULTIPLY_ADD', x.outputs[2], -1.6, .75); f = n.regn('MULTIPLY', n.regn('MULTIPLY_ADD', st.outputs[0], 1.3, .3), n.regn('MAXIMUM', lysere, .25))
    ir = n('Mix', dict(data_type='RGBA', blend_type='MULTIPLY'), i0=1., i6=iris, i7=n('CombineColor', i0=f, i1=f, i2=f)); hvit = n('RGB'); hvit.outputs[0].default_value = (.93, .90, .84, 1); svart = n('RGB'); svart.outputs[0].default_value = (.004, .003, .006, 1)
    a = n('Mix', dict(data_type='RGBA'), i0=n('MapRange', dict(interpolation_type='SMOOTHSTEP'), i0=v, i1=.118, i2=.135).outputs[0], i6=svart, i7=ir.outputs[2]); b = n('Mix', dict(data_type='RGBA'), i0=n('MapRange', dict(interpolation_type='SMOOTHSTEP'), i0=v, i1=.180, i2=.212).outputs[0], i6=a.outputs[2], i7=svart); c = n('Mix', dict(data_type='RGBA'), i0=n('MapRange', dict(interpolation_type='SMOOTHSTEP'), i0=v, i1=.216, i2=.234).outputs[0], i6=b.outputs[2], i7=hvit)
    return n.ferdig(n('BsdfPrincipled', Base_Color=c.outputs[2], Roughness=.25, Coat_Weight=.15, Coat_Roughness=.04, Specular_IOR_Level=.2, Emission_Color=c.outputs[2], Emission_Strength=.10))
LAG = dict(filt=_filt(), hud=_filt(.25, .12, .25, .75), klede=_filt(.8, .5), ull=_haar(), lo=_haar(.45, .9, .1), garn=_haar(.12, .8, .15), gull=_gull(), lakk=_lakk(), nese=_lakk(.42, .35, .3), oye=_oye, lys=_lys(1), glimt=_lys(9))

# ---------------------------------------------------------------- kamera, lys og rom
def nullstill():
    global RAM, rng
    bpy.ops.wm.read_factory_settings(use_empty=True); STOFF.clear(); RAM = [np.eye(4)]; rng = np.random.default_rng(7); s = C.scene; s.render.engine = 'CYCLES'; y = s.cycles; y.device = 'CPU'; s.render.threads_mode = 'FIXED'; s.render.threads = 2
    y.max_bounces = 4; y.diffuse_bounces = 1; y.glossy_bounces = 2; y.transmission_bounces = 3; y.transparent_max_bounces = 8; y.volume_bounces = 0; y.caustics_reflective = y.caustics_refractive = False; y.sample_clamp_indirect = 4; y.blur_glossy = .5; y.use_adaptive_sampling = True; y.adaptive_threshold = .05; y.adaptive_min_samples = 8
    s.cycles_curves.shape = 'RIBBONS'; s.cycles_curves.subdivisions = 2; s.render.film_transparent = True; s.render.use_persistent_data = False; v = C.view_layer; a = v.aovs.add(); a.name = 'gull'; a.type = 'VALUE'; v.cycles.denoising_store_passes = v.use_pass_vector = True
    i = s.render.image_settings; i.media_type = 'MULTI_LAYER_IMAGE'; i.file_format = 'OPEN_EXR_MULTILAYER'; i.color_depth = '32'; i.exr_codec = 'NONE'; i.use_exr_interleave = True
def kamera(fra, til, bilde=3.2, vinkel=24, blender=.14, fokus=None, tilt=0):
    """bilde er hvor høyt utsnitt kameraet ser ved målet, vinkel er åpningen i grader (liten vinkel gir makrofølelse), blender er åpningen i scenens mål"""
    s = C.scene; c = D.cameras.new('kamera'); o = D.objects.new('kamera', c); s.collection.objects.link(o); s.camera = o; ret = norm(np.asarray(fra, float) - np.asarray(til, float)); av = bilde / 2 / math.tan(math.radians(vinkel / 2)); p = np.asarray(til) + ret * av; R = mot(ret) @ rot(z=tilt)
    from mathutils import Matrix
    M = np.eye(4); M[:3, :3] = R; M[:3, 3] = p; o.matrix_world = Matrix(M.tolist()); c.sensor_fit = 'VERTICAL'; c.sensor_height = 24; c.lens = 12 / math.tan(math.radians(vinkel / 2)); c.clip_end = 200; c.dof.use_dof = blender > 0; c.dof.focus_distance = av if fokus is None else float((p - np.asarray(fokus)) @ ret); c.dof.aperture_fstop = c.lens * .001 / max(blender, 1e-4)
    global KAM; KAM = dict(p=p, R=R, av=av, f=1 / math.tan(math.radians(vinkel / 2))); return o
def paa_bildet(P): """Punkt i rommet til bildet: x og y fra -1 til 1 (y er høyden), og avstanden"""; q = (np.asarray(P) - KAM['p']) @ KAM['R']; z = -q[..., 2]; return q[..., 0] / z * KAM['f'], q[..., 1] / z * KAM['f'], z
def lampe(p, til, w, farge, st=1., h=None, slag='AREA', spre=None):
    l = D.lights.new('l', slag); l.energy = w; l.color = farge if not isinstance(farge, str) else lin(farge) / lin(farge).max(); o = D.objects.new('l', l); C.scene.collection.objects.link(o)
    if slag == 'AREA':
        l.shape = 'RECTANGLE'; l.size = st; l.size_y = h or st
        if spre: l.spread = math.radians(spre)
    else: l.shadow_soft_size = st
    from mathutils import Matrix
    M = np.eye(4); M[:3, :3] = mot(np.asarray(p, float) - np.asarray(til, float)); M[:3, 3] = p; o.matrix_world = Matrix(M.tolist()); o.visible_camera = False; return o
def ikke(o, *lamper):
    """Lampene lyser ikke på o (for eksempel varme kantlys som ikke skal farge snøen)"""
    for l in lamper:
        k = l.light_linking.receiver_collection
        if k is None: k = l.light_linking.receiver_collection = D.collections.new('ikke')
        k.objects.link(o); k.collection_objects[len(k.objects) - 1].light_linking.link_state = 'EXCLUDE'
def rom(opp, ned, styrke=1., lamper=(), prikker=0, varm=(1, .6, .25)):
    """Omgivelsene som speiler seg i gull og glass: overgang fra gulv til tak, myke lamper (retning, bredde, høyde, farge, styrke) og små varme prikker"""
    W, H = 512, 256; u, w = np.meshgrid((np.arange(W) + .5) / W, (np.arange(H) + .5) / H); fi = (.5 - u) * math.tau; th = (1 - w) * math.pi; R = np.stack([np.sin(th) * np.cos(fi), np.sin(th) * np.sin(fi), np.cos(th)], -1); I = bl(lin(ned) if isinstance(ned, str) else ned, lin(opp) if isinstance(opp, str) else opp, glatt(-.5, .8, R[..., 2]))
    for ret, b, h, farge, st in lamper:
        M = mot(ret); q = R @ M; q = q / np.maximum(q[..., 2:], 1e-3) * (q[..., 2:] > .05); I = I + (glatt(b + .06, b - .06, np.abs(q[..., 0])) * glatt(h + .06, h - .06, np.abs(q[..., 1])) * ((R @ M)[..., 2] > .05))[..., None] * (lin(farge) if isinstance(farge, str) else np.asarray(farge)) * st
    for k in range(prikker): d = norm(rng.normal(size=3) * [1, 1, .6]); I = I + np.exp((R @ d - 1) / .0011)[..., None] * np.array(varm) * rng.uniform(4, 14)
    im = D.images.new('rom', W, H, float_buffer=True); px = np.ones((H, W, 4), f4); px[..., :3] = I; im.pixels.foreach_set(px.ravel()); im.pack(); s = C.scene; s.world = D.worlds.new('rom'); s.world.use_nodes = True; t = s.world.node_tree; t.nodes.clear(); e = t.nodes.new('ShaderNodeTexEnvironment'); e.image = im; b = t.nodes.new('ShaderNodeBackground'); b.inputs[1].default_value = styrke; o = t.nodes.new('ShaderNodeOutputWorld'); t.links.new(e.outputs[0], b.inputs[0]); t.links.new(b.outputs[0], o.inputs[0])

# ---------------------------------------------------------------- fotografering
def exr(sti, ny=None):
    """Leser en ukomprimert EXR til en ordbok med lag. Med ny (navn: bilde) blir lagene byttet ut og fila skrevet tilbake."""
    b = bytearray(open(sti, 'rb').read()); p = 8; A = {}
    def ord_(p): e = b.index(b'\0', p); return b[p:e].decode(), e + 1
    while b[p]: n, p = ord_(p); _, p = ord_(p); l = struct.unpack('<i', b[p:p + 4])[0]; A[n] = bytes(b[p + 4:p + 4 + l]); p += 4 + l
    p += 1; K = []; c = A['channels']; q = 0
    while c[q]: e = c.index(b'\0', q); K.append(c[q:e].decode().split('.', 1)[1]); q = e + 17
    x0, y0, x1, y1 = struct.unpack('<4i', A['dataWindow']); W, H = x1 - x0 + 1, y1 - y0 + 1; p += 8 * H; M = np.frombuffer(b, np.uint8, (8 + len(K) * W * 4) * H, p).reshape(H, -1)
    if ny is None: return {n: np.ascontiguousarray(M[:, 8 + i * W * 4:8 + (i + 1) * W * 4]).view(f4) for i, n in enumerate(K)}
    for i, n in enumerate(K):
        if n in ny: M[:, 8 + i * W * 4:8 + (i + 1) * W * 4] = np.ascontiguousarray(ny[n].astype('<f4')).view(np.uint8).reshape(H, -1)
    open(sti, 'wb').write(b)
def rens(mal, rgb, alb, nrm):
    """Fjerner støy med Open Image Denoise: legger bildet inn i en EXR fra Cycles og lar Blender rense den"""
    import shutil
    inn, ut_ = mal[:-4] + '-inn.exr', mal[:-4] + '-ut.exr'; shutil.copy(mal, inn); ny = {f'Combined.{c}': rgb[..., k] for k, c in enumerate('RGB')} | {f'Denoising Albedo.{c}': alb[..., k] for k, c in enumerate('RGB')} | {f'Denoising Normal.{c}': nrm[..., k] for k, c in enumerate('XYZ')} | {'Combined.A': np.ones(rgb.shape[:2], f4)}
    exr(inn, ny); bpy.ops.cycles.denoise_animation(input_filepath=inn, output_filepath=ut_); U = exr(ut_); [os.remove(f) for f in (inn, ut_)]; return np.stack([U['Combined.' + c] for c in 'RGB'], -1)
def fotografer(navn, B, H, prover, runder=1, tid=None, teppe=None, alfa=False):
    """Tar bildet i runder med ulike frø, slår dem sammen, legger dem på bakteppet og fjerner støy. Gir None hvis tida gikk ut først."""
    s = C.scene; s.render.resolution_x, s.render.resolution_y = B, H; r = s.render; r.use_border = r.use_crop_to_border = bool(BIT); s.cycles.use_denoising = False
    if BIT: r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = BIT
    s.cycles.samples = prover; os.makedirs(TMP, exist_ok=True); merke = hashlib.sha1((GRUNN + KILDE.get(navn, '') + f'{B}{H}{prover}{PROV}{BIT}').encode()).hexdigest()[:8]; t0 = time.time(); U = []
    for i in range(runder):
        f = os.path.join(TMP, f'{navn}-{merke}-{i}.exr')
        if not os.path.exists(f):
            if tid and i and time.time() - t0 > tid * .7: print(f'{navn}: {i} av {runder} runder ferdig, kjør samme kommando igjen', flush=True); return None
            s.cycles.seed = 11 + i; s.render.filepath = f[:-4] + '-halv.exr'; bpy.ops.render.render(write_still=True); os.rename(f[:-4] + '-halv.exr', f); print(f'{navn}: runde {i + 1}/{runder}, {time.time() - t0:.0f} s', flush=True)
        U.append(exr(f))
    lag = lambda n, k: np.mean([np.stack([u[f'{n}.{c}'] for c in k], -1) for u in U], 0); im = lag('Combined', 'RGBA'); A = im[..., 3:]; alb, nrm = lag('Denoising Albedo', 'RGB'), lag('Denoising Normal', 'XYZ')
    if teppe is not None: teppe = np.pad(teppe, ((0, 2), (0, 2), (0, 0)), 'edge')[:im.shape[0], :im.shape[1]]; rgb = im[..., :3] + teppe * (1 - A); alb = alb + np.clip(teppe, 0, 1) * (1 - A)
    else: rgb = im[..., :3]
    rgb = rens(f, rgb, alb, nrm); a = np.clip(rens(f, np.repeat(A, 3, -1), np.repeat(A, 3, -1), nrm)[..., :1], 0, 1) if alfa else np.ones_like(A)
    return np.concatenate([rgb, a], -1), lag('gull', 'X')[..., 0]

# ---------------------------------------------------------------- figurene
HUD, KINN, NESE = lin('#f2b189'), lin('#e2604c'), lin('#e0614a')
def kulenett(n=48, m=32):
    """Kule med radius 1: punkter og flater"""
    a, b = np.meshgrid(np.arange(n) / n * math.tau, np.arange(1, m) / m * math.pi); V = np.stack([np.sin(b) * np.cos(a), np.sin(b) * np.sin(a), np.cos(b)], -1).reshape(-1, 3); V = np.concatenate([V, [[0, 0, 1], [0, 0, -1]]]); i = np.arange((m - 1) * n).reshape(m - 1, n); j = np.roll(i, -1, 1)
    T = np.stack([np.full(n, len(V) - 2), i[0], j[0]], 1); B = np.stack([np.full(n, len(V) - 1), j[-1], i[-1]], 1); return V.astype(f4), [np.stack([i[:-1], i[1:], j[1:], j[:-1]], -1).reshape(-1, 4), T, B]
def ball(navn, c, r, stoff, farge, R=None, n=40): V, F = kulenett(n, n * 2 // 3); V = V * np.asarray(r); V = V if R is None else V @ R.T; return mesh(navn, V + np.asarray(c), F, S(stoff) if isinstance(stoff, str) else stoff, farge)
def oye(c, r, blikk, iris='#5b3215', glimt=(-.34, .42), stor=.27):
    """Et øye: blikk er (side, opp) i grader. Glimtene ligger fast mot kameraet, så øynene alltid lever."""
    c = np.asarray(c, float); r = np.asarray(r, float); V, F = kulenett(72, 48); R = rot(z=blikk[0]) @ rot(x=-blikk[1]); mesh('oye', V * r + c, F, S('oye'), lin(iris), lok=V @ R)
    k = norm(np.linalg.inv(RAM[-1][:3, :3]) @ (KAM['p'] - ut(c[None])[0])); x = norm(np.cross((0, 0, 1), k)); y = np.cross(k, x)
    for a, b, s, st in ((*glimt, stor, 1.), (-glimt[0] * .8, -glimt[1] * .9, stor * .4, .35)):
        d = norm(k + x * a + y * b); V2, F2 = kulenett(20, 14); mesh('glimt', V2 * [s * r[0], s * r[0], .008] @ mot(d / r ** 2).T + c + d / lengde(d / r) * 1.004, F2, S('glimt'), np.ones(3) * st)

def ull(navn, f, lo, hi, farge, retn, L=.3, n=16000, h=.035, tykk=.0075, krus=.10, omg=2., klump=.75, klumper=260, maske=None, ut_=.35, **kw):
    """En ullmasse: en form dekket av lokker som følger retn langs flaten. farge kan være en funksjon av punktet."""
    F = Form(f, lo, hi, h); mork = (lambda P, N: farge(P, N) * .62) if callable(farge) else np.asarray(farge) * .62; F.vis(navn, S('klede'), mork, .5, .15)
    def langs(P, N): r = retn(P); return norm(r - N * np.einsum('ij,ij->i', r, N)[:, None]) + N * ut_
    pels(navn + '-ull', F, n, L, tykk, farge, S('ull'), langs, maske, krus=krus, omg=omg, klump=klump, klumper=klumper, k=8, **{**dict(sprik=.12, ujevn=.3, tone=.07, spiss=.45), **kw}); return F

def ror(navn, K, r, stoff, farge, n=16, m=40, uv=False, lukk=True):
    """Glatt rør gjennom punktene K. Med uv får røret 'lok' = (langs i scenens mål, rundt 0 til 1, 0), til striper."""
    K = np.asarray(K, float); r = np.broadcast_to(np.asarray(r, float), (len(K),)); Q = kurve(np.concatenate([K, r[:, None]], 1), m); P, r = Q[:, :3], Q[:, 3]; T = norm(np.gradient(P, axis=0)); X = np.zeros_like(P); x = np.cross(T[0], (0, .3, 1.)); X[0] = norm(x if lengde(x) > .1 else np.cross(T[0], (1., 0, 0)))
    for i in range(1, m): X[i] = norm(X[i - 1] - T[i] * (X[i - 1] @ T[i]))
    Y = np.cross(T, X); a = np.arange(n + 1) / n * math.tau; V = P[:, None] + r[:, None, None] * (X[:, None] * np.cos(a)[None, :, None] + Y[:, None] * np.sin(a)[None, :, None]); i = np.arange((m - 1) * (n + 1)).reshape(m - 1, n + 1)[:, :-1].ravel(); F = [np.stack([i, i + 1, i + n + 2, i + n + 1], 1)]
    L = np.concatenate([[0], np.cumsum(lengde(np.diff(P, axis=0)))]); lok = np.stack([np.repeat(L[:, None], n + 1, 1), np.repeat(a[None] / math.tau, m, 0), np.zeros((m, n + 1))], -1).reshape(-1, 3); V = V.reshape(-1, 3)
    if lukk: V = np.concatenate([V, P[:1], P[-1:]]); lok = np.concatenate([lok, [[0, 0, 0], [L[-1], 0, 0]]]); j = np.arange(n); F.append(np.concatenate([np.stack([np.full(n, len(V) - 2), j + 1, j], 1), np.stack([np.full(n, len(V) - 1), (m - 1) * (n + 1) + j, (m - 1) * (n + 1) + j + 1], 1)]))
    return mesh(navn, V, F, S(stoff), farge if farge is not None else np.ones(3), **(dict(lok=lok) if uv else {}))
def gradient(f, P, e=.012): E = np.eye(3, dtype=f4) * e; return norm(np.stack([f(P + E[i]) - f(P - E[i]) for i in range(3)], 1))
def fest(f, P):
    """Flytter punkter inn på flaten til f"""
    P = np.asarray(P, f4)
    for _ in range(4): P = P - gradient(f, P) * f(P)[:, None]
    return P
def sting(f, K, farge, n=14, r=.007, fyll=.6, loft=.006):
    """Grove håndsydde sting langs punktene K, på flaten til f"""
    Q = kurve(K, n * 8 + 1); d = np.concatenate([[0], np.cumsum(lengde(np.diff(Q, axis=0)))]); t = ((np.arange(n)[:, None] + fyll * np.linspace(0, 1, 5)[None]) / n * d[-1]); P = np.stack([np.interp(t, d, Q[:, k]) for k in range(3)], -1); S_ = fest(f, P.reshape(-1, 3)); N = gradient(f, S_); P = (S_ + N * (loft * np.tile(np.sin(np.linspace(.0, math.pi, 5)) * 1.6 - .3, n))[:, None]).reshape(n, 5, 3); return straa('sting', P, np.full((n, 5), r), S('garn'), np.broadcast_to(farge, (n, 3)))
def lapp(f, p, s, farge, vri=0., traad=(.9, .8, .6), tykk=.012, n=5, stoff='klede', ruter=None):
    """En påsydd lapp på flaten til f rundt punktet p"""
    p = fest(f, [p])[0]; M = mot(gradient(f, p[None])[0]) @ rot(z=vri); s = np.asarray(s, float) * np.ones(2); loc = lambda P: (P - p) @ M
    def g(P): q = loc(P); a = np.abs(q[:, :2]) - (s - s.min() * .25); return np.maximum(np.maximum(np.abs(f(P) - .004) - tykk, lengde(np.maximum(a, 0)) + np.minimum(a.max(1), 0) - s.min() * .25), np.abs(q[:, 2]) - s.max() * .9)
    e = s.max() * 1.5; F = Form(g, p - e, p + e, .009); F.vis('lapp', S(stoff), (lambda P, N: ruter(loc(P))) if ruter else farge, .5, .03); lo('lapp', F, np.minimum(np.asarray(farge) * 1.3, 1), 1500, .016, .0010); a = s * .84; h = np.array([(-a[0], -a[1]), (a[0], -a[1]), (a[0], a[1]), (-a[0], a[1])])
    for i in range(4): K = np.array([[*bl(h[i], h[(i + 1) % 4], t), 0] for t in (0, .33, .67, 1.)]) @ M.T + p; sting(lambda P: f(P) - tykk - .003, K, np.asarray(traad), n, .006)
def rundt(f, K, u, v, R=1.3):
    """Punkt på flaten til f: u (radianer) rundt aksen K og v (0 til 1) langs den. Framsiden (-y) ligger ved u = -90 grader når aksen står."""
    K = np.asarray(K, float); T = norm(np.gradient(K, axis=0)); X = norm(np.cross((0, 1, .0), T)); Y = np.cross(T, X); t = np.clip(v, 0, 1) * (len(K) - 1); i = np.minimum(t.astype(int), len(K) - 2); w = (t - i)[..., None]; g = lambda A: A[i] * (1 - w) + A[i + 1] * w; c = g(K) + g(T) * ((v - np.clip(v, 0, 1)) * lengde(np.diff(K, axis=0)).sum())[..., None]
    d = norm(g(X) * np.cos(u)[..., None] + g(Y) * np.sin(u)[..., None]); a, b = np.zeros(np.shape(u)), np.full(np.shape(u), float(R))
    for _ in range(14): m = (a + b) / 2; inne = f((c + d * m[..., None]).reshape(-1, 3).astype(f4)).reshape(m.shape) < 0; a, b = np.where(inne, m, a), np.where(inne, b, m)
    return c + d * b[..., None]
def strikk(navn, f, K, nu, nv, farge, R=1.3, tykk=.21, dyp=.16, lag=3, foran=True):
    """Ekte strikk: hver maske er to garnbiter i V-form, og hver bit er tre tvinnede tråder. farge(i, j) gir farge for maske i på omgang j."""
    i, j, s = (q.ravel() for q in np.meshgrid(np.arange(nu), np.arange(nv), (-1, 1), indexing='ij')); q = np.linspace(0, 1, 7)[None]; u = (i[:, None] + .5 + s[:, None] * (.05 + .40 * np.sin(q * 1.4) / math.sin(1.4))) / nu * math.tau; v = (j[:, None] - .32 + 1.42 * q) / nv
    P = rundt(f, K, u, v, R); br = lengde(rundt(f, K, u[:, 3:4] + math.tau / nu, v[:, 3:4], R) - P[:, 3:4])[..., None]; N = gradient(f, P.reshape(-1, 3).astype(f4)).reshape(P.shape); P = P + N * br * dyp * np.sin(math.pi * np.clip(q * 1.1, 0, 1))[..., None]; T = norm(np.gradient(P, axis=1)); B = norm(np.cross(N, T)); N = np.cross(T, B)
    c = np.asarray(farge(i, j)); c = np.broadcast_to(c, (len(i), 3)) * (1 + rng.normal(size=(len(i), 1)) * .05); X, F, r = [], [], []
    for p in range(lag): fi = (math.tau * (p / lag + q * 1.25))[..., None]; X.append(P + br * tykk * .52 * (np.cos(fi) * B + np.sin(fi) * N)); F.append(c * (1 - .06 * p)); r.append(br[..., 0] * tykk * .56 * (.72 + .28 * np.sin(math.pi * q)))
    return straa(navn, np.concatenate(X), np.concatenate(r), S('garn'), np.clip(np.concatenate(F), 0, 1))
def ribbet(navn, c, R_, r, farge, R=None, s=(1, 1), n=30, dyb=.18, h=.02, garn=True):
    """Ribbestrikket kant: en ring med riller på tvers"""
    c = np.asarray(c, f4); D3 = np.eye(3, dtype=f4) if R is None else R
    def f(P): q = (P - c) @ D3; a = np.arctan2(q[:, 1] / s[1], q[:, 0] / s[0]); return smultring(P, c, R_, r, R, s) - r * dyb * np.cos(a * n)
    e = R_ * max(s) + r * 1.5; F = Form(f, c - e, c + e, h); F.vis(navn, S('klede'), farge, .75, r * .6); lo(navn, F, np.minimum(np.asarray(farge) * 1.3, 1), 2500, r * .45, r * .02); return F

FINGRE = dict(aapen=((8, 10, 8), (4, 8, 8), (10, 14, 12)), grep=((75, 80, 60), (75, 85, 60), (75, 85, 60)), pek=((4, 4, 4), (85, 95, 70), (85, 95, 70)), snik=((30, 45, 30), (18, 40, 35), (35, 50, 35)), knip=((62, 40, 10), (50, 40, 20), (30, 30, 25)))
def haand(farge, form='aapen', side=1, tommel=(48, 20), sprik=11, vott=False, stoff='filt', mansjett=None, fuzz=9000, lengd=.05):
    """Hånd med tre fingre og tommel. Håndleddet er i origo, fingrene peker langs z, håndflaten vender mot -y og tommelen sitter på side * x."""
    fg = FINGRE[form] if isinstance(form, str) else form; kj = []
    for k, bøy in enumerate(fg):
        x = side * (.21 - .21 * k); p = np.array([x, .01, .50 - .05 * abs(k - 1)]); a = 0; sp = math.radians(side * sprik * (1 - k)); L = [p]
        for b_, l in zip(bøy, (.25, .20, .16)): a += math.radians(b_); p = p + l * np.array([math.sin(sp) * math.cos(a), -math.sin(a), math.cos(sp) * math.cos(a)]); L.append(p)
        kj.append(np.array(L))
    t0, t1 = map(math.radians, tommel); d = np.array([side * math.sin(t0) * math.cos(t1), -math.sin(t1), math.cos(t0)]); p = np.array([side * .20, -.03, .20]); T = np.array([p, p + d * .24, p + d * .36 + [0, -.02, .06], p + d * .42 + [0, -.03, .15]])
    def f(P):
        d = sm(egg(P, (0, 0, .30), (.31, .17, .32)), stav(P, (0, 0, -.1), (0, 0, .2), .15, .19), .1)
        if vott: k = np.mean(kj, 0); g = np.minimum(slange(P, k + [.10, 0, 0], (.20, .20, .185, .17)), slange(P, k - [.10, 0, 0], (.20, .20, .185, .17))); d = sm(d, g, .14)
        else:
            g = None
            for K_ in kj: q = slange(P, K_, (.115, .115, .11, .10)); g = q if g is None else sm(g, q, .012)
            d = sm(d, g, .06)
        return sm(d, slange(P, T, (.12, .12, .115, .10)), .05)
    A = np.concatenate([*kj, T, [[0, 0, -.2], [.35, .25, 0], [-.35, -.25, .3]]]); F = Form(f, A.min(0) - .24, A.max(0) + .24, .02).vis('haand', S(stoff), farge, .6, .07)
    if fuzz: lo('haand', F, np.minimum(np.asarray(farge) * 1.3, 1), fuzz, lengd, .0035 * min(1, (lengd / .05) ** .5))
    if mansjett is not None: M = Form(lambda P: smultring(P, (0, 0, -.02), .19, .085) + .02 * stoy(P, 9), (-.4, -.4, -.25), (.4, .4, .2), .025); M.vis('mansjett', S('klede'), np.asarray(mansjett) * .8, .3); pels('mansjett-ull', M, 5000, .11, .005, mansjett, sprik=.5, krus=.2, klump=.5, klumper=160, k=6, tone=.05)
    return F

def haandvei(fingre, tommel, side=1):
    """Retningen til en hånd: fingrene langs den første vektoren og tommelen mot den andre. Håndflaten vender mot side * (tommel x fingre)."""
    z = norm(np.asarray(fingre, float)); y = norm(np.cross(z, np.asarray(tommel, float) * side)); return np.stack([np.cross(y, z), y, z], 1)

MYNT = {}
def stjerne2(x, y, r=1., inn=.42, k=5):
    """Avstand (omtrentlig) til en stjerne med k tagger, og hvor nær ryggen på taggen punktet er"""
    a = np.arctan2(x, y); s = math.pi / k; a = np.abs((a + s) % (2 * s) - s); l = np.hypot(x, y); px, py = l * np.cos(a), l * np.sin(a); ax, ay = r, 0.; bx, by = r * inn * math.cos(s), r * inn * math.sin(s); ex, ey = bx - ax, by - ay; n = math.hypot(ex, ey); return ((px - ax) * ey - (py - ay) * ex) / n * 1., py
def myntnett(relieff='stjerne'):
    """En mynt med radius 1 som ligger flatt: hevet kant, riller rundt og en stjerne i relieff på begge sider"""
    n, tk = 96, .085; R = np.concatenate([[0], np.linspace(.03, .80, 26), [.84, .86, .885, .95, .975, .99]]); a = np.arange(n) / n * math.tau; x, y = R[:, None] * np.sin(a), R[:, None] * np.cos(a); d, rygg = stjerne2(x, y, .70, .45); hoy = glatt(.012, -.02, d) * (.028 + .050 * np.clip(-d / .22, 0, 1)); hoy = hoy + .045 * glatt(.845, .885, R)[:, None] - .012 * glatt(.965, .99, R)[:, None]; z = tk - .035 + hoy
    topp = np.stack([x, y, z], -1); rib = 1 + .006 * np.cos(np.arange(n) * math.pi); V, F, nr = [], [], 0
    ringer = [*topp, *[np.stack([np.sin(a) * r * rib, np.cos(a) * r * rib, np.full(n, h)], -1) for r, h in ((1.0, tk * .72), (1.0, -tk * .72))], *(topp * [1, 1, -1])[::-1]]; V = np.concatenate(ringer); m = len(ringer); i = np.arange((m - 1) * n).reshape(m - 1, n); j = np.roll(i, -1, 1); F = np.stack([i, i + n, j + n, j], -1).reshape(-1, 4); return V.astype(f4), F
def mynt(p, n=(0, 0, 1), r=.1, spinn=0.):
    """Legger en mynt med midten i p og siden mot n. Alle deler samme nett."""
    from mathutils import Matrix
    k = 'stjerne'
    if k not in MYNT or MYNT[k].name not in D.meshes: V, F = myntnett(); RAM.append(np.eye(4)); o = mesh('mynt', V, F, S('gull')); RAM.pop(); MYNT[k] = o.data; D.objects.remove(o)
    o = D.objects.new('mynt', MYNT[k]); C.scene.collection.objects.link(o); M = np.eye(4); M[:3, :3] = RAM[-1][:3, :3] @ (mot(n) @ rot(z=spinn)) * r; M[:3, 3] = ut(np.asarray([p], float))[0]; o.matrix_world = Matrix(M.tolist()); return o
def mynthaug(f, n, r, omraade, sprik=.35, dybde=.3):
    """Legger n mynter tett på en flate gitt av høyden f(x, y)"""
    x0, x1, y0, y1 = omraade; P = []
    for _ in range(n * 30):
        x, y = rng.uniform(x0, x1), rng.uniform(y0, y1); z = f(x, y)
        if z is None or not np.isfinite(z): continue
        if all((x - a) ** 2 + (y - b) ** 2 + (z - c) ** 2 > (r * (1.05 if len(P) < n * .6 else .7)) ** 2 for a, b, c in P[-400:]): P.append((x, y, z))
        if len(P) >= n: break
    e = r * .5
    for x, y, z in P: g = np.array([-(f(x + e, y) - f(x - e, y)) / (2 * e), -(f(x, y + e) - f(x, y - e)) / (2 * e), 1.]); g = np.nan_to_num(g, nan=0.); mynt((x, y, z - rng.random() * r * dybde), norm(norm(g) + rng.normal(size=3) * sprik), r * rng.uniform(.94, 1.05), rng.uniform(0, 360))

def flate(navn, h, B, L, stoff, farge, n=(200, 200), tone_ut=None):
    """Bakke der høyden er h(x, y). tone_ut=(y0, y1) gjør den gjennomsiktig bakover, så den glir over i bakteppet."""
    m = .5 if PROV else 1; nx, ny = int(n[0] * m), int(n[1] * m); ton = tone_ut; x, y = np.meshgrid(np.linspace(*B, nx), np.linspace(*L, ny), indexing='ij'); V = np.stack([x, y, h(x, y)], -1).reshape(-1, 3); farge = np.concatenate([np.broadcast_to(farge, V.shape), (glatt(ton[1], ton[0], V[:, 1]) if ton else np.ones(len(V)))[:, None]], 1); i = np.arange((nx - 1) * ny).reshape(nx - 1, ny)[:, :-1].ravel(); return mesh(navn, V, np.stack([i, i + ny, i + ny + 1, i + 1], 1), S(stoff), farge)
def _sno():
    n = Noder('sno'); g = n('NewGeometry').outputs['Position']; a = n('TexNoise', Vector=g, Scale=55., Detail=6., Roughness=.75); h = n('Bump', Strength=.35, Distance=.02, Height=a.outputs[0]); b = n('TexNoise', Vector=g, Scale=210., Detail=1.); gn = n('MapRange', i0=b.outputs[0], i1=.76, i2=.80); return n.ferdig(n('BsdfPrincipled', Alpha=n('Attribute', dict(attribute_name='Col')).outputs['Alpha'], Base_Color=n.attr('Col'), Roughness=.55, Normal=h, Subsurface_Weight=.35, Subsurface_Radius=(.5, .7, 1.), Subsurface_Scale=.12, Sheen_Weight=.3, Emission_Color=(.8, .9, 1.), Emission_Strength=n.regn('MULTIPLY', gn.outputs[0], 1.6)))
LAG['sno'] = _sno; LAG['mose'] = _filt(.8, .5, tone=True)
def _tre():
    n = Noder('tre'); g = n('Mapping', i3=(3., 3., .6), i0=n('NewGeometry').outputs['Position']); a = n('TexNoise', Vector=g, Scale=14., Detail=5., Distortion=1.2); f = n.regn('MULTIPLY_ADD', a.outputs[0], 1.1, .45); c = n('Mix', dict(data_type='RGBA', blend_type='MULTIPLY'), i0=1., i6=n.attr('Col'), i7=n('CombineColor', i0=f, i1=f, i2=f)); return n.ferdig(n('BsdfPrincipled', Base_Color=c.outputs[2], Roughness=.42, Coat_Weight=.5, Coat_Roughness=.12, Normal=n('Bump', Strength=.2, Distance=.01, Height=a.outputs[0])))
LAG['tre'] = _tre
def _bord():
    n = Noder('bord'); g = n('Mapping', i3=(.35, 3., 1.), i0=n('NewGeometry').outputs['Position']); a = n('TexNoise', Vector=g, Scale=7., Detail=6., Distortion=1.4); f = n.regn('MULTIPLY_ADD', a.outputs[0], 1.2, .4); c = n('Mix', dict(data_type='RGBA', blend_type='MULTIPLY'), i0=1., i6=n.attr('Col'), i7=n('CombineColor', i0=f, i1=f, i2=f)); return n.ferdig(n('BsdfPrincipled', Alpha=n('Attribute', dict(attribute_name='Col')).outputs['Alpha'], Base_Color=c.outputs[2], Roughness=.30, Coat_Weight=.6, Coat_Roughness=.10, Normal=n('Bump', Strength=.12, Distance=.01, Height=a.outputs[0])))
LAG['bordplate'] = _bord
def nett_av(o): m = o.data; V = np.empty(len(m.vertices) * 3, f4); m.vertices.foreach_get('co', V); F = np.empty(len(m.loops), np.int32); m.loops.foreach_get('vertex_index', F); return V.reshape(-1, 3), F.reshape(len(m.polygons), -1)
def sopp(x, y, z, h):
    """Rød sopp med hvite prikker"""
    ror('stilk', [(x, y, z - .03), (x + .01, y, z + h * .5), (x, y, z + h * .9)], (h * .17, h * .13, h * .11), 'klede', lin('#f3ead8'), 14, 12); c = np.array([x, y, z + h * .82], f4); f = lambda P: uten(egg(P, c, (h * .52, h * .52, h * .42)), boks(P, c - [0, 0, h * .55], (h, h, h * .48)), h * .1); Form(f, c - h * .7, c + h * .7, h * .045).vis('hatt', S('lakk'), lin('#d01e26'), .3)
    for k in range(9): a, e = k * 2.4, .25 + .13 * k; d = np.array([math.cos(a) * math.sin(e), math.sin(a) * math.sin(e), math.cos(e)]); ball('prikk', c + d * [h * .52, h * .52, h * .42], h * np.array([.075, .075, .03]), 'klede', lin('#fff6ea'), mot(d), 16)

def nissehode(lue='#c0152a', skjegg='#f3ece0', hud=HUD, blikk=(18, -4), aapen=(.62, .62), vink=(0, 0), bryn=(0, 0), brynfarge=None, munn=.0, spiss=((0, .06, .62, .90), (.02, .10, 1.15, .78), (.10, .14, 1.68, .55), (.40, .12, 2.06, .34), (.82, .04, 2.02, .22), (1.12, -.02, 1.68, .13)), iris='#6b3a14', haka=1., bart=True, slag='full', maske=None, gulltann=False, brem='ull'):
    """Hodet til en nisse. Hodet har radius 1 og ser mot -y. spiss er midten og radien til lua oppover."""
    sk = lin(skjegg); OY = np.array([[-.345, -.76, .10], [.345, -.76, .10]]); OR = np.array([.285, .23, .335])
    def munnhull(P): x = P[:, 0]; z = P[:, 2] + .60; return np.maximum(np.maximum(np.abs(x) - .40, (z - (.02 + 1.1 * x * x)) * .75), np.maximum((-.20 * munn + 1.55 * x * x * munn - z) * .75, P[:, 1] + .55))
    def hode(P):
        d = egg(P, (0, .02, .04), (1.0, .90, .95)); d = sm(d, np.minimum(kule(P, (-.50, -.46, -.27), .45), kule(P, (.50, -.46, -.27), .45)), .28)
        for s in (-1, 1):
            R = rot(y=-24 * s) ; e = egg(P, (s * 1.16, .08, .12), (.40, .10, .23), R); d = sm(d, uten(e, egg(P, (s * 1.18, -.06, .12), (.27, .09, .14), R), .05), .07)
        for i in (0, 1):
            d = uten(d, egg(P, OY[i] + [0, -.10, 0], OR * 1.12), .16); s = (-1, 1)[i]; a = math.radians(vink[i]) * s; n = np.array([math.sin(a), 0, math.cos(a)], f4); q = P - (OY[i] + [0, 0, OR[2] * (2 * aapen[i] - 1)]).astype(f4)
            skall = np.abs(egg(P, OY[i], OR + .045)) - .032; d = sm(d, np.maximum(skall, -(q @ n)), .05); q2 = P - (OY[i] - [0, 0, OR[2] * .72]).astype(f4); d = sm(d, np.maximum(skall, q2[:, 2] - .10 * np.abs(q2[:, 0])), .06)
        return uten(d, munnhull(P), .05) if munn else d
    def hudfarge(P, N):
        c = np.broadcast_to(hud, P.shape); r = sum(np.exp(-((P[:, 0] - s * .60) ** 2 + (P[:, 2] + .22) ** 2) / .055) for s in (-1, 1)) * (P[:, 1] < 0); c = bl(c, KINN, .62 * np.clip(r, 0, 1)); c = bl(c, KINN, .5 * glatt(1.0, 1.35, np.abs(P[:, 0]))); 
        for i in (0, 1): c = bl(c, hud * [.80, .52, .50], .75 * glatt(.10, -.02, egg(P, OY[i], OR + .06)) * (P[:, 1] < -.3)) if not maske else bl(c, lin(maske), glatt(.16, .10, egg(P, OY[i], OR + .02)))
        return bl(c, lin('#4a0d12'), glatt(.03, -.02, munnhull(P))) if munn else c
    H = Form(hode, (-1.75, -1.35, -1.1), (1.75, 1.15, 1.2), .022).vis('hode', S('hud'), hudfarge, .45, .12); lo('hode', H, hudfarge, 7000, .035, .0022, maske=lambda P: (P[:, 2] < .6) & (P[:, 1] < .5))
    for i in (0, 1): oye(OY[i], OR, blikk, iris)
    ball('nese', (0, -1.03, -.13), (.265, .245, .235), 'nese', NESE)
    # skjegget: en myk masse fra øre til øre, med hull til munnen
    if maske:
        def mf(P): m = np.maximum(np.abs(hode(P) - .012) - .030, np.maximum(np.abs(P[:, 0]) - .985, np.abs(P[:, 2] - .10 - .05 * np.abs(P[:, 0])) - (.40 - .10 * glatt(.25, 0, np.abs(P[:, 0])) - .16 * glatt(.6, 1.1, np.abs(P[:, 0]))))); return uten(m, np.minimum(egg(P, OY[0], OR + .075), egg(P, OY[1], OR + .075)), .03)
        lo('maske', Form(mf, (-1.3, -1.3, -.6), (1.3, 1.2, .8), .018).vis('maske', S('klede'), lin(maske), .5, .06), lin(maske) * 2.2, 5000, .035, .0022)
    if munn:
        def tenn(P): x = P[:, 0]; v = np.hypot(x * .95, P[:, 1] + .02) - .80; t = np.maximum(np.abs(v) - .035, np.abs(P[:, 2] + .60 - (1.1 * x * x - .035)) - .075 + .02 * x * x); t = np.maximum(t, P[:, 1] + .3); return np.maximum(t, np.abs(x) - .40) - .012 + .022 * np.exp(-((np.abs((x / .125) % 1 - .5) - .5) / .09) ** 2)
        Form(tenn, (-.5, -1.0, -.85), (.5, -.2, -.25), .012).vis('tenner', S('lakk'), lambda P, N: np.where(((P[:, 0] > .125) & (P[:, 0] < .25) & gulltann)[:, None], lin('#ffb01f'), lin('#fff6e2')), .5, .04)
    lang = 1.55 * haka
    def masse(P):
        if slag == 'fipp': d = sm(egg(P, (0, -.66, -.98), (.30, .24, .22)), slange(P, kurve([(0, -.72, -1.0, 0), (.02, -.80, -1.35, 0), (.10, -.86, -1.66, 0)], 8)[:, :3], np.linspace(.24, .05, 8)), .12); return uten(d, munnhull(P) - .02, .06) if munn else d
        d = sm(egg(P, (0, -.40, -.72), (.78, .52, .48)), egg(P, (0, -.55, -.72 - .42 * lang), (.52, .34, .52 * lang)), .30); d = sm(d, kule(P, (0, -.60, -.75 - .88 * lang), .10), .35)
        for s in (-1, 1): d = sm(d, stav(P, (s * .90, -.18, .10), (s * .66, -.42, -.62), .10, .34), .2)
        d = uten(d, egg(P, (0, -.95, -.10), (.62, .5, .36)), .12); return uten(d, munnhull(P) - .03, .08) if munn else d
    ned = lambda P: np.stack([P[:, 0] * (.9 - .55 * glatt(-.7, -1.6, P[:, 2])), np.full(len(P), -.35), np.full(len(P), -1.)], 1)
    ull('skjegg', masse, (-1.2, -1.2, -2.9), (1.2, .5, .4), sk, ned, L=lambda P, N: .20 + .24 * glatt(0, -1.2, P[:, 2]), n=15000 if slag == 'full' else 5000, maske=lambda P: P[:, 1] < .15)
    if bart:
        for s in (-1, 1):
            K = kurve([(s * .03, -1.04, -.36, .06), (s * .22, -1.10, -.39, .095), (s * .46, -1.02, -.42, .07), (s * .70, -.90, -.30, .035), (s * .80, -.86, -.16, .012)] if slag == 'fipp' else [(s * .03, -1.03, -.36, .10), (s * .24, -1.08, -.42, .165), (s * .52, -.98, -.46, .13), (s * .78, -.82, -.34, .06), (s * .90, -.74, -.20, .02)], 14); f = lambda P: slange(P, K[:, :3], K[:, 3]); T = np.gradient(K[:, :3], axis=0)
            ull('bart', f, (-1.2, -1.4, -.8), (1.2, -.4, .1), sk, lambda P: norm(T)[np.argmin(((P[:, None] - K[None, :, :3]) ** 2).sum(-1), 1)], L=.26, n=3200, h=.03, krus=.05, klumper=60, ut_=.22)
    bf = sk if brynfarge is None else lin(brynfarge)
    for i, s in enumerate((-1, 1)):
        h, a = bryn if np.ndim(bryn[0]) == 0 else bryn[i]; a = math.tan(math.radians(a)); K = kurve([(s * x, y, .58 + h + (abs(x) - .36) * a + z, r) for x, y, z, r in ((.09, -1.07, -.03, .06), (.26, -1.09, .04, .115), (.48, -1.00, .05, .10), (.74, -.80, -.06, .03))], 10); T = np.gradient(K[:, :3], axis=0)
        ull('bryn', lambda P: slange(P, K[:, :3], K[:, 3]), (-1.1, -1.5, .0), (1.1, -.4, 1.5), bf, lambda P: norm(T)[np.argmin(((P[:, None] - K[None, :, :3]) ** 2).sum(-1), 1)] + [0, 0, .25], L=.17, n=1500, h=.026, krus=.04, klumper=40, ut_=.3)
    if lue: nisselue(lue, spiss, brem)

def nisselue(farge, spiss, brem='ull', kantfarge='#f6f0e6', dusk='ull', vink=-9):
    """Spiss filtlue med bretter der den knekker, ullkant (eller filtbrem) og dusk (eller bjelle) i tuppen. Samme mål som hodet: radius 1."""
    K = kurve(spiss, 26); lf = lin(farge); T = norm(np.gradient(K[:, :3], axis=0)); knekk = np.concatenate([[0], lengde(np.diff(T, axis=0))]); knekk = np.convolve(knekk, np.ones(5) / 5, 'same')
    def luef(P):
        d, t = slange(P, K[:, :3], K[:, 3], True); b = np.interp(t, np.linspace(0, 1, len(K)), knekk); d = np.maximum(d, .74 - P[:, 2] + .12 * P[:, 1]); return d + (.10 * np.sin(t * 60) * np.minimum(b * 1.2, .35) + .022 * stoy(P, 3.1) + .010 * stoy(P, 7.3)) * glatt(0, .15, t)
    lo_, hi_ = K[:, :3].min(0) - 1.0, K[:, :3].max(0) + .5; kf = lin(kantfarge)
    L = Form(luef, lo_, hi_, .028).vis('lue', S('filt'), lambda P, N: lf * (1 + .10 * stoy(P, 5))[:, None], .6, .12); lo('lue', L, np.minimum(lf * 1.25, 1), 14000, .045, .0022, maske=lambda P: P[:, 1] < .4)
    kant = rot(x=vink); M = np.array([0, .03, .82], f4)
    if brem == 'ull':
        B = Form(lambda P: smultring(P, M, .86, .15, kant, (1.02, .97)) + .03 * stoy(P, 5), (-1.3, -1.3, .4), (1.3, 1.3, 1.3), .03).vis('brem', S('klede'), kf * .85, .4); pels('brem-ull', B, 15000, .15, .0062, kf, S('ull'), sprik=.55, krus=.22, omg=1.3, klump=.55, klumper=420, k=7, maske=lambda P: P[:, 1] < .5, tone=.05)
    elif brem == 'filt':  # oppbrettet filtbrem som står ut
        def f(P): q = (P - M) @ kant; r = np.hypot(q[:, 0] / 1.03, q[:, 1]); return np.maximum(np.abs(r - .93 - .30 * np.clip(q[:, 2] + .12, 0, 1) ** 1.2) - .035, np.abs(q[:, 2]) - .17 - .03 * stoy(P, 2)) - .012
        B = Form(f, (-1.4, -1.4, .3), (1.4, 1.4, 1.4), .024).vis('brem', S('filt'), lf * .8, .5); lo('brem', B, np.minimum(lf * 1.1, 1), 5000, .045, .0022); sting(f, [(.99 * math.sin(a), -.95 * math.cos(a) + .03, .92 - .15 * math.cos(a)) for a in np.linspace(-1.5, 1.5, 9)], np.minimum(lf * 2.5 + .05, 1), 22, .014, .6, .012)
    c = K[-1, :3] + T[-1] * .10
    if dusk == 'ull': Q = Form(lambda P: kule(P, c, .17), c - .25, c + .25, .04); pels('dott', Q, 5000, .17, .0062, kf, S('ull'), sprik=.4, krus=.2, k=6, klump=.5, klumper=160, tone=.05); Q.vis('dott', S('klede'), kf * .85, 0)
    elif dusk: bjelle(c, .15)
def bjelle(p, r, R=None):
    """Gullbjelle: kule med bånd rundt livet, kryss-slisse og hempe"""
    p = np.asarray(p, f4); R = np.eye(3, dtype=f4) if R is None else R
    def f(P): q = (P - p) @ R / r; d = kule(q, (0, 0, 0), .93); d = sm(d, np.maximum(np.abs(q[:, 2] - .04) - .07, lengde(q) - 1.04) - .02, .04); sl = np.maximum(np.minimum(np.abs(q[:, 0]), np.abs(q[:, 1])) - .07, q[:, 2] + .22); return uten(d, np.maximum(sl, lengde(q) - 1.2), .03) * r
    Form(f, p - r * 1.25, p + r * 1.25, r * .055).vis('bjelle', S('gull'), np.ones(3), 0); ball('mork', p, r * .86, 'filt', lin('#1c0e04'), None, 20); ror('hempe', p + r * np.array([(-.2, 0, .9), (-.18, 0, 1.2), (0, 0, 1.34), (.18, 0, 1.2), (.2, 0, .9)]) @ R.T, r * .07, 'gull', None, 8, 14)

# ---------------------------------------------------------------- bakteppe og framkalling
def uskarp(I, s):
    """Myk uskarphet (gauss) med speilede kanter"""
    p = int(3 * s) + 2; J = np.pad(I, ((p, p), (p, p)) + ((0, 0),) * (I.ndim - 2), 'edge'); H, B = J.shape[:2]; k = np.exp(-2 * (math.pi * s) ** 2 * (np.fft.fftfreq(H)[:, None] ** 2 + np.fft.rfftfreq(B)[None] ** 2)); k = k[..., None] if I.ndim == 3 else k; return np.fft.irfft2(np.fft.rfft2(J, axes=(0, 1)) * k, (H, B), axes=(0, 1))[p:-p, p:-p].astype(f4)
class Teppe:
    """Uskarp bakgrunn malt i lineært lys. Koordinatene er som på bildet: y fra -1 til 1, x fra -0,714 til 0,714."""
    def __init__(s, B, H, topp, bunn, a=-.6, b=.9): s.B, s.H = B, H; x, y = np.meshgrid((np.arange(B) + .5) / H * 2 - B / H, 1 - (np.arange(H) + .5) / H * 2); s.x, s.y = x, y; s.I = bl(lin(bunn), lin(topp), glatt(a, b, y)).astype(f4)
    def maane(s, x, y, r, farge='#dbe6ff', st=1.5):
        d = np.hypot(s.x - x, s.y - y) / r; P = np.stack([(s.x - x) / r, (s.y - y) / r, 0 * s.x], -1); k = .5 * stoy(P, 2.2, 3) + .3 * stoy(P, 4.6, 5) + .2 * stoy(P, 9, 6); v = st * (1 - .42 * glatt(-.1, .6, k)) * (.72 + .28 * glatt(1., .3, np.hypot((s.x - x) / r + .3, (s.y - y) / r - .3))); e = 3.2 / (s.H / 2 * r); s.I = bl(s.I, lin(farge) * v[..., None], glatt(1 + e, 1 - e, d)).astype(f4); return s
    def glod(s, x, y, r, farge, st=1., sy=1.): s.I += np.exp(-((s.x - x) ** 2 + ((s.y - y) / sy) ** 2) / (r * r))[..., None] * lin(farge) * st; return s
    def prikk(s, x, y, r, farge, st=1., kant=.35):
        d = np.hypot(s.x - x, s.y - y) / r; e = 1.6 / (s.H / 2 * r); s.I += ((glatt(1 + e, 1 - e, d) * (1 - kant + kant * np.clip(d, 0, 1) ** 5))[..., None] * lin(farge) * st).astype(f4); return s
    def prikker(s, n, farger, r=(.02, .07), st=(.15, .8), omr=(-.75, .75, -.2, 1.), fro=1):
        g = np.random.default_rng(fro)
        for _ in range(n): q = g.random(); s.prikk(g.uniform(*omr[:2]), g.uniform(*omr[2:]), r[0] + (r[1] - r[0]) * q ** 1.6, farger[g.integers(len(farger))], st[0] + (st[1] - st[0]) * g.random() ** 2)
        return s
    def form(s, d, farge, myk=.02): """d er avstandsfeltet til en form som funksjon av x og y"""; s.I = bl(s.I, lin(farge) if isinstance(farge, str) else farge, glatt(myk, -myk, d(s.x, s.y))).astype(f4); return s
    def slor(s, r): s.I = uskarp(s.I, r * s.H).astype(f4); return s
    def aas(s, y, farge, bue=.05, f=3., fase=0., myk=.012): return s.form(lambda X, Y: Y - y - bue * np.sin(X * f + fase) - .3 * bue * np.sin(X * f * 2.7 + fase * 2), farge, myk)
    def gran(s, x, y, h, farge, sno=None, br=.30):
        def d(X, Y):
            v = (Y - y) / h; e = np.full(X.shape, 9.)
            for k in range(4): a, t = k * .21, .42 + k * .195; w = br * (1 - k * .2) * h; q = np.clip((v - a) / (t - a), 0, 1); e = np.minimum(e, np.maximum(np.abs(X - x) - w * (1 - q), np.maximum(a - v, v - t) * h))
            return e
        s.form(d, farge, .006)
        if sno: s.form(lambda X, Y: np.maximum(d(X, Y), -d(X + .012, Y - .03 * h * 4) - .0), sno, .006)
        return s
    def hus(s, x, y, b, h, farge, tak, lys='#ffb450', st=3., vind=((-.4, .45), (.4, .45))):
        s.form(lambda X, Y: np.maximum(np.abs(X - x) - b, np.maximum(y - Y, Y - y - h)), farge, .006).form(lambda X, Y: np.maximum((Y - y - h) - (b * 1.25 - np.abs(X - x)) * .95, y + h * .92 - Y), tak, .006)
        for u, v in vind: s.I = bl(s.I, lin(lys) * st, glatt(.008, -.004, np.maximum(np.abs(s.x - x - u * b), np.abs(s.y - y - v * h) * .85) - .17 * b)).astype(f4)
        return s
    def straaler(s, x, y, L, farge, lengde_=2.2):
        """Lysstråler fra (x, y): liste av (vinkel, bredde i grader, styrke)"""
        a = np.degrees(np.arctan2(s.y - y, s.x - x)); d = np.hypot(s.x - x, s.y - y)
        for v, b_, st in L: s.I += (np.exp(-((a - v) / b_) ** 2) * np.exp(-d / lengde_ * 1.4) * st)[..., None].astype(f4) * lin(farge).astype(f4)
        return s
    def fnugg(s, n, r=(.004, .014), st=.5, farge='#dfe8ff', omr=(-.75, .75, -.6, 1.), fro=6):
        g = np.random.default_rng(fro)
        for _ in range(n): R = r[0] + (r[1] - r[0]) * g.random() ** 2.5; s.glod(g.uniform(*omr[:2]), g.uniform(*omr[2:]), R, farge, st * g.uniform(.4, 1.))
        return s
    def demp(s, f): s.I = s.I * f(s.x, s.y)[..., None]; return s
def tone(x, metning=1.08):
    """Filmkurve med rike farger: litt per kanal (varme høylys) og litt på lysheten (farger som holder)"""
    k = lambda q: np.clip((q * (2.51 * q + .03)) / (q * (2.43 * q + .59) + .14), 0, 1); a = k(x); l = np.maximum(x @ np.array([.25, .65, .10]), 1e-5); b = x * (k(l) / l)[..., None]; y = .72 * a + .28 * np.clip(b, 0, 1); g = (y @ np.array([.25, .65, .10]))[..., None]; return np.clip(g + (y - g) * metning, 0, 1)
def srgb(x): return np.where(x < .0031308, x * 12.92, 1.055 * np.maximum(x, 1e-6) ** (1 / 2.4) - .055)
def gnist(I, x, y, r, farge=(1, .86, .55), st=1., v=0.):
    """Stjerneformet glimt i punktet (x, y) i piksler"""
    H, B = I.shape[:2]; R = int(r * 5) + 2; x0, x1, y0, y1 = max(0, int(x) - R), min(B, int(x) + R), max(0, int(y) - R), min(H, int(y) + R)
    if x1 <= x0 or y1 <= y0: return
    dx, dy = np.meshgrid(np.arange(x0, x1) + .5 - x, np.arange(y0, y1) + .5 - y); c, s = math.cos(v), math.sin(v); a, b = dx * c + dy * s, -dx * s + dy * c; w = max(.55, r * .055); L = np.exp(-(a * a + b * b) / (r * .22) ** 2) * 1.6 + np.exp(-(a / w) ** 2) * np.exp(-np.abs(b) / r) + np.exp(-(b / w) ** 2) * np.exp(-np.abs(a) / r * 1.25); I[y0:y1, x0:x1] += L[..., None] * np.asarray(farge) * st
def gullglimt(I, G, n, r, st=1., fro=3, avst=.05):
    """Finner de lyseste punktene i gullet og setter glimt der"""
    g = np.random.default_rng(fro); H, B = G.shape; L = uskarp((I @ np.array([.3, .6, .1])) * (G > .5), max(.8, H / 900)); T = []
    for k in np.argsort(-L.ravel())[:H * B // 30]:
        y, x = divmod(int(k), B)
        if L[y, x] < .05: break
        if all((x - a) ** 2 + (y - b_) ** 2 > (avst * H) ** 2 for a, b_ in T): T.append((x, y))
        if len(T) >= n: break
    for x, y in T: gnist(I, x + .5, y + .5, r * H * g.uniform(.55, 1.25), st=st * g.uniform(.6, 1.1), v=g.uniform(-.12, .12))
def fnugg(I, n=9, r=(.008, .022), st=.30, farge=(.85, .9, 1.), fro=9, fri=(-.55, .55, -.62, .8)):
    """Noen få store, uskarpe snøfnugg foran linsa, utenfor det frie feltet (x og y som i bakteppet)"""
    g = np.random.default_rng(fro); H, B = I.shape[:2]; X, Y = np.meshgrid((np.arange(B) + .5) / H * 2 - B / H, 1 - (np.arange(H) + .5) / H * 2)
    while n > 0:
        x, y = g.uniform(-.7, .7), g.uniform(-.95, .98)
        if fri[0] < x < fri[1] and fri[2] < y < fri[3]: continue
        R = 2 * g.uniform(*r); I = bl(I, np.asarray(farge) * .9, glatt(1.35, .35, np.hypot(X - x, (Y - y) * g.uniform(.85, 1.)) / R) * st * g.uniform(.5, 1.)); n -= 1
    return I.astype(f4)
def damp(I, steder, st=.30, farge=(1., .86, .70), hoy=1.0):
    """Damp som stiger og krøller seg fra (x, y) i bildet"""
    H, B = I.shape[:2]; X, Y = np.meshgrid((np.arange(B) + .5) / H * 2 - B / H, 1 - (np.arange(H) + .5) / H * 2); T = np.zeros((H, B))
    for k, (x0, y0) in enumerate(steder):
        v = np.clip((Y - y0) / hoy, 0, 1); q = np.stack([X * 2.2, Y * 1.1 - 3, 0 * X + k], -1); x = X - x0 - .16 * stoy(q, 1.6, 3 + k) * v - .05 * stoy(q, 4., 5 + k) * v; b = .05 + .17 * v; s = .5 + .5 * stoy(np.stack([x / b * 1.3, Y * 1.6 - x * 2, 0 * X + k * 3], -1), 1.7, 8); T += np.exp(-(x / b) ** 2) * glatt(0, .30, Y - y0) * (1 - v) ** 1.1 * (.25 + 1.0 * glatt(.35, .8, s))
    return I + (uskarp(T, H * .004) * st)[..., None] * np.asarray(farge)
def ferdig(navn, bilde, eks=1., bunn=('#120e2c', .8), sno=None, glod=(.10, .06, .05), vignett=.35, glimt=(0, .02), etter=None, myk=0., B=480, H=672, maks=34, metning=1.08, alfa=False):
    """Setter figuren på bakteppet, legger på glød, glimt og filmkurve, og skriver webp under grensen"""
    from PIL import Image
    im, G = bilde; h, b = im.shape[:2]; im = uskarp(im, myk * h) if myk else im; A = im[..., 3:]; I = np.maximum(im[..., :3], 0)  # myk: litt mykere bilde, så filen får plass med høyere kvalitet
    if alfa: I = I / np.maximum(A, .02)
    if etter: I = etter(I, G) if etter(I, G) is not None else I
    if glimt[0]: gullglimt(I, G, *glimt)
    I = I * eks; T = np.maximum(I - .75, 0); T = np.minimum(T, 6); I = I + sum(uskarp(T, h * s) * w for s, w in zip((.004, .014, .045), glod)) if any(glod) else I
    if not alfa and vignett: x, y = np.meshgrid(np.linspace(-1, 1, b), np.linspace(-1, 1, h)); I = I * (1 - vignett * glatt(.55, 1.5, np.hypot(x * .92, y)))[..., None]
    if not alfa and bunn: y = np.linspace(0, 1, h); I = bl(I, lin(bunn[0]) * .5, np.broadcast_to((bunn[1] * glatt(.70, .97, y))[:, None], (h, b)))
    if sno is not None: I = fnugg(I, **sno)
    J = srgb(tone(I, metning)); os.makedirs(TMP, exist_ok=True)
    if alfa: J = np.concatenate([J, A], -1)
    P = Image.fromarray((np.clip(J, 0, 1) * 255 + .5).astype(np.uint8)); P = P.resize((B, H), Image.LANCZOS) if (b, h) != (B, H) else P; P.save(os.path.join(TMP, f'{navn}{"-prov" if PROV else ""}.png'))
    if PROV or BIT: return
    ut_ = os.path.join(UT, f'kort-{navn}.webp')
    import io
    lag = lambda q: (lambda f_: (P.save(f_, 'WEBP', quality=q, method=6, alpha_quality=70), f_.getvalue())[1])(io.BytesIO()); lav, q = 50, 88; data = lag(q)
    if len(data) > maks * 1000:  # halver seg fram til den beste kvaliteten som får plass
        while q - lav > 2: m = (q + lav) // 2; d_ = lag(m); lav, q, data = (m, q, d_) if len(d_) <= maks * 1000 else (lav, m, data)
        q = lav; data = data if len(data) <= maks * 1000 else lag(lav)
    os.makedirs(UT, exist_ok=True); open(ut_ + '.ny', 'wb').write(data); os.replace(ut_ + '.ny', ut_)  # byttes i ett grep, så ingen leser en halv fil
    print(f'{ut_}: {os.path.getsize(ut_) / 1000:.1f} kB, kvalitet {q}')

# ---------------------------------------------------------------- kortene
def lyssett(varm='#ffcf9c', kald='#7f97ff', kant='#b98cff', opp='#2a2c66', ned='#141230', styrke=1., fyll=1., nokkel=1., bak=1., prikker=26):
    """Felles lys: varm nøkkel fra venstre, svakt fyll, kald kant bakfra til høyre og en farget kant bakfra til venstre"""
    rom(opp, ned, .38 * styrke, [((-1, -1, 1.1), .45, .7, varm, 7), ((1.2, -.5, .5), .22, .8, kald, 3.5), ((1.2, .7, .5), .25, .9, kald, 7), ((-1.2, .8, .5), .2, .9, kant, 6)], prikker)
    return [lampe((-3.4, -4.4, 4.6), (0, 0, 1.1), 520 * styrke * nokkel, varm, 1.5), lampe((4, -4.5, 1.2), (0, 0, 1), 45 * styrke * fyll, kald, 3), lampe((2.9, 4.0, 3.8), (0, 0, 1.1), 1150 * styrke * bak, kald, 1.2), lampe((-3.6, 3.4, 2.4), (0, 0, 1.1), 620 * styrke * bak, kant, 1.1)]
def fot(K, r, farge, stoff='filt', topp=None):
    K = kurve(np.concatenate([np.asarray(K, float), np.reshape(r, (-1, 1))], 1), 14); f = lambda P: slange(P, K[:, :3], K[:, 3]); F = Form(f, K[:, :3].min(0) - .25, K[:, :3].max(0) + .25, .012).vis('sko', S(stoff), farge, .5, .04); lo('sko', F, np.minimum(farge * 1.5, 1), 2600, .016, .0011); return F
def lem(navn, K, r, farge, stoff='filt', rynk=.012, fuzz=5000):
    """Arm eller bein i tykt stoff, med folder"""
    K = kurve(np.concatenate([np.asarray(K, float), np.reshape(r, (-1, 1))], 1), 16)
    def f(P): d, t = slange(P, K[:, :3], K[:, 3], True); return d + rynk * np.sin(t * 34 + 3 * stoy(P, 3)) * np.sin(t * math.pi) + .5 * rynk * stoy(P, 9)
    F = Form(f, K[:, :3].min(0) - K[:, 3].max() - .06, K[:, :3].max(0) + K[:, 3].max() + .06, .013).vis(navn, S(stoff), farge, .55, .05); lo(navn, F, np.minimum(np.asarray(farge) * 1.4, 1), fuzz, .02, .0011); return F

def belte(kropp, K, r, t0, dt, farge, tykk=.02, spenne=.075, vink=-90, stoff='lakk'):
    """Belte rundt en kropp med akse K, med gullspenne foran"""
    def f(P): d, t = slange(P, K, r, True); return np.maximum(np.abs(kropp(P) - tykk * .4) - tykk, np.abs(t - t0) * len(K) * lengde(np.diff(K, axis=0)).mean() - dt) - .004
    e = max(r) + .1; F = Form(f, K.min(0) - e, K.max(0) + e, .012).vis('belte', S(stoff), farge, .4, .04)
    if spenne: p = rundt(kropp, K, np.array([math.radians(vink)]), np.array([t0]))[0]; n = gradient(kropp, p[None].astype(f4))[0]; M = mot(n); g = lambda P: np.maximum(boks(P, p, (spenne * 1.15, spenne, .03), .02, M), -boks(P, p, (spenne * .68, spenne * .52, .2), .01, M)); Form(g, p - spenne * 1.8, p + spenne * 1.8, .007).vis('spenne', S('gull'), np.ones(3), 0)  # hel ramme uten torn, så spennen aldri ligner en bokstav
    return F
def kappe(T, r, farge, kant='#efe6d8', knapper=((-90, .62), (-90, .80)), knappfarge=None, soem=True, rynk=.02, stoff='klede', skala_=1.):
    """Nissekappe i tykk filt langs aksen T: folder, søm foran, knapper og ullkant nederst"""
    K = kurve(np.concatenate([np.asarray(T, float), np.reshape(r, (-1, 1))], 1), 22); A, r = K[:, :3], K[:, 3]
    def f(P): d, t = slange(P, A, r, True); q = P - A[0]; a = np.arctan2(q[:, 1], q[:, 0]); return np.maximum(d + rynk * np.sin(a * 9 + 2 * stoy(P, 2)) * glatt(.55, .0, t) + .010 * stoy(P, 5), (A[0] - P) @ norm(A[1] - A[0]) - r[0] * .35)
    F = Form(f, A.min(0) - r.max() - .08, A.max(0) + r.max() + .08, .015).vis('kappe', S(stoff), farge, .6, .07); lo('kappe', F, np.minimum(farge * 1.35, 1), 14000, .022, .0011); lys_ = np.minimum(farge * 2.2 + .05, 1)
    if soem: sting(f, rundt(f, A, np.full(9, math.radians(-84)), np.linspace(.12, .95, 9)), lys_, 14)
    for a, v in knapper or (): p = rundt(f, A, np.array([math.radians(a)]), np.array([v]))[0]; ball('knapp', p, (.042, .042, .018), 'gull' if knappfarge is None else 'lakk', knappfarge, mot(gradient(f, p[None].astype(f4))[0]), 24)
    if kant: k = lin(kant); n = norm(A[1] - A[0]); c = A[0] - n * r[0] * .30; g = lambda P: smultring(P, c.astype(f4), r[0] * .97, .065, mot(n)) + .02 * stoy(P, 9); e = r[0] + .2; Q = Form(g, c - e, c + e, .018).vis('kant', S('klede'), k * .85, .3); pels('kant-ull', Q, 9000, .075, .0026, k, sprik=.55, krus=.22, omg=1.2, klump=.55, klumper=300, k=6, maske=lambda P: P[:, 1] < c[1] + .15, tone=.05)
    return f, A, r
def fjaer(K, b, farge, spiss=None, n=130):
    """En fjær: skaft og hundrevis av tynne fibre som ligger tett til hver side"""
    Q = kurve(K, 60); T = norm(np.gradient(Q, axis=0)); ror('skaft', Q[::6], np.linspace(.008, .003, 10), 'lakk', lin('#efe2c4'), 8, 30); X = []; F = []; k = norm(KAM['p'] - ut(Q[30:31])[0]); farge = np.asarray(farge); spiss = farge * .5 if spiss is None else np.asarray(spiss)
    for s in (-1, 1):
        t = np.linspace(.10, .995, n * (1 if PROV else 3)); i = t * 59; P = np.stack([np.interp(i, np.arange(60), Q[:, j]) for j in range(3)], 1); t3 = np.stack([np.interp(i, np.arange(60), T[:, j]) for j in range(3)], 1); side = norm(np.cross(t3, k)) * s; w = b * np.sin(np.pi * np.clip(t, 0, 1) ** .75) ** .6 * (1 + .06 * rng.normal(size=len(t))); w = w * np.where((np.sin(t * 47 + s) > .93), .55, 1.)
        u = np.linspace(0, 1, 5)[None, :, None]; X.append(P[:, None] + side[:, None] * w[:, None, None] * u + t3[:, None] * w[:, None, None] * (1.05 * u ** 1.5) + k * (.12 * b * np.sin(u * 2.2))); F.append(bl(farge, spiss, glatt(.55, .95, t)) * (1 + .12 * rng.normal(size=(len(t), 1))))
    return straa('fjær', np.concatenate(X), .0032 * (1.8 if PROV else 1), S('ull'), np.clip(np.concatenate(F), 0, 1))
def stripete(navn, K, r, a, c, tetthet=7., vri=1., m=90, n=28, ru=.18):
    """Sukkerstang eller sugerør: skrå striper i a og c rundt et rør. tetthet er striper per enhet."""
    k = ('sukker', tuple(np.round(a, 3)), tuple(np.round(c, 3)), tetthet, vri)
    if k not in STOFF:
        q = Noder('sukker'); x = q('SeparateXYZ', i0=q.attr('lok', True)); f = q.regn('FRACT', q.regn('MULTIPLY_ADD', x.outputs[0], tetthet, q.regn('MULTIPLY', x.outputs[1], vri))); w = q.rampe(f, [(0, c), (.03, a), (.47, a), (.50, c), (1, c)]); STOFF[k] = q.ferdig(q('BsdfPrincipled', Base_Color=w.outputs[0], Roughness=ru, Coat_Weight=.6, Coat_Roughness=.05, Subsurface_Weight=.15, Subsurface_Radius=(1, .4, .3), Subsurface_Scale=.03))
    LAG[k] = lambda: STOFF[k]; return ror(navn, K, r, k, None, n, m, True)

def _papir(slag='prikk', f=5., ru=.32, coat=.5):
    """Gavepapir: mønsteret regnes ut på hver side av esken. 'lok' er stedet i eskens mål, 'nor' normalen, 'to' den andre fargen."""
    def lag():
        n = Noder('papir'); p = n('SeparateXYZ', i0=n.attr('lok', True)); q = n('SeparateXYZ', i0=n('VectorMath', dict(operation='ABSOLUTE'), i0=n.attr('nor', True))); m = lambda op, a, b=0., c=0.: n.regn(op, a, b, c); X, Y, Z = p.outputs; nx, ny, nz = q.outputs
        sx = m('GREATER_THAN', nx, m('MAXIMUM', ny, nz)); sz = m('GREATER_THAN', nz, m('MAXIMUM', nx, ny)); u = m('ADD', m('MULTIPLY', X, m('SUBTRACT', 1., sx)), m('MULTIPLY', Y, sx)); v = m('ADD', m('MULTIPLY', Z, m('SUBTRACT', 1., sz)), m('MULTIPLY', Y, sz)); u, v = m('MULTIPLY', u, f), m('MULTIPLY', v, f)
        if slag == 'prikk': k = m('FLOOR', v); a = m('SUBTRACT', m('FRACT', m('MULTIPLY_ADD', k, .5, u)), .5); b_ = m('SUBTRACT', m('FRACT', v), .5); d = m('SQRT', m('ADD', m('MULTIPLY', a, a), m('MULTIPLY', b_, b_))); w = n('MapRange', i0=d, i1=.27, i2=.23).outputs[0]
        elif slag == 'stripe': w = n('MapRange', i0=m('ABSOLUTE', m('SUBTRACT', m('FRACT', m('ADD', u, m('MULTIPLY', v, .0))), .5)), i1=.27, i2=.23).outputs[0]
        elif slag == 'skraa': w = n('MapRange', i0=m('ABSOLUTE', m('SUBTRACT', m('FRACT', m('ADD', u, v)), .5)), i1=.27, i2=.23).outputs[0]
        else: w = m('MULTIPLY', m('ADD', m('GREATER_THAN', m('FRACT', u), .5), m('GREATER_THAN', m('FRACT', v), .5)), .5)
        c = n('Mix', dict(data_type='RGBA'), i0=w, i6=n.attr('Col'), i7=n.attr('to')); return n.ferdig(n('BsdfPrincipled', Base_Color=c.outputs[2], Roughness=ru, Coat_Weight=coat, Coat_Roughness=.12, Sheen_Weight=.15))
    return lag
def _silke(): n = Noder('silke'); c = n.attr('Col'); return n.ferdig(n('BsdfPrincipled', Base_Color=c, Roughness=.32, Specular_IOR_Level=.7, Sheen_Weight=.6, Sheen_Roughness=.3, Anisotropic=.5, Coat_Weight=.2, Coat_Roughness=.2))
LAG['silke'] = _silke
def sloyfe(p, n, s, farge, stoff='silke', vri=0., haler=((-28, 1.0), (24, .9)), loekker=((0, 1.), (180, 1.)), tykk=.012, fuzz=0, opp=None):
    """Rosett: løkker og haler av bredt bånd, med rynker inn mot knuten. n er retningen den stikker ut."""
    p = np.asarray(p, float); M = mot(n) if opp is None else np.stack([np.cross(norm(np.asarray(opp, float)), norm(np.asarray(n, float))), norm(np.asarray(opp, float)), norm(np.asarray(n, float))], 1); M = M @ rot(z=vri); farge = np.asarray(farge); nu, nv = 44, 13; v = np.linspace(-1, 1, nv)
    def baand(P2, bredde, snu, lag_=0.):
        Q = kurve(P2, nu); t = np.linspace(0, 1, nu); T = norm(np.gradient(Q, axis=0)); S2 = np.array([0, 1., 0]); N2 = norm(np.cross(T, S2)); w = bredde(t); V = Q[:, None] + S2 * (v[None] * w[:, None])[..., None] + N2[:, None] * ((.10 * np.cos(v * 7.5)[None] * np.exp(-np.minimum(t, snu - t if snu else 9) / .16)[:, None] - .05 * v[None] ** 2) * .9)[..., None]; V = V @ rot(z=lag_).T
        U = V.reshape(-1, 3); a = np.gradient(V, axis=0); b_ = np.gradient(V, axis=1); Nn = norm(np.cross(a, b_)).reshape(-1, 3); i = np.arange((nu - 1) * nv).reshape(nu - 1, nv)[:, :-1].ravel(); F = np.stack([i, i + 1, i + nv + 1, i + nv], 1); k = len(U); rand = np.concatenate([np.stack([np.arange(nu - 1) * nv + e, (np.arange(nu - 1) + 1) * nv + e], 1) for e in (0, nv - 1)] + [np.stack([np.arange(nv - 1) + e, np.arange(nv - 1) + e + 1], 1) for e in (0, (nu - 1) * nv)]); G = np.stack([rand[:, 0], rand[:, 1], rand[:, 1] + k, rand[:, 0] + k], 1)
        W = np.concatenate([U + Nn * tykk / s / 2, U - Nn * tykk / s / 2]); W = (W * s) @ M.T + p; FF = np.concatenate([F, F[:, ::-1] + k, G]); mesh('sløyfe', W, FF, S(stoff), farge * (1 - .25 * np.exp(-np.concatenate([np.repeat(t, nv)] * 2) / .10))[:, None])
        if fuzz: O = Form.__new__(Form); O.V, O.F, O.N = W, FF, normaler(W, FF); lo('sløyfe', O, np.minimum(farge * 1.3, 1), fuzz, .022, .0011)
    for v0, k in loekker: baand([(0, 0, .02), (.30 * k, 0, .30), (.72 * k, 0, .50), (1.02 * k, 0, .30), (.84 * k, 0, .02), (.36 * k, 0, -.04), (0, 0, .02)], lambda t: .10 + .24 * np.sin(np.pi * np.clip(t, 0, 1)) ** .7, 1, v0)
    for v0, k in haler: baand([(0, 0, .04), (.28 * k, 0, .10), (.62 * k, 0, -.02), (1.0 * k, 0, .06), (1.30 * k, 0, -.04)], lambda t: .10 + .15 * t ** .6, 0, v0 - 90 if opp is not None else v0 + 90)
    Form(lambda P: egg(P, p + M[:, 2] * s * .10, (s * .17, s * .15, s * .13), M) + .006 * np.sin(((P - p) @ M)[:, 0] / s * 40), p - s * .4, p + s * .4, s * .022).vis('knute', S(stoff), farge, .4, s * .05)
def gave(p, st, R, farge, to, baand, slag='prikk', f=5., sl=1., bredde=.13, blank=None):
    """Innpakket gave med avrundede kanter, silkebånd i kryss og rosett på toppen"""
    p, st, R = np.asarray(p, f4), np.asarray(st, f4) / 2, np.eye(3, dtype=f4) if R is None else R; k = ('papir', slag, f, blank)
    LAG.setdefault(k, _papir(slag, f, *(blank or (.32, .5)))); g = lambda P: boks(P, p, st, .03, R) - .006 * (1 - np.max(np.abs((P - p) @ R) / st, 1)); e = lengde(st) + .03; F = Form(g, p - e, p + e, max(.014, float(st.max()) / 34), 1.2); o = mesh('gave', F.V, F.F, S(k), np.asarray(farge), lok=(F.V - p) @ R + st, nor=F.N @ R, to=np.broadcast_to(to, F.V.shape)); b_ = bredde * float(st.min())
    def baand_(P): q = np.abs((P - p) @ R); return np.maximum(np.abs(g(P) - .006) - .007, np.minimum(np.maximum(q[:, 0] - b_, 0 * q[:, 0] - 1), q[:, 1] - b_ if st[1] > st[2] * .2 else q[:, 1] - b_)) - .002
    Form(baand_, p - e, p + e, max(.011, float(st.max()) / 42), 1.2).vis('bånd', S('silke'), np.asarray(baand), 0)
    if sl: sloyfe(p + R[:, 2] * st[2], R[:, 2], sl * float(st[:2].mean()) * .62, baand, vri=math.degrees(math.atan2(R[1, 0], R[0, 0])) * 0 + 20, loekker=((0, 1.), (180, 1.), (75, .8), (255, .8)))
    return o
def tann(p, d, l, r, farge='#fff4dc'): d = norm(np.asarray(d, float)); return ror('tann', [np.asarray(p), np.asarray(p) + d * l * .5, np.asarray(p) + d * l], (r, r * .85, r * .15), 'lakk', lin(farge), 14, 12)

def _glass(farge=(.93, .98, 1.), styrke=1., grunn=.03):
    """Tynt, klart glass: gjennomsiktig rett på, blankt langs kanten. Ingen brytning, så det blir uten støy."""
    def lag():
        n = Noder('glass'); w = n('LayerWeight', i0=.32); k = n.regn('MULTIPLY_ADD', n.regn('POWER', w.outputs['Facing'], 2.2), .62 * styrke, grunn); e = n('TexEnvironment', dict(image=studio()), Vector=n('TexCoord').outputs['Reflection'])
        g = n('AddShader', i0=n('BsdfAnisotropic', Color=(1, 1, 1), Roughness=.03), i1=n('Emission', Color=e.outputs[0], Strength=.35)); return n.ferdig(n('MixShader', i0=k, i1=n('BsdfTransparent', Color=farge), i2=g))
    return lag
LAG['glass'] = _glass()
def drei(navn, profil, stoff, farge=None, n=96, p=(0, 0, 0), R=None, m=None):
    """Dreid form: profilen er (radius, høyde) nedenfra og opp"""
    Q = np.asarray(profil, float); Q = kurve(Q, m) if m else Q; a = np.arange(n) / n * math.tau; V = np.stack([Q[:, None, 0] * np.cos(a), Q[:, None, 0] * np.sin(a), np.repeat(Q[:, None, 1], n, 1)], -1).reshape(-1, 3); i = np.arange((len(Q) - 1) * n).reshape(-1, n); j = np.roll(i, -1, 1); V = V if R is None else V @ np.asarray(R).T; return mesh(navn, V + np.asarray(p), np.stack([i, j, j + n, i + n], -1).reshape(-1, 4), S(stoff) if isinstance(stoff, str) or isinstance(stoff, tuple) else stoff, farge if farge is not None else np.ones(3))
def myntkrukke(c, R, H, topp=.86, r=.10, n=150):
    """Glasskrukke full av mynter: rader av mynter inntil glasset og en haug øverst"""
    x0, y0, z0 = c; k = R - .055
    for z in np.arange(z0 + .07, z0 + H * topp - .04, r * .86):
        m = int(math.tau * k / (r * 1.45)); a0 = rng.uniform(0, 6)
        for a in range(m):
            v = a0 + a / m * math.tau
            if math.sin(v) > .35: continue
            d = np.array([math.cos(v), math.sin(v), 0]); mynt((x0 + d[0] * (k - .02 - rng.random() * .05), y0 + d[1] * (k - .02 - rng.random() * .05), z + rng.normal() * .015), norm(d + rng.normal(size=3) * [.28, .28, .50]), r * .96, rng.uniform(0, 360))
    zt = z0 + H * topp; mynthaug(lambda x, y: zt + .10 * (1 - ((x - x0) ** 2 + (y - y0) ** 2) / k ** 2) if (x - x0) ** 2 + (y - y0) ** 2 < (k - .05) ** 2 else float('nan'), 34, r * .98, (x0 - k, x0 + k, y0 - k, y0 + k), .3)
    drei('krukke', [(0, z0), (R * .80, z0), (R * .93, z0 + .012), (R, z0 + .07), (R, z0 + H * .5), (R, z0 + H * .84), (R * .97, z0 + H * .92), (R * .87, z0 + H * .97), (R * .85, z0 + H * 1.02), (R * .85, z0 + H * 1.05)], 'glass', p=(x0, y0, 0), m=70); ror('leppe', [(x0 + R * .87 * math.cos(a), y0 + R * .87 * math.sin(a), z0 + H * 1.055) for a in np.linspace(0, math.tau, 40)], .022, 'glasskant', None, 12, 90); ror('bunn', [(x0 + R * .92 * math.cos(a), y0 + R * .92 * math.sin(a), z0 + .03) for a in np.linspace(0, math.tau, 40)], .022, 'glasskant', None, 12, 90)
LAG['glasskant'] = _glass((.80, .95, .98), 1.5, .22)
def sugeroer(K, r, a, tetthet=6., vri=1., m=160):
    """Klart sugerør med røde skråstriper, så man ser hva som er på vei opp"""
    if 'sugerør' not in LAG:
        def lag():
            n = Noder('sugerør'); x = n('SeparateXYZ', i0=n.attr('lok', True)); f = n.regn('FRACT', n.regn('MULTIPLY_ADD', x.outputs[0], tetthet, n.regn('MULTIPLY', x.outputs[1], vri))); w = n.rampe(f, [(0, 0.), (.03, 1.), (.43, 1.), (.46, 0.), (1, 0.)]); kant = n('LayerWeight', i0=.4); e = n('TexEnvironment', dict(image=studio()), Vector=n('TexCoord').outputs['Reflection'])
            klar = n('MixShader', i0=n.regn('MULTIPLY_ADD', kant.outputs['Facing'], .55, .13), i1=n('BsdfTransparent', Color=(1, 1, 1)), i2=n('AddShader', i0=n('BsdfPrincipled', Base_Color=(.95, .93, .90), Roughness=.15), i1=n('Emission', Color=e.outputs[0], Strength=.10))); return n.ferdig(n('MixShader', i0=w.outputs[0], i1=klar, i2=n('BsdfPrincipled', Base_Color=a, Roughness=.16, Coat_Weight=.7, Coat_Roughness=.04)))
        LAG['sugerør'] = lag
    return ror('sugerør', K, r, 'sugerør', None, 28, m, True, False)

def kull(p, r, fro=1, glo=0.):
    """En kantete kullbit"""
    g = np.random.default_rng(fro); p = np.asarray(p, f4); N = norm(g.normal(size=(18, 3))).astype(f4); D_ = g.uniform(.72, 1., 18)
    def f(P): q = (P - p) / r; return (np.max(q @ N.T - D_, 1) + .05 * stoy(q, 2.4, fro) + .02 * stoy(q, 6., fro)) * r
    return Form(f, p - r * 1.45, p + r * 1.45, r * .05).vis('kull', S('kull'), lin('#1a171c'), .4, r * .2)
LAG['kull'] = lambda: (lambda n: n.ferdig(n('BsdfPrincipled', Base_Color=n.attr('Col'), Roughness=.34, Specular_IOR_Level=.8, Coat_Weight=.4, Coat_Roughness=.2, Normal=n('Bump', Strength=.5, Distance=.02, Height=n('TexNoise', Vector=n('NewGeometry').outputs['Position'], Scale=60., Detail=4.).outputs[0]))))(Noder('kull'))
LAG['messing'] = _gull(.30, .25, (.86, .42, .10), .34)

# ---- den store gullmynten: nissefjes på den ene siden, kull på den andre
def _kul(x, y, cx, cy, rx, ry, h, v=0.): c, s = math.cos(v), math.sin(v); a, b = ((x - cx) * c + (y - cy) * s) / rx, (-(x - cx) * s + (y - cy) * c) / ry; return h * np.sqrt(np.clip(1 - a * a - b * b, 0, 1))
def _strek(x, y, K, r, h, medt=False):
    """Et rundt drag langs punktene K. Regner bare ut i ruta der draget ligger. medt gir også avstanden (1 i kanten) og stedet langs draget."""
    K = kurve(np.concatenate([np.asarray(K, float), np.reshape(np.broadcast_to(r, len(K)), (-1, 1))], 1), 24); m = K[:, 2].max(); a, b = (np.flatnonzero((q > K[:, k].min() - m) & (q < K[:, k].max() + m)) for k, q in ((0, x[:, 0]), (1, y[0]))); H, D_, T_ = np.zeros(x.shape, f4), np.full(x.shape, 9., f4), np.zeros(x.shape, f4)
    if len(a) and len(b):
        u_ = (slice(a[0], a[-1] + 1), slice(b[0], b[-1] + 1)); P = np.stack([x[u_].ravel(), y[u_].ravel()], 1).astype(f4); best = np.full(len(P), 9., f4); T = np.zeros(len(P), f4)
        for i in range(23): a, b = K[i], K[i + 1]; ba = (b - a)[:2]; q = P - a[:2].astype(f4); u = np.clip(q @ ba.astype(f4) / max(1e-9, ba @ ba), 0, 1); d = np.hypot(q[:, 0] - u * ba[0], q[:, 1] - u * ba[1]) / (a[2] + (b[2] - a[2]) * u); n = d < best; best[n] = d[n]; T[n] = (i + u[n]) / 23
        s = x[u_].shape; H[u_] = (h * np.sqrt(np.clip(1 - best ** 2, 0, 1))).reshape(s); D_[u_] = best.reshape(s); T_[u_] = T.reshape(s)
    return (H, D_, T_) if medt else H
def relieff_kron(x, y):
    """Høyden til nissefjeset: lue med ullkant og dusk, buskete bryn, store øyne, nese, bart og skjegg i lokker"""
    mx = np.maximum; ax = np.abs(x); H = np.zeros_like(x)
    def lokk(K, r, h, riller=3.): b, d, t = _strek(x, y, K, r, h, True); return b * (1 + .13 * np.cos(d * riller * 3.1))
    for lag_, n, L_, h, r0 in ((0, 11, .665, .080, .085), (1, 8, .50, .118, .080), (2, 5, .335, .145, .070)):
        for k in range(n):
            a = (k - (n - 1) / 2) / (n - 1) * (2.75 - .45 * lag_); l_ = L_ * (1 - .16 * abs(a)) * (1 + .05 * math.cos(k * 2.6)); s, c = math.sin(a), math.cos(a); w = .040 * (1 if (k + lag_) % 2 else -1); H = mx(H, lokk([(s * .16, -.06 - c * .10), (s * l_ * .5 + c * w, -.04 - c * l_ * .5), (s * l_ * .82 - c * w, -.04 - c * l_ * .80), (s * l_ + c * w * .3, -.04 - c * l_ * 1.02)], (r0, r0 * 1.12, r0 * .72, .010), h + .004 * (k % 3)))
    H = mx(H, _kul(x, y, 0, .07, .40, .31, .135) * (y > -.15))
    for s in (-1, 1):
        H = mx(H, _kul(x, y, s * .475, .075, .145, .095, .085, s * .45) - .040 * glatt(1.05, .8, np.hypot((x - s * .47) / .075, (y - .070) / .045)))
        H = mx(H, _kul(x, y, s * .325, -.050, .115, .100, .175)); o = np.hypot((x - s * .165) / .128, (y - .070) / .142); H = np.where(o < 1.14, .098 + .010 * glatt(1.14, 1.05, o), H); H = np.where(o < 1., .108 + .070 * np.sqrt(np.clip(1 - o ** 2, 0, 1)), H); p = np.hypot(x - s * .165 + s * .022, y - .060) / .066; H = H - .034 * glatt(1.08, .9, p) + .030 * glatt(1.1, .6, np.hypot(x - s * .165 + s * .022 + .024, y - .085) / .024)
        H = mx(H, lokk([(s * .045, .215), (s * .17, .262), (s * .33, .190)], (.036, .052, .014), .205, 2.)); H = mx(H, lokk([(s * .015, -.150), (s * .15, -.205), (s * .31, -.165), (s * .42, -.055)], (.062, .092, .070, .010), .215))
    H = mx(H, _kul(x, y, 0, -.065, .112, .104, .265)); m = _kul(x, y, 0, -.300, .085, .042, .060); H = np.where((m > 0) & (y < -.262), H - m * 1.2, H)
    b, d, t = _strek(x, y, [(-.03, .33), (-.04, .47), (.04, .61), (.21, .70), (.40, .655), (.535, .52)], (.415, .33, .245, .165, .105, .06), .135, True); H = mx(H, (b + .013 * np.sin(t * 30 + 2.2 * x / .3) * glatt(.30, .62, t) * (b > .02)) * (y > .27))
    def ull_(cx, cy, r, h): return _kul(x, y, cx, cy, r, r, h)
    g = np.random.default_rng(2); K = kurve([(-.455, .245), (-.24, .325), (0, .350), (.24, .325), (.455, .245)], 17)
    for q in range(17):
        for w in (-1, 0, 1): H = mx(H, ull_(K[q, 0] + g.normal() * .010 + .012 * w, K[q, 1] + w * .052 + g.normal() * .008, .046 + .006 * g.random(), .165 + .035 * (w == 0) + g.random() * .012))
    for q in range(22): a, r = q * 2.39996, .098 * math.sqrt(q / 21); H = mx(H, ull_(.555 + r * math.cos(a), .435 + r * math.sin(a), .042, .20 - 5.5 * r * r))
    return H, np.zeros_like(x)
def relieff_kull(x, y):
    """En kantete kullkump midt på mynten, med sprekker som en stjerne helt ut til kanten. Gir høyde og hvor det er kull."""
    g = np.random.default_rng(23); H = np.full(x.shape, 9.); y_ = y + .015
    for tilt, antall, off, sprik in ((0., 1, .285, .10), (17., 5, .315, .35), (34., 7, .385, .30), (52., 9, .455, .26), (74., 10, .505, .20)):
        for k in range(antall): v = (k + g.uniform(-sprik, sprik)) / antall * math.tau + tilt; t = math.radians(tilt * g.uniform(.86, 1.12) + (6 if antall == 1 else 0)); H = np.minimum(H, (off * g.uniform(.86, 1.07) - math.sin(t) * (x * math.cos(v) + y_ * math.sin(v))) / math.cos(t))
    P = np.stack([x, y, 0 * x], -1); kull_ = glatt(.0, .012, H); H = np.clip(H, 0, 9) * .92 + kull_ * (.0025 * stoy(P, 30, 3) + .010 * stoy(P, 7, 5)); sp = np.zeros_like(x)
    for i in range(9):
        v = (i + g.uniform(-.13, .13)) / 9 * math.tau + .35; n = 7; R = np.linspace(.40, .985, n); V = v + np.array([0, 1, -1, 1, -1, 1, 0]) * g.uniform(.035, .075) * g.choice([-1, 1]); sp = np.maximum(sp, _strek(x, y, np.stack([R * np.cos(V), R * np.sin(V)], 1), np.linspace(.050, .016, n) * g.uniform(.85, 1.2), 1.))
        for q in (2, 4): e = V[q] + g.choice([-1, 1]) * g.uniform(.14, .22); R2 = R[q] + g.uniform(.10, .17); sp = np.maximum(sp, _strek(x, y, [(R[q] * math.cos(V[q]), R[q] * math.sin(V[q])), ((R[q] + R2) / 2 * math.cos(e * .6 + V[q] * .4), (R[q] + R2) / 2 * math.sin(e * .6 + V[q] * .4)), (R2 * math.cos(e), R2 * math.sin(e))], (.020, .014, .005), 1.))
    return np.where(kull_ > .02, H, -.075 * sp), np.where(kull_ > .02, kull_, -sp)
def stormynt(slag, p, R, r, perler=56, glo=.42, skaal=.13):
    """Den store mynten. Siden vender langs z-aksen til R, y er opp. Begge sidene er modellert, så mynten kan snurre."""
    nr, na = (130, 480) if PROV else (260, 960); N = 420 if PROV else 900; rad = np.concatenate([np.linspace(.004, .845, nr), [.853, .860, .868, .880, .895, .915, .935, .955, .970, .982, .992, 1.0]]); a = np.arange(na) / na * math.tau; tk = .085; G, V, F, K_, M_ = [], [], [], [], []; n0 = 0; gull = np.array([1., .50, .10]); q = (np.arange(N) + .5) / N * 2.1 - 1.05; gx, gy = np.meshgrid(q, q, indexing='ij'); gr = np.hypot(gx, gy); ga = np.arctan2(gy, gx)
    def proev(B, x, y): u, v = (np.clip((k + 1.05) / 2.1 * N - .5, 0, N - 1.001) for k in (x, y)); i, j = u.astype(int), v.astype(int); u, v = u - i, v - j; return (B[i, j] * (1 - u) + B[i + 1, j] * u) * (1 - v) + (B[i, j + 1] * (1 - u) + B[i + 1, j + 1] * u) * v
    for s, sl in ((1, slag), (-1, 'kull' if slag == 'kron' else 'kron')):
        H, kul_ = (relieff_kron if sl == 'kron' else relieff_kull)(gx, gy); vp = (ga * perler / math.tau) % 1 - .5; per = np.sqrt(np.clip(1 - ((gr - .795) / .025) ** 2 - (vp / .40) ** 2, 0, 1)) * .045; per = per * (kul_ > -.05) if sl == 'kull' else per
        H = np.where(H > per, H, per) if sl == 'kron' else np.where((kul_ == 0) & (per > 0), per, H); kant = .080 * glatt(.853, .880, gr) - .012 * glatt(.905, .925, gr) * glatt(.965, .945, gr) - .030 * glatt(.972, 1.0, gr) ** 1.5; felt = glatt(.030, .004, H) * (H > -.004) * glatt(.850, .835, gr); H = np.where(gr > .84, np.where(H < 0, H * 1.35, H * glatt(.86, .845, gr)) + kant, H) + skaal * np.minimum(gr, .845) ** 2 - min(skaal, 0) * .714  # feltet er skålet (eller hvelvet), så speilbildet glir fra mørkt til lyst
        hul = sum(np.clip((uskarp(H, N * w) - H) / d, -.6, 1) * v for w, d, v in ((.006, .012, .55), (.018, .035, .60))); C = gull * np.clip(1 - .92 * np.clip(hul, 0, 1) + .22 * np.clip(-hul, 0, 1), .06, 1.25)[..., None]; C = C * (1 - felt[..., None] * ([.55, .69, .82] if sl == 'kron' else [.12, .20, .32])); kl = np.clip(kul_, 0, 1); C = C * (1 - kl)[..., None] + np.array([.017, .016, .020]) * ((1 + 1.6 * np.clip(-hul, 0, 1)) * kl)[..., None]; C = C * (1 - .93 * np.clip(-kul_ * 1.4, 0, 1))[..., None]
        x, y = rad[:, None] * np.cos(a), rad[:, None] * np.sin(a); V.append(np.stack([x if s > 0 else -x, y, s * (tk - .03 + proev(H, x, y))], -1).reshape(-1, 3)); K_.append(np.stack([proev(C[..., k], x, y) for k in range(3)], -1).reshape(-1, 3)); me = 1 - np.clip(proev(kl - np.clip(kul_, -1, 0) * .8, x, y), 0, 1).ravel(); M_.append(np.stack([me, glo * me, me], 1)); m = len(rad); i = np.arange((m - 1) * na).reshape(m - 1, na); j = np.roll(i, -1, 1); F.append(np.stack([i, i + na, j + na, j], -1).reshape(-1, 4) + n0); n0 += m * na
    ri = np.stack([np.cos(a), np.sin(a)], 1) * (1 - .011 * (np.sin(a * 80) > 0))[:, None]; V.append(np.concatenate([np.concatenate([ri, np.full((na, 1), z)], 1) for z in (tk * .72, 0, -tk * .72)])); K_.append(np.tile(gull * .9, (3 * na, 1))); M_.append(np.tile([1., glo, 1.], (3 * na, 1))); topp = np.arange(na) + (len(rad) - 1) * na; bunn_ = topp + len(rad) * na; V = np.concatenate(V); idx = np.argsort(np.arctan2(V[bunn_, 1], V[bunn_, 0]) % math.tau); i = np.arange(na); j = np.roll(i, -1); bi = bunn_[idx]
    F += [np.stack([topp[i], n0 + i, n0 + j, topp[j]], 1), np.stack([n0 + i, n0 + na + i, n0 + na + j, n0 + j], 1), np.stack([n0 + na + i, n0 + 2 * na + i, n0 + 2 * na + j, n0 + na + j], 1), np.stack([n0 + 2 * na + i, bi[i], bi[j], n0 + 2 * na + j], 1)]
    return mesh('stormynt', V * r @ np.asarray(R).T + np.asarray(p), np.concatenate(F), S('myntgull'), np.concatenate(K_), met=np.concatenate(M_))
LAG['glo'] = _lys(5); LAG['svisj'] = _lys(1.8); LAG['skjerm'] = _lys(2.2)
LAG['vind'] = lambda: (lambda n: n.ferdig(n('MixShader', i0=.30, i1=n('BsdfTransparent', Color=(1, 1, 1)), i2=n('Emission', Color=n.attr('Col'), Strength=.9))))(Noder('vind'))
def _glogg(klar=.0):
    """Varm rød gløgg som lyser innenfra: dyp rød langs kanten, ravgul der lyset går tvers gjennom"""
    def lag():
        n = Noder('glogg'); w = n('LayerWeight', i0=.35).outputs['Facing']; g = n('TexNoise', Vector=n('NewGeometry').outputs['Position'], Scale=5., Detail=2.); f = n.regn('ADD', w, n.regn('MULTIPLY_ADD', g.outputs[0], .4, -.2)); c = n.rampe(f, [(0, (.52, .013, .014)), (.35, (.27, .005, .011)), (.8, (.085, .002, .008)), (1, (.03, .001, .004))]); return n.ferdig(n('BsdfPrincipled', Base_Color=c.outputs[0], Roughness=.06, Coat_Weight=1., Coat_Roughness=.02, Emission_Color=c.outputs[0], Emission_Strength=.52 + klar))
    return lag
LAG['glogg'] = _glogg(); LAG['gloggsprut'] = _glogg(.25)
LAG['frukt'] = lambda: (lambda n: n.ferdig(n('BsdfPrincipled', Base_Color=n.attr('Col'), Roughness=.22, Coat_Weight=.5, Coat_Roughness=.08, Subsurface_Weight=.35, Subsurface_Radius=(1., .5, .1), Subsurface_Scale=.05, Emission_Color=n.attr('Col'), Emission_Strength=.05)))(Noder('frukt'))
def _hamret():
    n = Noder('hamret'); g = n('TexCoord').outputs['Object']; v = n('TexVoronoi', dict(feature='SMOOTH_F1'), Vector=g, Scale=13., Smoothness=.55); h = n('Bump', Strength=.55, Distance=.030, Height=n.regn('MULTIPLY', v.outputs['Distance'], 1.)); a = n('TexNoise', Vector=g, Scale=5., Detail=4.); e = n('TexEnvironment', dict(image=studio()), Vector=n('TexCoord').outputs['Reflection']); f = n.rampe(a.outputs[0], [(.35, (.36, .125, .028)), (.65, (.66, .28, .070))]); c = n('Mix', dict(data_type='RGBA', blend_type='MULTIPLY'), i0=1., i6=e.outputs[0], i7=f.outputs[0]); return n.ferdig(n('BsdfPrincipled', Base_Color=f.outputs[0], Metallic=1., Roughness=.24, Normal=h, Emission_Color=c.outputs[2], Emission_Strength=.16), 1)
def _lodd(matt=0.):
    n = Noder('lodd'); m = n('SeparateXYZ', i0=n.attr('met', True)).outputs[0]; c = n.attr('Col'); me = n('MapRange', i0=m, i1=.2, i2=.8).outputs[0]; so = n('MapRange', i0=m, i1=1.3, i2=1.7).outputs[0]; e = n('TexEnvironment', dict(image=studio()), Vector=n('TexCoord').outputs['Reflection']); k = n('Mix', dict(data_type='RGBA', blend_type='MULTIPLY'), i0=1., i6=e.outputs[0], i7=c); b = n('TexNoise', Vector=n('TexCoord').outputs['Object'], Scale=90., Detail=3.); return n.ferdig(n('BsdfPrincipled', Base_Color=c, Metallic=me, Roughness=n.regn('ADD', n.regn('MULTIPLY_ADD', so, .22, .24), n.regn('MULTIPLY', n.regn('SUBTRACT', 1., me), matt)), Coat_Weight=n.regn('MULTIPLY', me, .3) if matt else .3, Specular_IOR_Level=n.regn('MULTIPLY_ADD', me, .28, .22) if matt else .5, Coat_Roughness=.1, Normal=n('Bump', Strength=.10, Distance=.01, Height=b.outputs[0]), Emission_Color=k.outputs[2], Emission_Strength=n.regn('MULTIPLY', me, n('SeparateXYZ', i0=n.attr('met', True)).outputs[1])), 1)
LAG['spon'] = _gull(.2, .2, (.80, .82, .90), .9); LAG['hamret'], LAG['lodd'], LAG['myntgull'], LAG['solv'] = _hamret, _lodd, lambda: _lodd(.20), _gull(.24, .2, (.74, .76, .82), .42)

def tyv():
    kamera((.5, -6, 1.3), (.03, 0, 1.03), 3.42, 24, .12, (-.25, -.5, 1.4)); lyssett(kald='#86a4ff', kant='#a777ff', opp='#2b2a78', ned='#15103a')
    # kropp og genser
    T = kurve([(.14, .02, .46), (.08, .0, .70), (-.02, -.03, .95), (-.14, -.08, 1.24)], 20); tr = np.interp(np.linspace(0, 1, 20), [0, .25, .6, 1], [.33, .37, .33, .22]); kropp = lambda P: slange(P, T, tr); mork, lys_ = lin('#1c1b3a'), lin('#f0e4cc'); striper = lambda i, j: np.where(((j // 2) % 2 == 0)[:, None], mork, lys_)
    Form(kropp, (-.6, -.55, .0), (.7, .55, 1.6), .015).vis('kropp', S('klede'), mork * .5, .3); strikk('genser', kropp, T, 34, 15, striper, .8)
    lo('genser', Form(lambda P: kropp(P) - .02, (-.6, -.55, .0), (.7, .55, 1.6), .02), lin('#8d86a0'), 6000, .03, .0009); ribbet('linning', (.14, .02, .33), .30, .075, mork * 1.5, rot(y=-10), n=34)
    for navn, K, r in (('arm-v', [(-.22, -.06, 1.12), (-.54, -.28, 1.00), (-.74, -.46, 1.20)], (.135, .125, .10)), ('arm-h', [(.06, -.10, 1.14), (.42, -.34, .98), (.335, -.58, 1.22)], (.14, .13, .105))):
        K = kurve(K, 16); r = np.interp(np.linspace(0, 1, 16), [0, .5, 1], r); f = (lambda K, r: lambda P: slange(P, K, r))(K, r); Form(f, K.min(0) - .2, K.max(0) + .2, .013).vis(navn, S('klede'), mork * .5, .3); strikk(navn, f, K, 15, 11, striper, .3); lo(navn, Form(lambda P: f(P) - .015, K.min(0) - .2, K.max(0) + .2, .02), lin('#8d86a0'), 2200, .028, .0009)
    # bein på tå
    buk = lin('#4a3a66'); lem('bein-v', [(.0, -.06, .56), (-.36, -.26, .62), (-.48, -.20, .34)], (.17, .145, .10), buk); lem('bein-h', [(.22, .02, .52), (.24, -.08, .32), (.30, .02, .20)], (.17, .13, .095), buk)
    sko = lin('#7a1f33'); fot([(-.42, -.17, .29), (-.52, -.24, .17), (-.68, -.38, .06), (-.84, -.47, .06), (-.90, -.50, .15)], (.105, .12, .105, .055, .025), sko); fot([(.33, .04, .20), (.24, -.08, .10), (.08, -.24, .055), (-.06, -.33, .07), (-.10, -.36, .16)], (.105, .12, .09, .05, .025), sko)
    for p in ((-.91, -.51, .18), (-.11, -.37, .19)): ball('bjelle', p, .038, 'gull', None)
    for p, R in (((-.47, -.20, .36), rot(y=16, x=-14)), ((.30, .02, .23), rot(y=-14))): ribbet('sokk', p, .085, .04, lys_ * .9, R, n=14, h=.012)
    # hodet snur seg og ser seg tilbake
    with ramme((-.30, -.20, 1.55), rot(3, -9, -12), .39): nissehode('#a8122a', '#93401a', blikk=(36, -2), aapen=(.86, .98), vink=(-12, 6), bryn=((.02, 20), (.15, -10)), munn=1., slag='fipp', maske='#15111f', gulltann=True, spiss=((0, .06, .62, .90), (.04, .12, 1.15, .76), (.22, .20, 1.60, .54), (.62, .22, 1.86, .34), (1.05, .12, 1.72, .22), (1.32, .0, 1.34, .13)))
    hansk = lin('#6a5f96')
    with ramme((-.76, -.48, 1.23), rot(0, -38, 0) @ rot(x=50), .27): haand(hansk, 'snik', 1)
    ribbet('mansjett', (-.745, -.465, 1.215), .075, .038, mork * 1.6, rot(y=-38) @ rot(x=40), n=13, h=.012)
    # sekken
    sf = lin('#b07a3e'); c = np.array([.52, .26, 1.14], f4); hals = kurve([(.44, .18, 1.62), (.36, -.12, 1.66), (.325, -.42, 1.50), (.31, -.55, 1.36)], 14); hr = np.interp(np.linspace(0, 1, 14), [0, .35, .72, .80, 1], [.32, .17, .06, .07, .125])
    B = [norm(np.array(q, float)) for q in ((.92, -.45, .15), (.45, -.9, -.45), (.72, -.45, -.62), (.9, -.2, .6), (.35, -.95, .1), (.68, -.75, -.12), (.6, -.6, .55))]
    def sekk(P):
        h, t = slange(P, hals, hr, True); fi = np.arctan2(P[:, 0] - np.interp(P[:, 1], hals[::-1, 1], hals[::-1, 0]), P[:, 2] - np.interp(P[:, 1], hals[::-1, 1], hals[::-1, 2])); d = sm(egg(P, c, (.55, .50, .56)), egg(P, c + [.05, .02, -.16], (.56, .50, .44)), .2); d = sm(d, h, .16); ri = np.exp(-np.maximum(0, lengde(P - hals[9]) - .05) / .28); d = d + .034 * np.sin(fi * 11 + 1.5 * stoy(P, 3)) * ri * glatt(.0, .12, lengde(P - hals[9]))
        for q in B: p = c + q * [.545, .49, .555]; d = sm(d, egg(P, p, (.115, .115, .035), mot(q)), .022)
        return d + .024 * stoy(P, 3.5) + .008 * stoy(P, 10)
    F = Form(sekk, (-.3, -.85, .35), (1.3, .95, 2.05), .014).vis('sekk', S('klede'), lambda P, N: sf * (1 + .14 * stoy(P, 3))[:, None], .7, .06); lo('sekk', F, sf * 1.5, 14000, .022, .0011)
    lapp(sekk, (.62, -.40, 1.34), .115, lin('#b8233a'), 14); sting(sekk, [(.98, -.12, 1.42), (1.04, -.18, 1.15), (.98, -.20, .88)], lin('#5a3413'), 11)
    with ramme((.335, -.60, 1.29), rot(4, -6, 8), .30): haand(hansk, 'grep', -1, (62, 62))
    ribbet('mansjett', (.335, -.58, 1.27), .078, .04, mork * 1.6, rot(y=-6), n=13, h=.012)
    # mynter som drysser ut av et hull
    for p, n, r in (((.82, -.26, .74), (.5, -.8, .3), .10), ((.93, -.28, .60), (-.5, -.8, .4), .10), ((.80, -.32, .46), (.3, -.9, .35), .10), ((.95, -.30, .32), (.7, -.6, .4), .095), ((.70, -.22, .82), (.6, -.75, .0), .09), ((.66, -.36, .30), (-.5, -.7, .6), .085)): mynt(p, n, r, rng.uniform(0, 90))
    h = lambda x, y: .0 + .20 * np.exp(-((x - .82) ** 2 + (y + .25) ** 2) / .045); mynthaug(h, 26, .095, (.45, 1.12, -.62, .1), .4)
    flate('snø', lambda x, y: -.03 + .05 * stoy(np.stack([x, y, 0 * x], -1), .8) + .010 * y + .012 * stoy(np.stack([x, y, 0 * x], -1), 4), (-4, 4), (-3.2, 5), 'sno', lin('#5563b8'), (260, 260), (1.2, 4.6))
    def teppe(B, H):
        t = Teppe(B, H, '#07062a', '#3a2592', -.4, .8).glod(.30, .40, .66, '#5f7bff', .55).maane(.33, .42, .41).glod(-.55, -.1, .5, '#7a3fe0', .40).aas(-.12, '#33268a', .05, 3.4, 1.).gran(-.58, -.14, .34, '#1d1658').gran(-.30, -.16, .22, '#231a66').gran(.63, -.16, .30, '#241c6c').hus(-.42, -.17, .085, .10, '#2a1a4e', '#6f6ad0').slor(.006).aas(-.20, '#4238a6', .03, 4.2, 2.6, .03).slor(.004)
        return t.prikker(9, ['#ffb45a', '#ffcf7a', '#ff9a5a'], (.016, .036), (.2, .9), (-.72, -.12, -.16, .02), 4).fnugg(70)
    return dict(teppe=teppe, glimt=(6, .020), bunn=('#140d3a', .85), sno={})

def robin():
    kamera((.3, -6, 1.15), (.13, 0, 1.03), 3.42, 24, .12, (-.05, -.55, 1.4)); lyssett('#ffe0a0', '#9fd8ff', '#c8ff7a', '#1d3a22', '#141f0c', bak=1.15)
    gr, morkgr, brun = lin('#3f7a35'), lin('#1f4a2a'), lin('#5a3216')
    T = [(-.06, .04, .52), (-.10, .02, .74), (-.14, -.02, .98), (-.12, -.06, 1.22)]; f, A, r = kappe(T, (.41, .33, .29, .19), gr, None, ()); belte(f, A, r, .30, .035, brun)
    # bein: ett steg fram på en stein
    bukse = lin('#7a5a34'); lem('bein-v', [(-.22, .06, .50), (-.40, .06, .30), (-.44, .10, .14)], (.16, .125, .095), bukse); lem('bein-h', [(.08, .0, .50), (.30, -.20, .52), (.30, -.18, .34)], (.16, .13, .095), bukse)
    st = lin('#6b3a1c'); fot([(-.44, .12, .20), (-.45, .06, .10), (-.58, -.16, .05), (-.66, -.28, .08)], (.11, .125, .10, .045), st); fot([(.30, -.16, .42), (.32, -.22, .33), (.42, -.42, .29), (.50, -.54, .33)], (.11, .125, .10, .045), st)
    for p in ((-.44, .11, .24), (.30, -.17, .46)): ribbet('krage', p, .10, .045, brun * 1.3, None, n=16, h=.012)
    # buen: grepet i den ene hånda, strengen dratt til haka med den andre
    d, opp = norm(np.array([.86, -.50, .10])), norm(np.array([0, .2, 1.])); drag = np.array([.02, -.60, 1.10]); g = drag + d * .66; s_ = np.linspace(-1, 1, 25); bue = g + opp * (s_ * .76)[:, None] - d * (.38 * np.abs(s_) ** 1.7 - .13 * glatt(.72, 1., np.abs(s_)))[:, None]
    ror('bue', bue, .012 + .026 * (1 - np.abs(s_) ** 2), 'tre', lin('#8a4a1e'), 14, 90); ror('grep', bue[10:15], .043, 'klede', lin('#a3202c'), 14, 12); straa('streng', np.array([np.linspace(bue[1], drag, 6), np.linspace(bue[-2], drag, 6)]), .0055, S('garn'), lin('#f0e2c0'))
    for i in (1, -2): ball('beslag', bue[i], .024, 'gull', None)
    # pila er en sukkerstang med krok bak og gullspiss
    a, z = drag - d * .02, g + d * .20; o = np.cross(d, np.cross(opp, d)); hk = [a - d * .10, a - d * .18 + o * .03, a - d * .20 + o * .10, a - d * .14 + o * .15]; stripete('pil', [z, g, (a + g) / 2, a, *hk], .032, lin('#d3152c'), lin('#fff4ea'), 6.5, 1.); ror('spiss', [z, z + d * .02, z + d * .17], (.038, .062, .004), 'gull', None, 20, 14)
    # armene
    er = gr * .85; hansk = lin('#8a5228'); R1 = haandvei(d, opp, -1); h1 = g - R1 @ np.array([0, -.052, .135]); e = norm(np.array([.90, -.42, -.02])); R2 = haandvei(e, (0, 0, 1), 1); h2 = drag - R2 @ np.array([0, -.045, .15])
    lem('arm-h', [(.02, -.10, 1.14), (.28, -.46, 1.10), h1], (.135, .115, .08), er); lem('arm-v', [(-.32, -.06, 1.14), (-.70, -.26, 1.10), h2], (.135, .12, .08), er)
    with ramme(h1, R1, .27): haand(hansk, 'grep', -1, (30, 60))
    with ramme(h2, R2, .26): haand(hansk, 'grep', 1, (30, 60))
    # hodet sikter langs pila
    with ramme((-.13, -.08, 1.54), rot(4, 7, 27), .385):
        nissehode('#2f6a35', '#c98a3c', blikk=(16, -2), aapen=(.40, .95), vink=(-14, -6), bryn=((-.03, 12), (.09, -8)), munn=.9, haka=.45, brem='filt', iris='#3c7a2a', spiss=((0, .06, .62, .92), (-.02, .16, 1.10, .74), (-.16, .34, 1.55, .50), (-.52, .46, 1.82, .30), (-.96, .40, 1.80, .19), (-1.32, .26, 1.52, .10)))
        fjaer([(.42, -.68, .96), (.66, -.62, 1.42), (.62, -.40, 1.95), (.24, -.10, 2.42)], .20, lin('#d8202f'), lin('#ffb02a'))
    # pengepung i beltet
    pu = lin('#9a5a2a'); c = np.array([-.40, -.24, .58], f4); fp = lambda P: sm(egg(P, c, (.13, .115, .13)), slange(P, np.array([c + [.02, .0, .10], c + [.035, .0, .17], c + [.04, .0, .21]]), np.array([.07, .035, .07])), .05) + .010 * np.sin(np.arctan2(P[:, 1] - c[1], P[:, 0] - c[0]) * 9) * glatt(.02, .14, P[:, 2] - c[2]); F = Form(fp, c - .24, c + .30, .009).vis('pung', S('klede'), pu, .6, .04); lo('pung', F, pu * 1.4, 2000, .014, .001); ribbet('snor', c + [.035, 0, .165], .040, .012, lin('#f0d890'), None, n=8, h=.006); mynt(c + [-.02, -.12, .10], (-.2, -.9, .4), .06, 20)
    # stein og mose
    def mose(x, y): q = np.stack([x, y, 0 * x], -1); return -.05 + .07 * stoy(q, 1.1) + .025 * stoy(q, 4) + .012 * y
    lys_mose = lambda P, N: bl(lin('#3f6a18'), lin('#90a636'), .5 + .5 * stoy(P, 2.2)); stein = lambda P: egg(P, (.38, -.28, .10), (.34, .30, .165)) + .030 * stoy(P, 4.) + .010 * stoy(P, 11.)
    Fs = Form(stein, (-.1, -.7, -.15), (.85, .15, .40), .014).vis('stein', S('sno'), lin('#6d726c'), .7, .08); pels('stein-mose', Fs, 9000, .040, .0021, lys_mose, S('ull'), sprik=.5, krus=.15, k=4, klump=.5, klumper=600, maske=lambda P: glatt(.02, .10, P[:, 2] - .10 - .09 * stoy(P, 5.)))
    G = flate('mose', mose, (-3, 3), (-2.6, 4), 'mose', lin('#2c4a16'), (220, 220), (1.0, 3.4)); V, Fk = nett_av(G); P = Form.__new__(Form); P.V, P.F, P.N = V, Fk, normaler(V, Fk); pels('mose-lo', P, 60000, lambda P, N: .055 + .03 * stoy(P, 3), .0026, lys_mose, S('ull'), sprik=.55, krus=.15, k=4, klump=.5, klumper=3000, maske=lambda P: np.exp(-((P[:, 1] + .4) / 1.5) ** 2) * (np.abs(P[:, 0]) < 1.6))
    for x, y, h in ((-.86, -.30, .20), (-.72, -.46, .12), (.92, -.12, .17)): sopp(x, y, float(mose(np.array(x), np.array(y))), h)
    def teppe(B, H):
        t = Teppe(B, H, '#0e2412', '#214a18', -.6, .9).glod(-.45, .75, .50, '#fff0a0', .60).glod(-.1, .2, .5, '#7fc83a', .26)
        for x, b_, c in ((-.62, .07, '#0a190b'), (-.30, .035, '#122e15'), (.50, .085, '#091a0d'), (.70, .05, '#102a15'), (.20, .03, '#163a1a')): t.form(lambda X, Y: np.abs(X - x - .03 * np.sin(Y * 3 + x * 9)) - b_ * (1 + .35 * glatt(-.1, -.5, Y)), c, .02)
        return t.aas(-.24, '#17330f', .04, 4., .5, .04).slor(.012).straaler(-.62, 1.15, [(-62, 5, .5), (-50, 3.5, .7), (-41, 4, .45), (-73, 3, .4), (-31, 3, .3)], '#ffeea0').prikker(26, ['#ffe27a', '#d8ff7a', '#ffffff', '#a4e05a'], (.012, .04), (.08, .55), (-.75, .75, -.25, .95), 8)
    return dict(teppe=teppe, glimt=(4, .018), bunn=('#0d1c0a', .85))

def vakt():
    kamera((.25, -6, .80), (.03, 0, .98), 3.35, 24, .10, (0, -.72, 1.15)); L4 = lyssett('#ffdcb0', '#ff9a45', '#ff8a30', '#16305e', '#0a1430', fyll=.0, bak=1.05); lampe((4, -4.5, 1.2), (0, 0, 1), 70, '#7fb0ff', 3)
    pels1, krem, morkt = lin('#c0722c'), lin('#f6dfbd'), lin('#4a2412'); OY = np.array([[-.19, -.60, 1.325], [.19, -.60, 1.325]]); OR = np.array([.105, .085, .112]); vink, aapen = (20, 24), (.70, .62)
    def kropp(P):
        d = sm(egg(P, (0, .12, .62), (.57, .46, .50)), egg(P, (0, .66, .50), (.44, .42, .42)), .2); d = sm(d, stav(P, (0, .0, .86), (0, -.22, 1.10), .38, .33), .15)
        for s in (-1, 1):
            d = sm(d, stav(P, (s * .40, -.10, .62), (s * .48, -.20, .16), .21, .155), .10); pt = egg(P, (s * .50, -.34, .10), (.19, .24, .105))
            for k in (-1, 0, 1): pt = sm(pt, egg(P, (s * .50 + k * .115, -.50 + .03 * abs(k), .085), (.075, .10, .078)), .018)
            d = sm(sm(d, pt, .05), egg(P, (s * .52, .50, .12), (.17, .26, .13)), .06)
        return d
    def hodef(P):
        d = sm(egg(P, (0, -.28, 1.33), (.43, .37, .32)), egg(P, (0, -.62, 1.16), (.20, .18, .15)), .10)
        for s in (-1, 1): d = sm(d, stav(P, (s * .06, -.64, 1.40), (s * .33, -.56, 1.53), .078, .085), .05); d = sm(d, egg(P, (s * .20, -.66, 1.04), (.235, .19, .18), rot(y=s * 16)), .06)
        kj = egg(P, (0, -.60, .875), (.31, .225, .11)); d = sm(d, kj, .03); d = uten(d, egg(P, (0, -.86, .945), (.36, .22, .030)), .03)
        for s, i in ((-1, 0), (1, 1)):
            d = uten(d, egg(P, OY[i], OR * 1.1), .04); a = math.radians(vink[i]) * -s; n = np.array([math.sin(a), 0, math.cos(a)], f4); q = P - (OY[i] + [0, 0, OR[2] * (2 * aapen[i] - 1)]).astype(f4); d = sm(d, np.maximum(np.abs(egg(P, OY[i], OR + .018)) - .014, -(q @ n)), .02)
            K = kurve([(s * .32, -.16, 1.52, .11), (s * .47, -.20, 1.66, .10), (s * .62, -.32, 1.62, .085), (s * .66, -.42, 1.48, .045)], 10); d = sm(d, slange(P, K[:, :3], K[:, 3]), .04)
        return d
    def farge(P, N):
        m = np.maximum.reduce([glatt(.05, -.05, egg(P, (0, -.66, 1.02), (.40, .22, .20))), glatt(.04, -.04, np.abs(P[:, 0]) - .045 - .05 * glatt(1.6, 1.2, P[:, 2])) * (P[:, 1] < -.4) * (P[:, 2] > 1.), glatt(.05, -.06, egg(P, (0, -.36, .62), (.36, .30, .36))), glatt(.30, .22, P[:, 2]) * (P[:, 1] < .2)]); c = bl(pels1 * (1 + .12 * stoy(P, 3))[:, None], krem, m)
        c = bl(c, morkt, glatt(.05, -.04, egg(P, (.24, -.52, 1.36), (.20, .24, .22))) * (1 - m)); c = bl(c, morkt, glatt(.50, .58, np.abs(P[:, 0])) * (P[:, 2] > 1.3)); return bl(c, lin('#2a0d10'), glatt(.03, -.01, egg(P, (0, -.86, .945), (.34, .30, .026))) * (P[:, 2] > .85))
    ned = lambda P, N: norm(np.array([0, .45, -1.]) - N * (N @ np.array([0, .45, -1.]))[:, None]) + N * .55
    B = Form(kropp, (-.85, -.75, -.02), (.85, 1.2, 1.5), .02).vis('kropp', S('klede'), farge, .55, .1); pels('kropp-pels', B, 46000, lambda P, N: .055 + .05 * glatt(.45, .9, P[:, 2]) * (P[:, 1] < 0), .0021, farge, S('ull'), ned, lambda P: P[:, 1] < .7, sprik=.16, klump=.35, klumper=2600, k=5, tone=.08)
    H = Form(hodef, (-.85, -1.0, .70), (.85, .2, 1.85), .012).vis('hode', S('klede'), farge, .6, .06); pels('hode-pels', H, 42000, lambda P, N: .030 + .028 * glatt(-.35, -.05, P[:, 1]), .0017, farge, S('ull'), lambda P, N: norm(np.stack([P[:, 0] * 1.2, np.full(len(P), .9), (P[:, 2] - 1.25) * .8 - .1], 1) - 0 * N) * .9 + N * .5, sprik=.14, klump=.25, klumper=2600, k=4, tone=.07)
    for i in (0, 1): oye(OY[i], OR, (0, 2), '#a8651a', stor=.30)
    snute = lin('#1a1216'); sn = lambda P: uten(uten(sm(egg(P, (0, -.84, 1.175), (.125, .075, .085)), egg(P, (0, -.83, 1.12), (.05, .05, .06)), .04), kule(P, (-.062, -.91, 1.155), .030), .015), kule(P, (.062, -.91, 1.155), .030), .015); Form(sn, (-.2, -1.0, 1.0), (.2, -.7, 1.3), .007).vis('snute', S('lakk'), snute, .3)
    for x, l in ((-.225, .20), (.235, .18), (-.105, .085), (.12, .08)): tann((x, -.78 + .10 * abs(x), .90), (x * .5, -.20, 1), l, .050 if l > .1 else .036)
    # piggbånd med bjeller
    M = rot(x=20); c = np.array([0, -.10, .84], f4); hals = lambda P: boks(np.stack([np.hypot(((P - c) @ M)[:, 0] / 1.05, ((P - c) @ M)[:, 1]) - .455, ((P - c) @ M)[:, 2], 0 * P[:, 0]], 1), (0, 0, 0), (.030, .075, 1), .014); e = .62; F = Form(hals, c - e, c + e, .014).vis('hals', S('lakk'), lin('#8a1420'), .4, .05)
    for a in np.radians([-155, -132, -112, -90, -68, -48, -25]): q = np.array([math.cos(a) * 1.05, math.sin(a), 0]); r_ = M @ norm(q); b0 = c + M @ (q * .48); ror('pigg', [b0, b0 + r_ * .03, b0 + r_ * .15], (.052, .046, .004), 'gull', None, 18, 14)
    for a in np.radians([-143, -122, -58, -37]): q = np.array([math.cos(a) * 1.05, math.sin(a), 0]); bjelle(c + M @ (q * .50) + [0, -.03, -.145], .068, rot(z=20))
    # lua
    with ramme((-.085, -.28, 1.415), rot(9, -11, 6), .345): nisselue('#b8152a', ((0, .06, .62, .86), (.04, .10, 1.10, .74), (-.06, .16, 1.60, .50), (-.42, .16, 1.92, .32), (-.86, .06, 1.84, .20), (-1.16, -.04, 1.46, .12)))
    # buksefilla: et stykke olabukse med lomme, og frynser der den røk
    def klut(u, l): br = .125 + .125 * glatt(0, .21, l); return np.stack([.125 + u * br + .10 * l, -.840 - .055 * np.sin(l * 5.6) + .034 * np.sin(u * 7 + l * 4.3) * (.4 + 2.2 * l) - .03 * np.exp(-l / .046), .960 - l + 0 * u], -1)
    nx, ny = 60, 70; u, v = np.meshgrid(np.linspace(-1, 1, nx), np.linspace(0, 1, ny), indexing='ij'); g = np.random.default_rng(4); tag = np.interp(np.linspace(0, 1, nx), np.linspace(0, 1, 15), g.uniform(.68, 1., 15)); l = .54 * tag[:, None] * v; i = np.arange((nx - 1) * ny).reshape(nx - 1, ny)[:, :-1].ravel(); Fk = np.stack([i, i + ny, i + ny + 1, i + 1], 1); ola, lys_ola, traad = lin('#2c569a'), lin('#5c8cca'), lin('#ffa02a'); LAG['ola'] = _papir('skraa', 46., .9, .0)
    def stoff_(u, l, navn, ned=0., k=1.): V = (klut(u, l) + [0, -ned, 0]).reshape(-1, 3); mesh(navn, V, Fk, S('ola'), ola * k, lok=np.stack([u * .26 + 1, 0 * u, l + 1], -1).reshape(-1, 3), nor=np.broadcast_to([0, 1., 0], V.shape), to=np.broadcast_to(lys_ola * k, V.shape)); O = Form.__new__(Form); O.V, O.F, O.N = V, Fk, normaler(V, Fk); return O
    O = stoff_(u, l, 'fille'); lo('fille', O, lys_ola, 3500, .016, .0009); lu = lambda q: -.08 + q * .50; ll = lambda q, v: .135 + v * (.185 + .060 * (1 - np.abs(q))); Ol = stoff_(lu(u), ll(u, v), 'lomme', .016 , 1.12)
    def soemmer(U, L, n): P = klut(np.interp(np.linspace(0, 1, 400), np.linspace(0, 1, len(U)), U), np.interp(np.linspace(0, 1, 400), np.linspace(0, 1, len(L)), L)) + [0, -.026, 0]; s = np.concatenate([[0], np.cumsum(lengde(np.diff(P, axis=0)))]); t = (np.arange(n)[:, None] + np.linspace(.12, .78, 4)[None]) / n * s[-1]; return np.stack([np.interp(t, s, P[:, k]) for k in range(3)], -1)
    for d_ in (.0, .024): straa('lommesøm', soemmer([lu(-.94 + d_ * 3), lu(-.94 + d_ * 3), lu(0), lu(.94 - d_ * 3), lu(.94 - d_ * 3)], [ll(1, 0) + .02, ll(1, .93) - d_, ll(0, .93) - d_, ll(1, .93) - d_, ll(1, 0) + .02], 26), .0050, S('garn'), traad)
    straa('lommekant', soemmer([lu(-.93), lu(.93)], [ll(1, .10)] * 2, 10), .0050, S('garn'), traad)
    for q in (-.88, .88): ball('nagle', klut(np.array(lu(q)), np.array(ll(1, .06))) + [0, -.028, 0], .019, 'gull', None, None, 16)
    k = np.arange(nx) * ny + ny - 1; P0 = O.V[np.concatenate([k] * 3)] + rng.normal(size=(3 * nx, 3)) * .005; t = np.linspace(0, 1, 5)[None, :, None]; straa('tråder', (P0[:, None] + np.concatenate([rng.normal(size=(3 * nx, 1)) * .022, rng.normal(size=(3 * nx, 1)) * .02, -rng.uniform(.02, .12, (3 * nx, 1))], 1)[:, None] * t + rng.normal(size=(3 * nx, 5, 3)) * .005 * t), .0026, S('garn'), bl(lin('#eef4ff'), lys_ola, rng.random(3 * nx) ** 2))
    # gavehaugen
    r_, g_, b_, gu, kr, li = map(lin, ('#b8172c', '#1d7a4c', '#2456b4', '#e8a820', '#f3e6cf', '#6a36a4'))
    for p, st, z, fa, to, ba, sl, f_ in (((-.78, 1.15, .36), (.78, .7, .72), 14, r_, kr, gu, 'prikk', 5), ((.80, 1.2, .42), (.82, .7, .84), -16, g_, kr, r_, 'stripe', 5), ((-.42, 1.75, .95), (.62, .6, .55), -10, li, gu, gu, 'prikk', 6), ((.30, 1.8, 1.05), (.7, .6, .62), 12, gu, r_, r_, 'skraa', 4), ((.98, 1.55, 1.12), (.48, .5, .44), 24, b_, kr, kr, 'prikk', 7), ((-1.02, 1.6, .98), (.46, .46, .44), -22, g_, gu, kr, 'skraa', 6), ((-.02, 1.95, 1.62), (.50, .5, .46), 8, r_, kr, kr, 'stripe', 6), ((0, 1.3, .3), (.8, .6, .6), 0, b_, kr, gu, 'stripe', 4)): gave(p, st, rot(z=z), fa, to, ba, sl, f_)
    bakke = flate('snø', lambda x, y: -.02 + .05 * stoy(np.stack([x, y, 0 * x], -1), .9) + .012 * y + .012 * stoy(np.stack([x, y, 0 * x], -1), 4), (-4, 4), (-4.6, 5), 'sno', lin('#2f5cb4'), (240, 280), (1.9, 4.4)); ikke(bakke, *L4[2:]); lampe((3.0, 4.0, 3.6), (0, 0, 0), 420, '#4f8cff', 1.4)
    def teppe(B, H): return Teppe(B, H, '#04102e', '#164080', -.5, .9).glod(0, .30, .62, '#2f8cff', .42).glod(0, -.10, .30, '#ffb050', .16).aas(-.2, '#1d4a90', .03, 4., 1., .04).slor(.008).prikker(18, ['#ffb85a', '#ffd89a', '#7fb8ff', '#a8d0ff'], (.014, .046), (.12, .8), (-.75, .75, -.05, .98), 12).fnugg(24)
    return dict(teppe=teppe, glimt=(6, .018), bunn=('#071430', .85), sno={})

def snylter():
    kamera((-.1, -6, 1.30), (-.09, 0, .95), 3.32, 24, .10, (-.25, -.66, 1.1)); lyssett('#ffd6a4', '#5ff0e0', '#8affb0', '#0f4a48', '#062422'); jar = (.47, .20, .0)
    pl, lys_, hud = lin('#7a2f86'), lin('#d977c8'), lin('#e6a0c4'); c = np.array([-.42, .05, .60], f4); OY = np.array([[-.60, -.36, .92], [-.24, -.38, .94]]); OR = np.array([.165, .14, .19]); mu = np.array([-.335, -.63, .575], f4); flytt, sk_ = np.array([.03, 0, .25]), 1.08
    def kropp(P): d = sm(egg(P, c, (.47, .42, .50)), egg(P, c + [0, .02, -.22], (.52, .44, .32)), .15); return d
    def fjes(P):
        d = np.minimum(kule(P, (-.61, -.40, .575), .195), kule(P, (-.08, -.42, .59), .195)); d = sm(d, egg(P, (-.35, -.36, .57), (.26, .16, .11)), .07); lp = stav(P, mu + np.array([0, .20, -.02], f4), mu + np.array([.0, .0, .01], f4), .085, .075); d = sm(d, lp, .04); d = sm(d, smultring(P, mu + np.array([.004, -.01, .012], f4), .064, .030, mot((.12, -1, .22))), .02); d = uten(d, stav(P, mu + np.array([0, .10, 0], f4), mu + np.array([.02, -.12, .04], f4), .050), .015)
        for i in (0, 1):
            s = (-1, 1)[i]; a = math.radians((10, 4)[i]) * s; n = np.array([math.sin(a), 0, math.cos(a)], f4); q = P - (OY[i] + [0, 0, OR[2] * (.52, .74)[i]]).astype(f4); d = sm(d, np.maximum(np.abs(egg(P, OY[i], OR + .022)) - .017, -(q @ n)), .02); d = sm(d, np.maximum(np.abs(egg(P, OY[i], OR + .022)) - .017, (P - OY[i].astype(f4))[:, 2] + OR[2] * .74), .02)
        return d
    mal_ = lambda P, N: bl(pl, lys_, np.clip(.25 + .5 * stoy(P, 5) + .35 * glatt(.5, 1.1, P[:, 2]), 0, 1))
    with ramme(flytt, np.eye(3), sk_):
        B = Form(kropp, (-1.05, -.55, .0), (.2, .6, 1.25), .022).vis('kropp', S('klede'), pl * .5, .3)
        pels('pels', B, 26000, lambda P, N: .20 + .12 * glatt(.85, 1.1, P[:, 2]), .0040, mal_, S('ull'), lambda P, N: N * .75 + [0, 0, -.55] + np.stack([0 * P[:, 0], 0 * P[:, 0], 1.6 * glatt(.85, 1.08, P[:, 2])], 1), lambda P: 1. - glatt(.05, -.05, egg(P, (-.36, -.42, .72), (.42, .28, .36))), krus=.10, omg=1.4, klump=.8, klumper=420, k=8, sprik=.25, tone=.10, tyngde=.12)
        roed = [np.array(q, f4) for q in ((-.65, -.58, .57), (-.04, -.60, .585))]
        Fj = Form(fjes, (-.95, -.86, .30), (.22, -.05, 1.27), .010).vis('fjes', S('hud'), lambda P, N: bl(bl(hud, lin('#e0508a'), .60 * np.clip(sum(np.exp(-lengde(P - q) ** 2 / .012) for q in roed), 0, 1)), lin('#b0386a'), glatt(.105, .075, lengde(P - mu))), .5, .05); lo('fjes', Fj, hud, 5000, .014, .0009)
        for i in (0, 1): oye(OY[i], OR, (32, 16), '#2e8a7a')
        for K in ([(-.76, -.42, 1.18), (-.62, -.50, 1.24), (-.48, -.48, 1.20)], [(-.36, -.50, 1.28), (-.22, -.54, 1.36), (-.06, -.48, 1.31)]): K = kurve(K, 8); ull('bryn', lambda P: slange(P, K, np.array([.03, .045, .05, .05, .05, .045, .04, .02])), K.min(0) - .12, K.max(0) + .12, pl * .9, lambda P: np.broadcast_to(norm(K[-1] - K[0]) + [0, 0, .35], P.shape), L=.09, n=1100, h=.014, tykk=.0032, krus=.05, klumper=40, ut_=.35)
        with ramme((-.52, .02, 1.10), rot(-8, -24, 0), .27): nisselue('#c5182c', ((0, .06, .62, .86), (.0, .10, 1.10, .72), (-.14, .14, 1.55, .48), (-.50, .12, 1.80, .30), (-.90, .04, 1.62, .19), (-1.10, -.06, 1.22, .12)))
        # den ene hånda holder røret, den andre ligger fornøyd på magen
        hm = pl * 1.15; h1 = np.array([.075, -.76, .74]); R1 = haandvei((-.15, -.5, .85), (-.9, -.3, .2), 1); lem('arm', [(-.02, -.22, .44), (.12, -.52, .46), h1], (.085, .075, .055), hm, 'klede')
        with ramme(h1, R1, .21): haand(hud * .9, 'grep', 1, (30, 60), fuzz=2500)
        h2 = np.array([-.70, -.56, .36]); lem('arm', [(-.86, -.12, .56), (-.98, -.38, .36), h2], (.085, .075, .055), hm, 'klede')
        with ramme(h2, haandvei((1., -.12, .05), (.1, -.2, 1.), 1), .22): haand(hud * .9, ((14, 16, 12), (10, 16, 12), (14, 16, 12)), 1, (40, 10), fuzz=2500)
        for x in (-.68, -.24): Fo = Form(lambda P: np.minimum.reduce([egg(P, (x, -.40, .085), (.155, .21, .085))] + [kule(P, (x + k * .085, -.58 + .02 * abs(k), .08), .062) for k in (-1, 0, 1)]) , (x - .3, -.75, -.03), (x + .3, -.1, .25), .012).vis('fot', S('klede'), pl * .9, .4, .05); pels('fot-pels', Fo, 5000, .05, .0024, mal_, S('ull'), sprik=.4, klump=.5, klumper=200, k=5)
    gave((-.42, -.02, .125), (1.06, .98, .25), rot(z=5), lin('#f3e8d2'), lin('#1f9a86'), lin('#c5182c'), 'stripe', 7., 0, .16)
    # sugerøret i sløyfe opp og ned i krukka, med buler der myntene er på vei
    m_ = mu * sk_ + flytt; K = kurve([m_ + [0, .05, 0], m_ + [.05, -.12, .05], (.02, -.88, 1.12), (.17, -.86, 1.52), (.09, -.72, 1.98), (-.12, -.56, 2.04), (-.12, -.50, 1.76), (.12, -.36, 1.74), (.36, -.10, 2.12), (.54, .10, 2.06), (.56, .19, 1.60), (.50, .20, .55)], 130); L = np.concatenate([[0], np.cumsum(lengde(np.diff(K, axis=0)))]); T = norm(np.gradient(K, axis=0)); st = np.array([.30, .62, .95, 1.27, 1.60, 1.92, 2.24, 2.56, 2.88]); st = st[st < L[-1] - .7]
    sugeroer(K, .056 + .034 * np.max(np.exp(-((L[:, None] - st) / .062) ** 2), 1), lin('#d8142c'), 5.6 * L[-1] / 6 / L[-1] * 6, 1., 320)
    for s in st: i = int(np.argmin(np.abs(L - s))); k = norm(KAM['p'] - K[i]); n = norm(k - T[i] * (k @ T[i]) + T[i] * .25); mynt(K[i], n, .079, 20 * i)
    myntkrukke(jar, .43, 1.34, .80, .13)
    for p, n, r in (((.18, -.46, .03), (.1, -.2, 1), .12), ((.80, -.44, .03), (-.1, -.1, 1), .12), ((.46, -.62, .03), (.05, -.05, 1), .12), ((.60, -.50, .08), (.3, -.5, .8), .12)): mynt(p, n, r, 30)
    rd = lin('#c0142a'); Bd = Form(lambda P: np.maximum(np.abs(np.hypot(P[:, 0] - jar[0], P[:, 1] - jar[1]) - .437) - .006, np.abs(P[:, 2] - 1.12) - .040), (jar[0] - .5, jar[1] - .5, 1.04), (jar[0] + .5, jar[1] + .5, 1.2), .012).vis('bånd', S('silke'), rd, 0); sloyfe((jar[0] + .14, jar[1] - .42, 1.12), (.3, -1, .05), .20, rd, opp=(0, 0, 1), haler=((-30, 1.), (30, .9)))
    flate('bord', lambda x, y: 0 * x, (-4, 4), (-4.6, 5), 'bordplate', lin('#2c5a4c'), (40, 40), (1.0, 3.6))
    def teppe(B, H):
        t = Teppe(B, H, '#02201f', '#0c5048', -.6, .9).glod(.1, .20, .70, '#22c0a0', .34).glod(-.5, .7, .4, '#5aff9a', .12)
        for x, y, b_, h in ((-.62, .26, .10, .15), (-.38, .22, .07, .11), (.44, .24, .08, .13), (.64, .27, .10, .16), (.16, .20, .06, .09)): t.form(lambda X, Y: np.maximum(np.abs(X - x) - b_, np.abs(Y - y) - h), '#0a3f3a', .006)
        for y in (.09, .62): t.form(lambda X, Y: np.abs(Y - y) - .018, '#062b28', .006)
        return t.aas(-.30, '#083a34', .0, 1., 0., .08).slor(.014).prikker(26, ['#7affd8', '#b8ff9a', '#ffd27a', '#ffffff'], (.014, .055), (.08, .6), (-.75, .75, -.10, 1.), 21)
    return dict(teppe=teppe, glimt=(7, .020), bunn=('#03201e', .85))

def bytte():
    kamera((0, -6, 1.25), (0, 0, 1.0), 3.42, 24, .12, (0, -.45, 1.4)); lyssett('#ffd8b0', '#9a8cff', '#ff7ad8', '#3a1f6a', '#1c0f38'); ro, gr = lin('#b8142a'), lin('#2c7a3c'); hv, brun = lin('#f2ead8'), lin('#3a1c10')
    # den røde (til venstre) lurer: tar den svære gaven og gir bort en bitte liten kullbit
    for s, farge, x in ((1, ro, -.60), (-1, gr, .60)):
        T = [(x, .10, .40), (x + s * .02, .08, .66), (x + s * .05, .04, .90), (x + s * .07, .0, 1.12)]; f, A, r = kappe(T, (.37, .33, .27, .18), farge, '#f3ecdc', ()); belte(f, A, r, .34, .034, brun, vink=-90 + s * 18)
        for k in (-1, 1): fot([(x + k * .17, .06, .22), (x + k * .18, .02, .09), (x + k * .21 + s * .03, -.20, .055), (x + k * .22 + s * .05, -.34, .10)], (.11, .125, .10, .05), brun)
    # den svære, blanke gaven går mot venstre, den lille kullbiten går mot høyre
    gave((-.01, -.33, 1.03), (.68, .52, .56), rot(7, -9, 14), lin('#ffa90f'), lin('#ffd964'), lin('#d01030'), 'prikk', 5., 1.30, .14, (.20, 1.)); hansk = lin('#f1e6d0')
    lem('arm', [(-.42, -.12, 1.04), (-.60, -.52, 1.00), (-.42, -.68, 1.02)], (.125, .115, .09), ro); lem('arm', [(-.74, -.14, .98), (-.68, -.58, .70), (-.40, -.78, .64)], (.125, .11, .085), ro)
    lem('arm', [(.74, -.12, .98), (.78, -.52, .80), (.50, -.62, .84)], (.125, .115, .09), gr); lem('arm', [(.46, -.14, .92), (.64, -.62, .48), (.35, -.84, .345)], (.125, .11, .085), gr)
    with ramme((-.41, -.68, 1.03), haandvei((1, .02, .12), (.1, 0, 1), 1), .28): haand(hansk, ((16, 14, 10), (12, 12, 10), (16, 14, 10)), 1, (58, 10), mansjett=hv)
    with ramme((-.38, -.79, .635), haandvei((1, -.10, -.10), (.1, -1, .5), -1), .25): haand(hansk, ((38, 38, 26), (26, 32, 26), (30, 32, 26)), -1, (40, 40), mansjett=hv)
    with ramme((.49, -.63, .85), haandvei((-.42, -.05, 1), (.2, -1, .2), 1), .27): haand(hansk, ((8, 10, 8), (2, 8, 8), (10, 14, 10)), 1, (56, 8), 15, mansjett=hv)
    with ramme((.32, -.85, .34), haandvei((-1, -.06, .10), (0, 1, .15), 1), .29): haand(hansk, ((14, 26, 22), (12, 24, 22), (14, 26, 22)), 1, (60, 8), mansjett=hv)
    kull((.070, -.875, .500), .115, 3)
    with ramme((-.56, -.12, 1.47), rot(4, 6, 24), .375): nissehode('#b8142a', '#f4eee2', blikk=(26, -10), aapen=(.66, .70), vink=(-10, -8), bryn=((.06, 16), (.05, -14)), munn=1.1, haka=.62, spiss=((0, .06, .62, .90), (-.06, .12, 1.15, .76), (-.22, .20, 1.62, .54), (-.58, .22, 1.90, .34), (-.98, .12, 1.74, .22), (-1.24, .0, 1.34, .13)))
    with ramme((.58, -.12, 1.44), rot(4, -7, -22), .375): nissehode('#2c7a3c', '#a4552a', blikk=(-20, -34), aapen=(1.12, 1.12), vink=(8, 8), bryn=((.17, -16), (.17, 16)), munn=.01, haka=.55, iris='#2a5a8a', spiss=((0, .06, .62, .90), (.04, .12, 1.18, .76), (.14, .18, 1.70, .52), (.40, .20, 2.08, .32), (.78, .12, 2.08, .21), (1.10, .0, 1.76, .13)))
    flate('snø', lambda x, y: -.02 + .04 * stoy(np.stack([x, y, 0 * x], -1), .9) + .012 * y + .012 * stoy(np.stack([x, y, 0 * x], -1), 4), (-4, 4), (-3.2, 5), 'sno', lin('#7a5cc0'), (240, 240), (1.4, 4.2))
    def teppe(B, H): return Teppe(B, H, '#160a36', '#5a2ca0', -.5, .9).glod(0, .30, .62, '#c05cff', .60).glod(.6, -.1, .5, '#ff5ab0', .22).aas(-.18, '#3a1f7a', .04, 3.6, .4).gran(-.60, -.20, .40, '#241052').gran(.60, -.20, .44, '#241052').slor(.010).prikker(30, ['#ffb8f0', '#c8a0ff', '#ffd27a', '#8fb0ff'], (.012, .05), (.1, .7), (-.75, .75, -.1, 1.), 31).fnugg(30)
    return dict(teppe=teppe, glimt=(3, .016), bunn=('#160a34', .85), sno={})
def skatt():
    kamera((.10, -6, 1.0), (.02, 0, 1.04), 3.30, 24, .11, (.0, -.5, 1.5)); lyssett('#ffd9b0', '#ff9aa8', '#ffb070', '#4a1a2a', '#1c0a12', bak=1.45); svart, burg, hv, hud = lin('#292029'), lin('#6a1428'), lin('#f4ead8'), lin('#eab08c')
    T = kurve([(.06, .10, .06), (.07, .08, .50), (.06, .03, .92), (.04, -.02, 1.30)], 24); r = np.interp(np.linspace(0, 1, 24), [0, .35, .8, 1], [.37, .31, .27, .15]); frakk = lambda P: slange(P, T, r) + .012 * np.sin(np.arctan2(P[:, 1], P[:, 0] - .06) * 11) * glatt(.7, .1, P[:, 2]) + .006 * stoy(P, 5)
    aapning = lambda P: np.maximum(np.abs(P[:, 0] - .05) - (.05 + .13 * glatt(.55, 1.15, P[:, 2])), P[:, 1] + .02); F = Form(frakk, (-.45, -.45, -.1), (.55, .5, 1.6), .014).vis('frakk', S('klede'), lambda P, N: bl(svart, burg, glatt(.012, -.012, aapning(P)))[:], .55, .07); lo('frakk', F, lambda P, N: bl(svart * 2.4, burg * 1.5, glatt(.0, -.01, aapning(P))), 9000, .018, .001)
    for s in (-1, 1):  # slag på frakken og stiv snipp
        K = kurve([(.05 + s * .05, -.30, .62), (.05 + s * .12, -.30, .92), (.05 + s * .17, -.22, 1.20), (.05 + s * .13, -.05, 1.38)], 14); g = lambda P: np.maximum(slange(P, K, np.interp(np.linspace(0, 1, 14), [0, .7, 1], [.03, .085, .06])), np.abs(frakk(P) - .018) - .014); Fs = Form(g, K.min(0) - .14, K.max(0) + .14, .010).vis('slag', S('klede'), svart * 1.7, .4, .04); Form(lambda P: np.maximum(np.abs(egg(P, (.045, -.03, 1.40), (.165, .155, .16))) - .012, np.maximum(1.36 - P[:, 2] + .25 * np.abs(P[:, 0] - .045), np.maximum(P[:, 2] - 1.47 + .5 * np.abs(P[:, 0] - .045), -s * (P[:, 0] - .045) + .012))), (-.2, -.25, 1.2), (.3, .2, 1.6), .008).vis('snipp', S('klede'), hv, .3, .04)
    for k in range(4): p = rundt(frakk, T, np.array([math.radians(-91)]), np.array([.40 + k * .11]))[0]; ball('knapp', p, (.026, .026, .012), 'gull', None, mot((0, -1, .1)), 18)
    kj = kurve([(.05, -.315, .92), (-.02, -.34, .82), (-.12, -.32, .82), (-.19, -.26, .90)], 26)
    for i in range(26): ror('lenke', [kj[i] + .011 * np.array([math.cos(a), 0, math.sin(a)]) for a in np.linspace(0, math.tau, 9)], .0036, 'gull', None, 6, 12)
    # hodet: langt, strengt, med lang nese
    with ramme((.02, -.12, 1.605), rot(10, 4, -6), .305):
        OY = np.array([[-.33, -.80, .16], [.33, -.80, .16]]); OR = np.array([.23, .18, .25]); vink, aapen = (17, 14), (.50, .62)
        def hode(P):
            d = sm(egg(P, (0, 0, .16), (.86, .84, 1.02)), egg(P, (0, -.18, -.72), (.52, .50, .52)), .35)
            for s in (-1, 1): d = sm(d, kule(P, (s * .50, -.50, -.20), .28), .2); d = sm(d, uten(egg(P, (s * 1.02, .08, .10), (.36, .10, .22), rot(y=-30 * s)), egg(P, (s * 1.05, -.05, .10), (.24, .08, .13), rot(y=-30 * s)), .04), .06)
            d = sm(d, slange(P, kurve([(0, -.80, .22), (0, -1.10, .0), (.0, -1.36, -.28), (.0, -1.38, -.40)], 10), np.interp(np.linspace(0, 1, 10), [0, .5, .85, 1], [.12, .15, .19, .15])), .09)
            for i, s in ((0, -1), (1, 1)): d = uten(d, egg(P, OY[i] + [0, -.08, 0], OR * 1.1), .10); a = math.radians(vink[i]) * -s; n = np.array([math.sin(a), 0, math.cos(a)], f4); q = P - (OY[i] + [0, 0, OR[2] * (2 * aapen[i] - 1)]).astype(f4); sk = np.abs(egg(P, OY[i], OR + .045)) - .032; d = sm(d, np.maximum(sk, -(q @ n)), .05); d = sm(d, np.maximum(sk, (P - OY[i].astype(f4))[:, 2] + OR[2] * .62), .05)
            x = P[:, 0]; return uten(d, np.maximum(np.maximum(np.abs(x) - .30, np.abs(P[:, 2] + .66 + 1.0 * x * x) - .020), P[:, 1] + .3), .05)
        far = lambda P, N: bl(bl(np.broadcast_to(hud, P.shape), KINN, .55 * np.clip(sum(np.exp(-((P[:, 0] - s * .55) ** 2 + (P[:, 2] + .16) ** 2) / .05) for s in (-1, 1)) + glatt(-1.15, -1.40, P[:, 1]) * 1.2, 0, 1)), lin('#5a1a1c'), glatt(.05, .0, np.abs(P[:, 2] + .66 + P[:, 0] ** 2) + 9 * (np.abs(P[:, 0]) > .33)) * (P[:, 1] < -.3) * .8)
        H = Form(hode, (-1.6, -1.7, -1.4), (1.6, 1.1, 1.3), .024).vis('hode', S('hud'), far, .5, .12); lo('hode', H, far, 5000, .035, .0024, maske=lambda P: P[:, 1] < .5)
        for i in (0, 1): oye(OY[i], OR, (-6, -14), '#51606e')
        graa = lin('#c9c4c0')
        for s in (-1, 1):
            K = kurve([(s * .84, -.18, .42, .10), (s * .90, -.32, -.02, .17), (s * .80, -.48, -.42, .22), (s * .66, -.60, -.70, .13)], 10); ull('bakkenbart', lambda P: slange(P, K[:, :3], K[:, 3]), K[:, :3].min(0) - .3, K[:, :3].max(0) + .3, graa, lambda P: np.broadcast_to([s * .55, -.25, -.8], P.shape), L=.26, n=3600, krus=.07, klumper=80); K2 = kurve([(s * .10, -.98, .42, .05), (s * .34, -1.02, .62, .085), (s * .62, -.86, .70, .07), (s * .84, -.70, .66, .02)], 10); ull('bryn', lambda P: slange(P, K2[:, :3], K2[:, 3]), K2[:, :3].min(0) - .2, K2[:, :3].max(0) + .2, lin('#3a3238'), lambda P: np.broadcast_to([s * .9, .1, .45], P.shape), L=.17, n=1500, h=.026, krus=.03, klumper=40)
        # monokkel med kjede
        m = OY[1] + [.0, -.24, -.01]; M = mot((.12, -1, .02)); ror('monokkel', [m + M @ np.array([.335 * math.cos(a), .335 * math.sin(a), 0]) for a in np.linspace(0, math.tau, 40)], .038, 'gull', None, 14, 90); V = np.array([[.32 * k / 6 * math.cos(a), .32 * k / 6 * math.sin(a), .07 * (1 - (k / 6) ** 2)] for k in range(7) for a in np.arange(40) / 40 * math.tau]); j = np.arange(6 * 40).reshape(6, 40); jj = np.roll(j, -1, 1); mesh('linse', V @ M.T + m, np.stack([j, j + 40, jj + 40, jj], -1).reshape(-1, 4), S('glass'))
        kj = kurve([m + [.33, 0, -.05], m + [.60, .10, -.55], m + [.62, .25, -1.25], m + [.40, .0, -1.75]], 40)
        for i in range(40): ror('lenke', [kj[i] + .032 * np.array([math.cos(a), .4 * math.sin(a), math.sin(a)]) for a in np.linspace(0, math.tau, 9)], .011, 'gull', None, 6, 12)
        # flosshatt
        with ramme((0, .06, .84), rot(-8, -7, 0)): drei('hatt', [(0, .0), (1.30, -.02), (1.42, .06), (1.40, .13), (1.20, .10), (.92, .10), (.88, .20), (.88, .8), (.93, 1.30), (1.0, 1.60), (.97, 1.68), (.0, 1.72)], 'silke', svart * .8, m=60); drei('hattebånd', [(.90, .12), (.915, .16), (.905, .50), (.895, .54)], 'silke', burg * 1.6); sloyfe((.75, -.52, .33), (.8, -.6, 0), .28, burg * 1.6, opp=(0, 0, 1), haler=())
    # armen med skåla, rett mot den som ser på
    hv2 = hv * .95; hl = np.array([-.33, -.96, .885]); lem('arm', [(-.20, -.06, 1.20), (-.54, -.34, .98), hl + [-.03, .10, .0]], (.115, .10, .085), svart * 1.3); ror('mansjett', [hl + [-.03, .13, .0], hl + [-.01, .01, .0]], .088, 'klede', hv2, 24, 8)
    with ramme(hl, haandvei((.10, -1., .06), (-1, 0, .2), 1), .27): haand(hv2, ((12, 20, 22), (10, 18, 20), (12, 20, 22)), 1, (66, 24), sprik=15, fuzz=3000)
    sk = np.array([-.30, -1.13, .935]); Ms = rot(x=13, y=-3); drei('skål', [(0, .0), (.10, .0), (.115, .018), (.095, .035), (.17, .065), (.255, .14), (.292, .225), (.310, .240), (.312, .254), (.292, .252), (.25, .17), (.13, .09), (0, .07)], 'solv', p=sk, m=60, R=Ms)
    with ramme(sk, Ms):
        mynthaug(lambda x, y: .165 + .115 * (1 - (x * x + y * y) / .066) if x * x + y * y < .050 else float('nan'), 26, .098, (-.24, .24, -.24, .24), .35)
        for p_, n, v in (((-.10, -.12, .285), (-.2, -.75, .75), 10), ((.11, -.13, .280), (.25, -.7, .8), 40), ((.01, -.04, .345), (.1, -.85, .45), 5), ((-.16, .03, .32), (-.6, -.5, .5), 60)): mynt(p_, n, .105, v)
    # protokollen under den andre armen
    lem('arm', [(.30, -.02, 1.24), (.56, -.10, .98), (.40, -.36, .80)], (.115, .105, .085), svart * 1.3)
    with ramme((.40, -.20, .90), rot(8, -14, 24)):
        bok = lin('#7a3a1c'); Form(lambda P: np.minimum(np.maximum(boks(P, (0, 0, 0), (.21, .065, .28), .02), -boks(P, (-.03, 0, 0), (.21, .042, .262), .004)), boks(P, (.20, 0, 0), (.02, .058, .28), .02)), (-.3, -.15, -.35), (.3, .15, .35), .0085).vis('bok', S('lakk'), bok, .5, .04); Form(lambda P: boks(P, (-.02, 0, 0), (.20, .043, .262), .004) + .0022 * np.sin(P[:, 1] * 620), (-.3, -.1, -.3), (.25, .1, .3), .006).vis('blader', S('klede'), lin('#f0dfb8'), .3)
        for a in (-1, 1):
            for b_ in (-1, 1): Form(lambda P: np.maximum(boks(P, (0, 0, 0), (.217, .072, .287), .02), .40 - (a * P[:, 0] + b_ * P[:, 2] * 1.0)), (-.3, -.15, -.35), (.3, .15, .35), .009).vis('hjørne', S('gull'), np.ones(3), 0)
        ror('bokmerke', [(.05, -.02, -.26), (.06, -.05, -.36), (.03, -.05, -.46)], .012, 'silke', lin('#c81a30'), 8, 12)
    with ramme((.42, -.37, .80), rot(-6, -78, -14) @ rot(z=-10), .25): haand(hv2, 'grep', -1, (40, 40), fuzz=3000)
    fk = svart * .9
    for x in (-.10, .24): fot([(x, .02, .10), (x, -.10, .06), (x * 1.1, -.30, .045), (x * 1.15, -.42, .05)], (.09, .10, .08, .045), fk, 'lakk')
    flate('gulv', lambda x, y: 0 * x, (-4, 4), (-3.2, 5), 'bordplate', lin('#4a1a24'), (40, 40), (1.0, 3.6))
    def teppe(B, H):
        t = Teppe(B, H, '#22080f', '#5a1c2c', -.6, .9).glod(.05, .42, .62, '#d0586a', .42)
        for k in range(5):  # hyller med protokoller, langt bak
            y = -.12 + k * .27
            for j in range(16): x = -.78 + j * .10; q = (j * 7 + k * 3) % 5; t.form(lambda X, Y: np.maximum(np.abs(X - x) - .040, np.abs(Y - y - .085 - .008 * q) - .075 - .008 * q), ['#4a1420', '#3a1a14', '#5a2a1c', '#2a0f1c', '#6a3020'][q], .004)
            t.form(lambda X, Y: np.abs(Y - y) - .010, '#1a0608', .004)
        return t.slor(.016).glod(.05, .42, .5, '#ff8a70', .20).prikker(13, ['#ffb060', '#ffd090', '#ff8a5a'], (.02, .055), (.15, .9), (-.75, .75, .0, .95), 41)
    return dict(teppe=teppe, glimt=(4, .020), bunn=('#1a060c', .85))

def mynt_():
    kamera((0, -6, 1.0), (.0, 0, 1.0), 3.2, 24, .11, (0, -.35, 1.55)); L4 = lyssett('#ffd9a8', '#ff7a5a', '#ff4a7a', '#4a1018', '#1e050a', bak=1.0); R = rot(z=-22) @ rot(x=77) @ rot(z=9); p = np.array([.03, -.30, 1.67]); stormynt('kron', p, R, .60, glo=.20)
    # en åpen vott med brodert snøkrystall venter på mynten
    vott, hv = lin('#b51226'), lin('#f6efe2')
    with ramme((-.03, .05, .10), rot(-16, -5, 6), .80):
        F = haand(vott, ((8, 14, 14), (8, 14, 14), (8, 14, 14)), 1, (50, 14), vott=True, mansjett=hv, fuzz=17000, lengd=.022)
        for k in range(8):
            a = k * math.pi / 4; d = np.array([math.sin(a), 0, math.cos(a)]); c = np.array([-.01, -.22, .47]); q = lambda r_, b: c + r_ * np.array([math.sin(a + b), 0, math.cos(a + b)]); sting(F.f, [c + d * .025, c + d * .10, c + d * .20], hv, 3, .0125, .72, .008)
            for s in (-1, 1): sting(F.f, [q(.125, 0), q(.165, s * .16), q(.205, s * .30)], hv, 1, .0125, .9, .008)
    lem('erme', [(-.045, .08, .06), (-.05, .10, -.18), (-.06, .14, -.80)], (.180, .22, .28), vott * .55, 'klede', .010, 6000)
    # gnister og svisj rundt mynten
    g = np.random.default_rng(8); X, F_, r_ = [], [], []; t = np.linspace(0, 1, 48)
    for v0, dv, rad, tk in ((196, 78, .705, .0080), (204, 50, .765, .005), (18, 80, .705, .0080), (28, 48, .765, .005)): a = np.radians(v0 + (t - .5) * dv); X.append(np.stack([np.cos(a) * rad, np.sin(a) * rad, 0 * a], 1) @ (rot(z=-22) @ rot(x=77)).T + p); r_.append(tk * np.sin(t * math.pi) ** .9 + 1e-4); F_.append(lin('#ffb43a'))
    straa('svisj', np.array(X), np.array(r_), S('svisj'), np.array(F_)); n = 60; a = np.radians(-52 + g.uniform(0, 284, n)); d = norm(np.stack([np.cos(a), g.normal(size=n) * .35 - .15, np.sin(a)], 1)); l0 = g.uniform(.66, 1.05, n)[:, None]; L = (g.random(n) ** 3 * .22 + .012)[:, None]; t = np.linspace(0, 1, 5)[None, :, None]; Q = p + (d * l0)[:, None] + (d * L)[:, None] * t - np.array([0, 0, .16]) * (t ** 2) * L[:, None]; straa('gnister', Q, (np.linspace(.0052, .0008, 5)[None] * g.uniform(.5, 1.25, (n, 1))), S('glo'), bl(lin('#ffdf8a'), lin('#ff7a1a'), g.random(n)))
    lampe(p + [0, -.7, -.62], (0, -.1, .5), 9, '#ffb050', .5)
    def teppe(B, H): return Teppe(B, H, '#1c0207', '#5a0813', -.7, .9).glod(.02, .33, .62, '#ff3a1c', .40).glod(.02, .33, .34, '#ff9a3a', .20).straaler(.02, .33, [(k * 24 + 7, 3.2, .16) for k in range(-8, 8)], '#ff8040', 1.6).prikker(30, ['#ffb060', '#ff6a4a', '#ffd090', '#ff4a5a'], (.012, .05), (.1, .7), (-.75, .75, -.55, 1.), 51)
    return dict(teppe=teppe, glimt=(6, .024), bunn=('#1c0306', .8))
def storm():
    kamera((.1, -6, 1.45), (.0, 0, 1.0), 3.3, 24, .11, (.0, -.45, 1.3)); L4 = lyssett('#fff2e0', '#6fc0ff', '#8fc4ff', '#16386c', '#0b1f42', fyll=1.7, bak=1.25, nokkel=1.15, prikker=6); hv, sk = lin('#f4f8ff'), lin('#86a9d6'); OY = np.array([[-.36, -.44, 1.70], [.02, -.50, 1.70]]); OR = np.array([.118, .095, .128]); mu = np.array([-.235, -.545, 1.350], f4); ned = norm(np.array([-.34, -.80, -.42])).astype(f4); vink, aapen = (25, 27), (.67, .62)
    # ull som lyser litt av seg selv, slik tykk hvit ull gjør når lyset spres inni den
    def _skyull(): n = Noder('skyull'); k = n.attr('Col'); return n.ferdig(n('MixShader', i0=.30, i1=n('BsdfPrincipled', Base_Color=k, Roughness=.75, Sheen_Weight=.3, Specular_IOR_Level=.15, Emission_Color=k, Emission_Strength=.20), i2=n('BsdfTranslucent', Color=k)))
    def _snoglo(): n = Noder('snoglo'); g = n('NewGeometry').outputs['Position']; a = n('TexNoise', Vector=g, Scale=55., Detail=6., Roughness=.75); return n.ferdig(n('BsdfPrincipled', Alpha=n('Attribute', dict(attribute_name='Col')).outputs['Alpha'], Base_Color=n.attr('Col'), Roughness=.6, Normal=n('Bump', Strength=.35, Distance=.02, Height=a.outputs[0]), Subsurface_Weight=.35, Subsurface_Radius=(.5, .7, 1.), Subsurface_Scale=.10, Sheen_Weight=.3, Emission_Color=n.attr('met', True), Emission_Strength=1.))
    LAG['skyull'], LAG['snoglo'] = _skyull, _snoglo
    KL = [((.04, .0, 1.62), .44), ((-.42, .02, 1.56), .29), ((.46, .05, 1.60), .32), ((.00, .10, 1.99), .33), ((.36, .08, 1.93), .28), ((-.34, .08, 1.90), .245), ((.72, .10, 1.48), .20), ((-.66, .08, 1.52), .175), ((-.02, .0, 1.37), .29), ((.32, .05, 1.36), .25), ((.60, .02, 1.36), .15)]
    def sky(P):
        d = None
        for c, r in KL: q = kule(P, c, r); d = q if d is None else sm(d, q, .045)
        for x in (-.47, -.02): d = sm(d, kule(P, (x, -.36, 1.44), .165), .06)
        d = sm(d, stav(P, mu - ned * .28, mu - ned * .15, .17, .10), .06)
        for i in (0, 1): d = uten(d, egg(P, OY[i], OR * 1.10), .05)
        return d
    def bryn(P): return np.minimum(slange(P, kurve([(-.60, -.46, 2.00), (-.40, -.62, 1.93), (-.21, -.66, 1.81)], 8), np.array([.035, .058, .068, .074, .078, .076, .066, .055])), slange(P, kurve([(.30, -.46, 2.01), (.08, -.64, 1.94), (-.10, -.68, 1.81)], 8), np.array([.035, .058, .068, .074, .078, .076, .066, .055])))
    # trutmunnen: en tykk filtring rundt et mørkt hull, rettet mot mobilen
    rm = mot(ned); lepp = lambda P: (lambda q: np.hypot(np.hypot(q[:, 0] / 1.08, q[:, 1]) - .088, q[:, 2]) - .030)((P - mu) @ rm)
    Form(lepp, mu - .16, mu + .16, .008).vis('munn', S('klede'), lin('#f0a3b2'), .4, .04); Form(lambda P: egg(P, mu + ned * .006, (.086, .079, .022), rm), mu - .16, mu + .16, .008).vis('gap', S('klede'), lin('#1a0a1c'), 0)
    kinn = (np.array([-.50, -.52, 1.47], f4), np.array([.02, -.53, 1.46], f4))
    naer = lambda P: np.minimum.reduce([lengde(P - kinn[0]) - .06, lengde(P - kinn[1]) - .06, lengde(P - mu) - .115, lengde(P - OY[0].astype(f4)) - .03, lengde(P - OY[1].astype(f4)) - .03]); glattside = lambda P: glatt(.06, .20, naer(P))
    fa = lambda P, N: bl(bl(np.broadcast_to(hv, P.shape), sk, .62 * glatt(.15, -.9, N[:, 2])), lin('#ff8fa8'), .70 * np.clip(sum(np.exp(-lengde(P - k) ** 2 / .010) for k in kinn), 0, 1))
    F = Form(sky, (-.98, -.80, .95), (1.05, .65, 2.45), .016).vis('sky', S('klede'), fa, .5, .12); pels('sky-ull', F, 52000, lambda P, N: .030 + .062 * glattside(P), .0032, fa, S('skyull'), sprik=.75, krus=.55, omg=1.5, klump=.75, klumper=2300, k=7, maske=lambda P: (P[:, 1] < .2) * (lengde(P - mu) > .085) * 1., tone=.03)
    Bf = Form(bryn, (-.75, -.85, 1.65), (.45, -.30, 2.2), .012).vis('bryn', S('klede'), lin('#243f66'), .2); pels('bryn-ull', Bf, 4600, .085, .0032, lin('#2f5080'), S('ull'), lambda P, N: N * .5 + np.stack([np.where(P[:, 0] < -.16, -1., 1.), 0 * P[:, 0], .35 + 0 * P[:, 0]], 1), sprik=.2, krus=.08, klump=.6, klumper=130, k=6)
    for i in (0, 1):
        oye(OY[i], OR, (-9, -30), '#2a78c8'); a = math.radians(vink[i]) * (1, -1)[i]; n = np.array([math.sin(a), 0, math.cos(a)], f4); c = OY[i] + [0, 0, OR[2] * (2 * aapen[i] - 1)]; Form(lambda P: np.maximum(np.abs(egg(P, OY[i], OR + .02)) - .015, -((P - c.astype(f4)) @ n)), OY[i] - .2, OY[i] + .2, .009).vis('lokk', S('klede'), lin('#b9cfee'), .3, .03)
    # vinden: krøllete garn som blåses ut av munnen, og snø som følger med
    g = np.random.default_rng(5); t = np.linspace(0, 1, 60)
    def kast(slutt, bue, rk, snu, r): K = kurve([mu + ned * .15 + np.array([-.03, 0, .035]) * bue, mu + ned * .32 + np.array([-.03, 0, .05]) * bue, np.asarray(slutt, float)], 30); T = norm(K[-1] - K[-3]); S_ = norm(np.cross(T, (0, 1., 0))) * snu; a = np.linspace(0, 1.55 * math.tau, 34)[1:]; q = rk * (1 - .60 * np.linspace(0, 1, 33)); P = np.concatenate([K, K[-1] + (S_ * (rk - q * np.cos(a))[:, None]) + T * (q * np.sin(a))[:, None]]); return P, r * np.interp(np.linspace(0, 1, len(P)), [0, .12, .55, .9, 1], [.12, .7, 1., .7, .15])
    for slutt, bue, rk, snu, r in (((-.76, -.62, .90), 1.6, .100, 1, .019), ((-.70, -.74, .58), .3, .080, 1, .016), ((-.86, -.50, 1.20), 2.4, .072, 1, .014)): P, q = kast(slutt, bue, rk, snu, r); ror('kast', P, q, 'klede', lin('#dcefff'), 10, 120)
    V, Fk = kulenett(12, 8); maal = np.array([-.22, -.62, .46]); n = 620; tt = g.random(n) ** .75; a = g.uniform(0, math.tau, n); b_ = g.random(n) ** .5; Q = mu + ned * .17 + (maal - mu) * tt[:, None] + np.stack([np.cos(a), np.sin(a) * .5, 0 * a], 1) * b_[:, None] * (.03 + .42 * tt[:, None] ** 1.1) + np.array([-.16, -.05, 0]) * np.sin(tt * math.pi)[:, None] * .7; rr = g.uniform(.004, .017, n) * (1 - .3 * b_); mesh('fnugg', (V[None] * rr[:, None, None] + Q[:, None]).reshape(-1, 3), [np.concatenate([q + len(V) * k for k in range(n)]) for q in Fk], S('klede'), lin('#eef6ff'))
    # mobilen: bare et hjørne av skjermen stikker opp av fonna
    M = rot(x=-22) @ rot(y=-17) @ rot(z=6); c = np.array([-.02, -.36, .235], f4); st = np.array([.31, .032, .58]); Form(lambda P: boks(P, c, st, .030, M), c - .75, c + .75, .012).vis('mobil', S('lakk'), lin('#15171f'), .2); hb, hh = .282, .55
    nx, ny = 150, 290; x, y = np.meshgrid(np.linspace(-hb, hb, nx), np.linspace(-hh, hh, ny), indexing='ij'); rb = lambda cx, cy, a, b_, r: np.hypot(np.maximum(np.abs(x - cx) - a + r, 0), np.maximum(np.abs(y - cy) - b_ + r, 0)) - r; al = rb(0, 0, hb, hh, .05) < 0; V = np.stack([x, 0 * x - .0345, y], -1).reshape(-1, 3) @ M.T + c; i = np.arange((nx - 1) * ny).reshape(nx - 1, ny)[:, :-1].ravel(); Fk = np.stack([i, i + ny, i + ny + 1, i + 1], 1); Fk = Fk[al.ravel()[Fk].all(1)]
    cs = bl(np.broadcast_to(lin('#ff6a1c'), (nx, ny, 3)), lin('#ffb03a'), glatt(-.2, hh, y))
    for k in range(9): cs = bl(cs, lin(('#fff6e0', '#ff3a5a', '#fff6e0', '#2fb866', '#fff6e0', '#3a9aff', '#ff3a5a', '#fff6e0', '#2fb866')[k]) * 1.1, glatt(.003, -.003, rb((k % 3 - 1) * .165, .305 - (k // 3) * .165, .055, .055, .022)))
    cs = bl(cs, np.array([.004, .003, .004]), glatt(.003, -.003, rb(0, hh - .050, .070, .018, .018))); mesh('skjerm', V, Fk, S('skjerm'), cs.reshape(-1, 3) * .75); n_ = M @ np.array([0, -1., 0]); lampe(c + n_ * .10 + M @ [0, 0, .12], c + n_, 30, '#ff8a2a', .42, .8)
    # snøfonna: høyest mot vinden og over det meste av skjermen, som skinner gjennom
    def fonn(x, y): q = np.stack([x, y, 0 * x], -1); return -.06 + .045 * stoy(q, 1.2) + .012 * stoy(q, 5) + .52 * np.exp(-(((x + .52) / .34) ** 2 + ((y + .44) / .40) ** 2)) + .53 * np.exp(-(((x + .10) / .36) ** 2 + ((y + .72) / .22) ** 2)) + .36 * np.exp(-(((x - .42) / .30) ** 2 + ((y + .46) / .34) ** 2)) + .014 * y
    sn = flate('snø', fonn, (-3, 3), (-2.6, 4), 'snoglo', lin('#8fb4e4'), (360, 360), (1.0, 3.4)); hette = M @ np.array([0, 0, .58]) + c; hl = Form(lambda P: sm(sm(egg(P, hette + [-.13, .0, .02], (.19, .095, .075), M), egg(P, hette + [.13, .01, .0], (.11, .075, .050), M), .05), egg(P, hette + [-.24, -.05, -.06], (.08, .07, .11), M), .05) + .012 * stoy(P, 9), hette - .5, hette + .5, .012).vis('snøhette', S('snoglo'), lin('#b4d2f6'), .2).o
    for o in (sn, hl):
        V = nett_av(o)[0] / skala(); q = (V - c) @ M; ut_ = np.hypot(np.maximum(np.abs(q[:, 0]) - .20, 0), np.maximum(np.abs(q[:, 2]) - .46, 0)); foran = np.clip(-q[:, 1] - .03, 0, None); s = np.exp(-(ut_ / .21) ** 2) * np.exp(-foran / .75) * glatt(.05, .0, q[:, 1]) * glatt(-.62, .16, q[:, 2]); at = o.data.color_attributes['Col'].data; at.foreach_get('color', w_ := np.empty(len(V) * 4, f4)); k_ = w_.reshape(-1, 4); k_[:, :3] = bl(k_[:, :3], np.array([.34, .12, .03]), .88 * glatt(.0, .36, s)); at.foreach_set('color', k_.ravel()); o.data.attributes.new('met', 'FLOAT_VECTOR', 'POINT').data.foreach_set('vector', (bl(np.broadcast_to(lin('#ff5204'), V.shape), lin('#ff9a20'), s) * (s * 1.6)[:, None]).astype(f4).ravel())
    ikke(sn, L4[0], L4[2], L4[3]); ikke(hl, L4[0]); lk = D.collections.new('bare snø'); lk.objects.link(sn)
    for p_, w, fg in (((-3.4, -4.4, 4.6), 110, '#9cc4ff'), ((2.9, 4.0, 3.0), 210, '#6fb4ff'), ((-3.6, 3.4, 2.2), 120, '#7ab8ff')): lampe(p_, (0, 0, .3), w, fg, 1.4).light_linking.receiver_collection = lk
    def teppe(B, H): return Teppe(B, H, '#051128', '#1d5596', -.6, .95).glod(.0, .42, .62, '#4aa2ee', .42).glod(-.55, -.12, .45, '#7cc4ff', .25).aas(-.24, '#2c62a4', .05, 3.2, .8, .04).gran(-.60, -.26, .40, '#0c2a56', '#5a90cc').gran(.58, -.24, .48, '#0a2650', '#5a90cc').gran(.32, -.22, .26, '#143a70', '#5a90cc').slor(.012).fnugg(150, (.004, .018), .7, '#dcecff', fro=61)
    return dict(teppe=teppe, glimt=(0, 0), bunn=('#071a38', .8), sno=dict(n=10))
def dobbel():
    kamera((0, -6, 1.25), (.0, 0, 1.02), 3.2, 24, .10, (0, -.30, 1.2)); lyssett('#ffdcae', '#ffa050', '#ff6a3a', '#7a3010', '#2c0f06', bak=1.15); C_ = {}; r, h = .335, .76
    def krus(s, garn, moenster):
        """Glasskrus med gullkant, strikket varmer og gløgg som bølger over mot det andre kruset"""
        V_ = 11; R = rot(y=-V_ * s); c = np.array([s * .482, -.05, .47]); P = lambda q: np.asarray(q) @ R.T + c
        drei('glass', [(0, .0), (r * .86, .0), (r * .96, .02), (r, .07), (r, h * .5), (r * 1.01, h * .96), (r * 1.015, h)], 'glass', p=c, R=R, m=60); ror('leppe', [P([r * 1.015 * math.cos(a), r * 1.015 * math.sin(a), h]) for a in np.linspace(0, math.tau, 48)], .017, 'gull', None, 12, 110); drei('bunn', [(0, .012), (r * .90, .012), (r * .95, .05), (r * .88, .085), (0, .085)], 'glasskant', p=c, R=R, m=30)
        ror('hank', [P([s * r * .97, -.02, h * .86]), P([s * (r + .14), -.03, h * .90]), P([s * (r + .225), -.03, h * .66]), P([s * (r + .195), -.03, h * .36]), P([s * r * .97, -.02, h * .22])], (.040, .040, .043, .040, .040), 'glasskant', None, 20, 70)
        # gløggen holder seg vannrett mens kruset vipper, og reiser seg mot midten
        n = 84; k = 30; a = np.arange(n) / n * math.tau; ri = r * .965; V = []; niv = h * .74; bo = lambda x, y: x * math.tan(math.radians(V_ * s)) * .9 + .20 * glatt(-.12, .38, -x * s) ** 1.4 + .022 * np.sin(x * 15 + s) + .014 * np.sin(y * 19 + x * 7)
        for z in np.linspace(.09, 1, 12): V.append(np.stack([ri * np.cos(a), ri * np.sin(a), .09 + (z - .09) / .91 * (np.minimum(niv + bo(ri * np.cos(a), ri * np.sin(a)), h * .99) - .09)], 1))
        for q in np.linspace(1, .02, k): x, y = ri * q * np.cos(a), ri * q * np.sin(a); V.append(np.stack([x, y, np.minimum(niv + bo(x, y) + .012 * glatt(.93, 1., q), h * .99 + .05 * (1 - q))], 1))
        m = len(V); V = np.concatenate(V); i = np.arange((m - 1) * n).reshape(m - 1, n); j = np.roll(i, -1, 1); mesh('gløgg', P(V), np.stack([i, j, j + n, i + n], -1).reshape(-1, 4), S('glogg'))
        # varmeren er strikket med ekte masker og har ribbekant oppe og nede
        with ramme(c, R):
            T = np.array([[0, 0, .065], [0, 0, .20], [0, 0, .335]]); sylf = lambda P: np.maximum(np.hypot(P[:, 0], P[:, 1]) - r - .012, np.abs(P[:, 2] - .20) - .15); Form(sylf, (-.48, -.48, .02), (.48, .48, .40), .016).vis('varmer', S('klede'), garn * .4, .2); strikk('varmer', lambda P: np.hypot(P[:, 0], P[:, 1]) - r - .014, T, 40, 9, moenster, .6, .23)
            for z in (.055, .345): ribbet('kant', (0, 0, z), r + .014, .026, garn, None, n=46, dyb=.22, h=.0095)
        C_[s] = P; return P
    ro, gr, hv = lin('#b5122a'), lin('#1f6e3c'), lin('#f6ecd8')
    def mo(a_):
        D2 = np.array([[c_ == '#' for c_ in l] for l in ('........', '#...#...', '.#.#.#.#', '..#...#.', '#...#...', '..#...#.', '.#.#.#.#', '#...#...', '........')]); return lambda i, j: np.where(D2[j, i % 8][:, None], hv, a_)
    P1, P2 = krus(-1, ro, mo(ro)), krus(1, gr, mo(gr))
    # skvulpet der krusene møtes: stråler som tynnes ut og ender i dråper
    g = np.random.default_rng(12); arm, dr = [], []
    for v, L_, y in ((-64, .62, -.02), (-42, .86, -.10), (-24, .66, -.22), (-9, 1.02, -.06), (8, .74, -.24), (22, 1.05, .02), (40, .72, -.14), (60, .74, -.03), (-78, .42, -.16), (76, .46, -.18)):
        a = math.radians(v); u = np.linspace(0, 1, 9); vx, vz = math.sin(a) * L_ * .92, math.cos(a) * L_ * 1.42; K = np.stack([math.sin(a) * .16 + vx * u, -.06 + y * u * 1.1, 1.215 + vz * u - .62 * L_ * u ** 2 + .02 * np.sin(u * 9 + v)], 1); rr = np.interp(u, [0, .25, .62, .86, 1], [.085, .055, .022, .017, .034]) * (.75 + .35 * L_); arm.append((K, rr)); d = K[-1] - K[-2]
        for q in range(g.integers(1, 4)): dr.append((*(K[-1] + d * (1.1 + 1.25 * q) + g.normal(size=3) * .018 + [0, 0, -.018 * q * q]), g.uniform(.016, .032) * (1 - .18 * q)))
    def splash(P):
        d = egg(P, (0, -.06, 1.235), (.27, .19, .080))
        for K, rr in arm: K = kurve(np.concatenate([K, rr[:, None]], 1), 16); d = sm(d, slange(P, K[:, :3], K[:, 3]), .055)
        for x, y, z, r_ in dr: d = np.minimum(d, egg(P, (x, y, z), (r_, r_, r_ * 1.2)))
        return d + .006 * stoy(P, 9)
    Form(splash, (-1.05, -.62, 1.05), (1.05, .30, 2.55), .0125).vis('skvulp', S('gloggsprut'), np.ones(3), 0)
    kan = lin('#a45c28')
    def kanel(p, d, l=.62, r=.052):
        M = mot(d); t = np.linspace(0, 1, 46); q = []
        for s in (-1, 1): w = t * 7.2; rr = r * (.34 + .66 * t); q.append(np.stack([s * (r * .92 - rr * np.cos(w)), rr * np.sin(w)], 1))
        for s2, Q in enumerate(q): z = np.linspace(-l / 2, l / 2, 14); V = np.concatenate([np.concatenate([Q, np.full((46, 1), zz)], 1) for zz in z]); N_ = np.stack([-np.gradient(Q[:, 1]), np.gradient(Q[:, 0])], 1); N_ = N_ / np.hypot(*N_.T)[:, None] * .009; W = V.copy(); W[:, :2] -= np.tile(N_, (14, 1)); i = np.arange(13 * 46).reshape(13, 46)[:, :-1].ravel(); F1 = np.stack([i, i + 1, i + 47, i + 46], 1); k = len(V); e = np.concatenate([np.stack([np.arange(45) + b_, np.arange(45) + b_ + 1, np.arange(45) + b_ + 1 + k, np.arange(45) + b_ + k], 1) for b_ in (0, 13 * 46)]); mesh('kanel', np.concatenate([V, W]) @ M.T + p, np.concatenate([F1, F1[:, ::-1] + k, e]), S('tre'), kan)
    def skive(p, n, R_=.23, vri=0.):
        M = mot(n) @ rot(z=vri); p = np.asarray(p, f4)
        def fs(P): q = (P - p) @ M; r = np.hypot(q[:, 0], q[:, 1]); a = np.arctan2(q[:, 1], q[:, 0]); s = np.abs((a / math.tau * 9) % 1 - .5) * 2; return np.maximum(r - R_, np.abs(q[:, 2]) - .024 + .007 * glatt(.86, .97, s) * (r < R_ * .84)) - .006
        def fc(P, N): q = (P - p) @ M; r = np.hypot(q[:, 0], q[:, 1]) / R_; a = np.arctan2(q[:, 1], q[:, 0]); s = np.abs((a / math.tau * 9) % 1 - .5) * 2; hv = np.maximum(glatt(1 - .055 / np.maximum(r, .12), 1 - .02 / np.maximum(r, .12), s), np.maximum(glatt(.83, .86, r) * glatt(.94, .91, r), glatt(.12, .07, r))); c = bl(lin('#f57c08'), lin('#ffa42a'), .5 + .5 * stoy(np.stack([q[:, 0] * 10, q[:, 1] * 10, 0 * r], 1) + 3, 3)); return bl(bl(c, lin('#f6d194'), hv), lin('#ea5a00'), glatt(.92, .95, r))
        Form(fs, p - R_ - .05, p + R_ + .05, .0085).vis('appelsin', S('frukt'), fc, .2, .02)
    kanel(P1([-.12, .10, .86]), (-.36, .1, 1.), .70, .047); kanel(P2([.14, .10, .84]), (.46, .12, 1.), .66, .047); skive(P1([-.27, -.17, .75]), (.25, -1, .12), .20, 10); skive((.40, -.36, 1.96), (-.35, -1, .35), .17, 40)
    def mandel(p, d, r=.070): p = np.asarray(p, f4); M = mot(d); Form(lambda P: (lambda q: egg(q, (0, 0, 0), (r * .62, r * .42, r)) + r * .16 * glatt(0, 1, q[:, 2] / r) * np.abs(q[:, 0]) / r + .0025 * np.sin(q[:, 0] / r * 22 + 2 * stoy(q, 20)))((P - p) @ M), p - r * 1.2, p + r * 1.2, r * .055).vis('mandel', S('nese'), lambda P, N: lin('#a85a22') * (1 + .25 * stoy(P, 60))[:, None], .3, .01)
    for p, d in (((-.24, -.36, 1.86), (.6, .2, 1)), ((.62, -.30, 1.62), (-.6, .3, .8)), ((.06, -.34, 2.22), (1, .1, .3)), ((-.62, -.26, 1.70), (.5, -.3, .8)), ((.20, .06, .040), (1, .2, .1)), ((-.18, .02, .040), (.7, -.7, .1)), ((.06, .16, .040), (1, .5, .0))): mandel(p, d)
    # på bordet: kanelstenger bundet sammen, en appelsinskive og litt gran
    for p, d in (((-.56, .28, .040), (1, .30, 0)), ((-.53, .18, .040), (1, .22, 0)), ((-.55, .23, .108), (1, .26, 0))): kanel(np.array(p), d, .50, .036)
    skive((.46, .22, .035), (.05, -.10, 1), .18, 15); skive((.70, .30, .12), (-.35, -1, .45), .17, 25)
    flate('bord', lambda x, y: 0 * x, (-4, 4), (-4.6, 5), 'bordplate', lin('#5a240c'), (40, 40), (1.0, 3.6))
    def teppe(B, H): return Teppe(B, H, '#260a03', '#6e2609', -.7, .95).glod(.0, .12, .72, '#ff7a1a', .62).glod(.0, .34, .34, '#ffc060', .40).aas(-.30, '#3a1405', .0, 1., 0., .08).slor(.01).prikker(38, ['#ffb850', '#ffd890', '#ff8030', '#fff0c8'], (.014, .06), (.12, .9), (-.75, .75, -.2, 1.), 71)
    return dict(teppe=teppe, glimt=(4, .020), bunn=('#1e0802', .85), etter=lambda I, G: damp(I, [(-.30, .28), (.30, .30)], .15))
def lodd():
    kamera((0, -6, 1.0), (0, 0, 1.0), 3.2, 24, .09, (0, -.12, 1.15)); lyssett('#ffe0bc', '#ff7ae0', '#ffb04a', '#7a1a64', '#2c0a26', bak=1.0); M = rot(z=10) @ rot(x=-9) @ rot(y=-9); c = np.array([-.05, .0, 1.16]); B2, H2 = .73, .95
    nx, ny = (280, 360) if PROV else (640, 830); x, y = np.meshgrid(np.linspace(-B2, B2, nx), np.linspace(-H2, H2, ny), indexing='ij'); S3 = lambda f_, s: stoy(np.stack([x, y, 0 * x], -1), f_, s)
    krum = lambda x, y: .115 * (x / B2) ** 2 - .035 * np.sin(y * 2.6 + .5) + .05 * x * y; paa = lambda x, y, h=0.: M @ np.array([x, krum(x, y) - h, y]) + c  # loddet buer seg litt, så gullet får liv
    def rkt(x, y, b, h, r): a, d = np.abs(x) - b + r, np.abs(y) - h + r; return np.hypot(np.maximum(a, 0), np.maximum(d, 0)) + np.minimum(np.maximum(a, d), 0) - r
    # kanten har runde hakk som et ekte lodd
    ute = rkt(x, y, B2 - .01, H2 - .01, .05); qx, qy = 2 * B2 / 11, 2 * H2 / 14; hx, hy = (x + B2) % qx - qx / 2, (y + H2) % qy - qy / 2; hakk = np.minimum(np.hypot(np.abs(np.abs(x) - B2), hy), np.hypot(hx, np.abs(np.abs(y) - H2))) - .036; ute = np.maximum(ute, -hakk); tykk = .020 * glatt(.0, -.014, ute)
    ramme1 = np.abs(rkt(x, y, B2 - .085, H2 - .085, .05)) - .011; kant = rkt(x, y, B2 - .130, H2 - .130, .03); la = np.where(np.abs(x) / (B2 - .13) > np.abs(y) / (H2 - .13), y, x); perle = np.sqrt(np.clip(1 - (kant / .017) ** 2 - ((la / .040) % 1 * 2 - 1) ** 2 * .9, 0, 1)); fy, fb, fh = -.13, .505, .555; felt = rkt(x, y - fy, fb, fh, .07); feltkant = np.abs(felt - .012) - .022
    # øverst: stjerner i relieff med stråler ut til sidene
    st, _ = stjerne2(x, y - .635, .135, .46); st2, _ = stjerne2(np.abs(x) - .29, y - .610, .085, .46); st3, _ = stjerne2(np.abs(x) - .475, y - .575, .052, .46); v_ = np.arctan2(y - .10, np.abs(x)); vifte = glatt(-.5, .5, np.sin(v_ * 30)) * (y > .47) * (felt > .05) * (kant < -.03) * (np.minimum(np.minimum(st, st2), st3) > .016)
    h = tykk + .012 * glatt(.005, -.005, ramme1) + .014 * perle + .018 * np.sqrt(np.clip(1 - (feltkant / .022 + 1) ** 2, 0, 1)) + (.012 + .30 * np.clip(-st, 0, .06)) * glatt(.004, -.004, st) + (.010 + .30 * np.clip(-st2, 0, .04)) * glatt(.004, -.004, st2) + (.008 + .30 * np.clip(-st3, 0, .03)) * glatt(.004, -.004, st3) + .0055 * vifte
    # skrapefeltet: sølv som er skrapt bort i tydelige drag, og under: rosa stråler, en gullstjerne og mynter
    inne = felt < -.012; drag = np.full(x.shape, 9.); X_, Y_ = x, y - fy
    for a, b_, w in (((-.40, .27), (.33, .41), .074), ((.40, .27), (-.42, .11), .080), ((-.43, -.02), (.42, .13), .084), ((.40, -.06), (-.36, -.17), .080), ((-.30, -.30), (.24, -.17), .066)):
        a, b_ = np.array(a), np.array(b_); ba = b_ - a; u = np.clip(((X_ - a[0]) * ba[0] + (Y_ - a[1]) * ba[1]) / (ba @ ba), 0, 1); drag = np.minimum(drag, np.hypot(X_ - a[0] - u * ba[0], Y_ - a[1] - u * ba[1] - .02 * np.sin(u * 5)) - w - .014 * S3(15., 3) - .010 * S3(38., 4))
    drag = np.maximum(drag, .012 - np.abs(np.sin((Y_ - .16 * X_) * 21 + 1.1)) * 0 - .05); sølv = inne & (drag > 0); vulst = np.exp(-((drag - .004) / .010) ** 2) * inne * (drag > -.006); prikk = glatt(.30, .20, np.hypot(((X_ + Y_) / .070) % 1 - .5, ((X_ - Y_) / .070) % 1 - .5)); h = h + inne * (.014 + .0015 * S3(20., 2) + .0022 * prikk) * glatt(0, .010, drag) + .012 * vulst
    stor, _ = stjerne2(X_, Y_ - .115, .335, .47); h = h + (inne & ~sølv) * ((.012 + .24 * np.clip(-stor, 0, .12)) * glatt(.004, -.004, stor))
    ang = np.arctan2(Y_ - .115, X_); under = bl(lin('#e8108a'), lin('#ff9ad2'), glatt(-.15, .15, np.sin(ang * 12))); gullf = np.broadcast_to(np.array([1., .52, .11]), x.shape + (3,)); fs = (np.array([.50, .52, .60]) * (1 + .05 * S3(9., 1) - .22 * prikk + .30 * vulst)[..., None]); farge = np.where(inne[..., None], np.where(sølv[..., None], fs, np.where((stor < 0)[..., None], gullf, under)), gullf)
    met = np.where(inne, np.where(sølv, 2., np.where(stor < 0, 1., 0.)), 1.); lys_ = np.where(inne & (stor < 0) & ~sølv, .62, .42); V = np.stack([x, krum(x, y) - h, y], -1).reshape(-1, 3); q = np.arange((nx - 1) * ny).reshape(nx - 1, ny)[:, :-1].ravel(); Fk = np.stack([q, q + ny, q + ny + 1, q + 1], 1); Fk = Fk[(ute.ravel()[Fk] < .002).any(1)]; mesh('lodd', V @ M.T + c, Fk, S('lodd'), farge.reshape(-1, 3), met=np.stack([met.ravel(), lys_.ravel(), met.ravel()], 1))
    V2 = np.stack([x, krum(x, y) + .014, y], -1).reshape(-1, 3); mesh('loddbak', V2 @ M.T + c, Fk[:, ::-1], S('gull'))  # baksiden gir tykkelse
    # votten klemmer mynten mellom tommel og fingre og skraper
    r = .205; kontakt = paa(.27, -.30, .03); fz = norm(np.array([-.74, .40, .54])); t = np.array([.22, -.72, .66]); R = haandvei(fz, t, 1); tn = R[:, 0]; mp = kontakt - fz * r * .97; mynt(mp, tn, r, 24); s = .74; hp = mp - R @ np.array([.310, .03, .90]) * s
    with ramme(hp, R, s): haand(lin('#c4142a'), ((6, 10, 10), (6, 10, 10), (6, 10, 10)), 1, (38, 6), vott=True, mansjett=lin('#f6efe2'), fuzz=14000, lengd=.022)
    e = -fz; lem('erme', [hp + e * .02, hp + e * .32 + [0, 0, -.03], hp + e * .95 + [.05, .1, -.12]], (.135, .165, .22), lin('#8a1226'), 'klede', .008, 5000)
    # sølvspon som krøller seg opp der mynten skraper
    g = np.random.default_rng(3)
    for k in range(74):
        stor_ = k > 61; naer = k < 26 or stor_; a = g.uniform(0, math.tau); u = g.random() ** .7; p0 = kontakt + (np.array([math.cos(a) * u * .26 - .04, -.06 - g.random() * .10, abs(math.sin(a)) * u * .24]) if naer else np.array([math.cos(a) * u * .85 - .22, -.12 - g.random() * .55, math.sin(a) * u * .75 + .22])); t_ = np.linspace(0, 1, 16); R_ = g.uniform(.045, .075) if stor_ else g.uniform(.014, .042) * (1.2 if naer else 1); w = g.uniform(3, 10); Q = np.stack([R_ * (1 - .5 * t_) * np.cos(t_ * w), R_ * (1 - .5 * t_) * np.sin(t_ * w), t_ * g.uniform(.0, .05)], 1); b_ = g.uniform(.026, .042) if stor_ else g.uniform(.010, .026); D3 = mot(g.normal(size=3)); W = np.concatenate([Q, Q + [0, 0, b_]]) @ D3.T + p0; i_ = np.arange(15); mesh('spon', W, np.stack([i_, i_ + 1, i_ + 17, i_ + 16], 1), S('spon'))
    for p_, n, r_ in (((-.78, -.40, .24), (.3, -1, .35), .13), ((-.86, -.05, 2.12), (.5, -1, -.2), .11), ((.84, .10, 1.98), (-.5, -1, .3), .13), ((-.97, .3, .92), (.7, -.8, .4), .10)): mynt(p_, n, r_, 30)
    def teppe(B, H): return Teppe(B, H, '#30042a', '#7a0e56', -.8, .9).glod(0, .15, .60, '#ff3aa8', .55).straaler(0, .10, [(k * 20 + 4, 4., .30) for k in range(-9, 9)], '#ff8ad0', 1.8).slor(.006).prikker(40, ['#ffd070', '#ffb0e0', '#ffe8b0', '#ff6ac0'], (.010, .05), (.12, .85), (-.75, .75, -.9, 1.), 81)
    return dict(teppe=teppe, glimt=(7, .022), bunn=('#26041e', .85))
def bak():
    kamera((0, -6, 1.0), (0, 0, 1.0), 2.0, 12, .0); lyssett('#ffe6c8', '#cfe0ff', '#ffd0c0', '#4a2a2a', '#2a1414', bak=0.); lampe((-2.2, -2.0, 3.6), (0, 0, 1), 190, '#ffe2bc', .9); lampe((2.4, -2.6, -.4), (0, 0, 1), 22, '#ffb0a0', 1.6); B2, H2 = 5 / 7, 1.; rod, hv = lin('#b00f22'), lin('#f6eee0'); nu, nv = 27, 47; bm, hm = 2 * B2 * .99 / nu, 2 * H2 * .99 / nv
    # diagrammet: snøkrystaller øverst og nederst, lus rundt stjerna. Speilet begge veier, med store masker så fila blir liten.
    D2 = np.zeros((nv, nu), bool); cx, cy = nu // 2, nv // 2; krystall = np.array([[c_ == '#' for c_ in l] for l in ('....#....', '.#..#..#.', '..#.#.#..', '...###...', '####.####', '...###...', '..#.#.#..', '.#..#..#.', '....#....')])
    for sx in (-1, 1):
        for sy in (-1, 1): D2[cy + sy * 16 - 4:cy + sy * 16 + 5, cx + sx * 6 - 4:cx + sx * 6 + 5] |= krystall
    for j in range(nv):
        for i in range(nu): a, b_ = abs(i - cx), abs(j - cy); D2[j, i] |= (b_ == 11 and a % 2 == 1) or (b_ == 10 and a % 4 == 0) or (a == 0 and b_ in (14, 15, 17, 18)) or (a == 1 and b_ == 16) or (b_ <= 8 and a >= 5 and (a + b_) % 4 == 2 and (a - b_) % 4 == 2)
    i, j, s = (q.ravel() for q in np.meshgrid(np.arange(nu), np.arange(nv), (-1, 1), indexing='ij')); q = np.linspace(0, 1, 9)[None]; u = i[:, None] - cx + s[:, None] * (.04 + .42 * np.sin(q * 1.4) / math.sin(1.4)); v = j[:, None] - cy - .5 - .34 + 1.46 * q; y = -(.034 * np.sin(math.pi * np.clip(q * 1.08, 0, 1))) + 0 * u; P = np.stack([u * bm, y, 1 + v * hm], -1) + rng.normal(size=(len(i), 1, 3)) * [.0012, .002, .0012]; T = norm(np.gradient(P, axis=1)); N = np.broadcast_to([0., -1, 0], P.shape); B_ = norm(np.cross(N, T)); N = np.cross(T, B_); c = np.where(D2[j, i][:, None], hv, rod) * (1 + rng.normal(size=(len(i), 1)) * .06); X, F, r = [], [], []
    for p in range(4): fi = (math.tau * (p / 4 + q * 1.3))[..., None]; X.append(P + bm * .115 * (np.cos(fi) * B_ + np.sin(fi) * N)); F.append(c * (1 - .05 * p)); r.append(np.broadcast_to(bm * .118 * (.80 + .20 * np.sin(math.pi * q)), u.shape))
    X, F, r = np.concatenate(X), np.concatenate(F), np.concatenate(r); straa('strikk', X, r, S('garn'), np.clip(F, 0, 1)); mesh('bunn', np.array([(-1, .010, -.1), (1, .010, -.1), (1, .010, 2.1), (-1, .010, 2.1)]), np.array([[0, 1, 2, 3]]), S('klede'), rod * .60)
    n = 6000 if PROV else 15000; k = rng.integers(0, len(X), n); m = rng.integers(1, 8, n); P0 = X[k, m]; d = norm(rng.normal(size=(n, 3)) + [0, -.9, 0]); t = np.linspace(0, 1, 4)[None, :, None]; straa('garnlo', P0[:, None] + d[:, None] * t * rng.uniform(.006, .024, (n, 1, 1)) + rng.normal(size=(n, 4, 3)) * .003 * t, .00060 * (1.7 if PROV else 1), S('lo'), np.clip(F[k] * 1.25, 0, 1))
    # gullramme med perlekant
    def rkt(P, b_, h, r): a, d = np.abs(P[:, 0]) - b_ + r, np.abs(P[:, 2] - 1) - h + r; return np.hypot(np.maximum(a, 0), np.maximum(d, 0)) + np.minimum(np.maximum(a, d), 0) - r
    def ram(P): d = rkt(P, B2 - .052, H2 - .052, .060); return np.minimum(lengde(np.stack([np.maximum(np.abs(d) - .022, 0), P[:, 1] + .036], 1)) - .025, np.maximum(.038 - d, np.abs(P[:, 1] + .002) - .026) - .004)
    Form(ram, (-.80, -.12, -.08), (.80, .06, 2.08), .009).vis('ramme', S('gull'), np.ones(3), 0); O = [(x_, z_) for x_ in np.linspace(-B2 + .150, B2 - .150, 23) for z_ in (.116, 1.884)] + [(x_, z_) for z_ in np.linspace(.150, 1.850, 35)[1:-1] for x_ in (-B2 + .116, B2 - .116)]
    V, Fk = kulenett(16, 10); mesh('perler', (V[None] * .0185 + np.array([(x_, -.045, z_) for x_, z_ in O])[:, None]).reshape(-1, 3), [np.concatenate([q_ + len(V) * k_ for k_ in range(len(O))]) for q_ in Fk], S('gull'))
    # stjerna: fasetter mot en rygg i hver tagg, med en smal kantlist rundt
    a = np.linspace(0, math.tau, 721)[:-1]; R1 = .50
    def omriss(rad, inn=.47): s_ = math.pi / 5; b_ = np.abs((a + s_) % (2 * s_) - s_); ax, ay, bx, by = rad, 0., rad * inn * math.cos(s_), rad * inn * math.sin(s_); ex, ey = bx - ax, by - ay; return (ax * ey - ay * ex) / (np.cos(b_) * ey - np.sin(b_) * ex)
    lag_ = [(1.0, .00), (1.0, -.045), (.992, -.056), (.975, -.064), (.94, -.070), (.925, -.066), (.912, -.056), (.90, -.054)] + [(k_, -.054 - .088 * (1 - (k_ / .90) ** 1.12)) for k_ in np.linspace(.895, .0, 40)]; V = np.concatenate([np.stack([omriss(R1) * k_ * np.sin(a), np.full(len(a), y_), 1 + omriss(R1) * k_ * np.cos(a)], 1) for k_, y_ in lag_]); m = len(a); q_ = np.arange((len(lag_) - 1) * m).reshape(-1, m); w = np.roll(q_, -1, 1); st_ = mesh('stjerne', V, np.stack([q_, w, w + m, q_ + m], -1).reshape(-1, 4), S('gull')); st_.data.set_sharp_from_angle(angle=math.radians(14))
    return dict(glimt=(6, .030), bunn=None, vignett=.28, glod=(.08, .05, .03), etter=lambda I, G: bl(bl(uskarp(I, .0021 * len(I)), uskarp(I, .010 * len(I)), .30), I * .94 + .06 * uskarp(I, .004 * len(I)), glatt(.3, .8, uskarp(G, .002 * len(I)))))
def pott():
    kamera((0, -6, 2.0), (.0, 0, .93), 2.56, 22, .05, (0, -.5, 1.)); lyssett('#ffe0b8', '#ffd0a0', '#ffb8a0', '#4a3a34', '#241812', fyll=1.5, bak=.8, prikker=30)
    pr = [(0, .16), (.22, .165), (.42, .22), (.60, .36), (.685, .55), (.665, .74), (.575, .90), (.515, .985), (.505, 1.04), (.545, 1.085), (.60, 1.11), (.625, 1.135), (.615, 1.165), (.575, 1.170), (.535, 1.140), (.500, 1.08), (.47, .98)]; drei('gryte', pr, 'hamret', m=110, n=160)
    for v in (.985,): ror('list', [(.525 * math.cos(a), .525 * math.sin(a), v + .012) for a in np.linspace(0, math.tau, 60)], .020, 'messing', None, 12, 120)
    for k in range(22): a = k / 22 * math.tau + .14; ball('nagle', (.664 * math.cos(a), .664 * math.sin(a), .765), .024, 'gull', None, None, 18)
    for a in (-2.35, -.79, 1.57): d = np.array([math.cos(a), math.sin(a)]); ror('fot', [(*(d * .40), .30), (*(d * .50), .16), (*(d * .53), .05), (*(d * .60), .0)], (.085, .072, .055, .062), 'messing', None, 18, 26)
    for s in (-1, 1): ror('ore', [(s * .60, 0, .90), (s * .78, -.02, .98), (s * .90, -.03, .88), (s * .86, -.03, .70), (s * .70, -.01, .66)], (.040, .038, .040, .038, .040), 'messing', None, 18, 50)
    # mynter: haug i gryta, noen som renner over kanten og ligger foran
    k = .50; mynthaug(lambda x, y: 1.10 + .42 * max(0., 1 - (x * x + y * y) / k ** 2) ** .8 if x * x + y * y < k * k else float('nan'), 74, .135, (-k, k, -k, k), .42, .25)
    g = np.random.default_rng(6)
    for p, n, r in (((-.47, -.36, 1.17), (-.5, -.6, .8), .135), ((-.60, -.36, 1.03), (-.75, -.7, .25), .135), ((-.68, -.38, .83), (-.8, -.6, .1), .13), ((.50, -.34, 1.16), (.5, -.55, .8), .135), ((.64, -.28, 1.02), (.85, -.6, .2), .135), ((.12, -.60, 1.16), (.1, -.8, .6), .135), ((.74, -.42, .72), (.6, -.8, .3), .125), ((-.10, .1, 1.78), (.3, -1, .4), .12), ((.24, .0, 1.72), (-.5, -1, .1), .115)): mynt(p, n, r, g.uniform(0, 360))
    def gulv(x, y): return .02 + .05 * math.exp(-((abs(x) - .55) / .30) ** 2 - ((y + .52) / .25) ** 2)
    mynthaug(gulv, 30, .13, (-.98, .98, -.80, -.30), .35, .3)
    rd = lin('#a50d20'); Bd = Form(lambda P: np.maximum(np.abs(np.hypot(P[:, 0], P[:, 1]) - .700) - .012, np.abs(P[:, 2] - .575 - .012 * np.sin(np.arctan2(P[:, 1], P[:, 0]) * 7)) - .062), (-.8, -.8, .45), (.8, .8, .72), .014).vis('bånd', S('klede'), rd, .2); lo('bånd', Bd, np.minimum(rd * 1.3, 1), 6000, .020, .0012); sloyfe((0, -.71, .585), (0, -1, .06), .46, rd, 'klede', opp=(0, 0, 1), haler=((-30, .92), (26, .86)), tykk=.022, fuzz=7000)
    return dict(maal=(512, 512), alfa=True, maks=45, glimt=(9, .026), bunn=None, glod=(.05, .02, 0), eks=.80)
def kron(slag='kron'):
    k = slag == 'kull'; kamera((0, -6, 0), (0, 0, 0), 2.13, 14, .0); lyssett('#ffe2b8', '#a8c0ff' if k else '#ffd9b0', '#ffc0a0', '#2c3242' if k else '#4a3a30', '#12141c' if k else '#1c120c', fyll=.6, bak=0., prikker=10); lampe((-2.6, -2.2, 3.0), (0, 0, 0), 150, '#ffe6c4', .8); lampe((2.6, -1.6, -2.2), (0, 0, 0), 46 if k else 26, '#a4bcff' if k else '#ff9a5a', 1.2); stormynt(slag, (0, 0, 0), rot(x=90), 1., glo=.30, skaal=-.11)
    return dict(maal=(384, 384), alfa=True, maks=25, glimt=(4, .035), bunn=None, glod=(.05, .02, 0), eks=1., myk=.0005 if k else .0014)
def kull_(): return kron('kull')

KORT = dict(tyv=tyv, robin=robin, vakt=vakt, snylter=snylter, bytte=bytte, skatt=skatt, mynt=mynt_, storm=storm, dobbel=dobbel, lodd=lodd, bak=bak, pott=pott, kron=kron, kull=kull_)
import inspect; KILDE = {k: inspect.getsource(f).split('    def teppe(')[0].split('    return dict(')[0] for k, f in KORT.items()}; _k = open(__file__).read(); _d = '# ' + '-' * 64 + ' '; GRUNN = _k.split(_d + 'bakteppe og framkalling')[0] + _k.split(_d + 'kortene')[1].split('def tyv():\n')[0]
def kjor(navn, tid=None):
    t = time.time(); nullstill(); o = KORT[navn](); b, h = o.pop('maal', (480, 672)); teppe = o.pop('teppe', None); print(f'{navn}: bygd på {time.time() - t:.0f} s', flush=True); alfa = o.get('alfa', False)
    B, H, pr, ru = (b // 2, h // 2, 20, 1) if PROV else (b, h, 20, 1) if RASK else (b * 5 // 4, h * 5 // 4, 16, 1 if BIT else int(os.environ.get('KORT_RUNDER', 4))); T = teppe(B, H).I if teppe else None
    if BIT and T is not None: T = T[H - round(BIT[3] * H):H - round(BIT[2] * H), round(BIT[0] * B):round(BIT[1] * B)]
    im = fotografer(navn, B, H, pr, ru, tid, T, alfa)
    if BIT: h, b = im[0].shape[:2]; o.update(vignett=0, bunn=None, sno=None, glimt=(0, 0)); navn += '-bit'
    if im is not None: ferdig(navn, im, B=b, H=h, **o)
if __name__ == '__main__':
    tid = float(sys.argv[sys.argv.index('--tid') + 1]) if '--tid' in sys.argv else None; ider = [a for a in sys.argv[1:] if a in KORT] or list(KORT)
    for n in ider: kjor(n, tid)
