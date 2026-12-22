"""Rammen, blyanten og podiet til Snøtegneren. Åpningen i ramma er 12,8 x 9,6 med midten i origo. Forsiden vender mot -y."""
import math
from mathutils import Vector, Matrix
B, H = 6.4, 4.8
def bygg(L):
    TRE, MORK, LYS, GULL = '#8a4526', '#5c2a18', '#b56a3a', '#ffc93c'
    R = []
    def rund(o, w=.09, s=2): return L.endre(o, ('BEVEL', dict(width=w, segments=s, limit_method='ANGLE')))
    def bjelke(p, s, f, w=.09): return L.mal(rund(L.kasse(p, s, f, fas=0), w), f)
    # Bjelkene med karveskurd
    for sg in (-1, 1):
        R += [bjelke((0, 0, sg * (H + .46)), (2 * B + 2.1, .9, .92), TRE, .13), bjelke((sg * (B + .46), 0, 0), (.92, .84, 2 * H + .2), TRE, .13)]
        R += [bjelke((0, -.36, sg * (H + .06)), (2 * B + .3, .36, .15), GULL, .05), bjelke((sg * (B + .06), -.36, 0), (.15, .36, 2 * H + .2), GULL, .05)]
    def rute(x, z, s, f): o = L.kasse((0, 0, 0), (s, .14, s), f, fas=0); o.data.transform(Matrix.Translation((x, -.45, z)) @ Matrix.Rotation(math.pi / 4, 4, 'Y')); return o
    n = 15
    for k in range(n):
        x = (k - (n - 1) / 2) * (2 * B - .6) / (n - 1)
        for sg in (-1, 1): R += [rute(x, sg * (H + .5), .36, LYS if k % 2 else MORK), rute(x, sg * (H + .5), .17, MORK if k % 2 else GULL)]
    n = 10
    for k in range(n):
        z = (k - (n - 1) / 2) * (2 * H - .8) / (n - 1)
        for sg in (-1, 1): R += [rute(sg * (B + .5), z, .36, LYS if k % 2 else MORK), rute(sg * (B + .5), z, .17, MORK if k % 2 else GULL)]
    # Hjørnene: runde rosetter med stjerne
    for sx in (-1, 1):
        for sz in (-1, 1):
            c = Vector((sx * (B + .46), -.42, sz * (H + .46)))
            R += [L.ror(c + Vector((0, .5, 0)), c + Vector((0, -.12, 0)), .82, .78, '#b3182f', 28), L.ring(c + Vector((0, -.12, 0)), .7, .08, GULL, n=24, k=5)]
            for k in range(8): a = k * math.tau / 8; R.append(L.kule(c + Vector((math.cos(a) * .36, -.16, math.sin(a) * .36)), .17, '#fff6e0', seg=6, s=(1 + .5 * abs(math.cos(a)), .5, 1 + .5 * abs(math.sin(a)))))
            R.append(L.kule(c + Vector((0, -.2, 0)), .17, GULL, seg=10))
    # Krøllede dragehoder på toppen, som på en stavkirke
    for sg in (-1, 1):
        P = [Vector((sg * (B - .5 + .6 * u * 2), 0, H + .85 + 1.0 * u)) for u in (0, .25, .5, .75, 1)]; e = P[-1]
        P += [e + Vector((sg * (.55 * math.sin(a) * (1 - a / 9)), 0, .55 * (1 - math.cos(a)) * (1 - a / 14))) for a in [k * .42 for k in range(1, 12)]]; m = len(P)
        R += [L.ror(P[k], P[k + 1], .34 * (1 - k / m * .72), .34 * (1 - (k + 1) / m * .72), TRE if k % 2 else LYS, 12) for k in range(m - 1)] + [L.kule(P[k], .335 * (1 - k / m * .72), TRE, seg=10) for k in range(1, m)] + [L.kule(P[-1], .2, GULL, seg=10)]
    # Beina
    for sg in (-1, 1): R += [bjelke((sg * (B - .7), .1, -H - 1.6), (.8, .8, 2.0), MORK, .12), L.kule((sg * (B - .7), 0, -H - 1.95), 1.15, '#f4f8ff', seg=18, s=(1.5, 1, .55))]
    # Snø på toppen og istapper under
    sno = [L.kule((x, .02, H + .98 + .05 * math.sin(x * 3)), .42 + .09 * math.sin(x * 2.1 + 1), '#f4f8ff', seg=10, s=(1.3, 1.12, .62)) for x in [(-B + .95) + k * (2 * B - 1.9) / 17 for k in range(18)]]
    R.append(L.snolag(sno, .5, .24, 1500, .05))
    for k in range(22):
        x = -B - .1 + k * (2 * B + .2) / 21; l = .28 + .38 * abs(math.sin(k * 2.3)); R.append(L.ror((x, -.3, -H - .9), (x + .02, -.3, -H - .9 - l), .085, .008, '#bfe4ff', 7, glod=1.35))
    # Lyspærer langs ytterkanten
    F = ['#ff4456', '#ffc42e', '#3fe08c', '#4aa3ff']; i = 0
    for z in [(-H + .5) + k * (2 * H - 1) / 6 for k in range(7)]:
        for sg in (-1, 1): R += [L.kule((sg * (B + 1.02), -.2, z), .15, F[i % 4], glod=3.2, seg=7), L.ror((sg * (B + .86), -.2, z), (sg * (B + .96), -.2, z), .1, .1, GULL, 8)]; i += 1
    ramme = L.slaa(R, 'tegn_ramme'); L.ao([ramme], .7, .9, samples=32)
    # Blyanten: spissen i origo, peker nedover. Rødt og hvitt som en sukkerstang.
    R = [L.ror((0, 0, .28), (0, 0, 1.05), .13, .43, '#f0c48e', 24, ringer=3)]; n = 22; z0, z1 = 1.05, 4.7; V, F, C = [], [], []
    for j in range(n + 1):
        for k in range(24): a = k / 24 * math.tau; r = .43 * (1 + .035 * math.cos(a * 6)); V.append((math.cos(a) * r, math.sin(a) * r, z0 + (z1 - z0) * j / n))
    for j in range(n):
        for k in range(24): F.append((j * 24 + k, j * 24 + (k + 1) % 24, (j + 1) * 24 + (k + 1) % 24, (j + 1) * 24 + k))
    for s in (0, 1): # to spiraler, ett objekt per farge så kanten blir skarp
        o = L.objekt('b', V, [f for q, f in enumerate(F) if (((q // 24) / 3.7 + (q % 24) / 24) % 1 < .5) == bool(s)], '#e02038' if s else '#ffffff'); R.append(o)
    R += [L.ror((0, 0, 4.66), (0, 0, 5.2), .47, .47, GULL, 24), L.ring((0, 0, 4.78), .47, .06, GULL, 'Z', 24), L.ring((0, 0, 5.08), .47, .06, GULL, 'Z', 24), L.kule((0, 0, 5.5), .56, '#ffffff', seg=20)]
    bl = L.slaa(R, 'tegn_blyant'); L.ao([bl], .4, .6, samples=24)
    # Podiet: en snøtromme med striper
    R = [L.ror((0, 0, 0), (0, 0, 1.3), 1.62, 1.5, '#b3182f', 40), L.ring((0, 0, .16), 1.62, .13, GULL, 'Z', 40), L.ring((0, 0, 1.2), 1.52, .12, GULL, 'Z', 40)]
    for k in range(16): a = k / 16 * math.tau; s = 1 if k % 2 else -1; p = Vector((math.cos(a), math.sin(a), 0)); q = Vector((math.cos(a + math.tau / 16), math.sin(a + math.tau / 16), 0)); R += [L.ror(p * (1.63 if s > 0 else 1.54) + Vector((0, 0, .2 if s > 0 else 1.15)), q * (1.54 if s > 0 else 1.63) + Vector((0, 0, 1.15 if s > 0 else .2)), .055, .055, '#fff6e0', 7)]
    R += [L.snolag([L.kule((0, 0, 1.32), 1.5, '#f4f8ff', seg=20, s=(1, 1, .16))] + [L.kule((math.cos(a) * 1.3, math.sin(a) * 1.3, 1.32), .36, '#f4f8ff', seg=9, s=(1, 1, .6)) for a in [k * .57 for k in range(11)]], .4, .22, 800, .05)]
    R += [L.kule((math.cos(a) * 1.75, math.sin(a) * 1.75, 0), .5, '#f4f8ff', seg=10, s=(1, 1, .5)) for a in [k * .63 for k in range(10)]]
    pa = L.slaa(R, 'tegn_pall'); L.ao([pa], .5, .85, samples=24)
    return [ramme, bl, pa]
