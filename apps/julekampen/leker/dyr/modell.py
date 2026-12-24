"""De åtte dyrene man kan adoptere, og tingene rundt dem: halsbånd, matskål, kurv, flue og trone. Brukes av alle lekene med kjeledyr.
Blender har x framover, z opp og y til siden (spillet har y opp, og z til siden er minus y her). Hver del har origo i leddet sitt, så koden kan vri den.
Målene i leker/felles/dyr/maal.js skrives herfra, så ledd og modell alltid er enige.
Under arbeidet: DYR_BARE=hund,katt bygger bare noen (resten hentes fra DYR_LAGER), DYR_BILDE=<mappe> tegner bilder av det DYR_HVA sier, og DYR_FIN=1 tegner dem med en finere utgave enn den spillet får.
Grenser: hele dyret under 5500 trekanter (to forbein og to bakbein), hodet under 2400."""
import bmesh, json, math, os, random, numpy as np
from mathutils import Vector as V, Matrix, noise
from mathutils.bvhtree import BVHTree
IDER = ['hund', 'katt', 'rev', 'pinnsvin', 'skunk', 'elg', 'gris', 'kanin']
SVART, HVIT, KREM, GULL, ROSA, GAP, GAP2, TUNGE = '#171226', '#f6f2ea', '#fbe8cb', '#ffc93c', '#f08a9b', '#8e2434', '#561424', '#f2727f'

def bygg(L):
    if os.environ.get('DYR_HVA') == 'marsvin':  # Julemarsvinet: bare et sprite-ark (marsvin.py ved siden av). Stopper før pakkinga, så modell.glb blir stående urørt
        import importlib.util as iu; q = iu.spec_from_file_location('marsvin', 'leker/dyr/marsvin.py'); mv = iu.module_from_spec(q); q.loader.exec_module(mv); mv.tegn(L, lag_alt(L, 3, 'verktøy'), types_(globals()), os.environ['DYR_BILDE']); raise SystemExit('Julemarsvinet er tegnet, modell.glb er ikke rørt')
    lager = os.environ.get('DYR_LAGER'); ut, MAAL = lag_alt(L, 1, lager)
    for id in IDER:
        d = {o.name.split('_')[-1]: sum(len(p.vertices) - 2 for p in o.data.polygons) for o in ut if o.name.startswith(f'dyr_{id}_')}
        if d: print('lek-sum', id, sum(d.values()) + d['fram'] + d['bak'], d)
    print('lek-sum ting', {o.name[4:]: sum(len(p.vertices) - 2 for p in o.data.polygons) for o in ut if o.name.count('_') == 1})
    if len(MAAL) == 8: skriv_maal(MAAL)
    if os.environ.get('DYR_BILDE'):
        fine = ut
        if os.environ.get('DYR_FIN'):
            for o in ut: o.name = 'x' + o.name; o.hide_render = True  # ellers står de i veien for lyset når den fine utgaven bakes
            fine, _ = lag_alt(L, 3, lager and lager + '-fin')
        tegn(L, fine, MAAL, os.environ['DYR_BILDE'], lager)
        if fine is not ut:
            for o in fine: L.D.objects.remove(o)
            for o in ut: o.name = o.data.name = o.name[1:]
        for o in ut: o.hide_render = False; o.data.materials.clear(); o.data.materials.append(L.D.materials.get('m') or L.D.materials.new('m'))
    return ut

def types_(g):
    import types; return types.SimpleNamespace(**g)

