"""Rekvisittene til Julekuppet: hvelvdøra, bankboksene, alarmen, sekken, mynten, vakthunden og det tyvene har på seg. Blender har z opp, og kameraet ser fra -y."""
import math, random
from mathutils import Vector, Matrix, noise
GULL, STAL, MORK, ROD = '#ffbf30', '#93a4cf', '#2c3668', '#c8182f'

def bygg(L):
    random.seed(9); V, K, Q, R_ = Vector, L.kasse, L.kule, L.ror; ut = []
    def ferdig(obs, navn): o = L.slaa(obs, 'kupp_' + navn); ut.append(o); return o
    def flytt(o, p=(0, 0, 0), r=0, akse='Z', s=1): o.data.transform(Matrix.Translation(p) @ Matrix.Rotation(r, 4, akse) @ Matrix.Scale(s, 4)); return o
    def drei(P, farge, n=32, akse='Z', glod=1, f=None, glatt=True):  # dreid form: P = [(radius, høyde)]
        ve = [(math.cos(k / n * math.tau) * r * (f(k / n * math.tau, j) if f else 1), math.sin(k / n * math.tau) * r * (f(k / n * math.tau, j) if f else 1), z) for j, (r, z) in enumerate(P) for k in range(n)]
        fa = [(j * n + k, j * n + (k + 1) % n, (j + 1) * n + (k + 1) % n, (j + 1) * n + k) for j in range(len(P) - 1) for k in range(n)]
        o = L.objekt('d', ve, fa, farge, glod, glatt)
        if akse == 'Y': o.data.transform(Matrix.Rotation(math.pi / 2, 4, 'X'))  # høyden peker nå mot kameraet (-y)
        return o
    def bane(P, r, farge, n=8, glod=1):
        P = [V(p) for p in P]; ve, fa, m = [], [], len(P)
        for i, p in enumerate(P):
            q = (P[min(m - 1, i + 1)] - P[max(0, i - 1)]).to_track_quat('Z', 'Y'); rr = r(i / (m - 1)) if callable(r) else r
            ve += [p + q @ V((math.cos(k / n * math.tau) * rr, math.sin(k / n * math.tau) * rr, 0)) for k in range(n)]
        for i in range(m - 1): fa += [(i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k) for k in range(n)]
        return L.objekt('b', ve, fa + [tuple(range(n))[::-1], tuple((m - 1) * n + k for k in range(n))], farge, glod)
    def myk(obs, vox, polys, farge, f=None, glatt=7):
        o = L.slaa(obs, 'm'); L.endre(o, ('REMESH', dict(mode='VOXEL', voxel_size=vox)), ('SMOOTH', dict(factor=.6, iterations=glatt))); L.endre(o, ('DECIMATE', dict(ratio=min(1, polys / max(1, len(o.data.polygons) * 2)))))
        o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); return L.mal(o, farge, f=f)
    def stjerne(p, r, farge, tykk=.06, glod=1, akse='Y'):  # femtagget stjerne med rygg, vendt mot kameraet (Y) eller opp (Z)
        ve = [(0, 0, tykk)] + [(math.sin(q * math.pi / 5) * r * (1 if q % 2 == 0 else .46), math.cos(q * math.pi / 5) * r * (1 if q % 2 == 0 else .46), 0) for q in range(10)]
        o = L.objekt('st', ve, [(0, 1 + (q + 1) % 10, 1 + q) for q in range(10)], farge, glod, glatt=False)
        if akse == 'Y': o.data.transform(Matrix.Rotation(math.pi / 2, 4, 'X'))
        o.data.transform(Matrix.Translation(p)); return o

    # --- Hvelvdøra. Midten er i origo, radius 3,4. Henglene er til venstre ---
    R = [drei([(0, -.72), (1.0, -.72), (1.1, -.6), (1.5, -.6), (1.6, -.7), (2.6, -.7), (2.75, -.5), (3.3, -.5), (3.42, -.4), (3.42, 0), (3.3, .12), (3.05, .12), (2.98, .02), (2.5, .02), (2.4, .16), (2.18, .16), (2.1, .04), (1.25, .04), (1.15, .22), (.7, .3), (0, .3)], STAL, 72, 'Y')]
    c0, c1 = L.lin(STAL), L.lin('#5a6aa3')
    def dorfarge(co, c):
        r = math.hypot(co.x, co.z); a = math.atan2(co.z, co.x); g = .82 + .22 * math.sin(a * 2 + .8) + .05 * math.sin(a * 60); return [q * g for q in (c1 if 2.5 < r < 3.0 or 1.25 < r < 2.1 else c0)]
    L.mal(R[0], STAL, f=dorfarge)
    for rr, t in ((3.18, .1), (2.29, .08), (1.2, .08)): R.append(flytt(L.ring((0, 0, 0), rr, t, GULL, n=72, k=8, glod=1.12), (0, -.14, 0)))
    for k in range(24): a = k / 24 * math.tau; R.append(flytt(Q((0, 0, 0), .1, GULL, seg=8), (math.cos(a) * 2.74, -.05, math.sin(a) * 2.74)))
    for k in range(8):  # låsebolter som stråler ut fra midten
        a = (k + .5) / 8 * math.tau; d = V((math.cos(a), 0, math.sin(a))); R += [R_(d * 1.25 + V((0, -.16, 0)), d * 2.12 + V((0, -.16, 0)), .15, .15, '#dfe8ff', 12), R_(d * 1.62 + V((0, -.16, 0)), d * 1.8 + V((0, -.16, 0)), .21, .21, GULL, 12)]
    for k in range(16): a = (k + .5) / 16 * math.tau; d = V((math.cos(a), 0, math.sin(a))); R.append(R_(d * 3.3 + V((0, .24, 0)), d * 3.62 + V((0, .24, 0)), .15, .13, '#dfe8ff', 10))
    for rr, y in ((2.15, .74), (.8, .76), (3.05, .52)): R.append(flytt(L.ring((0, 0, 0), rr, .08, GULL, n=48, k=6, glod=1.1), (0, y, 0)))
    for k in range(12): a = k / 12 * math.tau; R.append(flytt(Q((0, 0, 0), .16, '#dfe8ff', seg=8), (math.cos(a) * 2.15, .74, math.sin(a) * 2.15)))
    ferdig(R, 'dor')
    # Rattet snurrer for seg selv
    R = [L.ring((0, 0, 0), 1.0, .11, GULL, n=48, k=10, glod=1.12), Q((0, 0, 0), .34, GULL, seg=20, s=(1, .7, 1)), stjerne((0, -.24, 0), .24, ROD, .07)]
    for k in range(6): a = k / 6 * math.tau; d = V((math.cos(a), 0, math.sin(a))); R += [R_(d * .2, d * 1.3, .075, .06, GULL, 9), Q(d * 1.36, .15, ROD, seg=12)]
    ferdig(R, 'ratt')
    # Karmen: tykk ring i muren
    R = [drei([(3.62, -.9), (3.62, .3), (3.75, .46), (4.25, .46), (4.42, .3), (4.42, -.6)], '#44528f', 80, 'Y'), flytt(L.ring((0, 0, 0), 4.0, .09, GULL, n=80, k=8, glod=1.12), (0, -.47, 0))]
    for k in range(28): a = (k + .5) / 28 * math.tau; R.append(flytt(Q((0, 0, 0), .11, '#dfe8ff', seg=8), (math.cos(a) * 4.0, -.5, math.sin(a) * 4.0)))
    for z in (-1.5, 1.5): R += [R_((-4.1, -.62, z - .5), (-4.1, -.62, z + .5), .3, .3, STAL, 16), R_((-4.1, -.62, z - .6), (-4.1, -.62, z - .5), .36, .36, GULL, 16), R_((-4.1, -.62, z + .5), (-4.1, -.62, z + .6), .36, .36, GULL, 16)]
    ferdig(R, 'karm')

    # --- Bankboks: 1,3 bred og 0,86 høy, lys så spillet kan farge den ---
    f = L.endre(K((0, 0, 0), (1.24, .2, .8), '#ffffff', fas=0), ('BEVEL', dict(width=.05, segments=1))); inn = K((0, -.1, 0), (1.02, .05, .58), '#cfd6ee', fas=0)
    ferdig([f, inn, K((-.2, -.14, .12), (.42, .03, .16), GULL, fas=0), L.ror((.28, -.12, 0), (.28, -.2, 0), .11, .08, GULL, 8), K((.28, -.21, -.04), (.03, .02, .09), '#1a1530', fas=0)], 'boks')

    # --- Alarmlampe: rød kuppel på en gullsokkel ---
    ferdig([drei([(0, 0), (.62, 0), (.66, .08), (.62, .2), (.5, .26)], GULL, 24), drei([(.5, .26), (.5, .6), (.42, .84), (.24, .98), (0, 1.03)], '#d00010', 24, glod=2.2), *[bane([(math.cos(a) * .56, math.sin(a) * .56, .2), (math.cos(a) * .58, math.sin(a) * .58, .66), (math.cos(a) * .3, math.sin(a) * .3, 1.06), (0, 0, 1.12)], .035, '#5a4020', 5) for a in (0, 1.571, 3.142, 4.712)]], 'lampe')

    # --- Pengesekken ---
    m = 28; ringer = [(0, 0), (.62, .02), (.86, .2), (.92, .52), (.82, .86), (.56, 1.12), (.32, 1.26), (.3, 1.34), (.44, 1.46), (.58, 1.62), (.5, 1.66), (.3, 1.5), (0, 1.46)]
    s = drei(ringer, '#b98546', m, f=lambda a, j: 1 + (.04 * math.sin(a * 5 + j) if 0 < j < 6 else .1 * math.sin(a * 8) if j > 7 else .05 * math.sin(a * 9))); br = L.lin('#c08b48'); L.mal(s, '#c08b48', f=lambda co, c: [q * (.8 + .3 * noise.noise(co * 4) + .25 * (co.z > 1.4)) for q in br])
    tau = L.ring((0, 0, 1.3), .33, .075, ROD, akse='Z', n=22, k=7)
    ferdig([s, tau, flytt(L.ring((0, 0, 0), .4, .045, GULL, n=26, k=6), (0, -.86, .55), .1, 'X'), flytt(stjerne((0, 0, 0), .34, GULL, .1, 1.25), (0, -.88, .55), .1, 'X')], 'sekk')

    # --- Mynten: ligger flatt, radius 1, tykk 0,2. Mange på en gang, så den er enkel ---
    n = 18; P = [(.76, .1), (.8, .2), (.96, .2), (1, .15), (1, .03), (.94, 0)]; o = drei(P, GULL, n); g0, g1 = L.lin('#ffc02c'), L.lin('#c97a10')
    L.mal(o, GULL, f=lambda co, c: g1 if math.hypot(co.x, co.y) < .79 and co.z > .05 else [q * (1 if co.z > .1 else .8) for q in g0]); ferdig([o, L.objekt('b', [(math.cos(k / n * math.tau) * .77, math.sin(k / n * math.tau) * .77, .1) for k in range(n)], [tuple(range(n))], '#c97a10'), stjerne((0, 0, .1), .56, '#ffd75a', .09, akse='Z')], 'mynt')

    # --- Vakthunden: rund, sint og veldig snill. Kropp og hode hver for seg ---
    hv, brun = L.lin('#fff4e2'), L.lin('#b5682c')
    def pels(co, c): return [q * (.94 + .16 * noise.noise(co * 7)) for q in (brun if noise.noise(co * 1.5 + V((4, 2, 1))) > .06 else hv)]
    kr = [Q((0, .25, .62), .62, '#fff', seg=16, s=(1, 1.05, 1)), Q((0, -.2, .82), .5, '#fff', seg=16)] + [Q((s * .5, .35, .3), .36, '#fff', seg=12) for s in (-1, 1)] + [q for s in (-1, 1) for q in (R_((s * .3, -.42, .16), (s * .27, -.3, .8), .19, .24, '#fff', 12), Q((s * .31, -.52, .13), .22, '#fff', seg=12, s=(1, 1.25, .7)), Q((s * .62, -.02, .13), .22, '#fff', seg=12, s=(1, 1.4, .7)))] + [bane([(0, .8, .4), (0, 1.1, .6), (.1, 1.2, .95)], .13, '#fff', 8)]
    krage = [L.ring((0, 0, 0), .44, .1, ROD, akse='Z', n=26, k=8)] + [R_((math.cos(a) * .5, math.sin(a) * .5, 0), (math.cos(a) * .72, math.sin(a) * .72, 0), .075, .01, '#eef3ff', 7) for a in [k / 11 * math.tau for k in range(11)]]
    krage = [flytt(o, (0, -.2, 1.16), -.18, 'X') for o in krage]
    ferdig([myk(kr, .045, 3200, '#fff', pels), *krage, flytt(Q((0, 0, 0), .13, GULL, seg=12, s=(1, .5, 1)), (0, -.72, 1.02))], 'hund')
    ho = [Q((0, 0, .42), .55, '#fff', seg=18, s=(1.02, .92, .92)), Q((-.2, -.42, .26), .27, '#fff', seg=12), Q((.2, -.42, .26), .27, '#fff', seg=12), Q((0, -.4, .38), .26, '#fff', seg=12)]
    def hodef(co, c): return [q * (.95 + .14 * noise.noise(co * 8)) for q in (brun if abs(co.x) > .17 and co.z > .38 and co.y > -.52 else hv)]
    A = [myk(ho, .04, 2200, '#fff', hodef), Q((0, -.68, .47), .13, '#1a1226', seg=12, s=(1.25, .8, .85)), Q((0, -.5, .08), .25, '#5a1420', seg=14, s=(1.1, .7, .75)), Q((0, -.62, -.04), .14, '#ff7f93', seg=12, s=(1, .6, 1.2))]
    for s in (-1, 1):
        A += [Q((s * .2, -.46, .6), .1, '#171226', seg=12), Q((s * .2 + .035, -.545, .64), .034, '#fff', seg=7), bane([(s * .36, -.5, .82), (s * .22, -.55, .76), (s * .1, -.55, .7)], .05, '#4a2410', 7), L.ror((s * .17, -.66, .17), (s * .17, -.67, .03), .05, .01, '#fff', 7)]
        A.append(myk([Q((s * .56, .02, .5), .2, '#fff', seg=10, s=(.7, 1, 1)), Q((s * .68, -.02, .22), .24, '#fff', seg=10, s=(.55, 1, 1.35))], .04, 420, '#7a3f18', glatt=5))
    # liten nisselue på snei
    A += [flytt(o, (.14, .02, .86), .22, 'Y') for o in (L.ring((0, 0, 0), .3, .1, '#ffffff', akse='Z', n=20, k=7, f=lambda a, t: 1 + .12 * math.sin(a * 11)), bane([(0, 0, 0), (0, 0, .28), (.1, 0, .5), (.3, 0, .58)], lambda u: .3 * (1 - u) + .06, ROD, 16), Q((.34, 0, .55), .11, '#ffffff', seg=10))]
    ferdig(A, 'hundehode')

    # --- Kostymene. Origo er midt mellom øynene for masken, og ved panna for hattene ---
    n = 26; ve, fa = [], []
    for j, z in enumerate((-.13, -.09, .09, .13)):
        for i in range(n + 1): a = (i / n - .5) * 2.7; ut_ = .43 if j in (0, 3) else .455; ve.append((math.sin(a) * ut_, -math.cos(a) * ut_ * .98, z * (1 + .35 * math.cos(a * 3) * (abs(a) < 1)) ))
    fa = [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(3) for i in range(n) if not (j == 1 and min(abs((i + .5) / n - .5 - s * .122) for s in (-1, 1)) < .052)]
    o = L.objekt('m', ve, fa, '#15101f'); L.endre(o, ('SOLIDIFY', dict(thickness=.035, offset=0))); L.mal(o, '#1a1428')
    kn = [Q((0, .42, 0), .09, '#1a1428', seg=8)] + [bane([(0, .43, 0), (s * .12, .56, -.06), (s * .16, .62, -.26)], lambda u: .05 + .03 * u, '#1a1428', 6) for s in (-1, 1)] + [bane([(s * .42, .02, 0), (s * .34, .28, 0), (0, .43, 0)], .05, '#1a1428', 6) for s in (-1, 1)]
    ferdig([o, *kn], 'maske')
    R = [L.ring((0, 0, 0), .44, .06, GULL, akse='Z', n=30, k=8, glod=1.15), drei([(.43, 0), (.46, .2)], GULL, 30, glod=1.15)]; L.endre(R[1], ('SOLIDIFY', dict(thickness=.05, offset=0))); L.mal(R[1], GULL, 1.15)
    for k in range(5): a = k / 5 * math.tau - math.pi / 2; d = V((math.cos(a), math.sin(a), 0)); R += [R_(d * .45 + V((0, 0, .14)), d * .5 + V((0, 0, .5)), .16, .02, GULL, 8, glod=1.15), Q(d * .505 + V((0, 0, .53)), .075, '#ff3348', seg=9, glod=1.5), Q(d * .49 + V((0, 0, .05)), .055, '#4fd0ff', seg=8, glod=1.4)]
    ferdig(R, 'krone')
    # Robin Hood: grønn spiss hatt med rød fjær
    h = drei([(.62, .0), (.56, .02), (.42, .05), (.4, .2), (.3, .42), (.12, .56), (0, .58)], '#1f8a4c', 28)
    for v in h.data.vertices: q = v.co; q.z += (.22 * max(0, q.y + .1) if q.z < .1 else 0) - .1 * max(0, -q.y - .2); q.y = q.y * 1.25 - .1 * (q.z < .1)
    L.endre(h, ('SOLIDIFY', dict(thickness=.04, offset=0))); L.mal(h, '#1f9a52'); fj = bane([(.36, 0, .1), (.52, .12, .5), (.5, .34, .86), (.36, .56, 1.08)], lambda u: .02 + .13 * math.sin(min(1, u * 1.08 + .04) * math.pi) ** .8, '#e8203a', 8); fj.data.transform(Matrix.Translation((.2, 0, 0)) @ Matrix.Diagonal((.55, 1, 1, 1)))
    ferdig([h, fj, L.ring((0, -.02, .1), .42, .04, '#7a4a20', akse='Z', n=26, k=6)], 'robin')
    # Dobbeltagenten: bløt hatt med bred brem
    h = drei([(.7, .02), (.66, .0), (.42, .03), (.4, .16), (.37, .4), (.27, .5), (.12, .44), (0, .42)], '#3b3a5c', 30); L.endre(h, ('SOLIDIFY', dict(thickness=.045, offset=0)))
    for v in h.data.vertices: q = v.co; q.z += (.14 * abs(q.x) ** 2 * 1.6 - .1 * max(0, -q.y) if q.z < .08 else 0)
    ferdig([L.mal(h, '#4a4878'), drei([(.415, .05), (.41, .17)], ROD, 30)], 'agent')

    # --- Magneten, kjøttbeinet og kullgaven ---
    bue = [(math.cos(a) * .8, 0, .2 + math.sin(a) * .8) for a in [math.pi * k / 18 for k in range(19)]]
    R = [bane([(.8, 0, -.45), (.8, 0, -.1), *bue, (-.8, 0, -.1), (-.8, 0, -.45)], .3, '#e01f33', 14)] + [q for s in (-1, 1) for q in (R_((s * .8, 0, -.95), (s * .8, 0, -.45), .3, .3, '#e9efff', 14),)]
    ferdig(R, 'magnet')
    ferdig([myk([R_((-.55, 0, 0), (.55, 0, 0), .15, .15, '#fff', 12), *[Q((s * .66, 0, t * .17), .22, '#fff', seg=12) for s in (-1, 1) for t in (-1, 1)]], .04, 700, '#fff2d8', glatt=4), myk([Q((0, 0, .02), .4, '#fff', seg=14, s=(1, .8, .85)), Q((.12, 0, .1), .32, '#fff', seg=12)], .045, 500, '#b8432c', f=lambda co, c: [q * (1 + .3 * noise.noise(co * 9)) for q in c], glatt=5)], 'bein')
    ku = []
    for x, y, z, r in ((-.2, -.12, .5, .34), (.24, -.1, .52, .32), (0, .2, .56, .36), (.02, -.05, .84, .3)):
        L.bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=r); o = L.C.view_layer.objects.active
        for v in o.data.vertices: v.co *= 1 + .3 * noise.noise(v.co * 5 + V((x * 9, y * 9, z)))
        a = L.mal(o, '#463e58').data.color_attributes['Col'].data; gl = L.lin('#ff5a14')
        for i, v in enumerate(o.data.vertices):
            if abs(noise.noise(v.co * 5 + V((x, 3, 7)))) < .035: a[i].color = (*gl, .4)
        o.data.transform(Matrix.Translation((x, y, z))); ku.append(o)
    ferdig([L.endre(K((0, 0, .1), (1.0, 1.0, .8), '#7b2fb8', fas=0), ('BEVEL', dict(width=.05, segments=2))), K((0, 0, .1), (.2, 1.03, .82), '#ffd23f', fas=.01), K((0, 0, .1), (1.03, .2, .82), '#ffd23f', fas=.01), *ku], 'kull')

    for o in ut: o.hide_render = True
    for o in ut: o.hide_render = False; L.ao([o], .8 if o.name in ('kupp_dor', 'kupp_karm') else .35, .8, samples=24); o.hide_render = True
    return ut
