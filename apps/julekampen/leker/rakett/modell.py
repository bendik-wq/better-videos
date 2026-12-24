"""Rekvisittene til Nissens rakett. x er forover (dit raketten flyr), z er opp, og -y er mot kameraet.
Skrog, nese, dekk, finner, dyse og sukkerstangrakettene er egne deler med felles nullpunkt, så de kan fly hver sin vei når det smeller."""
import math, random, numpy as np
from mathutils import Vector, Matrix, noise
ROD, KREM, GULL, GRONN, MORK, TRE, TRE2 = '#c4162c', '#fbeed6', '#ffc42e', '#1d7a52', '#1a1018', '#a87a55', '#86583f'
tau = math.tau

def bygg(L):
    random.seed(24); K, R_, Q, S = L.kasse, L.ror, L.kule, L.slaa; lin = lambda h: np.array(L.lin(h)); A = []

    # --- Verktøy ---
    def kurve(P, n=5):  # myk linje gjennom punktene
        P = [Vector(p) for p in P]; ut = []
        for i in range(len(P) - 1):
            a, b, c, d = P[max(0, i - 1)], P[i], P[i + 1], P[min(len(P) - 1, i + 2)]
            for k in range(n): t = k / n; ut.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
        return ut + [P[-1]]
    def slange(P, r, farge, n=7, glod=1, f=None):  # ett sammenhengende rør langs en linje
        P = [Vector(p) for p in P]; V, F, m = [], [], len(P)
        for i, p in enumerate(P):
            q = (P[min(m - 1, i + 1)] - P[max(0, i - 1)]).to_track_quat('Z', 'Y'); rr = r(i / (m - 1)) if callable(r) else r
            V += [p + q @ Vector((math.cos(k / n * tau) * rr, math.sin(k / n * tau) * rr, 0)) for k in range(n)]
        for i in range(m - 1): F += [(i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k) for k in range(n)]
        F += [tuple(range(n))[::-1], tuple((m - 1) * n + k for k in range(n))]; o = L.objekt('s', V, F, farge, glod)
        if f:  # farge etter hvor langs røret vi er
            a = o.data.color_attributes['Col']; c = np.empty((len(V), 4), np.float32); a.data.foreach_get('color', c.ravel()); c = c.reshape(-1, 4)
            for i in range(m): c[i * n:(i + 1) * n, :3] = lin(f(i))
            a.data.foreach_set('color', c.ravel())
        return o
    def flytt(obs, M):
        for o in obs if isinstance(obs, list) else [obs]: o.data.transform(M)
        return obs
    def boks(p, s, farge, r=0, fas=.06, seg=2, akse='Z', glod=1):
        o = K((0, 0, 0), s, farge, 0, glod, 0); L.endre(o, ('BEVEL', dict(width=min(fas, min(s) * .45), segments=seg))); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); L.endre(o, ('WEIGHTED_NORMAL', dict(keep_sharp=False)))
        o.data.transform(Matrix.Translation(p) @ Matrix.Rotation(r, 4, akse)); return L.mal(o, farge, glod)
    def myk(obs, vox, polys, farge, f=None, glatt=8, stoy=0, sk=2):  # smelter former sammen til én myk kropp
        o = S(obs, 'm'); L.endre(o, ('REMESH', dict(mode='VOXEL', voxel_size=vox)), ('SMOOTH', dict(factor=.6, iterations=glatt)))
        if stoy:
            N = [v.normal.copy() for v in o.data.vertices]
            for v, n in zip(o.data.vertices, N): v.co += n * stoy * (noise.noise(v.co * sk) + .5 * noise.noise(v.co * sk * 2.3))
        L.endre(o, ('DECIMATE', dict(ratio=min(1, polys / max(1, len(o.data.polygons) * 2)))),); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); return L.mal(o, farge, f=f)
    def drei(P, farge, n=40, glod=1, innside=False):  # dreid form rundt x-aksen, P er (x, radius)
        V = [(x, math.cos(k / n * tau) * r, math.sin(k / n * tau) * r) for x, r in P for k in range(n)]; m = len(P); v = -1 if (P[-1][0] < P[0][0]) != innside else 1
        return L.objekt('d', V, [(j * n + k, j * n + (k + 1) % n, (j + 1) * n + (k + 1) % n, (j + 1) * n + k)[::v] for j in range(m - 1) for k in range(n)], farge, glod)
    def baand(x, r, b, t, farge=GULL, n=36):  # avrundet bånd rundt skroget
        return drei([(x - b, r - .05)] + [(x - b * math.cos(a), r + t * math.sin(a) ** .6) for a in np.linspace(.1, math.pi - .1, 4)] + [(x + b, r - .05)], farge, n)
    def nagle(p, ut, r=.06):  # liten kuppel av få trekanter: det er mange av dem
        V = [(math.cos(k / 6 * tau) * q, math.sin(k / 6 * tau) * q, z) for q, z in ((r, 0), (r * .72, r * .45)) for k in range(6)] + [(0, 0, r * .62)]
        o = L.objekt('n', V, [(k, (k + 1) % 6, 6 + (k + 1) % 6, 6 + k) for k in range(6)] + [(6 + k, 6 + (k + 1) % 6, 12) for k in range(6)], GULL); return flytt(o, Matrix.Translation(p) @ Vector(ut).to_track_quat('Z', 'Y').to_matrix().to_4x4())
    def stjerne(M, R, d=.1, farge=GULL, glod=1, inn=.46):
        V = [(0, -d, 0)] + [(math.cos(math.pi / 2 + i * math.pi / 5) * R * (inn if i % 2 else 1), 0, math.sin(math.pi / 2 + i * math.pi / 5) * R * (inn if i % 2 else 1)) for i in range(10)]
        return flytt(L.objekt('st', V, [(0, 1 + i, 1 + (i + 1) % 10) for i in range(10)], farge, glod, glatt=False), M)
    def spiral(P, n, vri, f1, f2, k=5, tykk=.02):  # dreid form i to farger der stripene går i spiral, med skarpe kanter
        ut = []
        for s in range(n):
            V, F = [], []
            for x, r in P:
                for j in range(k): u = j / (k - 1); a = (s + u) / n * tau + x * vri; rr = max(.001, r + (tykk * (1 - abs(2 * u - 1) ** 4) if s % 2 else 0)); V.append((x, math.cos(a) * rr, math.sin(a) * rr))
            for i in range(len(P) - 1): F += [(i * k + j, i * k + j + 1, (i + 1) * k + j + 1, (i + 1) * k + j) for j in range(k - 1)]
            ut.append(L.objekt('sp', V, F, f1 if s % 2 else f2))
        return ut

    # --- Skroget: malte planker med mørke fuger ---
    def rad(x):  # radiusen langs skroget
        p = [(-6.4, .92), (-5.6, 1.2), (-4.6, 1.45), (-3, 1.67), (-1, 1.77), (1, 1.77), (3, 1.67), (4.6, 1.47), (5.7, 1.24)]
        for (a, ra), (b, rb) in zip(p, p[1:]):
            if a <= x <= b: t = (x - a) / (b - a); return ra + (rb - ra) * t
        return p[0][1] if x < p[0][0] else p[-1][1]
    glatt = lambda x: (rad(x - .5) + 2 * rad(x) + rad(x + .5)) / 4 if -5.8 < x < 5.1 else rad(x)
    n, uu = 16, (.02, .13, .5, .87, .98); V, F = [], []; X = list(np.linspace(-6.35, 5.7, 17)); N = n * len(uu); farger = []
    krem = lambda x: -5.35 < x < -4.05 or 3.55 < x < 4.6
    for x in X:
        for i in range(n):
            tone = 1 + .10 * math.sin(i * 5.3) + .05 * math.sin(i * 11 + x)
            for j, u in enumerate(uu): a = (i + u) / n * tau; r = glatt(x) - (.045 if j in (0, 4) else 0); V.append((x, math.cos(a) * r, math.sin(a) * r)); farger.append((.42 if j in (0, 4) else tone) * lin(KREM if krem(x) else ROD))
    for q in range(len(X) - 1):
        for i in range(N): F.append((q * N + i, q * N + (i + 1) % N, (q + 1) * N + (i + 1) % N, (q + 1) * N + i))
    skrog = L.objekt('sk', V, F, ROD); fa = iter(farger); L.mal(skrog, ROD, f=lambda co, c: next(fa)); D = [skrog]
    for x, b, t in ((-5.95, .2, .1), (-5.4, .1, .07), (-4.0, .1, .07), (3.5, .1, .07), (4.65, .1, .07), (5.62, .17, .1)): D.append(baand(x, glatt(x), b, t))
    for x, m in ((-5.95, 14), (-4.0, 18), (3.5, 18), (4.65, 16), (5.62, 14)):
        for k in range(m): a = (k + .5) / m * tau; r = glatt(x) + (.1 if abs(x) > 5.5 else .07); D.append(nagle((x, math.cos(a) * r, math.sin(a) * r), (0, math.cos(a), math.sin(a)), .055))
    for i in range(n):  # nagler nedover plankene på siden mot kameraet
        a = (i + .5) / n * tau
        if math.cos(a) < .1:
            for x in (-3.7, 3.2): r = glatt(x); D.append(nagle((x, math.cos(a) * r, math.sin(a) * r), (0, math.cos(a), math.sin(a)), .05))
    # Fire store kuøyer med varmt lys, messingring og små nisser på innsida
    for k, x in enumerate((-2.75, -.9, .95, 2.8)):
        a = math.pi + .1; r = glatt(x); M = Matrix.Translation((x, math.cos(a) * (r - .02), math.sin(a) * r)) @ Matrix.Rotation(-.1, 4, 'X'); W = []
        W += [L.ring((0, -.02, 0), .56, .105, GULL, n=26, k=7), L.ring((0, .02, 0), .69, .05, '#7d0e1e', n=26, k=5)]
        g = Q((0, 0, 0), .53, '#ffb84e', 1.75, 18, (1, .16, 1)); L.mal(g, '#ffb84e', 1.75, f=lambda co, c: c * (1.25 - .9 * min(1, math.hypot(co.x - .1, co.z - .12) / .62))); W.append(g)
        W += [nagle((math.cos(b) * .56, -.13, math.sin(b) * .56), (0, -1, 0), .04) for b in np.linspace(0, tau, 9)[:-1]]
        W += [K((0, -.1, 0), (.05, .05, 1.02), GULL, fas=0), K((0, -.1, 0), (1.02, .05, .05), GULL, fas=0)] if k % 2 else [Q((.03, -.085, -.2), .19, '#4a1c14', seg=10, s=(1, .15, 1)), R_((.03, -.085, -.1), (.17, -.085, .3), .17, .015, '#4a1c14', 8), Q((.18, -.085, .31), .055, '#4a1c14', seg=6, s=(1, .4, 1)), Q((.03, -.085, -.5), .27, '#4a1c14', seg=10, s=(1, .15, .8))]
        D += flytt(W, M)
    # Nummeret i et rundt felt foran: 24
    M = Matrix.Translation((4.08, -glatt(4.08) - .0, .12)) @ Matrix.Rotation(0, 4, 'X'); D += flytt([Q((0, .03, 0), .46, ROD, seg=26, s=(1, .16, 1)), L.ring((0, 0, 0), .46, .055, GULL, n=30, k=6)], M)
    A.append(S(D, 'rakett_skrog'))

    # --- Nesa: sukkerstangspiral med gullkule på tuppen ---
    P = [(5.7 + 2.75 * math.sin(t), 1.24 * math.cos(t) ** .82) for t in np.linspace(0, math.pi / 2 - .06, 15)]
    A.append(S(spiral(P, 10, .55, ROD, KREM) + [baand(8.38, .2, .1, .08, n=20), Q((8.62, 0, 0), .27, GULL, seg=18), stjerne(Matrix.Translation((8.62, -.2, 0)), .15, .06)], 'rakett_nese'))

    # --- Dekket spillerne sitter på, med rekkverk, girlander, pærer og cockpit ---
    D = [boks((-.45, y, 1.86), (9.1, .4, .15), [TRE, '#b88a66', TRE][q], fas=.05) for q, y in enumerate((-.43, 0, .43))]
    D += [boks((x, 0, 1.68 - .32 * (abs(x + .3) / 4.6) ** 2), (.34, 1.42, .3 + .5 * (abs(x + .3) / 4.6) ** 2), ROD, fas=.07) for x in (-4.6, -2.9, -1.2, .5, 2.2, 3.75)]
    for s in (-1, 1): D += [slange([(x, s * .68, 1.86) for x in np.linspace(-5.0, 4.1, 12)], .085, GULL, 8), Q((-5.0, s * .68, 1.86), .13, GULL, seg=10), Q((4.1, s * .68, 1.86), .13, GULL, seg=10)]
    buer = 6
    for s in (-1, 1):  # granbar i buer langs kanten, med lys i
        P = []; lys = []
        for q in range(buer):
            for t in np.linspace(0, 1, 9)[:-1 if q < buer - 1 else None]: x = -4.85 + (q + t) * 8.8 / buer; z = 1.72 - .62 * math.sin(t * math.pi) ** .8; r = glatt(max(-5.7, min(5, x))); y = math.sqrt(max(.1, (r + .10) ** 2 - z * z)) if z < r else .7; P.append((x, s * max(.74, y), z)); lys.append(P[-1])
        o = slange(P, lambda u: .115, GRONN, 7); m = o.data
        for i, v in enumerate(m.vertices): c = Vector(P[min(len(P) - 1, i // 7)]); v.co = c + (v.co - c) * (1 + .35 * math.sin(i * 12.9))
        D.append(L.mal(o, GRONN, f=lambda co, c: c * (.75 + .6 * abs(noise.noise(co * 7)))))
        if s < 0: D += [Q((x, y - .1, z), .105, ['#ffd257', '#ff4a5c', '#6fb6ff', '#6fe0a0'][i // 2 % 4], glod=2.7, seg=8) for i, (x, y, z) in enumerate(lys) if i % 2 == 0]
    for q in range(buer + 1): x = -4.85 + q * 8.8 / buer; D += flytt(L.sloyfe(0, 0, 0, .42, ROD), Matrix.Translation((x, -.86, 1.72)) @ Matrix.Rotation(math.pi / 2 - .3, 4, 'X')) if q in (0, 2, 4, 6) else []
    cx = 5.02; D += [L.ring((0, 0, 0), .78, .14, KREM, akse='Z', n=30, k=9)]; flytt(D[-1], Matrix.Translation((cx, 0, 1.3)) @ Matrix.Rotation(.13, 4, 'Y')); o = D[-1]
    L.mal(o, KREM, f=lambda co, c: lin(ROD if int((math.atan2(co.y, co.x - cx) / tau + 1) * 14) % 2 else KREM)); D.append(flytt(Q((0, 0, 0), .74, '#3a1a20', seg=22, s=(1, 1, .16)), Matrix.Translation((cx, 0, 1.2)) @ Matrix.Rotation(.13, 4, 'Y')))
    D += [slange(kurve([(cx + .55, -.74, 1.2), (cx + .72, -.7, 1.75), (cx + .62, -.38, 2.22), (cx + .6, 0, 2.32), (cx + .62, .38, 2.22), (cx + .72, .7, 1.75), (cx + .55, .74, 1.2)], 5), .06, GULL, 7)]
    A.append(S(D, 'rakett_dekk'))
    # Frontruta er en egen del, så den kan få glass
    V, F, m = [], [], 14
    for i in range(m + 1):
        a = -1.2 + i / m * 2.4
        for z in range(6): u = z / 5; h = 1.02 * math.cos(a * .62) ** .7; V.append((cx + .6 + .12 * math.cos(a) - .1 * u, math.sin(a) * .74 * (1 - .22 * u * u), 1.24 + h * u))
    F = [(i * 6 + j, (i + 1) * 6 + j, (i + 1) * 6 + j + 1, i * 6 + j + 1) for i in range(m) for j in range(5)]; A.append(L.objekt('rakett_rute', V, F, '#cfe4ff'))

    # --- Halen: finne (peker opp, dreies tre ganger til), dyse og sukkerstangraketter ---
    P = [(-4.0, 1.4), (-4.75, 2.1), (-5.75, 3.1), (-6.75, 3.72), (-7.35, 3.78), (-7.5, 3.5), (-7.25, 2.7), (-6.85, 1.75), (-6.3, .95), (-5.3, 1.15)]
    def plate(P, d, farge, fas):
        m = len(P); V = [(x, -d, z) for x, z in P] + [(x, d, z) for x, z in P]; o = L.objekt('pl', V, [tuple(range(m)), tuple(range(2 * m - 1, m - 1, -1))] + [(i, i + m, (i + 1) % m + m, (i + 1) % m) for i in range(m)], glatt=False)
        L.endre(o, ('BEVEL', dict(width=fas, segments=3, limit_method='ANGLE', angle_limit=.9))); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); L.endre(o, ('WEIGHTED_NORMAL', dict(keep_sharp=False))); return L.mal(o, farge)
    PP = [(p.x, p.z) for p in kurve([(x, 0, z) for x, z in P + P[:1]], 3)[:-1]]; mx, mz = sum(p[0] for p in PP) / len(PP), sum(p[1] for p in PP) / len(PP); inn = [(mx + (x - mx) * .7 - .02, mz + (z - mz) * .72 + .05) for x, z in PP]
    D = [plate(PP, .15, ROD, .07), plate(inn, .2, KREM, .05)] + [nagle((mx + (x - mx) * .85, s * .15, mz + (z - mz) * .86 + .02), (0, s, 0), .055) for s in (-1, 1) for x, z in PP[::3]] + [Q((-7.42, 0, 3.72), .19, GULL, seg=12)]
    D += [stjerne(Matrix.Translation((mx - .1, s * .2, mz + .15)) @ Matrix.Rotation(0 if s < 0 else math.pi, 4, 'Z'), .34, .07) for s in (-1, 1)]
    A.append(S(D, 'rakett_finne'))
    D = [drei([(-6.2, .7), (-6.32, .96), (-6.5, 1.0), (-6.66, .86), (-6.85, .84), (-7.1, .95), (-7.45, 1.18), (-7.72, 1.36), (-7.82, 1.36), (-7.84, 1.28), (-7.66, 1.14)], GULL, 40), baand(-7.12, .97, .07, .06), baand(-7.42, 1.17, .05, .05)]
    ind = drei([(-7.68, 1.16), (-7.3, .92), (-6.95, .72), (-6.8, .5), (-6.78, .02)], '#5a1a10', 28, innside=True); L.mal(ind, '#5a1a10', f=lambda co, c: lin('#5a1a10') * (.7 + 1.5 * max(0, co.x + 7.6))); D += [ind] + [nagle((-6.5, math.cos(a) * 1.0, math.sin(a) * 1.0), (0, math.cos(a), math.sin(a)), .06) for a in np.linspace(0, tau, 13)[:-1]]
    A.append(S(D, 'rakett_dyse'))
    D = []  # sukkerstangrakett, ligger langs x med midten i origo
    D += spiral([(-1.9, .02), (-1.9, .4), (-1.7, .46), (0, .47), (1.5, .46), (1.6, .42)], 6, 1.5, ROD, KREM, 5, .012) + [drei([(1.5, .5), (1.62, .54), (1.75, .5), (2.1, .36), (2.45, .16), (2.6, .02)], GRONN, 22), Q((2.62, 0, 0), .11, GULL, seg=10), baand(1.5, .47, .1, .06, n=24), baand(-1.55, .47, .1, .06, n=24)]
    D += [drei([(-1.85, .26), (-2.0, .3), (-2.25, .42), (-2.32, .42), (-2.3, .34), (-2.1, .2), (-2.05, .02)], GULL, 22)]
    A.append(S(D, 'rakett_stang'))

    # --- Kurven spillerne sitter i: en liten tønne med fløyelskant ---
    D, m = [], 12
    for i in range(m):
        V, F = [], []
        for z, r in ((0, .52), (.06, .56), (.34, .66), (.62, .69), (.7, .68)):
            for j, u in enumerate((.02, .16, .84, .98)): a = (i + u) / m * tau; rr = r - (.025 if j in (0, 3) else 0); V.append((math.cos(a) * rr, math.sin(a) * rr, z))
        for q in range(4): F += [(q * 4 + j, q * 4 + j + 1, (q + 1) * 4 + j + 1, (q + 1) * 4 + j) for j in range(3)]
        D.append(L.objekt('t', V, F, ['#c09a78', '#a98060', '#b58c6a'][i % 3]))
    D += [drei([(.0, .5), (.02, .02)], '#3a1a20', 16), L.ring((0, 0, .7), .655, .095, ROD, akse='Z', n=26, k=8)]; flytt(D[-2], Matrix.Rotation(-math.pi / 2, 4, 'Y') @ Matrix.Scale(1, 4)); D += [L.ring((0, 0, z), r, .035, GULL, akse='Z', n=26, k=5) for z, r in ((.13, .6), (.5, .69))]
    inn_ = L.objekt('i', [(math.cos(k / 20 * tau) * r, math.sin(k / 20 * tau) * r, z) for z, r in ((.68, .6), (.05, .48)) for k in range(20)], [(k, (k + 1) % 20, 20 + (k + 1) % 20, 20 + k) for k in range(20)], '#5a3426'); D.append(inn_)
    A.append(S(D, 'rakett_kurv'))

    # --- Fallskjermen: hvite og fargede felt (spillet farger de lyse) ---
    n = 16; V, F = [], []; ringer = [(.02, 1.0), (.3, .97), (.6, .85), (.85, .62), (1.0, .32), (1.0, .2)]
    for q, (r, z) in enumerate(ringer):
        for i in range(n * 2): a = i / (n * 2) * tau; bul = 1 + (.05 * math.cos(i * math.pi) if q else 0); V.append((math.cos(a) * r * bul, math.sin(a) * r * bul, z + (.07 if q == 5 and i % 2 == 0 else 0)))
    for q in range(len(ringer) - 1): F += [(q * n * 2 + i, (q + 1) * n * 2 + i, (q + 1) * n * 2 + (i + 1) % (n * 2), q * n * 2 + (i + 1) % (n * 2)) for i in range(n * 2)]
    o = L.objekt('sk', V, F); L.endre(o, ('SOLIDIFY', dict(thickness=.03)),); L.mal(o, '#ffffff', f=lambda co, c: lin('#ffffff') if int((math.atan2(co.y, co.x) / tau + 1 + 1 / 32) * 8) % 2 else lin('#ffffff') * .93)
    A.append(S([o, Q((0, 0, 1.02), .07, '#ffffff', seg=8)] + [R_((math.cos(a) * .99, math.sin(a) * .99, .22), (0, 0, -.72), .012, .012, '#f0e6d0', 4) for a in [i / 8 * tau for i in range(8)]], 'rakett_skjerm'))

    # --- Avgangsrampa på torget: en liten hoppbakke av tømmer med sukkerstangstolper. Skinnene følger rakettens bunn, 27 grader opp ---
    T = math.radians(27); ct, st = math.cos(T), math.sin(T); H = 6.0  # rakettens nullpunkt ligger H over bakken
    def paa(x, y, ned): return Vector((x * ct + ned * st, y, H + x * st - ned * ct))
    D = []; NED = 2.02
    for s in (-1, 1):
        D += [slange([paa(x, s * .85, NED) for x in np.linspace(-8.2, 7.6, 8)], .15, GULL, 9)]
        D += [slange([paa(x, s * .85, NED + .36) for x in np.linspace(-8.6, 7.8, 8)], .24, TRE2, 8)]
    for i in range(17):
        x = -8.1 + i * .96; o = boks((0, 0, 0), (.3, 2.5, .2), TRE if i % 2 else '#b88a66', fas=.05); D.append(flytt(o, Matrix.Translation(paa(x, 0, NED + .22)) @ Matrix.Rotation(-T, 4, 'Y')))
    def stolpe(a, b, r=.22, t=.42):  # stripet som en sukkerstang
        a, b = Vector(a), Vector(b); m = max(3, round((b - a).length / t)); return [slange([a.lerp(b, i / m + e) for e in (0, 1 / m)], r, ROD if i % 2 else KREM, 10) for i in range(m)]
    for x in (-5.4, -1.6, 2.4, 6.3):
        q = paa(x, 0, NED + .5)
        for s in (-1, 1): D += stolpe((q.x, s * 1.35, 0), (q.x, s * .95, q.z)) + [Q((q.x, s * 1.35, .02), .42, '#f4f8ff', seg=12, s=(1.5, 1.4, .5)), Q((q.x, s * .95, q.z), .26, GULL, seg=10)]
        D.append(boks((q.x, 0, q.z * .5), (.2, 2.4, .24), TRE2, fas=.05))
        if q.z > 3: D.append(boks((q.x, 0, q.z * .78), (.2, 2.2, .24), TRE2, fas=.05))
    for s in (-1, 1):
        for x0, x1 in ((-5.4, -1.6), (-1.6, 2.4), (2.4, 6.3)): a, b = paa(x0, 0, NED + .5), paa(x1, 0, NED + .5); D.append(slange([(a.x, s * 1.3, .25), (b.x, s * 1.0, b.z - .35)], .1, TRE2, 7))
    D.append(L.snolag([K(tuple(paa(x, y, NED + .06)), (.5, .34, .12), '#fff', fas=0) for x, y in ((-7.6, .3), (-5.6, -.3), (-3.8, .2), (-1.9, -.25), (0.4, .3), (2.2, -.2), (4.2, .1), (6.2, -.3), (7.4, .3))], .3, .13, 500, .04))
    for s in (-1, 1): D += [Q(tuple(paa(x, s * 1.24, NED + .14)), .13, ['#ffd257', '#ff4a5c', '#6fb6ff', '#6fe0a0'][i % 4], glod=2.7, seg=8) for i, x in enumerate(np.linspace(-7.6, 7.2, 14))]
    A.append(S(D, 'rakett_rampe'))

    # --- Skyer av bomull: store runde lober med mindre lober oppå. Scenen gir dem myk kant ---
    def himmel(co, c): t = max(0, min(1, co.z * .62 + .5)); return lin('#dfe6ff') * (1 - t) + lin('#ffffff') * t
    def lober(b, ut, nr):  # små boller på utsiden av de store
        for c, r in b:
            ut.append(Q(tuple(c), r, '#fff', seg=16))
            for i in range(nr): d = Vector((random.gauss(0, 1), random.gauss(0, 1), random.gauss(.35, .9))).normalized(); q = r * random.uniform(.38, .58); ut.append(Q(tuple(Vector(c) + d * (r - q * .22)), q, '#fff', seg=12))
        return ut
    for nr, (ant, lx, ly, polys) in enumerate(((5, 2.3, .55, 2000), (4, 1.45, .45, 1500), (7, 3.5, .7, 2500))):
        b = [(Vector((((i + .5) / ant * 2 - 1) * lx, random.uniform(-.6, .6) * ly, (1 - ((i + .5) / ant * 2 - 1) ** 2) * .5 * random.uniform(.5, 1.2) - .1)), (.62 + .5 * (1 - ((i + .5) / ant * 2 - 1) ** 2)) * random.uniform(.85, 1.12)) for i in range(ant)]
        A.append(myk(lober(b, [], 7), .085, polys, '#ffffff', f=himmel, glatt=3)); A[-1].name = f'rakett_sky{nr}'
    o = myk(lober([(Vector((0, 0, 0)), .74)], [], 11), .075, 420, '#ffffff', glatt=2); o.name = 'rakett_dott'; A.append(o)

    # --- Månen: en sovende filtmåne med nisselue ---
    b = Q((0, 0, 0), 1, '#ffe6ae', seg=60); kr = [(Vector(p).normalized(), r) for p, r in (((-.75, -.55, .3), .2), ((.55, -.6, -.62), .17), ((-.35, -.75, -.62), .13), ((.86, -.4, .2), .14), ((-.9, -.2, -.35), .16), ((.2, -.3, -.95), .15), ((.4, .8, .2), .3), ((-.5, .7, .4), .25), ((.75, .1, -.65), .12))]
    def krater(co, sk=1):
        d = co.normalized(); h = 0
        for p, r in kr:
            a = math.acos(max(-1, min(1, d.dot(p)))) / r
            if a < 1.5: h += -.05 * (1 - (a / .85) ** 2) if a < .85 else .022 * math.sin((a - .85) / .65 * math.pi)
        return h
    for v in b.data.vertices: v.co *= 1 + krater(v.co) + .008 * noise.noise(v.co * 5)
    L.mal(b, '#ffe6ae', f=lambda co, c: c * (1 + 4.2 * min(0, krater(co)) + .08 * noise.noise(co * 3)))
    def paakula(x, z, ut=1.0): return Vector((x, -math.sqrt(max(0, 1 - x * x - z * z)) * ut, z))
    D = [b] + [slange([paakula(s * .3 + math.cos(a) * .12, .02 + math.sin(a) * .085, 1.012) for a in np.linspace(math.pi + .25, tau - .25, 8)], .021, '#4a2a22', 6) for s in (-1, 1)]
    D += [slange([paakula(math.cos(a) * .17, -.2 + math.sin(a) * .1, 1.012) for a in np.linspace(math.pi + .35, tau - .35, 9)], .022, '#4a2a22', 6)] + [flytt(Q((0, 0, 0), .1, '#f2a08a', seg=14, s=(1, .12, .75)), Matrix.Translation(paakula(s * .47, -.12, .995)) @ Matrix.Rotation(s * .5, 4, 'Z')) for s in (-1, 1)] + [Q(tuple(paakula(0, -.06, 1.02)), .055, '#e8b98a', seg=10)]
    lue = [R_((-.1, .02, .74), (-.18, .02, 1.12), .74, .5, ROD, 26, ringer=3), R_((-.18, .02, 1.1), (-.5, 0, 1.45), .52, .26, ROD, 22, ringer=3), R_((-.5, 0, 1.42), (-.93, -.08, 1.36), .27, .1, ROD, 16, ringer=2)]; h = myk(lue, .05, 1500, ROD, glatt=6); D.append(L.mal(h, ROD, f=lambda co, c: c * (.85 + .25 * math.sin(math.atan2(co.y, co.x + .15) * 22) ** 2)))
    D += [flytt(L.ring((0, 0, 0), .78, .125, '#f6f1e6', akse='Z', n=44, k=8, f=lambda a, t: 1 + .16 * math.sin(a * 23 + t * 2) + .1 * math.sin(a * 11)), Matrix.Translation((-.08, .02, .67)) @ Matrix.Rotation(-.1, 4, 'Y')), Q((-1.0, -.1, 1.3), .15, '#f6f1e6', seg=12)]
    A.append(S(D, 'rakett_maane'))

    # --- Planetene er julekuler av glass ---
    def kule(navn, farge, f, ekstra):
        b = Q((0, 0, 0), 1, farge, 1.1, 40); L.mal(b, farge, 1.1, f=f)
        o = S([b, R_((0, 0, .96), (0, 0, 1.13), .2, .18, GULL, 18), L.ring((0, 0, 0), .19, .03, GULL, akse='Z', n=18, k=6), L.ring((0, 0, 1.24), .11, .028, GULL, akse='Y', n=16, k=6)] + ekstra, navn); A.append(o)
    r1 = L.ring((0, 0, 0), 1.72, .17, GULL, akse='Z', n=64, k=8); [setattr(v, 'co', Vector((v.co.x, v.co.y, v.co.z * .22))) for v in r1.data.vertices]; r2 = L.ring((0, 0, 0), 1.36, .1, '#fbeed6', akse='Z', n=56, k=6); [setattr(v, 'co', Vector((v.co.x, v.co.y, v.co.z * .3))) for v in r2.data.vertices]
    kule('rakett_kule0', '#d81e34', lambda co, c: lin('#ffd9a0') if abs(co.z - .06 * math.sin(math.atan2(co.y, co.x) * 9)) < .05 or abs(abs(co.z) - .5) < .035 else c, flytt([r1, r2], Matrix.Rotation(.32, 4, 'X') @ Matrix.Rotation(-.25, 4, 'Y')))
    kule('rakett_kule1', '#2a6fe0', lambda co, c: lin('#e6f1ff') if noise.noise(co * 1.7 + Vector((4, 2, 1))) > .1 or abs(co.z) > .84 else c * (1 + .4 * noise.noise(co * 4)), [])
    pr = [Q((math.cos(a) * math.cos(e) * 1.0, math.sin(a) * math.cos(e) * 1.0, math.sin(e)), .055, GULL, seg=7) for e in (0,) for a in np.linspace(0, tau, 25)[:-1]]
    kule('rakett_kule2', '#1f9a63', lambda co, c: lin('#ffe9b8') if int((math.atan2(co.y, co.x) / tau + 1) * 12 + co.z * 1.6 + 20) % 2 and .1 < abs(co.z) < .8 else c, pr)

    # --- Julestjernen: tykk, med opphøyde ribber ---
    V, F = [(0, -.36, 0), (0, .36, 0)], []
    for i in range(10): a = math.pi / 2 + i * math.pi / 5; r = .44 if i % 2 else 1; V.append((math.cos(a) * r, 0, math.sin(a) * r))
    for i in range(10): F += [(0, 2 + i, 2 + (i + 1) % 10), (1, 2 + (i + 1) % 10, 2 + i)]
    o = L.objekt('st', V, F); L.endre(o, ('BEVEL', dict(width=.05, segments=2)), ('SUBSURF', dict(levels=2))); L.mal(o, '#ffc93c', 1); D = [o]
    from mathutils.bvhtree import BVHTree
    tre = BVHTree.FromPolygons([v.co.copy() for v in o.data.vertices], [tuple(p.vertices) for p in o.data.polygons])
    for i in range(5): a = math.pi / 2 + i * tau / 5; P = [(q, tre.ray_cast(Vector((math.cos(a) * q, -5, math.sin(a) * q)), Vector((0, 1, 0)))[0]) for q in np.linspace(.12, .8, 10)]; D += [slange([(h.x, h.y + .004, h.z) for q, h in P if h], lambda u: .026 * (1 - .75 * u), '#ffe08a', 6)] # ribbene følger flaten
    A.append(S(D, 'rakett_stjerne'))

    # --- Småting: flybriller til Nissen, planker som flyr, snøhaug, pepperkake på romtur ---
    D = [L.ring((s * .17, -.02, 0), .15, .038, GULL, n=20, k=6) for s in (-1, 1)] + [Q((s * .17, 0, 0), .135, '#7fc4ff', 1.2, 14, (1, .25, 1)) for s in (-1, 1)] + [slange([(math.sin(a) * r, .36 - math.cos(a) * r, 0) for a in np.linspace(.74, tau - .74, 22) for r in [np.interp(math.degrees(min(a, tau - a)), [42, 60, 90, 135, 180], [.43, .41, .405, .395, .375])]], .034, '#5a3426', 6), slange([(-.04, -.03, 0), (.04, -.03, 0)], .03, GULL, 6)]
    A.append(S(D, 'rakett_briller'))
    o = boks((0, 0, 0), (2.0, .52, .12), '#ffffff', fas=.04)
    for v in o.data.vertices: v.co.z += -.22 * v.co.y ** 2 * 2; v.co.x += .16 * noise.noise(Vector((v.co.y * 9, 1, 2))) * (1 if v.co.x > 0 else -1)
    A.append(S([o] + [Q((x, y, .07), .05, GULL, seg=6) for x in (-.8, .8) for y in (-.14, .14)], 'rakett_planke'))
    o = myk([Q((math.cos(a) * .72, math.sin(a) * .62, .0), .5, '#fff', seg=12, s=(1, 1, .8)) for a in np.linspace(0, tau, 8)[:-1]] + [Q((0, 0, .16), .66, '#fff', seg=14, s=(1.1, 1, .8))], .07, 1100, '#f4f8ff', glatt=5, stoy=.09, sk=2.2); o.name = 'rakett_haug'; A.append(o)
    B = '#9a5a2e'; kake = myk([Q((0, 0, .72), .34, B, seg=16, s=(1, .42, 1)), Q((0, 0, .1), .33, B, seg=16, s=(1, .42, 1.15))] + [R_((s * .1, 0, .3), (s * .55, 0, .48), .14, .13, B, 10) for s in (-1, 1)] + [Q((s * .57, 0, .49), .15, B, seg=10, s=(1, .6, 1)) for s in (-1, 1)] + [R_((s * .1, 0, 0), (s * .27, 0, -.5), .16, .15, B, 10) for s in (-1, 1)] + [Q((s * .28, 0, -.52), .17, B, seg=10, s=(1, .6, 1)) for s in (-1, 1)], .045, 1100, B, glatt=5)
    is_ = lambda P: slange(kurve(P, 4), .028, '#fff6ea', 6); D = [kake] + [Q((s * .12, -.15, .77), .042, MORK, seg=9) for s in (-1, 1)] + [slange([(math.cos(a) * .13, -.155, .68 + math.sin(a) * .08) for a in np.linspace(math.pi + .3, tau - .3, 7)], .022, '#fff6ea', 5)] + [Q((0, -.17, z), .05, ROD, seg=9) for z in (.32, .12, -.08)]
    D += [is_([(s * .64, -.07, .38), (s * .57, -.12, .48), (s * .6, -.07, .62)]) for s in (-1, 1)] + [is_([(s * .14, -.12, -.5), (s * .24, -.13, -.43), (s * .33, -.12, -.5), (s * .42, -.08, -.42)]) for s in (-1, 1)] + [slange([(-.5, .1, .3), (-.5, .24, .0), (.5, .24, .0), (.5, .1, .3)], .05, '#c9d3ea', 6), boks((0, .27, .25), (.5, .26, .6), '#dfe6f5', fas=.08), L.ring((0, 0, .42), .36, .05, GULL, akse='Z', n=22, k=6)]
    A.append(S(D, 'rakett_kake'))

    # --- Skyggene bakes ett objekt om gangen. Rakettdelene skygger for hverandre. ---
    rak = {'rakett_skrog', 'rakett_nese', 'rakett_dekk', 'rakett_dyse'}
    for o in A: o.hide_render = True
    for o in A:
        for a in A: a.hide_render = not (a is o or (o.name in rak and a.name in rak))
        if o.name in ('rakett_rute',): continue
        L.ao([o], .3 if o.name in ('rakett_kurv', 'rakett_briller', 'rakett_kake') else .8 if o.name.startswith(('rakett_sky', 'rakett_dott')) else .5, .45 if o.name.startswith(('rakett_stj', 'rakett_kule', 'rakett_skjerm')) else .8, samples=20)
    return A