def lag_alt(L, fin, lager, humor=0):  # humor: -1 trist, 0 som i spillet, 1 stolt (bare til bildene)
    lin = L.lin; ut = []; MAAL = {}; bare = [b for b in os.environ.get('DYR_BARE_STOR', os.environ.get('DYR_BARE', '')).split(',') if b]; tett = 1 + (fin > 1)
    # ---------------------------------------------------------------- Verktøy
    def lerp(a, b, u): return a + (b - a) * u
    def trinn(a, b, x): x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x)
    def bland(a, b, u): return [x + (y - x) * u for x, y in zip(a, b)]
    def snu(o, M): o.data.transform(M); return o
    def Q(p, r, s=(1, 1, 1), seg=14, rot=None, farge='#ffffff', glod=1):
        o = L.kule((0, 0, 0), r, farge, glod=glod, seg=seg, s=s); return snu(o, Matrix.Translation(p) @ (Matrix.Rotation(rot[0], 4, rot[1]) if rot else Matrix()))
    def par(f): return [f(1), f(-1)]
    def kurv(P, m=5):  # myk kurve gjennom punktene
        P = [V(p) for p in P]; r = []
        for i in range(len(P) - 1):
            a, b, c, d = P[max(0, i - 1)], P[i], P[i + 1], P[min(len(P) - 1, i + 2)]
            for k in range(m): f = k / m; r.append(b + (c - a) * (.5 * f) + (a * 2 - b * 5 + c * 4 - d) * (.5 * f * f) + (b * 3 - c * 3 + d - a) * (.5 * f ** 3))
        return r + [P[-1]]
    def blad(P, b, t, farge, side=(0, 1, 0), n=8, glod=1, flat=None):  # flatt rør langs P: b(u) er halve bredden langs side, t(u) er halve tykkelsen. flat: retningen den flate sida vender, i stedet for side
        P = [V(p) for p in P]; m = len(P); ve = []; n *= tett
        for i, p in enumerate(P):
            T = (P[min(m - 1, i + 1)] - P[max(0, i - 1)]).normalized(); S = V(side); S = (S - T * S.dot(T)).normalized(); N = T.cross(S); u = i / (m - 1)
            if flat: N = V(flat); N = (N - T * N.dot(T)).normalized(); S = N.cross(T)
            bb, tt = b(u) if callable(b) else b, t(u) if callable(t) else t
            ve += [p + S * (math.cos(k / n * math.tau) * bb) + N * (math.sin(k / n * math.tau) * tt) for k in range(n)]
        fa = [(i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k) for i in range(m - 1) for k in range(n)]
        return L.objekt('b', ve, fa + [tuple(range(n))[::-1], tuple((m - 1) * n + k for k in range(n))], farge, glod)
    def ende(u, r, sp=.16): return r * (max(.02, 1 - max(0, u - 1 + sp) ** 2 / sp ** 2) ** .5) * (max(.02, 1 - max(0, sp - u) ** 2 / sp ** 2) ** .5)  # avrundede ender
    def tur(P, r, farge, n=6, glod=1, sp=.16):  # rundt rør med en ramme som følger banen, så det aldri vrenger seg
        P = [V(p) for p in P]; m = len(P); ve = []; S = None; n *= tett
        for i, p in enumerate(P):
            T = (P[min(m - 1, i + 1)] - P[max(0, i - 1)]).normalized(); S = (S - T * S.dot(T)).normalized() if S else T.orthogonal().normalized(); N = T.cross(S); u = i / (m - 1); q = ende(u, r(u) if callable(r) else r, sp); ve += [p + (S * math.cos(k / n * math.tau) + N * math.sin(k / n * math.tau)) * q for k in range(n)]
        return L.objekt('b', ve, [(i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k) for i in range(m - 1) for k in range(n)] + [tuple(range(n))[::-1], tuple((m - 1) * n + k for k in range(n))], farge, glod)
    def drei(P, farge, n=16, glod=1, f=None, glatt=True):  # dreid form: P = [(radius, høyde)] nedenfra og opp
        ve = [(math.cos(k / n * math.tau) * r * (f(k / n * math.tau, j) if f else 1), math.sin(k / n * math.tau) * r * (f(k / n * math.tau, j) if f else 1), z) for j, (r, z) in enumerate(P) for k in range(n)]
        fa = [(j * n + k, j * n + (k + 1) % n, (j + 1) * n + (k + 1) % n, (j + 1) * n + k) for j in range(len(P) - 1) for k in range(n)]
        if sum((P[j + 1][1] - P[j][1]) * (P[j][0] + P[j + 1][0]) for j in range(len(P) - 1)) < 0: fa = [q[::-1] for q in fa]
        return L.objekt('d', ve, fa, farge, glod, glatt)
    def treet(o): return BVHTree.FromPolygons([v.co.copy() for v in o.data.vertices], [tuple(p.vertices) for p in o.data.polygons])
    def pels(o, f, k=1):  # f(punkt, normal) gir fargen. Litt ujevnhet gjør den til filt
        L.mal(o, '#ffffff'); return L.farg(o, lambda p, n, c: [x * (1 + .10 * k * noise.noise(p * 11) + .07 * k * noise.noise(V((p.x * 7, p.y * 26, p.z * 26)))) for x in f(p, n)])
    def hud(obs, vox=.028, glatt=6, buler=0, frek=14):  # smelter kuler sammen til én myk form
        o = L.slaa(obs, 'm'); L.endre(o, ('REMESH', dict(mode='VOXEL', voxel_size=vox)), ('SMOOTH', dict(factor=.6, iterations=glatt)))
        if buler:
            m = o.data; N = [v.normal.copy() for v in m.vertices]
            for v, n in zip(m.vertices, N): v.co += n * buler * (noise.noise(v.co * frek) + .5 * noise.noise(v.co * frek * 2.3))
        return o
    def tynn(o, polys): polys *= fin; L.endre(o, ('DECIMATE', dict(ratio=min(1, polys / max(1, len(o.data.polygons) * 2))))); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); return o
    def myk(obs, polys, f, vox=.028, glatt=6, buler=0, frek=14): return pels(tynn(hud(obs, vox, glatt, buler, frek), polys), f if callable(f) else (lambda p, n, c=lin(f): c))
    def kappe(M, R, t0, t1, n, ringer, farge, glod=1, el=(1, 1)):  # et stykke av en kule rundt aksen z i M. el: smalere eller høyere enn en sirkel
        pol = t0 <= 0; j0 = 1 if pol else 0; ve = [M @ V((math.sin(t) * math.cos(w) * R, math.sin(t) * math.sin(w) * R, math.cos(t) * R)) for j in range(j0, ringer + 1) for k in range(n) for ex, ey in [(math.cos(k / n * math.tau) * el[0], math.sin(k / n * math.tau) * el[1])] for t in [lerp(t0, t1, j / ringer) * math.hypot(ex, ey)] for w in [math.atan2(ey, ex)]]; r = ringer - j0
        fa = [(j * n + k, (j + 1) * n + k, (j + 1) * n + (k + 1) % n, j * n + (k + 1) % n) for j in range(r) for k in range(n)]
        if pol: ve.append(M @ V((0, 0, R))); fa += [(len(ve) - 1, k, (k + 1) % n) for k in range(n)]
        return L.objekt('kp', ve, fa, farge, glod)
    def ramme(c, d):  # matrise med z langs d og y så langt opp som mulig
        d = V(d).normalized(); x = V((0, 0, 1)).cross(d).normalized(); y = d.cross(x); return Matrix.Translation(c) @ Matrix((x, y, d)).transposed().to_4x4()
    def lapp(tre, c, d, rx, ry, farge, vri=0, n=16, loft=.008, form=None, ringer=(.5, .86, 1)):  # en påsydd lapp som følger overflaten: c er omtrent midten, d er utover
        M = ramme(V(c), d); d = V(d).normalized(); ve = []; n *= tett
        def paa(x, y, l): p = M @ V((x * math.cos(vri) - y * math.sin(vri), x * math.sin(vri) + y * math.cos(vri), 0)); h = tre.ray_cast(p + d * .6, -d, 1.6); return h[0] + h[1] * l if h[0] else p
        ve.append(paa(0, 0, loft))
        for r in ringer: ve += [paa(math.cos(a) * rx * r * g, math.sin(a) * ry * r * g, loft if r < 1 else -.004) for a in [k / n * math.tau for k in range(n)] for g in [form(a) if form else 1]]
        return L.objekt('la', ve, [(0, 1 + k, 1 + (k + 1) % n) for k in range(n)] + [(1 + j * n + k, 1 + (j + 1) * n + k, 1 + (j + 1) * n + (k + 1) % n, 1 + j * n + (k + 1) % n) for j in range(len(ringer) - 1) for k in range(n)], farge)

    def baand(tre, P, b, farge, midt=(.10, 0, .28), n=4, loft=.008, ut_=None):  # et påsydd bånd langs P på overflaten. b(u) er halve bredden. ut_ er retningen ut fra flata, ellers bort fra midt
        P = [V(p) for p in P]; m = len(P); ve = []
        for i, p in enumerate(P):
            T = (P[min(m - 1, i + 1)] - P[max(0, i - 1)]).normalized(); d = (V(ut_) if ut_ else p - V(midt)).normalized(); S = T.cross(d).normalized(); u = i / (m - 1); bb = b(u) if callable(b) else b
            for j in range(n + 1):
                x = (j / n * 2 - 1) * bb; h = tre.ray_cast(p + S * x + d * .5, -d, 1.5); ve.append((h[0] + h[1] * (loft if 0 < j < n and 0 < i < m - 1 else -.003)) if h[0] else p + S * x)
        return L.objekt('ba', ve, [(i * (n + 1) + j, i * (n + 1) + j + 1, (i + 1) * (n + 1) + j + 1, (i + 1) * (n + 1) + j) for i in range(m - 1) for j in range(n)], farge)
    def form(deler, q, hs=1, kx=1, st=1):  # hs: hodet større, kx: kroppen kortere, st: hele dyret
        for n, obs in deler.items():
            M = Matrix.Scale(hs * st, 4) if n in ('hode', 'kjeve', 'lokk') else Matrix.Diagonal((kx * st, st, st, 1)) if n == 'kropp' else Matrix.Scale(st, 4)
            for o in obs: snu(o, M)
        f = lambda v, a: [x * a for x in v]; gm = q['nakke']; q.update(nakke=[gm[0] * kx * st, gm[1] * st], kjeve=f(q['kjeve'], hs * st), nese=f(q['nese'], hs * st), oyne=f(q['oyne'], hs * st), hatt=f(q['hatt'], hs * st), topp=(gm[1] + (q['topp'] - gm[1]) * hs) * st if q['topp'] > gm[1] else q['topp'] * st, rygg=q['rygg'] * st)
        for n in ('hale', 'tiss'): q[n] = [q[n][0] * kx * st, q[n][1] * st]
        for n in ('fram', 'bak'): q[n] = [q[n][0] * kx * st, q[n][1] * st, q[n][2] * st]
        h = q['hals']; q['hals'] = [h[0] * kx * st, h[1] * st, h[2] * st, h[3]]; return deler, q

    # ---------------------------------------------------------------- Ansiktet
    def oye(tre, s, y, z, R, iris, hudf, lokk=0, skjev=0, se=(0, 0), pup=(.62, .62), ut_=.42, hoy=1.14, dyp=.40, ir_=(.44, .92)):
        """Et øye på siden s: hvitt, iris, blank pupill, glimt og et øyelokk som er lokk (0 til 1) lukket. Gir (det som sitter på hodet, det lukkede lokket, midten)."""
        if humor < 0: lokk = max(lokk, .30) + .05; skjev = .50; se = (se[0], -.16)
        elif humor > 0: lokk *= .5; se = (se[0], .06)
        h = tre.ray_cast(V((3, s * y, z)), V((-1, 0, 0)), 5)[0] or V((.4, s * y, z)); d = V((1, s * ut_, .10)).normalized(); c = h - d * R * dyp; M = ramme(c, d) @ Matrix.Diagonal((1, hoy, 1, 1)); x, op = V(M.col[0][:3]).normalized(), V(M.col[1][:3]).normalized()
        b = (d + x * se[0] + op * se[1]).normalized(); B = ramme(c, b) @ Matrix.Diagonal((1, hoy, 1, 1)); fi = lin(iris); D = [kappe(M, R, .62, 1.70, 12 * tett, 2 * tett, HVIT, 1.08)]
        ni = 13 * tett; ir = kappe(B, R * 1.018, *ir_, ni, 2, iris, 1.08); a = ir.data.color_attributes['Col'].data
        for q in range(len(a)): u = (q // ni) / 2; f = bland([min(1, w * 1.7) for w in fi], [w * .34 for w in fi], trinn(.5, 1, u)); a[q].color = (*f, a[q].color[3])
        D += [ir, kappe(B, R * 1.036, 0, 1, 12 * tett, 2 * tett, SVART, el=pup)]
        def glimt(v, r, n, g): v = v.normalized(); return kappe(ramme(c + V(((v.x), (v.y), (v.z))) * R * 1.045 + op * v.dot(op) * R * (hoy - 1), v) @ Matrix.Diagonal((1, 1, .40, 1)), R * r, 0, 1.5, n * tett, 2 if r > .15 else 1, '#ffffff', g)
        gx = .45 + .55 * pup[0] / .62; D += [glimt(b + op * .06 - x * .24 * gx, .15 * (.35 + .65 * gx), 7, 1.4), glimt(b - op * .40 + x * .28 * gx, .09, 5, 1.3)] if humor < 0 else [glimt(b + op * .42 - x * .32 * gx, .22 * (.35 + .65 * gx), 7, 1.5), glimt(b - op * .38 + x * .34 * gx, .11, 5, 1.35)]  # triste øyne: glimtet må ligge under lokket
        def lo(l, r, n=10 * tett):
            ak = (op - d * .42 + V((0, s * skjev, 0))).normalized(); rg = 4 * tett; o = kappe(Matrix.Translation(c) @ ak.to_track_quat('Z', 'Y').to_matrix().to_4x4() @ Matrix.Diagonal((1, 1, hoy, 1)), R * r, 0, lerp(1.05, 2.45, l), n, rg, hudf); a = o.data.color_attributes['Col'].data; f = lin(hudf)
            for q in range(len(a)): a[q].color = (*[w * (.60 if (rg - 1) * n <= q < rg * n else 1) for w in f], 1)
            return o
        if lokk > 0: D.append(lo(lokk, 1.10))
        rl = 1.17; L_ = [kappe(M, R * rl, 0, 1.70, 11 * tett, 2 * tett, hudf)]; bue = [c + (M.to_3x3() @ (V((math.sin(w) * .90, -.10 - .42 * math.cos(w), 0)) + V((0, 0, 1)) * max(0, (rl + .015) ** 2 - (math.sin(w) * .90) ** 2 - (.10 + .42 * math.cos(w)) ** 2) ** .5)) * R for w in [lerp(-1.3, 1.3, k / 6) for k in range(7)]]
        L_.append(tur(bue, R * .11, '#2c1826', n=3 if tett < 2 else 4)); return D, L_, c
    def bryn(tre, s, y, z, R, r, farge, loft=0, vri=0, ut_=.42, dyp=.40, lang=.80, opp=1.30):  # øyenbrynet følger øyet, så det aldri svever. loft: høyere, vri: over 0 løfter den ytre enden, under 0 den indre
        if humor < 0: vri, loft = -.42, loft * .3 + .05
        elif humor > 0: loft += .16; vri = vri * .5 + .04
        h = tre.ray_cast(V((3, s * y, z)), V((-1, 0, 0)), 5)[0] or V((.4, s * y, z)); d = V((1, s * ut_, .10)).normalized(); c = h - d * R * dyp; M = ramme(c, d); x, op = V(M.col[0][:3]).normalized() * s, V(M.col[1][:3]).normalized()
        return tur([c + (x * math.sin(w) * 1.02 + op * (math.cos(w) * opp + loft + vri * math.sin(w)) + d * (.34 - .10 * abs(w))) * R for w in [lerp(-lang, lang, k / 5) for k in range(6)]], lambda u: r * (1.15 - .5 * u), farge, n=5, sp=.42)
    def slapp(obs, rot, s, ut_, bak=0):  # bildene av triste dyr: ørene henger. ut_: vinkel ut til siden, bak: vinkel bakover
        if humor < 0: M = Matrix.Translation(rot) @ Matrix.Rotation(-s * ut_, 4, 'X') @ Matrix.Rotation(-bak, 4, 'Y') @ Matrix.Translation(-V(rot)); [snu(o, M) for o in obs]
    def hode(kl, polys, f, cx, zf, A=1.75, loft=.06, dyp=.10, p=2.2, vox=.027, glatt=7, buler=.004, kjevef=None, tunge=True, leppe=.013, vidde=.985, skjev=0, bak=.5):
        """Hodet smeltes av kuler, og munnen skjæres ut rundt (cx, 0): munnlinja har høyden zf foran og løftes med loft i munnvikene. Gir (hode, tre, kjevedelene, hengselet, munnlinja)."""
        if humor < 0: zf += loft * .45; loft *= -.55; p = 1.8; skjev = 0
        elif humor > 0: loft *= 1.12
        o = hud(kl, vox, glatt, buler, 16); tre = treet(o)
        def zm(a): return zf + loft * min(1.2, abs(a) / A) ** p + skjev * a
        def kant(a): d = V((math.cos(a), math.sin(a), 0)); h = tre.ray_cast(V((cx, 0, zm(a))) + d * 1.5, -d, 3); return h[0] or V((cx, 0, zm(a))) + d * .2
        for v in o.data.vertices:
            a = math.atan2(v.co.y, v.co.x - cx)
            if abs(a) < A and v.co.z < zm(a) and v.co.z > zf - dyp * 2.2: v.co.z = lerp(v.co.z, zm(a), trinn(A, A * .93, abs(a)))
        tynn(o, polys); gap = lin(GAP)
        def ff(q, n):
            a = math.atan2(q.y, q.x - cx); inne = abs(a) < A and abs(q.z - zm(a)) < .016 and n.z < -.6 and (kant(a) - q).length > .030; return gap if inne else f(q, n)
        pels(o, ff); D = []; n = 18 * tett; R0 = kant(0).x - cx; rA = (kant(A * .97) - V((cx, 0, zm(A)))).length; K = V((cx - .03, 0, lerp(zf, zm(A), .6))); P = []
        for k in range(n):
            a = (k / n * 2 - 1) * math.pi
            if abs(a) <= A: h = kant(a); r = math.hypot(h.x - cx, h.y) * vidde; z = zm(a)
            else: u = (abs(a) - A) / (math.pi - A); r = lerp(rA * vidde, rA * bak, trinn(0, .5, u)); z = zm(A)
            P.append(V((cx + math.cos(a) * r, math.sin(a) * r, z)))
        c0 = V((cx + R0 * .34, 0, 0)); ve = list(P)
        for fa_, dz in ((.97, -.42), (.78, -.84), (.42, -1)): ve += [V((c0.x + (q.x - c0.x) * fa_, q.y * fa_, q.z * lerp(1, 0, 1 - fa_ if fa_ < .5 else 0) + dz * dyp * (1 if q.x > cx - .02 else .8))) for q in P]
        kf = kjevef or f; u_ = pels(L.objekt('kj', ve, [(j * n + k, (j + 1) * n + k, (j + 1) * n + (k + 1) % n, j * n + (k + 1) % n) for j in range(3) for k in range(n)] + [tuple(3 * n + k for k in range(n))[::-1]], '#ffffff'), kf); D.append(u_)
        inn = lambda s, dz: [V((c0.x + (q.x - c0.x) * s, q.y * s, q.z + dz)) for q in P]
        D.append(pels(L.objekt('lp', list(P) + inn(.90, .004), [(k, (k + 1) % n, n + (k + 1) % n, n + k) for k in range(n)], '#ffffff'), kf))
        g_ = L.objekt('gp', inn(.90, .004) + inn(.72, -.030), [(k, (k + 1) % n, n + (k + 1) % n, n + k) for k in range(n)] + [tuple(n + k for k in range(n))], GAP); a = g_.data.color_attributes['Col'].data
        for q in range(len(a)): a[q].color = (*(lin(GAP) if q < n else lin(GAP2)), 1)
        D.append(g_); W = max(q.y for q in P)
        if tunge: D.append(Q((cx + R0 * .44, 0, zf - .010), 1, (R0 * .42, W * .46, .024), seg=8 * tett, farge=TUNGE, glod=1.07))
        for q in D: snu(q, Matrix.Translation(-K))
        S = [kant(a) for a in [lerp(-A * 1.13, A * 1.13, k / 18) for k in range(19)]]; S = [q + V((q.x - cx, q.y, 0)).normalized() * .003 for q in S]
        return o, tre, D, K, tur(S, leppe, '#3a1620', n=4 if tett < 2 else 3, sp=.12), dict(R0=R0, W=W, zf=zf, cx=cx, zm=zm, kant=kant, K=K)

    # ---------------------------------------------------------------- Bein, haler og ører
    def bein(h, r, laar, pote, f, polys=205, knekk=0, pr=1.2):  # origo i hofta, foten på z = -h. En kule i leddet gjør at det aldri blir glipe
        lx, ly, lz = laar; k = [Q((0, 0, -.02), 1, (lx, ly, lz)), blad([(0, 0, -.02), (knekk * .6, 0, -h * .42), (knekk, 0, -h * .62), (0, 0, -h + pote * .8)], lambda u: lerp(min(ly * .92, r * 1.25), r, min(1, u * 1.6)), lambda u: lerp(min(ly * .92, r * 1.3), r, min(1, u * 1.6)), '#ffffff', side=(0, 1, 0), n=12), Q((pote * .32, 0, -h + pote * .62), pote, (pr, 1, .72))]
        o = hud(k, .024, 5)
        for v in o.data.vertices:
            if v.co.z < -h + .012: v.co.z = -h + .012 * trinn(-h - .05, -h + .012, v.co.z)
        return pels(tynn(o, polys), f)
    def taer(h, pote, farge, pr=1.2, n=2, r=.012):  # streker mellom tærne
        D = []
        for k in range(n):
            y = (k - (n - 1) / 2) * pote * .62; x = pote * .32 + pote * pr * (.93 if n > 1 else 1); D.append(tur([(x - pote * .22, y * .98, -h + pote * .62 + pote * .50), (x + .004, y, -h + pote * .80), (x + .012, y, -h + pote * .45)], r, farge, n=3 if tett < 2 else 4, sp=.4))
        return D
    def ferdig(id, navn, obs): o = L.slaa(obs, f'dyr_{id}_{navn}'); ut.append(o); return o
    return_ = dict(locals()); import types; G = types.SimpleNamespace(**return_)
    if lager == 'verktøy': return G

    egne = {}
    for id in IDER:
        fil = lager and f'{lager}/{id}.blend'
        if bare and id not in bare and not humor and fil and os.path.exists(fil):
            with L.D.libraries.load(fil) as (fra, til): til.objects = [n for n in fra.objects if n.startswith(f'dyr_{id}_')]
            for o in til.objects: L.C.scene.collection.objects.link(o); ut.append(o)
            MAAL[id] = json.load(open(f'{lager}/{id}.json')); continue
        if bare and id not in bare: continue
        deler, maal = globals()['lag_' + id](G); mine = [ferdig(id, n, obs) for n, obs in deler.items()]; MAAL[id] = maal; egne[id] = mine
    ting = 'ting'; fil = lager and f'{lager}/{ting}.blend'
    if humor: pass
    elif bare and ting not in bare and fil and os.path.exists(fil):
        with L.D.libraries.load(fil) as (fra, til): til.objects = [n for n in fra.objects if n.startswith('dyr_')]
        for o in til.objects: L.C.scene.collection.objects.link(o); ut.append(o)
    else: egne[ting] = [ferdig2(L, o, n, ut) for n, o in lag_ting(G).items()]
    # Skygge i krokene, hver del for seg siden delene rører på seg
    for o in ut: o.hide_render = True
    for id, mine in egne.items():
        for o in mine:
            o.hide_render = False; hvit = o.name in ('dyr_halsband',); L.ao([o], .22 if id != 'ting' else .4, .35 if hvit else .78, sky=(.42, .22, .34), samples=14); o.hide_render = True
            a = o.data.color_attributes['Col'].data; q = np.empty(len(a) * 4, np.float32); a.foreach_get('color', q); q = q.reshape(-1, 4); q[:, :3] = (np.round(np.clip(q[:, :3], 0, 1) ** (1 / 2.2) * 56) / 56) ** 2.2; a.foreach_set('color', q.ravel())
        if lager:
            os.makedirs(lager, exist_ok=True); L.D.libraries.write(f'{lager}/{id}.blend', set(mine), fake_user=True)
            if id in MAAL: json.dump(MAAL[id], open(f'{lager}/{id}.json', 'w'))
    for o in ut: o.hide_render = False
    return ut, MAAL
def ferdig2(L, obs, navn, ut): o = L.slaa(obs, 'dyr_' + navn); ut.append(o); return o

def skriv_maal(M):
    f = lambda v: '[' + ', '.join(f(x) if isinstance(x, (list, tuple)) else f'{x:.3f}'.rstrip('0').rstrip('.') for x in v) + ']' if isinstance(v, (list, tuple)) else f'{v:.3f}'.rstrip('0').rstrip('.')
    linjer = ',\n'.join('  ' + id + ': { ' + ', '.join(f'{k}: {f(v)}' for k, v in M[id].items()) + ' }' for id in IDER)
    open('leker/felles/dyr/maal.js', 'w').write(f"""// Leddene til dyrene, slik modell.py i leker/dyr lager dem (fila skrives av modell.py). x er framover, y er opp, z er til siden. Dyret står på y = 0.
// nakke og hale: der hodet og halen er festet i kroppen. kjeve og nese: i hodets eget rom (målt fra nakken). fram og bak: hofta til beina [x, y, z], speilet på den andre siden.
// tiss: der strålen kommer ut. topp: øverste punkt. rygg: høyden på ryggen. hals: [x, y, radius, helling] for halsbåndet. str: skala i spillet.
// oyne: [x, y, halve avstanden mellom øynene, radius] og hatt: [x, y, bredde], begge i hodets eget rom, til solbriller og krone.
export const MAAL = {{
{linjer},
}};
""")

# ================================================================ Dyrene. Hver gir (deler, mål). Alt på hodet måles fra nakkeleddet N.
def maal(N, K, nese, hale, fram, bak, tiss, topp, rygg, hals, oyne, hatt, str_=1):
    return dict(nakke=[N.x, N.z], kjeve=[K.x, K.z], nese=nese, hale=hale, fram=fram, bak=bak, tiss=tiss, topp=topp, rygg=rygg, hals=hals, oyne=oyne, hatt=hatt, str=str_)
def glans(p, r=.018): return dict(p=p, r=r)

def lag_hund(G):
    Q, lin, tr, bl = G.Q, G.lin, G.trinn, G.bland; f, l, m = lin('#cf8f58'), lin('#fdeacd'), lin('#6f4427'); N = V((.40, 0, .94)); n9 = noise.noise
    kl = [Q((.20, 0, .69), .33, (1, 1, 1.06)), Q((-.08, 0, .66), .32, (1.2, 1, .98)), Q((-.36, 0, .69), .31, (1, 1.04, 1)), Q((.33, 0, .88), .235), Q(N, .2)]
    def fk(p, n): q = bl(f, l, tr(.55, .45, p.z + .03 * n9(p * 8))); return bl(q, l, tr(.10, .30, n.x) * tr(.27, .20, abs(p.y) + .02 * n9(p * 9)) * tr(.2, .3, p.x) * tr(1.0, .9, p.z))
    kr = G.myk(kl, 640, fk, buler=.004); kt = G.treet(kr)
    K_ = [kr, G.lapp(kt, (-.22, .03, .92), (0, .12, 1), .27, .27, '#6f4427', n=18, form=lambda a: 1 + .10 * math.sin(a * 3 + 1) + .07 * math.sin(a * 5)), G.lapp(kt, (-.44, -.30, .74), (-.35, -1, .25), .13, .11, '#6f4427', n=12, form=lambda a: 1 + .10 * math.sin(a * 2 + 1), ringer=(.6, 1))]
    fh = lambda p, n: bl(f, l, max(tr(.31, .36, p.x - .35 * max(0, p.z - .2) + .012 * n9(p * 9)), tr(.02, -.06, p.z)))
    ho, tre, kj, K, sm, mu = G.hode([Q((0, 0, 0), .2), Q((.12, 0, .30), .36, (1, 1.07, .97)), Q((.43, 0, .15), .20, (1.22, 1.22, .92)), Q((.27, .165, .13), .17), Q((.27, -.165, .13), .17)], 900, fh, cx=.37, zf=.048, loft=.110, p=2.2, dyp=.115, A=1.58, kjevef=lambda p, n: l)
    D, lo = [ho, sm, G.baand(tre, G.kurv([(.52, 0, .33), (.44, 0, .44), (.36, 0, .56), (.22, 0, .645), (.08, 0, .67)], 2), lambda u: .046 * (1 - .75 * u) + .012, '#fdeacd'), G.lapp(tre, (.40, .17, .375), (1, .62, .22), .175, .200, '#6f4427', n=18, form=lambda a: 1 + .06 * math.sin(a * 3 + .5))], []
    for s in (1, -1):
        a, b_, c = G.oye(tre, s, .160, .365, .120, '#7a4a22', '#6f4427' if s > 0 else '#cf8f58', se=(0, .03)); D += a; lo += b_
        ore = G.kurv([(.03, s * .22, .57), (.045, s * .40, .60), (.07, s * .50, .42), (.10, s * .49, .20), (.11, s * .44, .02)], 3); D.append(G.pels(G.blad(ore, lambda u: G.ende(u, .10 + .105 * u, .22), lambda u: G.ende(u, .048, .3), '#ffffff', side=(1, 0, .1), n=9), lambda p, n: m)); G.slapp(D[-1:], (.05, s * .30, .58), s, -.16)
        D.append(G.lapp(tre, (.36, s * .27, .17), (.6, s, .05), .055, .042, '#f29a80', n=9, ringer=(.6, 1)))
    D += [G.bryn(tre, 1, 0.16, 0.365, 0.12, 0.026, '#3f2414', loft=0.02, vri=0.0), G.bryn(tre, -1, 0.16, 0.365, 0.12, 0.026, '#6f4427', loft=0.2, vri=0.1)]
    D += [Q((.672, 0, .255), .092, (.78, 1.32, .88), farge=SVART, seg=12), G.kappe(G.ramme((.728, -.034, .300), (.75, -.2, .6)) @ Matrix.Diagonal((1.6, .8, .4, 1)), .022, 0, 1.5, 7, 1, '#ffffff', 1.4), G.tur([(.698, 0, .195), (.698, 0, .13), (.692, 0, .058)], .010, '#3a1620', n=4)]
    kx = mu['cx'] + mu['R0']; kj.append(G.blad([V(p) - K for p in [(kx - .16, -.05, .060), (kx - .03, -.06, .070), (kx + .028, -.068, .035), (kx + .042, -.072, -.035), (kx + .036, -.072, -.125)]], lambda u: G.ende(u, .070, .3), lambda u: .017, TUNGE, side=(0, 1, 0), n=8, glod=1.07))
    D += [G.blad([(kx - .045, s * .085, .07), (kx - .04, s * .087, .015)], lambda u: .022 * (1 - .8 * u), lambda u: .020 * (1 - .8 * u), '#ffffff', n=5) for s in (1, -1)]
    hale = G.myk([G.blad(G.kurv([(.06, 0, -.04), (-.06, 0, .04), (-.15, 0, .16), (-.17, 0, .32), (-.10, 0, .46)], 4), lambda u: G.ende(u, .090, .2), lambda u: G.ende(u, .090, .2), '#ffffff', n=10)], 220, lambda p, n: bl(f, l, tr(.25, .29, p.z)), vox=.022, glatt=3)
    pf = lambda h: (lambda p, n: bl(f, l, tr(-h + .20, -h + .15, p.z + .01 * n9(p * 12))))
    fb = [G.bein(.46, .105, (.15, .125, .17), .132, pf(.46))] + G.taer(.46, .132, '#6f4427'); bb = [G.bein(.46, .11, (.20, .145, .20), .132, pf(.46), knekk=-.03)] + G.taer(.46, .132, '#6f4427')
    return G.form(dict(kropp=K_, hode=D, kjeve=kj, hale=[hale], fram=fb, bak=bb, lokk=lo), maal(N, K, [.74, .255], [-.62, .80], [.26, .46, .19], [-.35, .46, .20], [-.12, .36], 1.62, 1.0, [.37, .87, .27, .95], [.53, .365, .160, .120], [.10, .655, .30]), hs=1.18, kx=.88, st=.95)

def lag_katt(G):
    Q, lin, tr, bl = G.Q, G.lin, G.trinn, G.bland; f, l, m = lin('#8b93bb'), lin('#f0f1fc'), lin('#454b6b'); N = V((.38, 0, .92)); n9 = noise.noise
    kl = [Q((.19, 0, .68), .29, (1, 1, 1.08)), Q((-.08, 0, .66), .275, (1.3, 1, 1)), Q((-.36, 0, .69), .285, (1, 1.04, 1.02)), Q((.31, 0, .85), .21), Q(N, .19)]
    fk = lambda p, n: bl(bl(f, l, tr(.53, .44, p.z + .03 * n9(p * 8))), l, tr(.10, .35, n.x) * tr(.22, .15, abs(p.y) + .02 * n9(p * 9)) * tr(.2, .3, p.x))
    kr = G.myk(kl, 620, fk, buler=.003, vox=.026); kt = G.treet(kr); K_ = [kr]
    for x, w, br in ((.10, 1.0, .040), (-.08, 1.2, .044), (-.26, 1.2, .044), (-.44, 1.05, .038)): K_.append(G.baand(kt, [(x - .05 * math.cos(a), math.sin(a) * .40, .68 + math.cos(a) * .40) for a in [w * (k / 5 - 1) for k in range(11)]], lambda u, br=br: br * max(.08, 1 - abs(u * 2 - 1) ** 1.6), '#454b6b', midt=(x, 0, .68), n=2))
    fh = lambda p, n: bl(f, l, max(tr(.165, .125, p.z + .25 * max(0, .36 - p.x) - .02 * n9(p * 9)) * tr(.18, .28, p.x), tr(.02, -.06, p.z)))
    ho, tre, kj, K, sm, mu = G.hode([Q((0, 0, 0), .19), Q((.12, 0, .29), .36, (.95, 1.17, .94)), Q((.24, .20, .16), .185), Q((.24, -.20, .16), .185), Q((.42, .075, .145), .125), Q((.42, -.075, .145), .125), Q((.40, 0, .06), .11)], 960, fh, cx=.30, zf=.060, loft=.085, p=2.2, dyp=.088, A=1.28, kjevef=lambda p, n: l)
    D, lo = [ho, sm], []
    for y in (-.085, 0, .085): D.append(G.baand(tre, [(.40 - .30 * u * (1 + .2 * (y != 0)), y * (1 + .55 * u), .50 + .155 * u - .02 * (y != 0)) for u in (0, .33, .66, 1)], lambda u: .026 * (1 - u) + .007, '#454b6b', n=2))
    for s in (1, -1):
        a, b_, c = G.oye(tre, s, .178, .345, .130, '#8fc43f', '#7f87ae', se=(0, .02), pup=(.44, .68), lokk=.06, skjev=-.25); D += a; lo += b_
        ro, sp = V((.05, s * .215, .46)), V((.03, s * .355, .94)); P = [ro.lerp(sp, u) for u in (0, .14, .28, .5, .74, .9, 1)]; D.append(G.pels(G.blad(P, lambda u: (.182 * (1 - u) ** .85) * (1 - .50 * max(0, 1 - u / .26) ** 1.5) + .018, lambda u: .055 * (1 - u) + .014, '#ffffff', side=(0, 1, .25 * s), n=9), lambda p, n: bl(f, m, tr(.76, .86, p.z))))
        D.append(G.blad([p + V((.040 * (1 - u) + .012, 0, .0)) for p, u in zip([ro.lerp(sp, u) for u in (.17, .36, .58, .8)], (.17, .36, .58, .8))], lambda u: .112 * (1 - u) + .008, lambda u: .022 * (1 - u) + .004, '#f3a6b4', side=(0, 1, .25 * s), n=7)); G.slapp(D[-2:], (.05, s * .24, .52), s, .95, .35)
        for dz, ln in ((.055, .34), (.0, .38), (-.055, .33)): D.append(G.blad([(.47, s * .115, .15 + dz * .45), (.46, s * (.115 + ln * .5), .170 + dz * 1.3), (.42, s * (.115 + ln), .165 + dz * 2.1)], lambda u: .0115 * (1 - .75 * u), lambda u: .0115 * (1 - .75 * u), '#fffaf0', n=4))
        for z, ln in ((.27, .12), (.20, .10)): D.append(G.baand(tre, [(.10 - .02 * k, s * .42, z + .012 * k) for k in (3.5, 1.2, -1.2)], lambda u: .020 * (1 - u) + .005, '#454b6b', n=2, midt=(.1, 0, .2)))
    D += [G.bryn(tre, 1, .178, .345, .130, .018, '#454b6b', loft=.12, vri=.10), G.bryn(tre, -1, .178, .345, .130, .018, '#454b6b', loft=.02, vri=.02)]
    D += [Q((.548, 0, .228), .054, (.7, 1.25, .8), farge='#ee7f94', seg=10, glod=1.08), G.kappe(G.ramme((.580, -.018, .252), (.8, -.2, .6)) @ Matrix.Diagonal((1.5, .8, .4, 1)), .013, 0, 1.5, 6, 1, '#ffffff', 1.35), G.tur([(.565, 0, .19), (.558, 0, .13), (.545, 0, .062)], .010, '#3a1620', n=4)]
    kx = mu['cx'] + mu['R0']; D += [G.blad([(kx - .035, s * .062, .072), (kx - .03, s * .064, .008)], lambda u: .020 * (1 - .85 * u), lambda u: .018 * (1 - .85 * u), '#ffffff', n=5) for s in (1, -1)]
    P = G.kurv([(.06, 0, -.05), (-.08, 0, -.02), (-.24, 0, .04), (-.35, 0, .22), (-.30, 0, .44), (-.20, 0, .60), (-.26, 0, .78), (-.38, 0, .82)], 4); mm = len(P); n_ = 9
    hale = []; grenser = [0, 6, 8, 11, 13, 16, 18, 21, 23, mm - 1]  # hver ring er sin egen bit, så kantene blir skarpe
    for q, (a, b_) in enumerate(zip(grenser, grenser[1:])): hale.append(G.blad(P[a:b_ + 1], lambda u, a=a, b_=b_: G.ende((a + u * (b_ - a)) / (mm - 1), .074, .10), lambda u, a=a, b_=b_: G.ende((a + u * (b_ - a)) / (mm - 1), .074, .10), '#454b6b' if q % 2 or q == len(grenser) - 2 else '#8b93bb', n=n_))
    pf = lambda h: (lambda p, n: bl(f, l, tr(-h + .17, -h + .13, p.z)))
    fb = [G.bein(.46, .090, (.13, .11, .16), .115, pf(.46))] + G.taer(.46, .115, '#454b6b'); bb = [G.bein(.46, .095, (.19, .13, .20), .115, pf(.46), knekk=-.04)] + G.taer(.46, .115, '#454b6b')
    return G.form(dict(kropp=K_, hode=D, kjeve=kj, hale=hale, fram=fb, bak=bb, lokk=lo), maal(N, K, [.59, .225], [-.60, .84], [.24, .46, .16], [-.35, .46, .17], [-.12, .38], 1.86, .98, [.35, .85, .25, .95], [.50, .345, .178, .130], [.10, .635, .30]), hs=1.18, kx=.88, st=.93)

def lag_rev(G):
    Q, lin, tr, bl = G.Q, G.lin, G.trinn, G.bland; f, l, m = lin('#f07a28'), lin('#fff4e4'), lin('#5a2a18'); N = V((.38, 0, .92)); n9 = noise.noise
    kl = [Q((.20, 0, .68), .31, (1, 1, 1.08)), Q((-.08, 0, .66), .285, (1.3, 1, 1)), Q((-.36, 0, .69), .29, (1, 1.02, 1)), Q((.31, 0, .85), .235), Q((.38, 0, .74), .20, (1, 1.05, 1.15)), Q(N, .2)]
    kr = G.myk(kl, 680, lambda p, n: bl(bl(f, l, tr(.51, .43, p.z + .03 * n9(p * 8))), l, tr(-.05, .25, n.x) * tr(.25, .19, abs(p.y) + .03 * n9(p * 11)) * tr(.16, .28, p.x) * tr(1.02, .92, p.z)), buler=.006, frek=16)
    fh = lambda p, n: bl(f, l, max(tr(.180, .150, p.z + .42 * max(0, .30 - p.x) - .06 * max(0, abs(p.y) - .1) + .008 * n9(p * 11)) * tr(-.02, .08, p.x), tr(.02, -.06, p.z)))
    kinn = [G.blad([(.14, s * .20, .20), (.10, s * .32, .12), (.02, s * .45, .010)], lambda u: G.lerp(.15, .02, u), lambda u: G.lerp(.10, .015, u), '#ffffff', side=(.2, 0, 1), n=10) for s in (1, -1)]
    ho, tre, kj, K, sm, mu = G.hode([Q((0, 0, 0), .19), Q((.10, 0, .28), .335, (1, 1.12, .95)), Q((.34, 0, .165), .20, (1.2, 1.0, .88)), Q((.52, 0, .13), .118, (1.45, 1.0, .85)), Q((.22, .16, .15), .15), Q((.22, -.16, .15), .15)] + kinn, 1050, fh, cx=.28, zf=.066, loft=.095, p=2.4, dyp=.088, A=1.36, kjevef=lambda p, n: l, skjev=-.012)
    D, lo = [ho, sm], []
    for s in (1, -1):
        a, b_, c = G.oye(tre, s, .155, .345, .112, '#c9862a', '#d8621c', lokk=.27 if s > 0 else .18, skjev=-.42, se=(-.05, .0), hoy=1.10); D += a; lo += b_
        ro, sp = V((.02, s * .200, .43)), V((-.01, s * .31, .97)); P = [ro.lerp(sp, u) for u in (0, .14, .28, .5, .72, .74, .9, 1)]; D.append(G.pels(G.blad(P, lambda u: (.172 * (1 - u) ** .8) * (1 - .50 * max(0, 1 - u / .26) ** 1.5) + .016, lambda u: .055 * (1 - u) + .014, '#ffffff', side=(0, 1, .15 * s), n=9), lambda p, n: m if p.z > .825 else f))
        D.append(G.blad([p + V((.040 * (1 - u) + .012, 0, .0)) for p, u in zip([ro.lerp(sp, u) for u in (.17, .36, .56, .76)], (.17, .36, .56, .76))], lambda u: .102 * (1 - u) + .008, lambda u: .022 * (1 - u) + .004, '#ffe6cc', side=(0, 1, .15 * s), n=7)); G.slapp(D[-2:], (.02, s * .22, .50), s, 1.0, .40)
    D += [G.bryn(tre, 1, 0.155, 0.345, 0.112, 0.027, '#5a2a18', loft=-0.06, vri=0.22), G.bryn(tre, -1, 0.155, 0.345, 0.112, 0.027, '#5a2a18', loft=0.24, vri=0.14)]
    D += [Q((.695, 0, .178), .066, (.85, 1.2, .9), farge=SVART, seg=11), G.kappe(G.ramme((.735, -.024, .210), (.75, -.2, .6)) @ Matrix.Diagonal((1.5, .8, .4, 1)), .017, 0, 1.5, 6, 1, '#ffffff', 1.4)]
    kx = mu['cx'] + mu['R0']; D += [G.blad([(kx - .06, s * .055, .078), (kx - .052, s * .058, .012)], lambda u: .020 * (1 - .85 * u), lambda u: .018 * (1 - .85 * u), '#ffffff', n=5) for s in (1, -1)]
    P = G.kurv([(.06, 0, -.04), (-.12, 0, -.02), (-.34, 0, .06), (-.54, 0, .26), (-.62, 0, .54), (-.54, 0, .80), (-.40, 0, .96)], 3); R = [.075, .08, .09, .105, .125, .15, .175, .20, .22, .235, .245, .25, .245, .23, .205, .175, .14, .095, .04]
    hale = G.myk([Q(P[i], R[i], seg=12) for i in range(len(P))], 440, lambda p, n: bl(f, l, tr(.57, .60, p.z - .25 * (p.x + .55) + .045 * n9(p * 9))), vox=.03, glatt=4, buler=.014, frek=11)
    pf = lambda h: (lambda p, n: bl(f, m, tr(-h + .25, -h + .20, p.z + .015 * n9(p * 14))))
    fb = [G.bein(.46, .090, (.14, .115, .17), .112, pf(.46))] + G.taer(.46, .112, '#2f1620'); bb = [G.bein(.46, .095, (.19, .135, .20), .112, pf(.46), knekk=-.04)] + G.taer(.46, .112, '#2f1620')
    return G.form(dict(kropp=[kr], hode=D, kjeve=kj, hale=[hale], fram=fb, bak=bb, lokk=lo), maal(N, K, [.75, .178], [-.60, .80], [.25, .46, .17], [-.35, .46, .18], [-.12, .37], 1.89, .98, [.36, .86, .27, .95], [.48, .345, .155, .112], [.08, .61, .28]), hs=1.17, kx=.88, st=.93)

def lag_pinnsvin(G):
    Q, lin, tr, bl = G.Q, G.lin, G.trinn, G.bland; f, l, m = lin('#e6bd92'), lin('#fbe6c8'), lin('#5a3a28'); N = V((.32, 0, .64)); n9 = noise.noise; random.seed(5)
    C0 = V((-.08, 0, .62)); kl = [Q(C0, .47, (1.10, 1, .97), seg=18), Q((.20, 0, .56), .33, (1, 1, 1)), Q(N, .2)]
    kr = G.myk(kl, 420, lambda p, n: bl(m, bl(f, l, tr(.42, .28, p.z) * tr(-.1, .2, p.x)), tr(.42, .34, p.z - .60 * max(0, p.x - .10) + .02 * n9(p * 9))), buler=.003, vox=.034)
    def pigg(p, d, h, r, n=5 + 3 * (G.tett > 1)):  # tykk pigg med mørk rot og lys spiss. Spissen er en egen kjegle, så fargeskillet er skarpt
        M = V(d).normalized().to_track_quat('Z', 'Y').to_matrix(); g = lambda z, q: [V(p) + M @ V((math.cos(k / n * math.tau) * r * q, math.sin(k / n * math.tau) * r * q, z)) for k in range(n)]
        ve = g(-.05, 1) + g(h * .55, .66) + g(h * .55, .66) + [V(p) + M @ V((0, 0, h))]
        o = G.L.objekt('pi', ve, [(k, (k + 1) % n, n + (k + 1) % n, n + k) for k in range(n)] + [(2 * n + k, 2 * n + (k + 1) % n, 3 * n) for k in range(n)], '#4c3024'); a = o.data.color_attributes['Col'].data; c = (lin('#4c3024'), lin('#8a6044'), lin('#fff0d2'), lin('#fff0d2'))
        for q in range(len(a)): a[q].color = (*c[q // n], 1)
        return o
    tre = G.treet(kr); P = [kr]; N_ = 230
    for k in range(N_):
        z = 1 - 2 * (k + .5) / N_; a = k * 2.399963; d = V((math.cos(a) * (1 - z * z) ** .5, math.sin(a) * (1 - z * z) ** .5, z))
        if d.x > .50 + .30 * max(0, d.z) or d.z < -.32 - .25 * d.x: continue
        h = tre.ray_cast(C0, d, 2)
        if h[0] and h[0].x < .30: P.append(pigg(h[0], (d + V((-.38, 0, .06)) + V((random.random() - .5, random.random() - .5, random.random() - .5)) * .20), random.uniform(.21, .26), .060))
    fh = lambda p, n: bl(f, l, max(tr(.20, .32, p.x) * tr(.18, .10, p.z), tr(.02, -.06, p.z)))
    ho, tre, kj, K, sm, mu = G.hode([Q((0, 0, 0), .19), Q((.07, 0, .15), .30, (1, 1.05, .98)), Q((.28, 0, .08), .185, (1.25, 1.05, .9)), Q((.45, 0, .085), .105, (1.35, 1, .95)), Q((.20, .15, .07), .15), Q((.20, -.15, .07), .15)], 760, fh, cx=.24, zf=.018, loft=.100, p=2.4, dyp=.078, A=1.38, vox=.024, kjevef=lambda p, n: l)
    D, lo = [ho, sm], []
    for s in (1, -1):
        a, b_, c = G.oye(tre, s, .138, .208, .112, '#6a4326', '#cfa67c', se=(0, .03)); D += a; lo += b_
        D += [Q((.02, s * .285, .335), .090, (.5, 1, 1), farge='#b98a62', seg=9), Q((.050, s * .287, .335), .058, (.4, 1, 1), farge='#f0a79a', seg=7), G.lapp(tre, (.30, s * .225, .085), (.55, s, .05), .058, .045, '#ee8f86', n=9, ringer=(.6, 1))]
    D += [G.bryn(tre, 1, 0.138, 0.208, 0.112, 0.022, '#5a3a28', loft=0.14, vri=0.06), G.bryn(tre, -1, 0.138, 0.208, 0.112, 0.022, '#5a3a28', loft=0.02, vri=0.0)]
    hc = V((.02, 0, .12)); M_ = 78
    for k in range(M_):  # panneluggen
        z = 1 - 2 * (k + .5) / M_; a = k * 2.399963; d = V((math.cos(a) * (1 - z * z) ** .5, math.sin(a) * (1 - z * z) ** .5, z))
        if d.z < .10 or d.x > .10 + .52 * d.z - .28 * abs(d.y) or (d.x < -.55) or (abs(d.y) > .72 and d.z < .45): continue
        h = tre.ray_cast(hc, d, 2)
        if h[0]: D.append(pigg(h[0], d + V((-.55 + .3 * d.z, 0, .22)), random.uniform(.17, .22), .055))
    D += [Q((.598, 0, .118), .070, (.9, 1.1, .95), farge=SVART, seg=11), G.kappe(G.ramme((.640, -.025, .152), (.75, -.2, .6)) @ Matrix.Diagonal((1.5, .8, .4, 1)), .018, 0, 1.5, 6, 1, '#ffffff', 1.4)]
    hale = [G.myk([Q((-.02, 0, 0), .085), Q((-.10, 0, .01), .06)], 80, lambda p, n: f, vox=.022, glatt=3)]
    pf = lambda p, n: f
    fb = [G.bein(.27, .090, (.12, .11, .13), .108, pf, polys=150)] + G.taer(.27, .108, '#5a3a28'); bb = [G.bein(.27, .095, (.14, .12, .14), .112, pf, polys=150)] + G.taer(.27, .112, '#5a3a28')
    return G.form(dict(kropp=P, hode=D, kjeve=kj, hale=hale, fram=fb, bak=bb, lokk=lo), maal(N, K, [.66, .12], [-.58, .46], [.20, .27, .20], [-.32, .27, .21], [-.10, .24], 1.27, 1.22, [.31, .58, .27, .75], [.44, .208, .138, .112], [.06, .50, .28]), hs=1.15, kx=1, st=1)

def lag_skunk(G):
    Q, lin, tr, bl = G.Q, G.lin, G.trinn, G.bland; f, l, m = lin('#3f3859'), lin('#f8f6ff'), lin('#77709a'); H = '#fbf9ff'; N = V((.38, 0, .90)); n9 = noise.noise
    kl = [Q((.18, 0, .67), .31, (1, 1.02, 1.05)), Q((-.10, 0, .66), .315, (1.2, 1.05, 1)), Q((-.36, 0, .69), .32, (1, 1.05, 1)), Q((.31, 0, .84), .22), Q(N, .19)]
    kr = G.myk(kl, 640, lambda p, n: bl(f, m, tr(.10, .35, n.x) * tr(.20, .12, abs(p.y) + .02 * n9(p * 9)) * tr(.2, .3, p.x) * .55), buler=.007, frek=16); kt = G.treet(kr)
    K_ = [kr, G.baand(kt, G.kurv([(.30, 0, 1.05), (.14, 0, 1.00), (-.10, 0, .99), (-.36, 0, 1.02), (-.58, 0, .90)], 3), lambda u: .105 + .045 * math.sin(u * math.pi) + .010 * math.sin(u * 31), H, midt=(-.1, 0, .5), n=6, loft=.014)]
    ho, tre, kj, K, sm, mu = G.hode([Q((0, 0, 0), .19), Q((.10, 0, .28), .335, (1, 1.12, .96)), Q((.34, 0, .155), .19, (1.2, 1.08, .88)), Q((.48, 0, .14), .125, (1.25, 1.1, .92)), Q((.22, .17, .13), .16), Q((.22, -.17, .13), .16)], 800, lambda p, n: bl(f, m, max(tr(.36, .42, p.x) * tr(.19, .14, p.z), 0)), cx=.28, zf=.060, loft=.100, p=2.4, dyp=.092, A=1.42, kjevef=lambda p, n: m)
    D, lo = [ho, sm, G.baand(tre, G.kurv([(.545, 0, .25), (.45, 0, .32), (.38, 0, .43), (.28, 0, .56), (.10, 0, .62), (-.10, 0, .56), (-.20, 0, .42)], 3), lambda u: .020 + .095 * tr(.12, .62, u) + .006 * math.sin(u * 37), H, n=6, loft=.012)], []
    for s in (1, -1):
        a, b_, c = G.oye(tre, s, .172, .335, .124, '#9a5fd0', '#77709a', lokk=.20, skjev=.10, se=(0, .03)); D += a; lo += b_
        D += [Q((.0, s * .285, .53), .110, (.55, 1, 1), farge='#3f3859', seg=10), Q((.036, s * .288, .53), .070, (.45, 1, 1), farge='#f3a6b4', seg=8), G.lapp(tre, (.36, s * .245, .16), (.6, s, .1), .058, .044, '#c9688a', n=9, ringer=(.6, 1))]
        for w in (.45, .85, 1.25): D.append(G.blad([c + V((.080, s * .126 * math.sin(w), .137 * math.cos(w))), c + V((.092, s * .165 * math.sin(w + .04), .172 * math.cos(w + .04))), c + V((.105, s * .195 * math.sin(w - .06), .215 * math.cos(w - .06)))], lambda u: .017 * (1 - .8 * u), lambda u: .013 * (1 - .8 * u), '#2a2238', n=4))
    D += [G.bryn(tre, 1, 0.172, 0.335, 0.124, 0.02, '#a79fc6', loft=0.16, vri=0.1), G.bryn(tre, -1, 0.172, 0.335, 0.124, 0.02, '#a79fc6', loft=0.04, vri=0.04)]
    D += [Q((.632, 0, .185), .068, (.85, 1.2, .9), farge='#f27f98', seg=11, glod=1.08), G.kappe(G.ramme((.674, -.025, .219), (.75, -.2, .6)) @ Matrix.Diagonal((1.5, .8, .4, 1)), .017, 0, 1.5, 6, 1, '#ffffff', 1.35)]
    P = G.kurv([(.08, 0, -.05), (-.08, 0, .02), (-.24, 0, .20), (-.33, 0, .46), (-.27, 0, .74), (-.08, 0, .92), (.12, 0, .90)], 3); R = [.09, .10, .13, .17, .21, .245, .27, .285, .295, .30, .30, .295, .285, .265, .235, .20, .16, .11, .06]
    hale = [G.myk([Q(P[i], R[i], (1, .95, 1), seg=12) for i in range(len(P))], 380, lambda p, n: f, vox=.034, glatt=4, buler=.018, frek=9), G.myk([Q(P[i] + (P[i] - V((.05, 0, .55))).normalized() * .040, R[i] * 1.01, (1, .56, 1), seg=12) for i in range(3, len(P))] + [Q(P[-1] + V((.01, 0, 0)), .12)], 330, lambda p, n: l, vox=.030, glatt=4, buler=.014, frek=10)]
    fb = [G.bein(.46, .100, (.14, .12, .17), .120, lambda p, n: f)] + G.taer(.46, .120, '#a79fc6'); bb = [G.bein(.46, .105, (.20, .14, .20), .120, lambda p, n: f, knekk=-.04)] + G.taer(.46, .120, '#a79fc6')
    return G.form(dict(kropp=K_, hode=D, kjeve=kj, hale=hale, fram=fb, bak=bb, lokk=lo), maal(N, K, [.69, .185], [-.60, .80], [.24, .46, .18], [-.35, .46, .19], [-.62, .66], 2.0, 1.0, [.36, .84, .26, .95], [.49, .335, .172, .124], [.08, .625, .28]), hs=1.17, kx=.88, st=.93)

def lag_elg(G):
    Q, lin, tr, bl = G.Q, G.lin, G.trinn, G.bland; f, l, m = lin('#875a36'), lin('#d0a274'), lin('#55351f'); N = V((.40, 0, 1.18)); n9 = noise.noise
    kl = [Q((.18, 0, .98), .33, (1, .98, 1.05)), Q((.06, 0, 1.16), .23, (1.2, .8, 1)), Q((-.12, 0, .95), .30, (1.25, 1, 1)), Q((-.38, 0, .97), .29, (1, 1.02, 1)), Q((.31, 0, 1.12), .235), Q(N, .2)]
    kr = G.myk(kl, 680, lambda p, n: bl(bl(f, l, tr(.80, .70, p.z + .03 * n9(p * 8)) * .55), m, tr(1.16, 1.28, p.z + .04 * n9(p * 7)) * .8), buler=.006, frek=15)
    fh = lambda p, n: bl(bl(f, l, tr(.37, .47, p.x + .015 * n9(p * 10))), m, tr(.40, .48, p.z) * .5)
    ho, tre, kj, K, sm, mu = G.hode([Q((0, 0, 0), .2), Q((.08, 0, .24), .275, (1, 1.06, 1)), Q((.28, 0, .17), .225, (1.2, 1, 1)), Q((.55, 0, .09), .235, (1.05, 1.16, .98)), Q((.62, 0, .16), .19, (.9, 1.1, .95)), Q((.24, .10, .05), .15), Q((.24, -.10, .05), .15)], 610, fh, cx=.42, zf=-.075, loft=.150, p=1.6, dyp=.095, A=1.62, kjevef=lambda p, n: l, vidde=.93)
    D, lo = [ho, sm], []
    for s in (1, -1):
        a, b_, c = G.oye(tre, s, .168, .378, .132, '#6a4426', '#75492a', lokk=.08, skjev=.10, se=(0, .02), ut_=.42, dyp=.18); D += a; lo += b_
        D.append(Q((.757, s * .100, .185), .042, (.6, .8, 1.15), farge='#3a1f16', seg=7)); D.append(G.lapp(tre, (.40, s * .24, .06), (.4, s, .05), .060, .046, '#d9795f', n=9, ringer=(.6, 1)))
        ore = [(-.03, s * .20, .40), (-.05, s * .32, .43), (-.07, s * .44, .42), (-.08, s * .53, .38)]; D.append(G.pels(G.blad(ore, lambda u: G.ende(u, .095, .45), lambda u: G.ende(u, .036, .4), '#ffffff', side=(.35, 0, 1), n=8), lambda p, n: f)); D.append(G.blad([V(p) + V((.026, 0, 0)) for p in ore[:3]] + [V((-.045, s * .49, .395))], lambda u: G.ende(u, .060, .45), lambda u: G.ende(u, .016, .4), '#e8ae96', side=(.35, 0, 1), n=7)); G.slapp(D[-2:], (-.03, s * .22, .41), s, .85)
        gv = '#e2c08e'; D.append(G.tur(G.kurv([(.03, s * .10, .44), (.02, s * .22, .52), (.01, s * .36, .57)], 3), lambda u: .052, gv, n=7, sp=.05))
        # skovlen: en flate med fem tagger, avfaset så den ser skåret ut av tre
        om = [(.30, .50), (.42, .475), (.56, .50), (.70, .57), (.86, .70), (.80, .715), (.745, .70), (.775, .86), (.715, .865), (.655, .755), (.62, .955), (.555, .955), (.53, .775), (.45, .93), (.39, .915), (.41, .73), (.33, .64)]
        ve = [(.03 - .35 * (y - .3) * .35 + dx, s * y, z) for dx in (-.034, .034) for y, z in om]; n = len(om); fa = [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(k, n + k, n + (k + 1) % n, (k + 1) % n) for k in range(n)]
        sk = G.L.objekt('sk', ve, fa, gv); bm = bmesh.new(); bm.from_mesh(sk.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(sk.data); bm.free(); G.L.endre(sk, ('BEVEL', dict(width=.026, segments=1, limit_method='ANGLE'))); sk.data.polygons.foreach_set('use_smooth', [True] * len(sk.data.polygons)); D.append(G.pels(sk, lambda p, n: bl(lin('#b98a55'), lin('#f6e2ba'), tr(.5, .9, p.z)), k=.6))
    D += [G.bryn(tre, 1, 0.168, 0.378, 0.132, 0.027, '#3a2114', loft=0.0, vri=0.0, ut_=0.42, dyp=0.18), G.bryn(tre, -1, 0.168, 0.378, 0.132, 0.027, '#3a2114', loft=0.16, vri=0.08, ut_=0.42, dyp=0.18)]
    D.append(G.myk([Q((.27, 0, -.10), .10), Q((.28, 0, -.22), .085, (1, .8, 1.3)), Q((.29, 0, -.34), .050, (1, .8, 1.5))], 130, lambda p, n: m, vox=.024, glatt=3, buler=.008, frek=20))
    kj += [G.L.kasse(V((mu['cx'] + mu['R0'] * .86, y, -.045)) - K, (.030, .046, .05), '#fff6e0', fas=.010) for y in (-.05, 0, .05)]
    hale = [G.myk([Q((0, 0, 0), .075), Q((-.05, 0, -.07), .07, (.8, .9, 1.3)), Q((-.07, 0, -.16), .045, (.8, .9, 1.4))], 110, lambda p, n: bl(m, l, tr(-.12, -.18, p.z) * .7), vox=.022, glatt=3)]
    def pf(p, n): return bl(bl(f, l, tr(-.32, -.38, p.z) * .85), lin('#38211a'), tr(-.625, -.635, p.z))
    fb = [G.bein(.74, .090, (.14, .12, .19), .116, pf, polys=220, pr=1.1)] + G.taer(.74, .116, '#1c1020', pr=1.1, n=1, r=.016); bb = [G.bein(.74, .095, (.19, .14, .22), .116, pf, polys=220, knekk=-.05, pr=1.1)] + G.taer(.74, .116, '#1c1020', pr=1.1, n=1, r=.016)
    return G.form(dict(kropp=[kr], hode=D, kjeve=kj, hale=hale, fram=fb, bak=bb, lokk=lo), maal(N, K, [.80, .13], [-.65, 1.05], [.25, .74, .17], [-.37, .74, .18], [-.14, .68], 2.14, 1.36, [.38, 1.10, .26, .85], [.38, .350, .165, .118], [.06, .525, .22]), hs=1.18, kx=.88, st=.87)

def lag_gris(G):
    Q, lin, tr, bl = G.Q, G.lin, G.trinn, G.bland; f, l, m = lin('#f28fa0'), lin('#ffcad2'), lin('#a84457'); GJ = '#6b4530'; gj = lin(GJ); N = V((.40, 0, .84)); n9 = noise.noise
    kl = [Q((.16, 0, .68), .37, (1, 1.02, 1)), Q((-.12, 0, .66), .41, (1.12, 1.02, .98)), Q((-.36, 0, .69), .34, (1, 1.05, 1)), Q((.32, 0, .80), .26), Q(N, .22)]
    kr = G.myk(kl, 600, lambda p, n: bl(f, l, tr(.50, .36, p.z + .03 * n9(p * 7))), buler=.002, vox=.032); kt = G.treet(kr); kladd = lambda fro: (lambda a: 1 + .16 * math.sin(a * 3 + fro) + .12 * math.sin(a * 5 + fro * 2) + .07 * math.sin(a * 8 + fro))
    K_ = [kr] + [G.lapp(kt, c, d, rx, ry, GJ, n=18, form=kladd(k), loft=.012) for k, (c, d, rx, ry) in enumerate((((-.34, -.36, .56), (-.3, -1, -.1), .15, .13), ((.06, .38, .48), (.1, 1, -.35), .16, .11), ((-.50, .10, .92), (-.75, .25, .7), .10, .09), ((.10, -.40, .60), (.1, -1, -.1), .055, .05)))]
    ho, tre, kj, K, sm, mu = G.hode([Q((0, 0, 0), .21), Q((.12, 0, .28), .365, (.97, 1.12, .97)), Q((.25, .19, .15), .19), Q((.25, -.19, .15), .19), Q((.38, 0, .22), .19, (1.1, 1.05, 1)), Q((.36, 0, .08), .16, (1.05, 1.3, .9))], 940, lambda p, n: bl(f, l, tr(.12, .02, p.z) * .8), cx=.26, zf=.040, loft=.120, p=1.9, dyp=.100, A=1.42, kjevef=lambda p, n: bl(f, l, .6))
    D, lo = [ho, sm], []
    # Trynet: en tykk, rund skive med to nesebor
    tm = G.ramme((.46, 0, .255), (1, 0, .10)) @ Matrix.Diagonal((1.12, .92, 1, 1)); D.append(G.snu(G.drei([(.150, -.06), (.160, .06), (.160, .115), (.150, .145), (.128, .155), (.10, .148), (.001, .140)], '#ffb6c3', 18), tm))
    for s in (1, -1):
        D.append(G.snu(Q((0, 0, 0), 1, (.030, .048, .020), seg=8, farge='#8e3046'), tm @ Matrix.Translation((s * .056, 0, .142))))
        a, b_, c = G.oye(tre, s, .182, .392, .116, '#4f86c4', '#e58295', lokk=0, se=(0, .02)); D += a; lo += b_
        ro = [(.05, s * .20, .57), (.10, s * .27, .67), (.20, s * .325, .66), (.29, s * .350, .56), (.34, s * .355, .45)]; P = G.kurv(ro, 2); D.append(G.pels(G.blad(P, lambda u: .155 * (1 - u) ** .7 + .022, lambda u: G.ende(u, .036, .3), '#ffffff', side=(.25, s, .10), n=8), lambda p, n: bl(f, m, tr(.52, .44, p.z) * .4))); G.slapp(D[-1:], (.08, s * .24, .60), s, .45)
        D.append(G.lapp(tre, (.34, s * .285, .20), (.6, s, .05), .066, .052, '#f26a80', n=10, ringer=(.6, 1)))
    D += [G.lapp(tre, (.10, .06, .63), (.1, .1, 1), .100, .085, GJ, n=14, form=kladd(2), ringer=(.6, 1), loft=.012), G.bryn(tre, 1, 0.182, 0.392, 0.116, 0.022, '#a84457', loft=0.14, vri=0.06), G.bryn(tre, -1, 0.182, 0.392, 0.116, 0.022, '#a84457', loft=0.02, vri=0.0)]
    P = [(.03 - .02 * k, math.sin(k * .62) * (.090 if k > 1 else .03 * k), .02 + math.cos(k * .62) * -.090 * (1 if k > 1 else .4 * k) + .055) for k in range(17)]; hale = [G.tur(P, lambda u: G.lerp(.046, .028, u), '#f28fa0', n=6, sp=.08)]
    pf = lambda h: (lambda p, n: bl(bl(f, gj, tr(-h + .17, -h + .13, p.z + .06 * n9(p * 10))), lin('#4a2c22'), tr(-h + .085, -h + .075, p.z)))
    fb = [G.bein(.40, .105, (.15, .13, .16), .112, pf(.40), pr=1.05)] + G.taer(.40, .112, '#2f1620', pr=1.05, n=1, r=.016); bb = [G.bein(.40, .110, (.18, .15, .18), .115, pf(.40), pr=1.05)] + G.taer(.40, .115, '#2f1620', pr=1.05, n=1, r=.016)
    return G.form(dict(kropp=K_, hode=D, kjeve=kj, hale=hale, fram=fb, bak=bb, lokk=lo), maal(N, K, [.63, .27], [-.69, .78], [.22, .40, .20], [-.36, .40, .21], [-.12, .30], 1.55, 1.06, [.39, .79, .30, .90], [.50, .392, .182, .116], [.08, .645, .28]), hs=1.16, kx=.90, st=.96)

def lag_kanin(G):
    Q, lin, tr, bl = G.Q, G.lin, G.trinn, G.bland; f, l, m = lin('#cfb899'), lin('#fff8ee'), lin('#8f7a62'); N = V((.28, 0, .84)); n9 = noise.noise
    kl = [Q((.10, 0, .60), .30, (1, 1, 1.05)), Q((-.18, 0, .56), .365, (1.08, 1, 1)), Q((.21, 0, .76), .22), Q(N, .19)]
    kr = G.myk(kl, 640, lambda p, n: bl(f, l, max(tr(.42, .33, p.z + .03 * n9(p * 8)), tr(.10, .30, n.x) * tr(.23, .17, abs(p.y) + .02 * n9(p * 9)) * tr(.1, .2, p.x))), buler=.007, frek=15)
    fh = lambda p, n: bl(f, l, max(tr(.215, .170, p.z + .3 * max(0, .32 - p.x) + .01 * n9(p * 9)) * tr(.16, .24, p.x), tr(.02, -.06, p.z)))
    ho, tre, kj, K, sm, mu = G.hode([Q((0, 0, 0), .19), Q((.12, 0, .27), .34, (1, 1.06, 1)), Q((.26, .165, .14), .18), Q((.26, -.165, .14), .18), Q((.41, .070, .150), .120), Q((.41, -.070, .150), .120), Q((.38, 0, .06), .11)], 740, fh, cx=.28, zf=.052, loft=.090, p=2.2, dyp=.090, A=1.28, kjevef=lambda p, n: l)
    D, lo = [ho, sm], []
    for s in (1, -1):
        a, b_, c = G.oye(tre, s, .168, .350, .125, '#8a5a34', '#c4ab8c', se=(0, .02)); D += a; lo += b_
        P = [(.03, s * .10, .52), (.02, s * .135, .70), (-.01, s * .17, .89), (-.04, s * .20, 1.05), (-.07, s * .215, 1.17)] if s < 0 else [(.03, s * .10, .52), (.02, s * .15, .70), (-.01, s * .21, .88), (.04, s * .31, .98), (.10, s * .43, .93), (.13, s * .49, .82)]
        P = G.kurv(P, 3 if s < 0 else 2); sd = (0, 1, -.15 * s) if s < 0 else (.25, 1, .9); D.append(G.pels(G.blad(P, lambda u: G.ende(u, .095 + .038 * math.sin(min(1, u * 1.2) * math.pi), .30), lambda u: G.ende(u, .042, .3), '#ffffff', flat=(1, 0, 0) if s < 0 else (1, .0, .35), n=9), lambda p, n: bl(f, m, tr(.95, 1.15, p.z) * .4)))
        P2 = [q + V((.032, 0, 0)) + (V((0, s * .004, .012)) if s > 0 and i > 5 else V()) for i, q in enumerate(P[1:-1])]; D.append(G.blad(P2, lambda u: G.ende(u, .056 + .034 * math.sin(min(1, u * 1.2) * math.pi), .3), lambda u: G.ende(u, .018, .3), '#f3a6ac', flat=(1, 0, 0) if s < 0 else (1, .0, .35), n=7)); G.slapp(D[-2:], (.02, s * .11, .54), s, 1.15 if s < 0 else .55, .45)
        D.append(G.lapp(tre, (.33, s * .26, .16), (.6, s, .05), .062, .048, '#f2a093', n=9, ringer=(.6, 1)))
        for dz, ln in ((.03, .25), (-.03, .25)): D.append(G.blad([(.47, s * .12, .15 + dz * .6), (.45, s * (.12 + ln * .5), .170 + dz * 1.6), (.41, s * (.12 + ln), .160 + dz * 2.6)], lambda u: .0105 * (1 - .7 * u), lambda u: .0105 * (1 - .7 * u), '#8f7a62', n=4))
    D += [G.bryn(tre, 1, 0.168, 0.35, 0.125, 0.021, '#8f7a62', loft=0.14, vri=0.06), G.bryn(tre, -1, 0.168, 0.35, 0.125, 0.021, '#8f7a62', loft=0.02, vri=0.0)]
    D += [Q((.535, 0, .235), .050, (.75, 1.25, .85), farge='#ee7f94', seg=10, glod=1.08), G.kappe(G.ramme((.567, -.018, .258), (.8, -.2, .6)) @ Matrix.Diagonal((1.5, .8, .4, 1)), .012, 0, 1.5, 6, 1, '#ffffff', 1.35), G.tur([(.548, 0, .20), (.545, 0, .13), (.535, 0, .06)], .010, '#5a2630', n=4)]
    kx = mu['cx'] + mu['R0']; tenner = [G.L.endre(G.L.kasse((kx - .010, y, -.012), (.034, .070, .145), '#fffdf4', fas=0), ('BEVEL', dict(width=.014, segments=1))) for y in (-.038, .038)]; [o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)) for o in tenner]; D += tenner
    hale = [G.myk([Q((-.06, 0, 0), .14)] + [Q((-.06 + math.cos(a) * math.cos(b) * .092, math.sin(a) * math.cos(b) * .092, math.sin(b) * .092), .070, seg=8) for a, b in [(k * 2.4, math.asin(1 - 2 * (k + .5) / 14)) for k in range(14)]], 260, lambda p, n: l, vox=.024, glatt=2, buler=.012, frek=16)]
    pf = lambda p, n: bl(f, l, tr(-.26, -.31, p.z))
    fb = [G.bein(.38, .085, (.12, .105, .15), .105, pf)] + G.taer(.38, .105, '#a8957c')
    b0 = G.hud([Q((0, 0, -.02), 1, (.215, .15, .215)), Q((.02, 0, -.20), .10), Q((.08, 0, -.31), .105, (1.9, 1, .66)), Q((.20, 0, -.315), .095, (1.1, 1.12, .66))], .024, 5)
    for v in b0.data.vertices: v.co.z = max(v.co.z, -.38)
    bb = [G.pels(G.tynn(b0, 240), pf)] + [G.tur([(.27, y, -.268), (.302, y, -.30), (.306, y, -.33)], .011, '#a8957c', n=4, sp=.4) for y in (-.035, .035)]
    return G.form(dict(kropp=[kr], hode=D, kjeve=kj, hale=hale, fram=fb, bak=bb, lokk=lo), maal(N, K, [.58, .235], [-.53, .62], [.16, .38, .15], [-.24, .38, .21], [-.10, .24], 2.02, .92, [.26, .78, .25, 1.0], [.48, .350, .168, .125], [.10, .61, .22]), hs=1.17, kx=.94, st=.93)

# ================================================================ Tingene: halsbånd, matskål, kurv, flue og trone
def lag_ting(G):
    Q, lin, tr, bl, L = G.Q, G.lin, G.trinn, G.bland, G.L; T = {}; random.seed(8); t2 = G.tett
    # Halsbåndet står rundt x-aksen med radius 1. Bjella henger nederst. Alt er hvitt, så spillet kan gi det spillerens farge
    n, sn = 20 * t2, [(-.115, .0), (0, .062), (.115, .0), (0, -.045)]; k = len(sn); ve = [(x, math.cos(a) * (1 + r), math.sin(a) * (1 + r)) for i in range(n) for a in [i / n * math.tau] for x, r in sn]
    band = L.objekt('hb', ve, [(i * k + j, i * k + (j + 1) % k, ((i + 1) % n) * k + (j + 1) % k, ((i + 1) % n) * k + j) for i in range(n) for j in range(k)], '#ffffff'); bm = bmesh.new(); bm.from_mesh(band.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(band.data); bm.free()
    T['halsband'] = [band, G.snu(G.drei([(.001, -.17), (.115, -.13), (.165, -.012), (.190, .005), (.165, .022), (.11, .12), (.001, .17)], '#ffffff', 7 * t2), Matrix.Translation((.02, 0, -1.21)))]
    # Skåla med gullmynter
    sk = [G.drei([(.40, 0), (.485, .04), (.475, .16), (.515, .29), (.552, .345), (.525, .380), (.47, .31), (.42, .22)], '#fbf7ee', 18 * t2)]
    def mynt(p, r, vri): return G.snu(G.drei([(.112, -.014), (.120, .002), (.100, .020), (.001, .012)], GULL, 8 * t2), Matrix.Translation(p) @ Matrix.Rotation(vri[1], 4, 'Z') @ Matrix.Rotation(vri[0], 4, 'X') @ Matrix.Scale(r, 4))
    for i in range(7): u = (i + .5) / 7; a = i * 2.4; r = .33 * u ** .6; sk.append(mynt((math.cos(a) * r, math.sin(a) * r, .33 + .12 * (1 - u) + random.uniform(-.01, .02)), random.uniform(1.15, 1.35), (random.uniform(-.6, .6), random.uniform(0, 6.3))))
    ha = G.drei([(.47, .30), (.36, .34), (.18, .40), (.001, .42)], GULL, 12 * t2); mv = ha.data.vertices
    for v in mv: v.co += V((0, 0, .030 * noise.noise(V((v.co.x * 9, v.co.y * 9, 3)))))
    sk.append(ha); T['skaal'] = sk
    # Kurven: flettet pil med rød pute. Lavere foran (+x), så dyret synes
    def topp(a): return .50 - .17 * tr(.35, 1, math.cos(a))
    n, m = 36 * t2, 5; ve = []
    for j in range(m + 1):
        u = j / m
        for i in range(n): a = i / n * math.tau; r = G.lerp(.74, .93, u ** .7) + .020 * math.cos(i * math.pi / t2 + j * math.pi); ve.append((math.cos(a) * r, math.sin(a) * r * .98, u * topp(a)))
    fl = L.objekt('fl', ve, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(m) for i in range(n)], '#b98345'); a = fl.data.color_attributes['Col'].data
    for q in range(len(a)): i, j = q % n, q // n; a[q].color = (*bl(lin('#8a5526'), lin('#d9a765'), .5 + .5 * math.cos(i * math.pi / t2 + j * math.pi)), 1)
    def flette(R0, dz, r, farger, bolger):
        ut = []
        for s in (0, 1):
            N_ = 40 * t2; P = [V((math.cos(a) * (R0 + .024 * math.cos(a * bolger + s * math.pi)), math.sin(a) * (R0 + .024 * math.cos(a * bolger + s * math.pi)) * .98, topp(a) + dz + .024 * math.sin(a * bolger + s * math.pi))) for a in [q / N_ * math.tau for q in range(N_)]]; ut.append(L.snor(P, r, farger[s], n=4, lukket=True))
        return ut
    ku = [fl, G.drei([(.001, .012), (.74, .012)], '#8a5526', 16)] + flette(.935, .0, .052, ('#d9a765', '#b07a3c'), 9)
    ku.append(L.objekt('in', [(math.cos(i / 20 * math.tau) * r, math.sin(i / 20 * math.tau) * r * .98, z * (topp(i / 20 * math.tau) if z > .3 else 1)) for r, z in ((.90, .98), (.80, .2)) for i in range(20)], [(i, 20 + i, 20 + (i + 1) % 20, (i + 1) % 20) for i in range(20)], '#8f5a2a'))
    pu = G.drei([(.70, .12), (.815, .20), (.79, .28), (.62, .305), (.32, .285), (.03, .245), (.001, .243)], '#c2202e', 20 * t2, f=lambda a, j: 1 + (.016 * math.cos(a * 5) if 1 <= j <= 3 else 0)); G.pels(pu, lambda p, nn: bl(lin('#c81e2c'), lin('#8e1420'), tr(.30, .10, math.hypot(p.x, p.y)) * .5)); ku += [pu, Q((0, 0, .252), .045, (1, 1, .5), farge=GULL, seg=6)]
    for s in (1, -1): ku.append(L.snor([(-.22, s * .92, .40), (-.15, s * 1.01, .57), (0, s * 1.04, .63), (.15, s * 1.01, .57), (.22, s * .92, .38)], .040, '#b07a3c', n=5))
    T['kurv'] = ku
    # Flua: rund og søt, med store røde øyne og blanke vinger
    fl = [G.snu(G.drei([(.012, -.040), (.032, -.018), (.033, .012), (.020, .040)], '#2b2a44', 6 * t2), Matrix.Translation((-.008, 0, 0)) @ Matrix.Rotation(math.pi / 2, 4, 'Y')), G.kappe(G.ramme((-.044, 0, 0), (-1, 0, 0)), .014, 0, 1.4, 5, 1, '#2b2a44')]
    for s in (1, -1):
        fl.append(G.kappe(G.ramme((.030, s * .015, .010), (.85, s * .5, .3)), .021, 0, 1.75, 6 * t2, 2, '#e0364c', 1.08)); fl.append(G.kappe(G.ramme((.0445, s * .0215, .0195), (.85, s * .4, .5)), .0055, 0, 1.4, 4, 1, '#ffffff', 1.5))
        W = [(.000, s * .012, .026), (.004, s * .040, .050), (-.018, s * .072, .066), (-.044, s * .066, .062), (-.040, s * .034, .044)]; fl.append(L.objekt('vi', W + W, [(0, 1, 2, 3, 4), (9, 8, 7, 6, 5)], '#e4f3ff', 1.12))
    T['flue'] = fl
    # Trona: en høy, rund puff i rød fløyel med gullbånd, gullføtter og en fyldig pute øverst. Setet er 1,0 høyt og 1,8 bredt
    R1, R2 = '#c81e2c', '#8e1420'; tq = []
    for i in range(6): a = (i + .5) / 6 * math.tau; tq.append(G.drei([(.06, 0), (.10, .05), (.06, .11), (.06, .14)], GULL, 7 * t2)); tq[-1].data.transform(Matrix.Translation((math.cos(a) * .66, math.sin(a) * .66, 0)))
    tq.append(G.drei([(.001, .12), (.76, .12), (.80, .165), (.77, .21)], GULL, 24 * t2)); sm = G.drei([(.755, .20), (.69, .33), (.67, .50), (.77, .70)], R1, 32 * t2, f=lambda a, j: 1 + .035 * abs(math.cos(a * 8))); G.pels(sm, lambda p, nn: bl(lin(R1), lin(R2), tr(.035, .0, (math.hypot(p.x, p.y) / .70 - 1) + .03) * .5)); tq.append(sm)
    tq += [L.ring((0, 0, .42), .690, .038, GULL, akse='Z', n=24 * t2, k=4 * t2), L.ring((0, 0, .70), .80, .048, GULL, akse='Z', n=24 * t2, k=4 * t2)]
    def putef(a, j): return 1 + .030 * abs(math.cos(a * 4)) ** .6 * (1 if 0 < j < 7 else 0)
    pute = G.drei([(.70, .70), (.84, .735), (.895, .80), (.885, .875), (.80, .945), (.60, .990), (.34, .985), (.10, .950), (.001, .944)], R1, 28 * t2, f=putef); G.pels(pute, lambda p, nn: bl(lin('#d42a38'), lin(R2), max(tr(.22, .04, math.hypot(p.x, p.y)) * .6, tr(.76, .70, p.z) * .6))); tq += [pute, Q((0, 0, .952), .055, (1, 1, .5), farge=GULL, seg=7 * t2), L.ring((0, 0, .795), .905, .026, GULL, akse='Z', n=28 * t2, k=3 * t2)]
    for i in range(8): a = (i + .5) / 8 * math.tau; M = Matrix.Translation((math.cos(a) * .80, math.sin(a) * .80, .66)) @ Matrix.Rotation(a, 4, 'Z'); tq += [G.snu(o, M) for o in (G.drei([(.052, -.17), (.030, -.045), (.044, -.005), (.024, .035)], GULL, 6 * t2),)]
    T['trone'] = tq; return T

# ================================================================ Bilder: prøveark, portretter og de store bildene til mobilen. Materialet leser hjørnefargene, som i spillet
def tegn(L, ut, MAAL, mappe, lager=None):
    bpy, D, C = L.bpy, L.D, L.C; s = C.scene; os.makedirs(mappe, exist_ok=True); alle = {o.name[4:]: o for o in ut}; hva = os.environ.get('DYR_HVA', 'ark').split(','); hvem = [d for d in os.environ.get('DYR_HVEM', os.environ.get('DYR_BARE', '')).split(',') if d in IDER] or IDER; prove = int(os.environ.get('DYR_PROVER', '10')); px = int(os.environ.get('DYR_PX', '300'))
    m = D.materials.new('vis'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; a = nt.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'Col'; nt.links.new(a.outputs['Color'], b.inputs['Base Color'])
    sep = nt.nodes.new('ShaderNodeSeparateColor'); nt.links.new(a.outputs['Color'], sep.inputs[0])
    def matte(op, x, y): n = nt.nodes.new('ShaderNodeMath'); n.operation = op; [nt.links.new(q, n.inputs[i]) if not isinstance(q, (int, float)) else setattr(n.inputs[i], 'default_value', q) for i, q in enumerate((x, y))]; return n.outputs[0]
    gr, br = matte('DIVIDE', sep.outputs[1], sep.outputs[0]), matte('DIVIDE', sep.outputs[2], sep.outputs[0]); gull = matte('MULTIPLY', matte('MULTIPLY', matte('GREATER_THAN', gr, .46), matte('LESS_THAN', gr, .86)), matte('MULTIPLY', matte('LESS_THAN', br, .11), matte('GREATER_THAN', sep.outputs[0], .2))); nt.links.new(gull, b.inputs['Metallic'])
    mork = matte('LESS_THAN', matte('MAXIMUM', sep.outputs[0], matte('MAXIMUM', sep.outputs[1], sep.outputs[2])), .028); nt.links.new(matte('SUBTRACT', .74, matte('MULTIPLY', matte('MAXIMUM', gull, mork), .58)), b.inputs['Roughness']); b.inputs['Sheen Weight'].default_value = .35; b.inputs['Sheen Roughness'].default_value = .4
    lysl = matte('SUBTRACT', 1, a.outputs['Alpha']); nt.links.new(a.outputs['Color'], b.inputs['Emission Color']); nt.links.new(matte('MULTIPLY', lysl, 3.0), b.inputs['Emission Strength'])
    if os.environ.get('DYR_BAK'): g = nt.nodes.new('ShaderNodeNewGeometry'); mx = nt.nodes.new('ShaderNodeMixShader'); em = nt.nodes.new('ShaderNodeEmission'); em.inputs[0].default_value = (1, 0, 1, 1); nt.links.new(g.outputs['Backfacing'], mx.inputs[0]); nt.links.new(b.outputs[0], mx.inputs[1]); nt.links.new(em.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], nt.nodes['Material Output'].inputs[0])
    def kle(obs):
        for o in obs: o.data.materials.clear(); o.data.materials.append(m); o.hide_render = True
    kle(ut)
    s.render.engine = 'CYCLES'; s.cycles.samples = prove; s.cycles.use_denoising = True; s.view_settings.view_transform = os.environ.get('DYR_FILM', 'AgX'); s.view_settings.look = os.environ.get('DYR_LOOK', 'AgX - Medium High Contrast'); s.view_settings.exposure = float(os.environ.get('DYR_EKSP', '0')); s.render.film_transparent = True; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; s.render.threads_mode = 'FIXED'; s.render.threads = 3
    w = s.world; w.use_nodes = True; bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (.30, .34, .52, 1); bg.inputs[1].default_value = .9
    def lampe(p, e, f, r, mot=(.2, 0, .9)): l = D.lights.new('l', 'AREA'); l.energy = e; l.color = f; l.size = r; o = D.objects.new('l', l); o.location = p; o.rotation_euler = (V(mot) - V(p)).to_track_quat('-Z', 'Y').to_euler(); s.collection.objects.link(o); return o
    lampe((4.6, -3.0, 4.6), 430, (1, .87, .70), 2.6); lampe((3.5, 4.0, 2.0), 90, (.75, .82, 1), 3); lampe((-3.5, 2.6, 4.2), 420, (.62, .76, 1), 2); lampe((-2.5, -4.2, 2.6), 170, (.80, .84, 1), 2.4)
    kam = D.objects.new('k', D.cameras.new('k')); s.collection.objects.link(kam); s.camera = kam; pos = []
    def bilde(navn, fra, mot, mm, b_, h_): kam.location = fra; kam.rotation_euler = (V(mot) - V(fra)).to_track_quat('-Z', 'Y').to_euler(); kam.data.lens = mm; s.render.resolution_x, s.render.resolution_y = b_, h_; s.render.filepath = f'{mappe}/{navn}.png'; bpy.ops.render.render(write_still=True)
    def sett(navn, M):
        o = alle.get(navn)
        if o: q = D.objects.new('v', o.data); q.matrix_world = M; s.collection.objects.link(q); pos.append(q); return q
    def rydd(): [D.objects.remove(q) for q in pos]; pos.clear()
    Tr, Ro = Matrix.Translation, lambda v, ak: Matrix.Rotation(v, 4, ak)
    def dyr(id, nikk=0, kjeve=0, hale=0, bein=(0, 0, 0, 0), side=(0, 0, 0, 0), lokk=0, vipp=0, vri=0, hell=0, halevri=0, loft=0, hode=True, kropp=True):
        """Setter sammen dyret som i spillet. Positiv nikk løfter hodet, positiv kjeve åpner munnen, vipp løfter forparten, side løfter et bein ut til siden."""
        q = MAAL[id]; B = Tr((0, 0, loft)) @ Tr((q['bak'][0], 0, q['bak'][1])) @ Ro(-vipp, 'Y') @ Tr((-q['bak'][0], 0, -q['bak'][1]))
        if kropp and os.environ.get('DYR_HALS'): h = q['hals']; sett('halsband', B @ Tr((h[0], 0, h[1])) @ Ro(-h[3], 'Y') @ Matrix.Scale(h[2], 4))
        if kropp: sett(f'{id}_kropp', B); sett(f'{id}_hale', B @ Tr((q['hale'][0], 0, q['hale'][1])) @ Ro(-hale, 'Y') @ Ro(halevri, 'Z'))
        if hode:
            H = B @ Tr((q['nakke'][0], 0, q['nakke'][1])) @ Ro(vri, 'Z') @ Ro(-nikk, 'Y') @ Ro(hell, 'X'); sett(f'{id}_hode', H); sett(f'{id}_kjeve', H @ Tr((q['kjeve'][0], 0, q['kjeve'][1])) @ Ro(kjeve, 'Y'))
            if lokk: sett(f'{id}_lokk', H)
        if kropp:
            for k, (n, sy) in enumerate((('fram', -1), ('fram', 1), ('bak', -1), ('bak', 1))): h = q[n]; sett(f'{id}_{n}', B @ Tr((h[0], sy * h[2], h[1])) @ Ro(sy * side[k], 'X') @ Ro(-bein[k], 'Y') @ (Matrix() if sy < 0 else Matrix.Diagonal((1, -1, 1, 1))))
        return B
    if 'ark' in hva:  # forfra, fra siden og på skrå, satt sammen av delene
        for id in hvem:
            h = MAAL[id]['topp'] / 2 + .02; r = 1.0 + .35 * (id == 'elg'); dyr(id)
            bilde(f'{id}-side', (.0, -7.4 * r, h + .5), (-.05, 0, h), 105, px, px); bilde(f'{id}-front', (7.4 * r, 0, h + .6), (0, 0, h), 105, px, px); bilde(f'{id}-skra', (5.4 * r, -4.6 * r, h + 1.3), (0, 0, h), 105, px, px); rydd()
    if 'ansikt' in hva:
        for id in hvem:
            q = MAAL[id]; c = V((q['nakke'][0] + .15, 0, q['nakke'][1] + (.38 if id != 'pinnsvin' else .22)))
            dyr(id); bilde(f'{id}-f', c + V((7, 0, .35)), c, 175, px, px); rydd(); dyr(id, kjeve=.45, nikk=.06); bilde(f'{id}-o', c + V((5.4, -4.2, .6)), c, 175, px, px); rydd()
    if 'pose' in hva:  # hodet ned 60 grader, munnen åpen 35, bakbeinet 70 til siden, sittende
        for id in hvem:
            h = MAAL[id]['topp'] / 2; r = 1.0 + .35 * (id == 'elg'); fra, mot = (5.4 * r, -4.6 * r, h + 1.3), (0, 0, h); R = math.radians
            for n, kw in dict(ned=dict(nikk=-R(60)), gap=dict(kjeve=R(35), nikk=R(8)), tiss=dict(side=(0, 0, R(70), 0), vri=-.4), sitt=dict(vipp=R(35), bein=(R(20), R(20), R(62), R(62)), loft=-MAAL[id]['bak'][1] * .52), sov=dict(lokk=1, nikk=-R(20))).items():
                dyr(id, **kw); bilde(f'{id}-{n}', (5.4 * r, 4.6 * r * -1, h + 1.3) if n != 'tiss' else (-.5, -7.4 * r, h + .6), mot, 105, px, px); rydd()
    if 'ting' in hva:
        for n in ('halsband', 'skaal', 'kurv', 'flue', 'trone'):
            o = alle[n]; c = [V(q) for q in o.bound_box]; lo, hi = V([min(q[k] for q in c) for k in range(3)]), V([max(q[k] for q in c) for k in range(3)]); mi = (lo + hi) / 2; r = (hi - lo).length / 2; f = 1 / max(r, .3) * 1.2
            sett(n, Matrix.Scale(f, 4) @ Tr(-mi)); bilde(f'ting-{n}', V((4.4, -3.8, 3.0)) * 1.05, (0, 0, 0), 62, px, px); rydd()
    if 'portrett' in hva:  # hodet fyller ruta. kutt: hvor mye av ører og gevir som får stikke utenfor [oppe, til sidene]
        for id in hvem:
            q = MAAL[id]; kw = PORTRETT.get(id, {}); dyr(id, **{**dict(nikk=.12, kjeve=.34), **kw.get('pose', {})}); d = V((4.3, -3.0, .62)); x = V((0, 0, 1)).cross(d).normalized(); y = d.normalized().cross(x); C.view_layer.update()
            pk = [o.matrix_world @ v.co for o in pos if o.data.name.split('.')[0] in (f'dyr_{id}_hode', f'dyr_{id}_kjeve') for v in o.data.vertices]; hx, hy = [p.dot(x) for p in pk], [p.dot(y) for p in pk]; ko, ks = kw.get('kutt', (0, 0)); x0, x1, y0, y1 = min(hx) + ks, max(hx) - ks * kw.get('hoyre', 1), min(hy) - kw.get('bryst', .13), max(hy) - ko
            sd = max(x1 - x0, y1 - y0) * 1.03; mx, my = (x0 + x1) / 2, (y0 + y1) / 2 if y1 - y0 >= x1 - x0 else y1 * 1.0 - sd / 2 + (sd - (y1 - y0)) * .25; c = x * mx + y * my + d.normalized() * V((q['nakke'][0], 0, q['nakke'][1])).dot(d.normalized()); bilde(f'portrett-{id}', c + d.normalized() * 6, c, 36 / (2 * math.atan(sd / 2 / 6)) * 1.0, 256, 256); rydd()
        ark('modeller/ut/dyr.webp', [f'{mappe}/portrett-{id}.png' for id in IDER], 4, 88e3)
    if 'stor' in hva:  # hele dyret i 640 x 640, trist (0) og stolt (1) fra nøyaktig samme kamera. Utsnittet regnes ut fra begge stillingene
        std = {0: dict(nikk=-.46, vipp=-.04, kjeve=.02), 1: dict(nikk=.16, kjeve=.36, hale=.18, vipp=.09, bein=(-.09, -.09, -.09, -.09))}
        for o in ut: o.name = 'y' + o.name; o.hide_render = True
        for id in hvem:
            if all(os.path.exists(f'{mappe}/dyr-{id}-{k}.webp') for k in (0, 1)): continue  # ferdig fra før
            par_ = []
            for k in (0, 1):
                os.environ['DYR_BARE_STOR'] = id; obs, mm = lag_alt(L, 3, lager and f'{lager}-stor{k}', (-1, 1)[k]); kle(obs); alle.clear(); alle.update({o.name[4:]: o for o in obs}); MAAL[id] = mm[id]; kw = {**std[k], **STOR.get(id, {}).get(k, {})}
                if not k:  # halen henger så langt ned den kan uten å gå gjennom gulvet
                    hv = [v.co for v in alle[f'{id}_hale'].data.vertices]; kw['hale'] = next((v / 20 for v in range(round(kw.pop('heng', .8) * 20), 0, -1) if min(c.x * math.sin(v / 20) + c.z * math.cos(v / 20) for c in hv) + mm[id]['hale'][1] > .06), 0); print('lek-hale', id, kw['hale'])
                dyr(id, **kw); par_.append((list(pos), obs)); pos.clear()
                for o in obs: o.name = f'z{k}' + o.name  # ellers får den neste utgaven navn med .001
                for o in par_[-1][0]: o.hide_render = True  # og ellers skygger det første dyret for det neste når skyggene bakes
            C.view_layer.update(); d = V((5.0, -4.1, 1.15)).normalized(); x = V((0, 0, 1)).cross(d).normalized(); y = d.cross(x); pk = [o.matrix_world @ v.co for vis, _ in par_ for o in vis for v in o.data.vertices]; c = V((0, 0, .8)); sd = 1
            for _ in range(4):  # utsnittet regnes med perspektiv, så ingen nese stikker utenfor
                f = [(p.dot(x) - c.dot(x), p.dot(y) - c.dot(y), 9 / (9 - (p - c).dot(d))) for p in pk]; hx, hy = [a * g for a, _, g in f], [a * g for _, a, g in f]; sd = max(max(hx) - min(hx), max(hy) - min(hy)) * 1.075; c = c + x * (max(hx) + min(hx)) / 2 + y * (min(hy) - .035 * sd + sd / 2)
            for k in (0, 1):
                if os.path.exists(f'{mappe}/dyr-{id}-{k}.webp'): continue
                for j, (vis, _) in enumerate(par_): [setattr(o, 'hide_render', j != k) for o in vis]
                bilde(f'dyr-{id}-{k}', c + d * 9, c, 36 / (2 * math.atan(sd / 2 / 9)), 640, 640); ark(f'{mappe}/dyr-{id}-{k}.webp', [f'{mappe}/dyr-{id}-{k}.png'], 1, 45e3)  # legges i modeller/ut for hånd når bildet er sett og godkjent
                kj = next(o for o in par_[k][0] if '_kjeve' in o.data.name); vk = sorted((v.co for v in kj.data.vertices), key=lambda q: -q.x)[:30]; pm = kj.matrix_world @ (sum(vk, V()) / len(vk)); from bpy_extras.object_utils import world_to_camera_view as wc; pv = wc(s, kam, pm); print('lek-munn', id, k, [round(pv.x, 3), round(1 - pv.y, 3)])
            for vis, obs in par_: [D.objects.remove(o) for o in vis]; [D.objects.remove(o) for o in obs]
        os.environ.pop('DYR_BARE_STOR', None); alle.clear()
        for o in ut: o.name = o.name[1:]; alle[o.name[4:]] = o
STOR = dict(hund={0: dict(heng=2.0)}, katt={0: dict(heng=2.1)}, rev={0: dict(heng=2.0)}, pinnsvin={0: dict(nikk=-.34, heng=.4)}, skunk={0: dict(heng=2.0)}, elg={0: dict(nikk=-.40, heng=.3), 1: dict(nikk=.10)}, gris={0: dict(heng=.7, nikk=-.40)}, kanin={0: dict(heng=.3)})
PORTRETT = dict(kanin=dict(kutt=(.30, 0)), elg=dict(kutt=(.0, .17)), skunk=dict(bryst=.10), pinnsvin=dict(kutt=(.04, 0)), katt=dict(kutt=(.03, .10)))
def ark(fil, bilder, kol, maks):
    """Setter bildene sammen til ett ark i webp, så skarpt som størrelsen tillater. Pillow ligger ikke i Blender, så det gjøres utenfor."""
    if not all(os.path.exists(b) for b in bilder): return print('lek-ark mangler bilder')
    import subprocess
    try: print('lek-ark', subprocess.check_output(['python3', '-c', """import io, sys
from PIL import Image
fil, kol, maks, *b = sys.argv[1:]; kol = int(kol); im = [Image.open(x).convert('RGBA') for x in b]; w, h = im[0].size; a = Image.new('RGBA', (w * kol, h * -(-len(im) // kol)))
for k, i in enumerate(im):
    n = sum(i.getchannel('A').histogram()[128:]) / (w * h)
    if n < .12: sys.exit(f'TOMT BILDE {b[k]}: bare {n:.1%} synlige punkter, skriver ikke')
    a.paste(i, (k % kol * w, k // kol * h))
for q in range(94, 20, -3):
    f = io.BytesIO(); a.save(f, 'webp', quality=q, alpha_quality=85, method=6)
    if f.tell() <= float(maks): break
import os; open(fil + '.ny', 'wb').write(f.getvalue()); os.replace(fil + '.ny', fil); print(fil, a.size, 'kvalitet', q, f.tell(), 'byte')""", fil, str(kol), str(maks), *bilder], text=True, env={k: v for k, v in os.environ.items() if not k.startswith('PYTHON')}).strip())
    except subprocess.CalledProcessError: print('lek-ark FEIL', fil)
