"""Bjellene, stativet, isbanens snøkanter, porten i treet og julekulene. Banens form må være lik den i scene.js."""
import math
from mathutils import Vector, Matrix, noise
hoy = lambda z: 1.25 + 5.2 * (max(0, -z - 1) / 21.5) ** 1.5
bred = lambda z: 4.9 - 2.4 * max(0, min(1, (6.5 - z) / 29))
def drei(L, profil, n, farge, glod=1):
    V = [(math.cos(k / n * math.tau) * r, math.sin(k / n * math.tau) * r, z) for r, z in profil for k in range(n)]; F = [(j * n + k, (j + 1) * n + k, (j + 1) * n + (k + 1) % n, j * n + (k + 1) % n) for j in range(len(profil) - 1) for k in range(n)]
    return L.objekt('d', V, F, farge, glod)
def bjelle(L):
    ut = [(.02, -.28), (.22, -.29), (.40, -.36), (.50, -.52), (.55, -.76), (.60, -1.0), (.67, -1.24), (.78, -1.46), (.93, -1.64), (1.06, -1.74), (1.09, -1.80), (1.05, -1.87)]
    inn = [(.96, -1.86), (.84, -1.68), (.70, -1.46), (.60, -1.22), (.52, -.95), (.46, -.6), (.30, -.42), (.02, -.38)]
    k = drei(L, ut + inn, 40, '#ffffff'); L.endre(k, ('SUBSURF', dict(levels=1))); k.data.polygons.foreach_set('use_smooth', [True] * len(k.data.polygons))
    L.mal(k, '#ffffff', f=lambda c, g: (.42, .30, .20) if math.hypot(c.x, c.y) < .97 and c.z < -.4 and math.hypot(c.x, c.y) < [r for r, z in ut if z <= c.z + .02][0] - .05 else (1, 1, 1))
    R = [k] + [L.ring((0, 0, z), r, t, '#ffffff', akse='Z', n=40, k=8) for z, r, t in ((-.5, .5, .035), (-.60, .525, .022), (-1.36, .735, .04), (-1.47, .80, .024))]
    R += [L.ring((0, 0, -.14), .15, .055, '#ffffff', n=18, k=8)]
    return L.slaa(R, 'bjeller_bjelle')
def kolv(L): return L.slaa([L.ror((0, 0, -.4), (0, 0, -1.8), .05, .06, '#8a5a1e', 8), L.kule((0, 0, -1.92), .23, '#c98a22', seg=16)], 'bjeller_kolv')
def stokk(L, P, r):
    return [L.ror(P[i], P[i + 1], r, r, '#e02038' if i % 2 else '#ffffff', 14) for i in range(len(P) - 1)]
def stativ(L):
    y, R = -9.3, []
    R.append(L.ror((-5.7, y, 2.82), (5.7, y, 2.82), .2, .2, '#8a5a34', 14, ringer=12))
    for s in (-1, 1): R += stokk(L, [Vector((s * 5.75, y, z)) for z in [-.2 + k * .42 for k in range(9)]], .27) + [L.kule((s * 5.75, y, 3.4), .42, '#ffd24a', seg=16, glod=1.3), L.snolag([L.kule((s * 5.75, y, .0), .95, '#fff', s=(1.2, 1, .55))], .3, .16, 160, .06)]
    R.append(L.snolag([L.kule((-5.2 + k * .8, y, 2.99), .25, '#fff', s=(2.1, .85, .5 + .16 * math.sin(k * 2.3))) for k in range(14)], .2, .1, 700, .03))
    for i, f in enumerate(('#e8455a', '#2f6fd6', '#1d8a5b', '#8a4bc4')):
        for o in L.sloyfe(0, 0, 0, .95, f): o.data.transform(Matrix.Translation(((i - 1.5) * 2.45, y - .28, 2.86)) @ Matrix.Rotation(math.radians(62), 4, 'X')); R.append(o)
    return L.slaa(R, 'bjeller_stativ')
def kant(L):
    R, zs = [], [8.0 - k * .75 for k in range(41)]
    for s in (-1, 1):
        R.append(L.snolag([L.kule((s * (bred(z) + .34), -z, hoy(z) + .02), .40 + .07 * math.sin(k * 2.1), '#fff', s=(1, 1.35, .9), seg=8) for k, z in enumerate(zs)], .2, .2, 1700, .05))
        V = []; 
        for z in zs: V += [(s * (bred(z) + .30), -z, hoy(z)), (s * (bred(z) + .12), -z, hoy(z) - .55), (s * (bred(z) - .5), -z, hoy(z) - 1.35)]
        F = [(k * 3 + j, (k + 1) * 3 + j, (k + 1) * 3 + j + 1, k * 3 + j + 1) for k in range(len(zs) - 1) for j in range(2)]; R.append(L.objekt('v', V, F if s > 0 else [f[::-1] for f in F], '#6fb4f2', 1.12))
        for k in range(46):
            z = 7.8 - k * .62; l = .35 + .55 * abs(math.sin(k * 3.7)); R.append(L.ror((s * (bred(z) + .22), -z, hoy(z) - .15), (s * (bred(z) + .22), -z, hoy(z) - .3 - l), .085, .008, '#cfe9ff', 6, glod=1.15))
    R.append(L.snolag([L.kule((x * .7, -8.15, 1.2), .3, '#fff', s=(1.7, .9, .55), seg=8) for x in range(-7, 8)], .2, .14, 420, .03))
    return L.slaa(R, 'bjeller_kant')
def port(L):
    z, w, R = -21.6, bred(-21.6) + .55, []; h = hoy(z)
    R += stokk(L, [Vector((-w, -z, h - .8)), Vector((-w, -z, h + .1))] + [Vector((-w * math.cos(a), -z, h + .7 + 2.6 * math.sin(a))) for a in [k / 12 * math.pi for k in range(13)]] + [Vector((w, -z, h + .1)), Vector((w, -z, h - .8))], .36)
    R.append(L.snolag([L.kule((-w * math.cos(a), -z, h + 1.0 + 2.65 * math.sin(a)), .34, '#fff', s=(1.2, 1, .8), seg=8) for a in [.5 + k * .165 for k in range(14)]], .2, .14, 500, .04))
    R += L.sloyfe(0, z * -1 - .5, h + 3.5, 1.9, '#ffc93c')
    return L.slaa(R, 'bjeller_port')
def kule(L, i, f):
    lys = tuple(min(1, c * 2.2 + .12) for c in L.lin(f)); o = L.kule((0, 0, 0), 1, f, seg=40); o.data.transform(Matrix.Rotation(math.pi / 2, 4, 'Y'))
    def farge(c, g):
        a = math.atan2(c.y, c.z); b = abs(c.x); return (1, .96, .88) if b < .14 else lys if .30 < abs(c.x) < .42 else L.lin(f)
    L.mal(o, f, 1.35, farge); R = [o] + [L.ror((s * .95, 0, 0), (s * 1.12, 0, 0), .26, .22, '#ffc93c', 12) for s in (-1, 1)]
    return L.slaa(R, f'bjeller_kule{i}')
def bygg(L):
    A = [bjelle(L), kolv(L), stativ(L), kant(L), port(L), *[kule(L, i, f) for i, f in enumerate(('#e8303f', '#2468e8', '#159a55', '#9a45e0'))]]
    for o in A: o.hide_render = True
    for o in A:
        o.hide_render = False; L.ao([o], .8 if 'kule' not in o.name else .3, .8, samples=24); o.hide_render = True
    return A
