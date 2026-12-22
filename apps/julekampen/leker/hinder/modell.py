"""Hindrene i løpet. Løperne går langs x. Et felt er 3 m bredt på tvers av løypa (y i Blender), og fem felt fyller hele bredden."""
import math, random
from mathutils import Vector, Matrix, noise
ROD, GULL, HVIT, SNO = '#d8202f', '#ffc42e', '#ffffff', '#f4f8ff'

def bygg(L):
    random.seed(11); kasse, ror, kule, ring, slaa, mal, endre, sloyfe = L.kasse, L.ror, L.kule, L.ring, L.slaa, L.mal, L.endre, L.sloyfe
    def myk(p, s, f, fas=.07, r=0, akse='Z'):
        o = kasse((0, 0, 0), s, f, fas=0); endre(o, ('BEVEL', dict(width=fas, segments=3))); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); o.data.transform(Matrix.Translation(p) @ Matrix.Rotation(r, 4, akse)); return mal(o, f)
    def snokappe(x, y, z, sx, sy, h=.16): return kule((x, y, z), 1, SNO, seg=14, s=(sx, sy, h))
    def glasur(pkt, r=.035, f=HVIT): return [ror(pkt[k], pkt[k + 1], r, r, f, 6) for k in range(len(pkt) - 1)]
    def drops(p, r, f, akse=0): return kule(p, r, f, seg=10, s=(.45, 1, 1) if akse == 0 else (1, 1, .5))
    def baug(y0, y1, z, dyp, n): return [Vector((0, y0 + (y1 - y0) * k / n, z - dyp * math.sin(k / n * math.pi))) for k in range(n + 1)]
    ut = []

    # Snømur: runde snøblokker med islys på toppen
    R = []
    for rad in range(2):
        for k in range(4 if rad == 0 else 3):
            b = .75 if rad == 0 else .92; y = -1.5 + b * (k + .5) + (0 if rad == 0 else .12); R.append(myk((random.uniform(-.04, .04), y, .24 + rad * .44), (.74 - rad * .1, b - .04, .47), '#e3efff' if (k + rad) % 2 else SNO, .13, random.uniform(-.05, .05)))
    for o in R: endre(o, ('SUBSURF', dict(levels=1))); 
    for y, h in ((-1.05, .2), (0, .3), (1.05, .22)): R.append(snokappe(0, y, .92, .36, .5, h * .6))
    for y in (-1.2, .3, 1.3): R.append(snokappe(-.42, y, .03, .34, .5, .16))
    for y in (-.55, .6): R += [ror((-.36, y, .5), (-.44, y, .5), .13, .10, '#8fd0ff', 8, glod=1.5)]
    ut.append(slaa(R, 'hinder_snomur'))

    # Gavestabel: tre pakker nederst og to oppå
    R = []
    for y, z, s, h, f, b, v in ((-1.0, 0, .86, .62, '#e8455a', GULL, .08), (-.02, 0, .92, .54, '#1d8a5b', HVIT, -.06), (.98, 0, .84, .64, '#2f6fd6', GULL, .1), (-.55, .56, .66, .44, '#8a4bc4', GULL, -.2), (.48, .56, .7, .42, '#f28322', HVIT, .16)):
        M = [myk((0, 0, h / 2), (s * .92, s, h), f, .045), kasse((0, 0, h / 2), (s * .95, s * .17, h * 1.02), b, fas=.01), kasse((0, 0, h / 2), (s * .17, s * 1.03, h * 1.02), b, fas=.01), myk((0, 0, h * .84), (s * .99, s * 1.07, h * .22), f, .03), kasse((0, 0, h * .84), (s * 1.01, s * .18, h * .24), b, fas=.01), *sloyfe(0, 0, h * .93, s * .5, b)]
        for o in M: o.data.transform(Matrix.Translation((0, y, z)) @ Matrix.Rotation(v, 4, 'Z'))
        R += M
    ut.append(slaa(R, 'hinder_gaver'))

    # Vedstabel: tykke stokker på tvers med årringer og snø
    R = []
    for x, z, r, f in ((-.34, .27, .28, '#7a4a28'), (.32, .26, .27, '#6b3f22'), (0, .73, .29, '#85532e')):
        o = ror((x, -1.49, z), (x, 1.49, z), r, r, f, 16, ringer=14); q = L.lin(f)
        for v in o.data.vertices: a = math.atan2(v.co.z - z, v.co.x - x); v.co.x += .02 * math.sin(a * 5 + v.co.y * 2.1); v.co.z += .02 * math.cos(a * 4 + v.co.y * 1.7)
        mal(o, f, f=lambda co, c, q=q, x=x, z=z: [w * (.8 + .5 * abs(math.sin(math.atan2(co.z - z, co.x - x) * 7 + co.y * .8))) for w in q]); R.append(o)
        for s in (-1, 1):
            for k, (rr, ff) in enumerate(((.94, '#e8bd84'), (.66, '#c98f55'), (.4, '#efca96'), (.16, '#b57840'))): R.append(ror((x, s * (1.47 + k * .008), z), (x, s * (1.50 + k * .008), z), r * rr, r * rr, ff, 14))
    for y, w in ((-.95, .5), (.05, .62), (1.0, .46)): R.append(snokappe(.0, y, .99, .23, w, .10))
    R += [snokappe(-.55, .7, .05, .3, .7, .15), snokappe(-.52, -.8, .05, .26, .5, .13), ror((.12, .55, .92), (.2, .6, 1.2), .05, .035, '#6b3f22', 7), kule((.21, .61, 1.22), .09, '#2e9e74', seg=8), kule((.13, -.45, 1.03), .07, ROD, seg=8), kule((.05, -.36, 1.05), .07, ROD, seg=8), kule((-.03, -.48, 1.04), .07, ROD, seg=8)]
    ut.append(slaa(R, 'hinder_ved'))

    # Løpsk snøball: rullet gjennom skogen, så kvister og kongler henger fast
    o = kule((0, 0, 0), .58, SNO, seg=26)
    for v in o.data.vertices: v.co *= 1 + .07 * noise.noise(v.co * 3.1) + .03 * noise.noise(v.co * 8)
    q = L.lin('#dfeaff'); mal(o, SNO, f=lambda co, c: [w * (1 + .22 * noise.noise(co * 4)) for w in q]); R = [o]
    for k in range(9):
        a, b = k * 2.4, math.asin(-.85 + k * .21); d = Vector((math.cos(a) * math.cos(b), math.sin(a) * math.cos(b), math.sin(b))); t = d.cross(Vector((.3, .8, .5))).normalized()
        R += [ror(d * .55 - t * .16, d * .62 + t * .18, .035, .02, '#6b4022', 6)] + ([kule(d * .6 + t * .16, .09, '#1d8a5b', seg=8, s=(1, 1, .6))] if k % 2 else [kule(d * .58, .07, ROD, seg=8)])
    ut.append(slaa(R, 'hinder_ball'))

    # Pepperkakemur: tykke kaker med glasur og drops
    R = []
    for y, h, v in ((-.75, .92, .02), (.75, .98, -.02)):
        o = myk((0, y, h / 2), (.36, 1.46, h), '#b8692e', .1); q = L.lin('#bd6c30'); mal(o, '#bd6c30', f=lambda co, c: [w * (1 + .35 * noise.noise(co * 7)) for w in q]); R.append(o)
        for s in (-1, 1):
            x = s * .185; R += glasur([Vector((x, y - .64 + .08 * k, h - .13 + .05 * math.cos(k * math.pi))) for k in range(17)], .04) + glasur([Vector((x, y - .62, .1)), Vector((x, y - .62, h - .15))], .025) + glasur([Vector((x, y + .62, .1)), Vector((x, y + .62, h - .15))], .025)
            R += [drops((x, y - .32, .42), .14, ROD), drops((x, y + .02, .56), .14, '#3fbf6a'), drops((x, y + .34, .42), .14, GULL)] + glasur([Vector((x, y - .42 + .84 * k / 8, .24 - .07 * math.sin(k / 8 * math.pi))) for k in range(9)], .03)
        R.append(kule((0, y, h), 1, HVIT, seg=14, s=(.23, .74, .09)))
        for k, f in enumerate((ROD, '#4aa3ff', GULL, '#ff7ad9')): R.append(kule((0, y - .5 + k * .34, h + .1), .1, f, seg=9, glod=1.1))
    R += [snokappe(-.3, y, .02, .3, .6, .12) for y in (-1, .1, 1.05)]
    ut.append(slaa(R, 'hinder_kake'))

    # Portene er i ett stykke, 15 m brede. Underkanten henger rundt 1,45 m, så man må ned for å komme under.
    def stolpe(y, h):
        P = [Vector((0, y, z)) for z in [-.2 + (h + .2) * k / 11 for k in range(12)]] + [Vector((.55 - .55 * math.cos(t), y, h + .55 * math.sin(t))) for t in [.4 + .42 * k for k in range(7)]]
        return [ror(P[k], P[k + 1], .2, .2, ROD if k % 2 else HVIT, 12) for k in range(len(P) - 1)] + [snokappe(0, y, .05, .6, .55, .28), *[o for o in sloyfe(0, 0, 0, .8, GULL)]]
    def port(h):
        R = []
        for y in (-7.45, 7.45):
            S = stolpe(y, h)
            for o in S[-7:]: o.data.transform(Matrix.Translation((0, y - math.copysign(.0, y), h - .35)) @ Matrix.Rotation(math.pi / 2, 4, 'Z'))
            R += S
        return R
    # Granbar med kuler og lys
    R = port(2.9)
    for l in range(5):
        P = baug(-7.4 + l * 2.96, -7.4 + (l + 1) * 2.96, 2.32, .52, 12)
        for k in range(12):
            a, b = P[k], P[k + 1]; d = (b - a).normalized(); R.append(ror(a, b, .15, .15, '#14583c', 7))
            for j in range(5): t = j / 5 * math.tau + k * .7; v = Vector((math.cos(t), 0, 0)) + d.cross(Vector((1, 0, 0))) * math.sin(t); m = a.lerp(b, .5); R.append(ror(m, m + v * .32 + d * .12, .085, .012, '#1f7a52' if j % 2 else '#2b9464', 4))
            if k % 2: R.append(kule(P[k] + Vector((-.24 if k % 4 == 1 else .22, 0, -.1)), .075, ['#ffd24a', '#ff5a6a', '#6ab8ff'][k // 2 % 3], glod=3.2, seg=6))
        for k, f in ((3, ROD), (6, GULL), (9, '#2f6fd6')): R += [kule(P[k] + Vector((0, 0, -.27)), .17, f, seg=12, glod=1.15), ror(P[k] + Vector((0, 0, -.12)), P[k] + Vector((0, 0, -.06)), .05, .05, '#ffe9a8', 6)]
        if l: S = sloyfe(0, 0, 0, .75, ROD); [o.data.transform(Matrix.Translation((0, P[0].y, 2.25)) @ Matrix.Rotation(math.pi / 2, 4, 'Z')) for o in S]; R += S
    ut.append(slaa(R, 'hinder_girlander'))

    # Isbjelke med istapper
    R = []
    for y in (-7.45, 7.45): R += [ror((0, y, -.2), (0, y, 2.75), .3, .24, '#7a4a28', 12), snokappe(0, y, .05, .62, .6, .3), kule((0, y, 2.85), .36, SNO, seg=12, s=(1.1, 1.1, .6))]
    b = myk((0, 0, 2.38), (.46, 15, .42), '#8ccaf5', .1); R.append(b)
    for k in range(13): R.append(kule((.0, -7.0 + k * 1.17, 2.6), 1, SNO, seg=11, s=(.33, .74, .13 + .05 * math.sin(k * 2.3))))
    y = -7.05; k = 0
    while y < 7.1:
        h = .52 + .2 * math.sin(k * 1.9) + .12 * math.sin(k * .73); r = .085 + .035 * math.sin(k * 2.7); x = .1 * math.sin(k * 3.3)
        R.append(ror((x, y, 2.24), (x, y, 2.24 - h * .5), r, r * .62, '#a9dcff', 7, glod=1.18)); R.append(ror((x, y, 2.24 - h * .5), (x, y, 2.24 - h), r * .62, .008, '#dff3ff', 7, glod=1.35)); y += .24 + .06 * math.sin(k * 1.3); k += 1
    ut.append(slaa(R, 'hinder_istapper'))

    # Sokkesnora: julesokker og votter på tørk
    R = []
    for y in (-7.45, 7.45): R += [ror((0, y, -.2), (0, y, 2.8), .16, .13, '#8a5a34', 10), ror((0, y - .5, 2.55), (0, y + .5, 2.55), .08, .08, '#6b4022', 8), snokappe(0, y, .05, .55, .5, .28), kule((0, y, 2.85), .22, SNO, seg=10, s=(1, 1, .6))]
    P = []
    for l in range(3): P += baug(-7.4 + l * 4.93, -7.4 + (l + 1) * 4.93, 2.5, .2, 10)[(1 if l else 0):]
    R += [ror(P[k], P[k + 1], .03, .03, '#f1e3c8', 6) for k in range(len(P) - 1)]
    F = [(ROD, HVIT), ('#2f6fd6', GULL), ('#1d8a5b', HVIT), ('#8a4bc4', '#ffd0ea'), ('#f28322', HVIT)]
    for k in range(17):
        y = -6.9 + k * .8625; z = min(P, key=lambda p: abs(p.y - y)).z; f, g = F[k * 2 % 5]; v = .1 * math.sin(k * 2.1); M = []
        if k % 4 != 3:  # sokk
            M = [ror((0, 0, 0), (0, 0, -.16), .19, .19, g, 12), ror((0, 0, -.16), (0, 0, -.56), .165, .16, f, 12), ror((0, 0, -.3), (0, 0, -.38), .172, .172, g, 12), kule((0, 0, -.6), .175, g, seg=12), ror((0, 0, -.62), (0, .3, -.68), .155, .15, f, 12), kule((0, .32, -.69), .155, g, seg=12)]
        else:  # vott
            M = [ror((0, 0, 0), (0, 0, -.18), .17, .17, g, 12), kule((0, 0, -.46), .24, f, seg=14, s=(.7, .9, 1.35)), kule((0, .24, -.36), .1, f, seg=10, s=(.8, 1, 1.5)), kule((-.16, 0, -.48), .08, g, seg=8, s=(.3, 1, 1)), kule((.16, 0, -.48), .08, g, seg=8, s=(.3, 1, 1))]
        M.append(kasse((0, 0, .05), (.08, .07, .2), '#e8bd84', fas=.01))
        for o in M: o.data.transform(Matrix.Translation((0, y, z)) @ Matrix.Rotation(v, 4, 'X'))
        R += M
    ut.append(slaa(R, 'hinder_sokker'))

    # Pil på en stake: viser på lang avstand om det er opp eller ned
    pil = [(-.0, .75), (-.62, .08), (-.27, .08), (-.27, -.62), (.27, -.62), (.27, .08), (.62, .08)]
    for navn, s, f in (('opp', 1, '#ffb813'), ('ned', -1, '#2f8dff')):
        n = len(pil); V = [(x * sk, -d, z * sk * s) for d, sk in ((-.13, 1), (.13, 1)) for x, z in pil]; Fa = [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(k, k + n, (k + 1) % n + n, (k + 1) % n) for k in range(n)]
        o = L.objekt('p', V, Fa, f, glatt=False); import bmesh; bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); k = L.objekt('p', [(x * 1.22, y * .7, z * 1.2) for x, y, z in V], Fa, HVIT, glatt=False); bm = bmesh.new(); bm.from_mesh(k.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(k.data); bm.free()
        for q in (o, k): endre(q, ('BEVEL', dict(width=.045, segments=2)))
        mal(o, f, 1.9); mal(k, HVIT, 1.2); ut.append(slaa([k, o], f'hinder_{navn}'))

    # Publikum: en snømann med skjerf og lue
    R = [kule((0, 0, .5), .6, SNO, seg=16, s=(1, 1, .92)), kule((0, 0, 1.32), .42, SNO, seg=16), ror((0, -.38, 1.32), (0, -.78, 1.28), .085, .015, '#f28322', 8), ring((0, 0, 1.0), .34, .1, '#d8d8e0', akse='Z', n=16, k=8), kasse((.2, -.36, .76), (.17, .1, .46), '#d8d8e0', r=.2, fas=.03), ror((0, 0, 1.58), (0, 0, 1.92), .36, .1, '#d8d8e0', 14), ring((0, 0, 1.6), .33, .09, HVIT, akse='Z', n=16, k=7), kule((0, 0, 1.98), .13, HVIT, seg=10)]
    R += [kule((s * .15, -.37, 1.42), .055, '#171226', seg=8) for s in (-1, 1)] + [kule((0, -.56, z), .06, '#171226', seg=8) for z in (.45, .68)] + [kule((.03 * k - .0, -.40, 1.17 + .006 * k * k), .026, '#171226', seg=6) for k in (-4, -2, 0, 2, 4)]
    for s in (-1, 1): R += [ror((s * .45, 0, .75), (s * .92, -.05, 1.35), .04, .03, '#6b4022', 6), ror((s * .8, -.04, 1.19), (s * .78, -.05, 1.45), .025, .018, '#6b4022', 5)]
    ut.append(slaa(R, 'hinder_fan'))

    # Målportal: sukkerstenger med stjerne som rammer inn vinnerbildet
    kopi = list(ut)
    for o in kopi: o.hide_render = True
    bakke = kasse((0, 0, -.55), (40, 40, 1), '#ffffff', fas=0)
    for o in kopi:
        o.hide_render = False; bakke.hide_render = o.name in ('hinder_ball', 'hinder_opp', 'hinder_ned'); L.ao([o], .55, .9, samples=24); o.hide_render = True
    return ut
