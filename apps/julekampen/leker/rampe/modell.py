"""Rekvisittene til rampenisseleken: storsleden, sekken, kullklumpen, pepperkaka med bitt, gaven, posen, rampelua og glorien. Blender har z opp, og kameraet ser fra -y."""
import math, random
from mathutils import Vector, Matrix, noise
ROD, MORK, GULL = '#c8182f', '#8d0f24', '#ffc63a'

def bygg(L):
    random.seed(5); V = Vector
    def flytt(o, p=(0, 0, 0), r=0, akse='Z', s=1): o.data.transform(Matrix.Translation(p) @ Matrix.Rotation(r, 4, akse) @ Matrix.Scale(s, 4)); return o
    def bane(P, r, farge, n=10, glod=1):
        # Et rør langs en myk kurve, i ett stykke
        P = [V(p) for p in P]; ve, fa = [], []
        for i, p in enumerate(P):
            t = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized(); a = V((0, 1, 0)); b = t.cross(a).normalized(); a = b.cross(t).normalized(); rr = r(i / (len(P) - 1)) if callable(r) else r
            ve += [p + (a * math.cos(k / n * math.tau) + b * math.sin(k / n * math.tau)) * rr for k in range(n)]
        for i in range(len(P) - 1): fa += [(i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k) for k in range(n)]
        fa += [tuple(range(n))[::-1], tuple((len(P) - 1) * n + k for k in range(n))]; return L.objekt('b', ve, fa, farge, glod)
    def spiral(c, R, a0, a1, m=22, inn=.45): return [V((c[0] + math.cos(a0 + (a1 - a0) * k / m) * R * (1 - (1 - inn) * k / m), c[1], c[2] + math.sin(a0 + (a1 - a0) * k / m) * R * (1 - (1 - inn) * k / m))) for k in range(m + 1)]

    # --- Sleden, 6,6 bred, sett fra siden. Fronten peker mot høyre ---
    R = []
    for s in (-1, 1):
        y = s * 1.0
        meie = [V((-3.0 + k * .4, y, .12 + (.25 * max(0, 1 - k / 2) ** 2))) for k in range(14)]
        R.append(bane(meie + spiral((2.35, y, 1.02), .9, -math.pi / 2 + .05, math.pi * 1.35, 15), .1, GULL, 7))
        for x, tx in ((-2.1, -1.8), (-.5, -.45), (1.1, 1.0)): R += [L.ror((x, y, .14), (tx, y * .82, 1.0), .085, .11, GULL, 6), L.kule((tx, y * .84, .98), .15, GULL, seg=7)]
        R.append(bane([(-2.0, y * .9, .66), (1.05, y * .9, .66)], .055, GULL, 8))
    # Kroppen: en buet profil trukket ut i bredden, med myke kanter
    prof = [(-2.55, .95), (-1.2, .82), (.6, .82), (1.7, .98), (2.35, 1.42), (2.62, 2.0), (2.42, 2.14), (2.05, 1.92), (1.45, 1.78), (.2, 1.72), (-1.2, 1.86), (-2.0, 2.35), (-2.7, 3.05), (-3.12, 3.12), (-3.2, 2.7), (-2.98, 1.6)]
    n = len(prof); vs = [(x, y, z) for y in (-1.05, 1.05) for x, z in prof]; f = [tuple(range(n)), tuple(range(n, 2 * n))[::-1]] + [(k, k + n, (k + 1) % n + n, (k + 1) % n) for k in range(n)]
    kropp = L.objekt('kropp', vs, f, ROD); L.endre(kropp, ('BEVEL', dict(width=.16, segments=3, limit_method='ANGLE', angle_limit=1.0)), ('TRIANGULATE', {}), ('REMESH', dict(mode='VOXEL', voxel_size=.07)), ('SMOOTH', dict(factor=.6, iterations=8)), ('DECIMATE', dict(ratio=.13)))
    c0 = L.lin(ROD); L.mal(kropp, ROD, f=lambda co, c: [q * (.55 + .5 * min(1, max(0, (co.z - .8) / 1.6))) for q in c0]); R.append(kropp)
    for y in (-1.07, 1.07):  # gulllist rundt siden, snirkler og stjerner
        inn = [V((x * .93 - .02, y, 1.62 + (z - 1.62) * .84)) for x, z in prof]; rund = []
        for k in range(n):
            a, b, c, d = (inn[(k + q) % n] for q in (-1, 0, 1, 2)); rund += [((2 * b) + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3) * .5 for u in (0, .34, .67)]
        rund.append(rund[0]); R.append(bane(rund, .05, GULL, 5))
        for x, z, k in ((-2.1, 1.55, .3), (-.9, 1.32, .24), (.35, 1.28, .24), (1.45, 1.4, .24)):
            ve = [(x, y + math.copysign(.07, y), z)] + [(x + math.sin(q * math.pi / 5) * k * (1 if q % 2 == 0 else .45), y, z + math.cos(q * math.pi / 5) * k * (1 if q % 2 == 0 else .45)) for q in range(10)]
            R.append(L.objekt('st', ve, [(0, 1 + q, 1 + (q + 1) % 10) if y > 0 else (0, 1 + (q + 1) % 10, 1 + q) for q in range(10)], '#ffe08a', 1.25, glatt=False))
    kant = [V((x, 0, z)) for x, z in prof[5:14]]
    for y in (-.98, .98): R.append(bane([p + V((0, y, .04)) for p in kant], .1, GULL, 6))
    for x, z in ((-3.05, 3.2), (2.55, 2.2)): R.append(bane([(x, -1.0, z), (x, 1.0, z)], .12, GULL, 10))
    R += [L.snolag([L.kasse((-2.95, 0, 3.32), (.42, 1.9, .16), '#fff', fas=0)], .3, .12, 170, .05), L.kule((2.86, -1.0, 1.12), .17, GULL, seg=12)]
    for y in (-1.12, 1.12): # lykter foran og bak
        for x, z in ((2.45, 2.5), (-3.0, 2.35)): R += [L.ror((x, y, z - .3), (x, y, z - .2), .2, .2, '#3a2030', 8), L.ror((x, y, z - .2), (x, y, z + .16), .15, .17, '#ffb84a', 8, glod=2.7), L.ror((x, y, z + .16), (x, y, z + .36), .24, .05, '#3a2030', 8), L.kule((x, y, z + .4), .055, GULL, seg=7)]
    slede = L.slaa(R, 'rampe_slede')

    # --- Sekken: rund og tung, med tykk brettet kant og mørkt gap ---
    m = 32; ringer = [(.0, .0), (1.12, .02), (1.42, .28), (1.55, .75), (1.5, 1.2), (1.28, 1.62), (1.02, 1.9), (1.05, 2.05), (1.24, 2.16), (1.3, 2.3), (1.18, 2.42), (1.0, 2.36), (.9, 2.1), (.8, 1.7), (0, 1.6)]
    ve, fa = [], []
    for j, (r, z) in enumerate(ringer):
        for k in range(m):
            a = k / m * math.tau; w = 1 + (.035 * math.sin(a * 9 + z * 2) + .05 * math.sin(a * 4 + 1)) * (1 if 1 < j < 13 else .2) + (.05 * math.sin(a * 16) if 5 <= j <= 8 else 0); ve.append((math.cos(a) * r * w, math.sin(a) * r * w * .92, z + .05 * math.sin(a * 3 + j)))
    fa = [(j * m + k, j * m + (k + 1) % m, (j + 1) * m + (k + 1) % m, (j + 1) * m + k) for j in range(len(ringer) - 1) for k in range(m)]
    o = L.objekt('sekk', ve, fa, '#a8743c'); br, mo = L.lin('#b8803f'), L.lin('#1a0d12'); inne = set(range(12 * m, len(ve)))
    a = o.data.color_attributes['Col'].data
    for i, v in enumerate(o.data.vertices): q = mo if i in inne else [c * (.75 + .3 * noise.noise(v.co * 5) + .12 * (v.co.z > 2.02)) for c in br]; a[i].color = (*q, 1)
    lapp = L.kasse((.55, -1.36, .85), (.62, .1, .58), '#c8182f', r=.32, fas=.03)
    tau = L.ring((0, 0, 1.92), 1.06, .085, '#ffd98a', akse='Z', n=30, k=7, f=lambda a, t: 1 + .22 * math.sin(a * 26 + t)); tau.data.transform(Matrix.Diagonal((1, .94, 1, 1)))
    sekk = L.slaa([o, tau, lapp, *[flytt(q) for q in L.sloyfe(0, -1.12, 1.86, .62, '#ffd98a')]], 'rampe_sekk')

    # --- Kullklump med glør i sprekkene ---
    bpy = L.bpy; bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=.62); o = L.C.view_layer.objects.active; plan = [(V((random.gauss(0, 1), random.gauss(0, 1), random.gauss(0, 1))).normalized(), random.uniform(.40, .54)) for _ in range(17)]
    for v in o.data.vertices:
        for nn, d in plan:
            e = v.co.dot(nn) - d
            if e > 0: v.co -= nn * e
        v.co *= 1 + .05 * noise.noise(v.co * 6)
    L.mal(o, '#5d5478', f=lambda co, c: [q * (.7 + 1.1 * max(0, noise.noise(co * 4))) for q in c]); a = o.data.color_attributes['Col'].data; gl = L.lin('#ff5a14')
    for i, v in enumerate(o.data.vertices):
        if abs(noise.noise(v.co * 3.1 + V((3, 1, 7)))) < .02: a[i].color = (*gl, .42)
    o.data.polygons.foreach_set('use_smooth', [False] * len(o.data.polygons)); kull = L.slaa([o], 'rampe_kull')

    # --- Pepperkake med et bitt av hodet ---
    def skive(P, z, farge, t): nn = len(P); oo = L.objekt('p', [(x, -d, y) for d in (0, t) for x, y in P], [tuple(range(nn))[::-1], tuple(range(nn, 2 * nn))] + [(k, (k + 1) % nn, (k + 1) % nn + nn, k + nn) for k in range(nn)], farge); return flytt(oo, (0, z, 0))
    R = [L.kule((0, 0, .5), .36, '#a8602a', seg=14, s=(1, .32, 1)), L.kule((0, 0, -.05), .4, '#a8602a', seg=18, s=(.95, .3, 1))]
    for s in (-1, 1): R += [bane([(s * .2, 0, .12), (s * .42, 0, .16), (s * .66, 0, .2)], .16, '#a8602a', 10), L.kule((s * .66, 0, .2), .16, '#a8602a', seg=10), bane([(s * .14, 0, -.25), (s * .22, 0, -.5), (s * .3, 0, -.66)], .19, '#a8602a', 10), L.kule((s * .3, 0, -.66), .19, '#a8602a', seg=10)]
    o = L.slaa(R, 'k'); L.endre(o, ('REMESH', dict(mode='VOXEL', voxel_size=.028)), ('SMOOTH', dict(factor=.6, iterations=6)))
    for v in o.data.vertices:
        v.co.y = max(-.13, min(.13, v.co.y * 1.4))
    bpy.ops.object.select_all(action='DESELECT'); biter = [L.kule(p, r, '#c98a4a', seg=14, s=(1, 3, 1)) for p, r in (((.34, 0, .84), .2), ((.44, 0, .6), .17), ((.12, 0, .93), .15))]
    for q in biter:
        md = o.modifiers.new('b', 'BOOLEAN'); md.operation = 'DIFFERENCE'; md.object = q; md.solver = 'EXACT'
    dg = L.C.evaluated_depsgraph_get(); ny = L.D.meshes.new_from_object(o.evaluated_get(dg), depsgraph=dg); o.modifiers.clear(); o.data = ny
    for q in biter: L.D.objects.remove(q)
    L.endre(o, ('DECIMATE', dict(ratio=.07))); L.mal(o, '#b06a30', f=lambda co, c: [q * (1 + .16 * noise.noise(co * 9)) for q in c])
    G = [L.kule((x, -.14, z), .05, '#1c1430', seg=8) for x, z in ((-.13, .56), (.1, .56))] + [L.kule((0, -.15, z), .055, c, seg=8) for z, c in ((.1, '#e8202f'), (-.1, '#1d9a5b'))] + [bane([(-.14, -.145, .42), (-.05, -.15, .36), (.05, -.15, .36), (.13, -.145, .42)], .022, '#ffffff', 6)]
    for s in (-1, 1): G += [bane([(s * .56, -.14, .33), (s * .5, -.15, .24), (s * .58, -.15, .17), (s * .52, -.14, .07)], .024, '#ffffff', 4), bane([(s * .12, -.14, -.52), (s * .22, -.15, -.47), (s * .3, -.15, -.56), (s * .42, -.14, -.5)], .024, '#ffffff', 4)]
    kake = L.slaa([o, *G], 'rampe_kake')

    # --- Gave og den hemmelige posen ---
    gave = L.slaa([L.endre(L.kasse((0, 0, -.06), (.94, .94, .84), '#ffffff', fas=0), ('BEVEL', dict(width=.06, segments=2))), L.kasse((0, 0, .3), (1.04, 1.04, .22), '#ffffff', fas=.04), L.kasse((0, 0, 0), (.2, 1.07, .86), '#ffd23f', fas=.01), L.kasse((0, 0, 0), (1.07, .2, .86), '#ffd23f', fas=.01), *L.sloyfe(0, 0, .42, .62, '#ffd23f')], 'rampe_gave')
    ringer = [(0, -.42), (.34, -.4), (.5, -.2), (.5, .02), (.36, .24), (.15, .36), (.17, .42), (.32, .58), (.28, .6), (0, .46)]; m = 18; ve = [(math.cos(k / m * math.tau) * r * (1 + .07 * math.sin(k / m * math.tau * 6)), math.sin(k / m * math.tau) * r * (1 + .07 * math.sin(k / m * math.tau * 6)), z) for r, z in ringer for k in range(m)]
    pose = L.slaa([L.objekt('p', ve, [(j * m + k, j * m + (k + 1) % m, (j + 1) * m + (k + 1) % m, (j + 1) * m + k) for j in range(len(ringer) - 1) for k in range(m)], '#7a3fc0'), L.ring((0, 0, .37), .16, .05, GULL, akse='Z', n=14, k=6), *[L.kule((math.cos(a) * .47, math.sin(a) * .47, z), .055, '#ffd98a', seg=6) for a, z in ((-1.9, -.1), (-1.2, .05), (-1.5, -.27), (-.6, -.15), (-2.6, .02), (.4, 0), (1.4, -.1), (2.4, -.2))]], 'rampe_pose')

    # --- Rampelua: sotete lue med horn. Bunnen er i origo ---
    def lue(t):
        a = t * 1.5; return V((.12 * math.sin(t * 3) + .5 * max(0, t - .55), 0, .1 + t * 1.15 - .8 * max(0, t - .7)))
    R = [bane([lue(k / 14) for k in range(15)], lambda u: .62 * (1 - u) ** .8 + .07, '#2a2036', 20), L.kule(tuple(lue(1)), .17, '#ff4a1a', glod=2.4, seg=12), L.ring((0, 0, .1), .6, .16, '#4a3c5c', akse='Z', n=26, k=9, f=lambda a, t: 1 + .14 * math.sin(a * 13 + t * 3))]
    for s in (-1, 1): R.append(bane([(s * .42, -.05, .3), (s * .66, -.07, .46), (s * .8, -.09, .7), (s * .78, -.1, .98)], lambda u: .17 * (1 - u) + .015, '#ff3a26', 10, glod=1.5))
    lua = L.slaa(R, 'rampe_lue')
    glorie = L.slaa([L.ring((0, 0, 0), .56, .085, '#ffe07a', akse='Z', n=24, k=6, glod=2.6)], 'rampe_glorie')
    ut = [slede, sekk, kull, kake, gave, pose, lua, glorie]
    for o in ut: o.hide_render = True
    for o in ut: o.hide_render = False; L.ao([o], .7 if o in (slede, sekk) else .3, .8, samples=32); o.hide_render = True
    return ut
