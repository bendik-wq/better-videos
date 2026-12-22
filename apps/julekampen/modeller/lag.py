"""Bygger alle 3D-modellene i Blender og baker lys: python lag.py [figurer|landsby|lyskart]
Kjøres med bpy fra pip. Leser .gen/kilde.json (fra dump.mjs) og skriver .gen/*.glb og .gen/lyskart.jpg."""
import bpy, bmesh, json, math, sys, random, numpy as np
from mathutils import Vector, Matrix, noise
K = json.load(open('.gen/kilde.json')); C = bpy.context; D = bpy.data
random.seed(4)

def lin(h):
    h = h.lstrip('#'); h = h if len(h) == 6 else ''.join(c * 2 for c in h); return tuple(((c / 12.92) if c <= .04045 else ((c + .055) / 1.055) ** 2.4) for c in (int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)))
def nullstill():
    bpy.ops.wm.read_factory_settings(use_empty=True); s = C.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = 48
    w = D.worlds.new('w'); s.world = w; w.light_settings.distance = .55
# Three.js har y opp, Blender z opp. Alt bygges i Blender-akser: (x, y, z)three = (x, -z, y)blender
def b(p): return Vector((p[0], -p[2], p[1]))

def objekt(navn, verts, faces, farge=None, glod=1, glatt=True):
    m = D.meshes.new(navn); m.from_pydata([tuple(v) for v in verts], [], faces); m.update(); o = D.objects.new(navn, m); C.scene.collection.objects.link(o)
    if farge is not None: mal(o, farge, glod)
    if glatt: m.polygons.foreach_set('use_smooth', [True] * len(m.polygons))
    return o
def mal(o, farge, glod=1, f=None):
    m = o.data; a = m.color_attributes.get('Col') or m.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); n = len(m.vertices)
    c = np.empty((n, 4), np.float32); c[:, :3] = lin(farge) if isinstance(farge, str) else farge; c[:, 3] = 1 - (glod - 1) / 3
    if f is not None:
        for i, v in enumerate(m.vertices): c[i, :3] = f(v.co, c[i, :3])
    a.data.foreach_set('color', c.ravel()); return o
def endre(o, *mods):
    C.view_layer.objects.active = o
    for t, kw in mods:
        m = o.modifiers.new('m', t)
        for k, v in kw.items(): setattr(m, k, v)
    dg = C.evaluated_depsgraph_get(); ny = D.meshes.new_from_object(o.evaluated_get(dg), depsgraph=dg); o.modifiers.clear(); gml = o.data; o.data = ny; D.meshes.remove(gml); return o
def slaa(obs, navn):
    obs = [o for o in obs if len(o.data.vertices)]; bpy.ops.object.select_all(action='DESELECT')
    for o in obs: o.select_set(True)
    C.view_layer.objects.active = obs[0]
    if len(obs) > 1: bpy.ops.object.join()
    o = C.view_layer.objects.active; o.name = navn; o.data.name = navn; return o
def ao(obs, avstand=.5, styrke=.85, sky=(.30, .20, .42), samples=48, bunn=None):
    """Baker skygge inn i hjørnefargene. Skyggene får et fiolett stikk i stedet for svart, så figurene ser varme ut."""
    C.scene.world.light_settings.distance = avstand; C.scene.cycles.samples = samples
    for o in obs:
        a = o.data.color_attributes.new('AO', 'FLOAT_COLOR', 'POINT'); o.data.color_attributes.active_color = a
        if not o.data.materials: o.data.materials.append(D.materials.get('m') or D.materials.new('m'))
    for o in obs:
        bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); C.view_layer.objects.active = o
        bpy.ops.object.bake(type='AO', target='VERTEX_COLORS')
        n = len(o.data.vertices); q = np.empty(n * 4, np.float32); o.data.color_attributes['AO'].data.foreach_get('color', q); q = q.reshape(-1, 4)[:, :1]
        c = np.empty(n * 4, np.float32); o.data.color_attributes['Col'].data.foreach_get('color', c); c = c.reshape(-1, 4)
        k = np.clip(1 - (1 - q) * styrke, 0, 1) ** 1.25; lyser = c[:, 3:4] < .98
        c[:, :3] = np.where(lyser, c[:, :3], c[:, :3] * (k + (1 - k) * np.array(sky, np.float32) * .55))
        o.data.color_attributes['Col'].data.foreach_set('color', c.ravel()); o.data.color_attributes.remove(o.data.color_attributes['AO'])
        o.data.color_attributes.active_color = o.data.color_attributes['Col']; o.data.color_attributes.render_color_index = 0
def ut(navn, obs):
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs: o.select_set(True); print(navn, o.name, len(o.data.polygons), flush=True)
    bpy.ops.export_scene.gltf(filepath=f'.gen/{navn}.glb', use_selection=True, export_yup=True, export_apply=True, export_vertex_color='ACTIVE', export_materials='EXPORT', export_animations=False, export_texcoords=False)

# ---------------------------------------------------------------- figurene
MYK = {'SphereGeometry', 'CapsuleGeometry', 'ConeGeometry', 'CylinderGeometry'}
def figurer():
    nullstill(); alle = []
    for i, f in enumerate(K['fig']):
        deler = {}
        for navn, liste in f.items():
            grupper, rest = {}, []
            for e in liste:
                p = np.array(e['p']).reshape(-1, 3); st = (p.max(0) - p.min(0)); o = objekt('d', [b(v) for v in p], [(k, k + 1, k + 2) for k in range(0, len(p), 3)])
                bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.0004); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free()
                stor = st.max() > .19 and st.min() > .055 and e['hex'] not in ('#171226',) and e['glod'] == 1
                if e['type'] == 'TorusGeometry' and st.max() > .5 and e['hex'] != '#22181c': strikk(o); mal(o, e['hex']); rest.append(o)
                elif stor and e['type'] in MYK: grupper.setdefault(e['hex'], []).append(o)
                else:
                    if e['type'] in ('BoxGeometry', 'CylinderGeometry', 'ExtrudeGeometry') and st.min() > .03: endre(o, ('BEVEL', dict(width=min(.03, st.min() * .28), segments=2, limit_method='ANGLE')))
                    mal(o, e['hex'], e['glod']); rest.append(o)
            for hexf, obs in grupper.items():
                o = slaa(obs, 'g'); endre(o, ('REMESH', dict(mode='VOXEL', voxel_size=.02)), ('SMOOTH', dict(factor=.55, iterations=7)))
                hatt = navn == 'h' and (i, hexf) in {(0, '#d8202f'), (0, '#b8172a'), (5, '#2e9e74')}
                ull = (i == 9 and hexf == '#ffffff') or (i == 0 and navn == 'h' and hexf == '#ffffff')
                m = o.data; N = [v.normal.copy() for v in m.vertices]
                for v, n in zip(m.vertices, N):
                    if hatt: a = math.atan2(v.co.y, v.co.x); v.co += n * (.011 * math.sin(a * 26) * abs(math.sin(v.co.z * 60 + (0 if math.sin(a * 13) > 0 else 1.5))))
                    elif ull: v.co += n * (.030 * noise.noise(v.co * 13) + .016 * noise.noise(v.co * 27))
                    elif i == 6: a = math.atan2(v.co.y, v.co.x); v.co += n * (.030 * math.sin(a * 9 + v.co.z * 9) * (1 if hexf != '#7a4a26' else 0))
                    elif i == 12: v.co += n * (.022 * noise.noise(Vector((v.co.x * 22, v.co.y * 22, v.co.z * 7))))
                    elif i in (3, 11): v.co += n * (.006 * noise.noise(v.co * 40))
                maks = 2300 if hatt or ull or i == 12 else 1500
                endre(o, ('DECIMATE', dict(ratio=min(1, maks / max(1, len(o.data.polygons) * 2)), use_collapse_triangulate=True)))
                topp = max(v.co.z for v in o.data.vertices); lav = min(v.co.z for v in o.data.vertices)
                mal(o, hexf, f=lambda co, c: np.array(c) * (.86 + .26 * (co.z - lav) / max(.01, topp - lav)) * (1 + .10 * noise.noise(co * 9))); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); rest.append(o)
            deler[navn] = slaa(rest, f'f{i}{navn}')
        deler['h'].location.z = .86
        for n in ('a', 'm'):
            if n in deler: deler[n].location = (.4, 0, .76); deler[n].rotation_euler = (0, -.5, 0)
        C.view_layer.update()
        if 'm' in deler: deler['m'].hide_render = True
        ao([deler['k'], deler['h'], deler['a']], .5)
        if 'm' in deler: deler['m'].hide_render = False; deler['a'].hide_render = True; ao([deler['m']], .5)
        for o in deler.values(): o.location = (0, 0, 0); o.rotation_euler = (0, 0, 0); o.hide_render = True; alle.append(o)
    ut('figurer', alle)
def strikk(o):
    # Ribbestrikk på skjerf og luekanter
    endre(o, ('SUBSURF', dict(levels=1, subdivision_type='SIMPLE'))); m = o.data; c = sum((v.co for v in m.vertices), Vector()) / len(m.vertices); N = [v.normal.copy() for v in m.vertices]
    for v, n in zip(m.vertices, N): a = math.atan2(v.co.y - c.y, v.co.x - c.x); v.co += n * .016 * math.sin(a * 28 + (v.co.z - c.z) * 55)
    m.polygons.foreach_set('use_smooth', [True] * len(m.polygons))

# ---------------------------------------------------------------- landsbyen
def kasse(p, s, farge, r=0, glod=1, fas=.03, akse='Z'):
    x, y, z = (q / 2 for q in s); o = objekt('k', [(a * x, c * y, d * z) for a in (-1, 1) for c in (-1, 1) for d in (-1, 1)], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], glatt=False)
    if fas: endre(o, ('BEVEL', dict(width=fas, segments=1)))
    o.data.transform(Matrix.Translation(p) @ Matrix.Rotation(r, 4, akse)); return mal(o, farge, glod)
def ror(p0, p1, r0, r1, farge, n=8, glod=1, ringer=1):
    p0, p1 = Vector(p0), Vector(p1); q = (p1 - p0).to_track_quat('Z', 'Y'); V = []; Fa = []
    for j in range(ringer + 1):
        u = j / ringer; c = p0.lerp(p1, u); r = r0 + (r1 - r0) * u
        for k in range(n): a = k / n * math.tau; V.append(c + q @ Vector((math.cos(a) * r, math.sin(a) * r, 0)))
    for j in range(ringer):
        for k in range(n): Fa.append((j * n + k, j * n + (k + 1) % n, (j + 1) * n + (k + 1) % n, (j + 1) * n + k))
    Fa += [tuple(range(n))[::-1], tuple(ringer * n + k for k in range(n))]; return objekt('r', V, Fa, farge, glod)
def kule(p, r, farge, glod=1, seg=10, s=(1, 1, 1)):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=max(5, seg * 2 // 3), radius=r); m = D.meshes.new('s'); bm.to_mesh(m); bm.free(); o = D.objects.new('s', m); C.scene.collection.objects.link(o)
    m.transform(Matrix.Translation(p) @ Matrix.Diagonal((*s, 1))); m.polygons.foreach_set('use_smooth', [True] * len(m.polygons)); return mal(o, farge, glod)
def ring(p, R, r, farge, akse='Y', n=18, k=7, glod=1, bue=math.tau, f=None):
    V, Fa = [], []; hel = bue >= math.tau - .01; N = n if hel else n + 1
    for i in range(N):
        a = i / n * bue
        for j in range(k): t = j / k * math.tau; rr = r * (f(a, t) if f else 1); V.append(((R + rr * math.cos(t)) * math.cos(a), (R + rr * math.cos(t)) * math.sin(a), rr * math.sin(t)))
    for i in range(n):
        for j in range(k): Fa.append((i * k + j, ((i + 1) % N) * k + j, ((i + 1) % N) * k + (j + 1) % k, i * k + (j + 1) % k))
    o = objekt('t', V, Fa, farge, glod); o.data.transform(Matrix.Translation(p) @ (Matrix.Rotation(math.pi / 2, 4, 'X') if akse == 'Y' else Matrix())); return o
def snolag(poly, tykk, tetthet=.22, polys=700, stoy=.07):
    """Tykk, myk snø: lukkede klosser smeltes og glattes."""
    o = slaa(poly, 'sno'); endre(o, ('REMESH', dict(mode='VOXEL', voxel_size=tetthet * .5)), ('SMOOTH', dict(factor=.6, iterations=9))); m = o.data; N = [v.normal.copy() for v in m.vertices]
    for v, n in zip(m.vertices, N): v.co += n * (stoy * noise.noise(v.co * 1.5) + tykk * .12)
    endre(o, ('DECIMATE', dict(ratio=min(1, polys / max(1, len(o.data.polygons) * 2)))),); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); return mal(o, '#f4f8ff')

def hytte(nr, vegg, dor):
    R = []; mork = tuple(c * .72 for c in lin(vegg))
    for j in range(8):
        z = .17 + j * .3
        for s in (-1, 1): R.append(ror((-2.25, s * 1.8, z), (2.25, s * 1.8, z), .165, .165, vegg if j % 2 else mork, 7)); R.append(ror((s * 2, -2.05, z + .15), (s * 2, 2.05, z + .15), .165, .165, mork if j % 2 else vegg, 7))
    for s in (-1, 1):  # gavl av stående bord
        for k in range(9): x = -1.78 + k * .445; h = 1.62 * (1 - abs(x) / 2.15); R.append(kasse((x, s * 1.78, 2.45 + h / 2), (.42, .12, h), vegg if k % 2 else mork, fas=.02))
        R.append(kasse((-1.32, s * 2.2, 3.35), (3.5, .13, .22), '#fff4e4', r=-.665, akse='Y')); R.append(kasse((1.32, s * 2.2, 3.35), (3.5, .13, .22), '#fff4e4', r=.665, akse='Y'))
    for s in (-1, 1): R.append(kasse((s * 1.35, 0, 3.32), (3.55, 4.4, .13), '#5b3626', r=s * .665, akse='Y'))
    R.append(snolag([kasse((s * 1.36, 0, 3.55), (3.75, 4.75, .34), '#ffffff', r=s * .665, akse='Y', fas=0) for s in (-1, 1)] + [kule((0, y, 4.55), .34, '#ffffff', s=(1.2, 1.5, .7)) for y in (-1.6, -.6, .5, 1.7)], .3, .2, 1000, .1))
    for s in (-1, 1):  # istapper
        for k in range(13): y = -2.1 + k * .35 + random.uniform(-.08, .08); l = random.uniform(.12, .5); R.append(ror((s * 2.78, y, 2.36), (s * 2.78, y, 2.36 - l), .045, .004, '#cfe6ff', 5))
    F_ = -1.98
    for x in (-1.28, 1.28):
        R += [kasse((x, F_, 1.35), (1.06, .16, 1.06), '#fff4e4'), kasse((x, F_ - .05, 1.35), (.82, .12, .82), '#ffb84a', glod=2.7, fas=0), kasse((x, F_ - .1, 1.35), (.07, .1, .86), '#fff4e4', fas=0), kasse((x, F_ - .1, 1.35), (.86, .1, .07), '#fff4e4', fas=0)]
        R += [kasse((x + s * .72, F_ + .02, 1.35), (.32, .09, 1.06), dor) for s in (-1, 1)] + [snolag([kasse((x, F_ - .14, .84), (1.2, .34, .12), '#fff', fas=0)], .3, .1, 90, .02)]
    for s in (-1, 1): R += [kasse((s * 2.17, .1, 1.45), (.12, .95, .95), '#fff4e4'), kasse((s * 2.21, .1, 1.45), (.1, .72, .72), '#ffb84a', glod=2.7, fas=0), kasse((s * 2.25, .1, 1.45), (.08, .06, .76), '#fff4e4', fas=0)]
    R += [kasse((0, F_, .92), (1.12, .16, 1.84), '#fff4e4')] + [kasse((-.36 + k * .18, F_ - .06, .9), (.165, .12, 1.68), dor, fas=.015) for k in range(5)] + [kule((.33, F_ - .16, .85), .05, '#ffd24a')]
    R += [ring((0, F_ - .19, 1.32), .25, .085, '#1f7d52', n=16, k=6, f=lambda a, t: 1 + .3 * math.sin(a * 11 + t * 3))] + [kule((math.cos(a) * .25, F_ - .28, 1.32 + math.sin(a) * .25), .035, '#ff3344', glod=1.5, seg=6) for a in (.4, 1.6, 2.7, 3.8, 5.3)] + [kule((0, F_ - .27, 1.06), .07, '#d8202f', seg=6, s=(1.7, 1, 1))]
    R += [kasse((0, F_ - .5, .07), (1.5, .8, .14), '#8a5a34'), snolag([kasse((0, F_ - .1, 2.0), (1.7, .7, .12), '#fff', fas=0)], .3, .12, 120, .03), kasse((0, F_ - .02, 1.92), (1.6, .62, .08), '#5b3626')]
    for s in (-1, 1): R += [kasse((s * .85, F_ - .2, 1.62), (.17, .17, .26), '#ffc45a', glod=3), kasse((s * .85, F_ - .2, 1.79), (.24, .24, .07), '#2a2030'), kasse((s * .85, F_ - .2, 1.46), (.22, .22, .06), '#2a2030')]
    for k in range(26):  # steinpipe
        a = k * 2.4; z = 3.3 + k * .062; R.append(kasse((1.15 + math.cos(a) * .22, .7 + math.sin(a) * .22, z), (.34, .3, .2), ['#7d7288', '#91859a', '#665d74'][k % 3], r=a, fas=.05))
    R += [snolag([kasse((1.15, .7, 5.0), (.85, .85, .2), '#fff', fas=0)], .3, .13, 110, .05)]
    for r_, c in ((0, 6), (1, 5), (2, 4)): R += [ror((2.35 + r_ * .02, .75 + (k - c / 2) * .24, .13 + r_ * .21), (2.95, .75 + (k - c / 2) * .24, .13 + r_ * .21), .115, .115, ['#a8743f', '#8d5c30'][k % 2], 7) for k in range(c)]
    R += [kasse((x, -3 + random.uniform(-.1, .1), .02), (.55, .4, .08), '#8e93b5', r=random.random(), fas=.03) for x in (-.25, .3)]
    # snøfonn rundt grunnmuren
    R.append(snolag([kule((math.cos(a) * 2.75, math.sin(a) * 2.45, -.05), .52 + .2 * math.sin(a * 5), '#fff', s=(1.35, 1.25, .62), seg=8) for a in np.linspace(0, math.tau, 20)[:-1] if not (-2.0 < a - math.tau < -1.15)], .2, .24, 420, .08))
    return slaa(R, f'hytte{nr}')

def gran(navn, lag, tagger, fin):
    R = [ror((0, 0, -.1), (0, 0, 1.2), .3, .2, '#5a3826', 7)]
    for i in range(lag):
        u = i / lag; R0 = 1.75 * (1 - u) ** .85 + .22; z = .75 + u * 3.9; h = 1.5 * (1 - u * .4)
        for sno in (0, 1):
            V = [(0, 0, z + h + sno * .05)]; Fa = []; n = tagger * 2; rr = R0 * (1 if not sno else .8)
            for ringnr, (rk, zk) in enumerate(((.5, .42), (1, 0))):
                for k in range(n): a = (k + i * .7) / n * math.tau; t = (1.09 if k % 2 else .8) if ringnr else 1; r = rr * rk * t * (1 + .1 * math.sin(k * 5.1 + i)); V.append((math.cos(a) * r, math.sin(a) * r, z + h * zk + sno * (.10 + .03 * math.sin(k * 3.3)) - (.17 if ringnr and k % 2 else 0) + (.02 * sno)))
            for k in range(n): Fa += [(0, 1 + k, 1 + (k + 1) % n), (1 + k, 1 + n + k, 1 + n + (k + 1) % n, 1 + (k + 1) % n)]
            if not sno: V.append((0, 0, z + h * .22)); Fa += [(len(V) - 1, 1 + n + (k + 1) % n, 1 + n + k) for k in range(n)]
            c = lin('#1d6a4c'); R.append(objekt('l', V, Fa, '#f4f8ff') if sno else mal(objekt('l', V, Fa), '#1d6a4c', f=lambda co, _: np.array(c) * (.55 + .75 * min(1, math.hypot(co.x, co.y) / R0))))
    return slaa(R, navn)

def storetre():
    R = [ror((0, 0, -.3), (0, 0, 3), 1, .8, '#5a3826', 12)]; L = 10
    for i in range(L):
        u = i / L; R0 = 6.4 * (1 - u) ** .92 + .5; z = 1.7 + u * 14.2; h = 3.4 * (1 - u * .45); n = 40
        for sno in (0, 1):
            V = [(0, 0, z + h)]; Fa = []; rr = R0 * (1 if not sno else .86); ringer = ((.28, .72), (.62, .32), (1, 0))
            for q, (rk, zk) in enumerate(ringer):
                for k in range(n): a = (k + i * .5) / n * math.tau; t = (1.07 if k % 2 else .86) if q == 2 else 1; r = rr * rk * t * (1 + .06 * math.sin(k * 2.3 + i * 2)); V.append((math.cos(a) * r, math.sin(a) * r, z + h * zk - (.4 if q == 2 and k % 2 else 0) + (sno * (.16 + .1 * math.sin(k * 1.9 + i)))))
            for k in range(n): Fa += [(0, 1 + k, 1 + (k + 1) % n)] + [(1 + q * n + k, 1 + (q + 1) * n + k, 1 + (q + 1) * n + (k + 1) % n, 1 + q * n + (k + 1) % n) for q in range(2)]
            c = lin('#17694a'); R.append(objekt('l', V, Fa, '#eef4ff') if sno else mal(objekt('l', V, Fa), '#17694a', f=lambda co, _: np.array(c) * (.45 + .85 * min(1, math.hypot(co.x, co.y) / R0) ** 1.5)))
        for k in range(max(4, int(15 * (1 - u)))):
            a = k * math.tau / max(4, int(15 * (1 - u))) + i; r = R0 * .97; R.append(kule((math.cos(a) * r, math.sin(a) * r, z - .35), .34 - u * .1, ['#ff2f45', '#ffc42e', '#3f8dff', '#ff6fc4', '#ffffff'][(k + i) % 5], glod=1.12, seg=10)); R.append(ror((math.cos(a) * r, math.sin(a) * r, z - .05), (math.cos(a) * r, math.sin(a) * r, z + .1), .08, .06, '#ffd24a', 5))
    for (x, y, s, c, d) in ((3.6, -4.4, 1.5, '#e8455a', '#ffd24a'), (-3.4, -4.6, 1.3, '#2f6fd6', '#ffffff'), (5.2, -2.6, 1.0, '#8a4bc4', '#ffd24a'), (-5, -2.8, 1.1, '#1d8a5b', '#ffffff'), (.6, -5.6, 1.1, '#f28322', '#ffffff')): R += [kasse((x, y, s / 2), (s, s, s), c, r=x, fas=.05), kasse((x, y, s / 2), (s * 1.02, s * .18, s * 1.02), d, r=x, fas=0), kasse((x, y, s / 2), (s * .18, s * 1.02, s * 1.02), d, r=x, fas=0), *[ring((x + q * s * .16, y, s * 1.12), s * .17, s * .05, d, n=10, k=5) for q in (-1, 1)]]
    return slaa(R, 'storetre')

def sloyfe(x, y, z, s, farge):
    R = []
    for sg in (-1, 1):
        V, Fa, n = [], [], 16
        for k in range(n + 1):
            t = k / n * math.tau; px = sg * (.05 + .62 * math.sin(t / 2) ** 1.1) * s; pz = .34 * math.sin(t) * s * (1 if t < math.pi else .75) + .16 * s
            for w in (-1, 1): V.append((px, w * .21 * s * (.4 + .6 * math.sin(t / 2)), pz))
        Fa = [(k * 2, k * 2 + 2, k * 2 + 3, k * 2 + 1) for k in range(n)]; o = objekt('s', V, Fa); endre(o, ('SOLIDIFY', dict(thickness=.045 * s, offset=0))); R.append(o)
        V = [(sg * (.1 + .5 * k / 5) * s, (-.12 - .10 * k + w * .13 * (1 + k * .1)) * s, (.08 + .05 * math.sin(k * 1.6)) * s) for k in range(6) for w in (-1, 1)]; o = objekt('h', V, [(k * 2, k * 2 + 2, k * 2 + 3, k * 2 + 1) for k in range(5)]); endre(o, ('SOLIDIFY', dict(thickness=.04 * s, offset=0))); R.append(o)
    R.append(kule((0, 0, .14 * s), .16 * s, farge, s=(1, 1.2, .9)))
    for o in R: mal(o, farge); o.data.transform(Matrix.Translation((x, y, z))); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons))
    return R
def gaver():
    R = []
    for i, f in enumerate(('#e8455a', '#2f6fd6', '#1d8a5b', '#8a4bc4')):
        lys_ = tuple(min(1, c * 1.5 + .05) for c in lin(f)); gull = '#ffc93c'
        prikk = [kule((x, -1.31, z), .12, lys_, seg=8, s=(1, .12, 1)) for x, z in ((-.35, .4), (1.2, .45), (-.35, 2.0), (1.22, 1.95), (.42, .22), (.42, 2.22))] + [kule((s * 1.46, y, z), .14, lys_, seg=8, s=(.1, 1, 1)) for s in (-1, 1) for y, z in ((-.6, .6), (.6, 1.1), (-.5, 1.7), (.5, .4))]
        R.append(slaa([kasse((0, 0, 1.25), (2.9, 2.6, 2.5), f, fas=.08), kasse((-.95, 0, 1.25), (.42, 2.68, 2.52), gull, fas=.02), kasse((0, 0, 2.4), (2.6, 2.3, .3), '#fff2c0', glod=1.8, fas=0), *prikk], f'gave{i}'))
        R.append(slaa([kasse((0, 0, .27), (3.18, 2.88, .55), f, fas=.09), kasse((-.95, 0, .28), (.44, 2.96, .58), gull, fas=.02), *sloyfe(-.95, -.1, .52, 1.5, gull)], f'lokk{i}'))
    return R
def slede():
    R = []
    for s in (-1, 1):
        P = [Vector((-1.0 + k * .16, s * .36, .07)) for k in range(11)] + [Vector((.62 + math.sin(t) * .42, s * .36, .49 - math.cos(t) * .42)) for t in np.linspace(.25, 3.9, 11)]
        R += [ror(P[k], P[k + 1], .045, .045, '#ffd24a', 6) for k in range(len(P) - 1)] + [ror((x, s * .36, .07), (x * .95, s * .33, .4), .04, .04, '#8a5a34', 6) for x in (-.7, 0, .55)]
    R += [kasse((-.05, y, .42), (1.75, .2, .07), '#b3182f' if k % 2 else '#c9223b', fas=.02) for k, y in enumerate((-.33, -.11, .11, .33))] + [kasse((-.93, 0, .8), (.09, .84, .78), '#c9223b', r=-.2, akse='Y', fas=.06), kasse((-.99, 0, 1.17), (.13, .9, .1), '#ffd24a', r=-.2, akse='Y')]
    R += [kasse((-.55, .05, .7), (.5, .52, .46), '#1d8a5b', fas=.03), kasse((-.55, .05, .7), (.52, .1, .48), '#ffd24a', fas=0), kasse((-.55, .05, .7), (.1, .54, .48), '#ffd24a', fas=0), *sloyfe(-.55, .05, .92, .34, '#ffd24a')]; return slaa(R, 'slede')
def pynt():
    R = []
    def stokk(x, y, h, r):  # sukkerstang
        P = [Vector((x, y, z)) for z in np.linspace(-.3, h, 13)] + [Vector((x + sg * (r - r * math.cos(t)), y, h + r * math.sin(t))) for sg in [(-1 if x > 0 else 1)] for t in np.linspace(.35, 3.3, 8)]
        return [ror(P[k], P[k + 1], .3, .3, '#e02038' if k % 2 else '#ffffff', 10) for k in range(len(P) - 1)]
    for x, y, h in ((-14.9, 5.6, 3.2), (14.9, 5.6, 3.2), (-15.4, -1.5, 2.5), (15.4, -1.5, 2.5)): R += stokk(x, y, h, .85)
    for k in range(34):  # snøkant rundt isen
        a = k / 34 * math.tau; R.append(kule((math.cos(a) * 14.15, math.sin(a) * 14.15, .02), .72 + .22 * math.sin(k * 2.7), '#f4f8ff', s=(1.2, 1.2, .55), seg=9))
    for k in range(14):  # islykter med lys i
        a = (k + .5) / 14 * math.tau; x, y = math.cos(a) * 14.2, math.sin(a) * 14.2; R += [ror((x, y, .2), (x, y, .85), .27, .33, '#9fd0ff', 9, glod=1.25), kule((x, y, .95), .13, '#ffb23a', glod=4, seg=7, s=(1, 1, 1.7))]
    for x, y, r, c in ((-12.6, 8.8, 1.0, '#e02038'), (-11, 10.2, .7, '#ffc42e'), (12.4, 9, .9, '#2f6fd6'), (13.9, 7.6, .6, '#ff6fc4')): R += [kule((x, y, r * .95), r, c, seg=20), ror((x, y, r * 1.9), (x, y, r * 2.15), r * .24, r * .2, '#ffd24a', 10)]
    for x, y, h in ((-15, 9, 7), (15, 9, 7), (-17, -6, 6.5), (17, -6, 6.5)):
        R += [ror((x, y, -.3 + k * h / 8), (x, y, -.3 + (k + 1) * h / 8 + (.3 if k == 7 else 0)), .19, .19, '#ffffff' if k % 2 else '#e02038', 10) for k in range(8)] + [kule((x, y, h + .15), .36, '#ffd24a', seg=12), kule((x, y, 0), .7, '#f4f8ff', s=(1, 1, .5))]
    return slaa(R, 'pynt')
def balet():
    R = []
    for i in range(7): a = i * .9; R.append(ror((math.cos(a) * 1.05, math.sin(a) * 1.05, .1), (math.cos(a + .25) * -.12, math.sin(a + .25) * -.12, 1.5), .2, .15, ['#5a3418', '#6b4022', '#3a2012'][i % 3], 9)); R.append(kule((math.cos(a) * .4, math.sin(a) * .4, .2), .23, '#ff5a14', glod=3, seg=7))
    for i in range(14): a = i / 14 * math.tau; o = kule((0, 0, 0), .36 + .07 * math.sin(i * 3), ['#7c84a8', '#8f96b8', '#656c92'][i % 3], seg=7, s=(1, .9, .75)); o.data.transform(Matrix.Translation((math.cos(a) * 1.62, math.sin(a) * 1.62, .1)) @ Matrix.Rotation(i, 4, 'Z')); R.append(o)
    for a in (2.35, 3.6, -.45, .8): c = Vector((math.cos(a) * 6.6, math.sin(a) * 6.6 + 1.5, .32)); t = Vector((-math.sin(a), math.cos(a), 0)); R += [ror(c - t * 1.1, c + t * 1.1, .36, .36, '#7a4a28', 12), kule(c + Vector((0, 0, .3)), .5, '#f4f8ff', s=(1.4, .7, .25), seg=9)]
    return slaa(R, 'bal')

def landsby():
    nullstill(); A = [hytte(0, '#a32a38', '#1d6a4c'), hytte(1, '#b8743a', '#2f5fa0'), hytte(2, '#3b6f9e', '#c9223b'), gran('gran0', 6, 9, 1), gran('gran1', 4, 5, 0), storetre(), *gaver(), slede(), pynt(), balet()]
    for o in A: o.hide_render = True
    bakke = kasse((0, 0, -.52), (60, 60, 1), '#ffffff', fas=0)
    for o in A:
        o.hide_render = False; stor = o.name in ('storetre', 'pynt'); bakke.hide_render = o.name.startswith(('gave', 'lokk')); ao([o], 2.6 if stor else 1.1 if o.name.startswith(('hytte', 'gran')) else .6, .95, samples=32); o.hide_render = True
    ut('landsby', A); bpy.ops.wm.save_as_mainfile(filepath='.gen/landsby.blend')

# ---------------------------------------------------------------- lyskart: hvert vindu og hver lykt lyser på snøen
def lyskart():
    bpy.ops.wm.open_mainfile(filepath='.gen/landsby.blend'); s = C.scene; s.cycles.samples = 40; s.cycles.max_bounces = 3; kilder = {o.name: o for o in s.objects if o.type == 'MESH'}
    for o in kilder.values(): o.hide_render = True
    NX, NZ = K['NX'], K['NZ']; V = [(-175 + i * 2, 140 - j * 2, K['h'][j * (NX + 1) + i]) for j in range(NZ + 1) for i in range(NX + 1)]; W = NX + 1
    t = objekt('terreng', V, [(j * W + i, (j + 1) * W + i, (j + 1) * W + i + 1, j * W + i + 1) for j in range(NZ) for i in range(NX)])
    uv = t.data.uv_layers.new(name='uv'); co = np.array([v for v in V]); lp = np.empty(len(t.data.loops), int); t.data.loops.foreach_get('vertex_index', lp); q = co[lp]; uv.data.foreach_set('uv', np.stack([(q[:, 0] + 175) / 460, (q[:, 1] + 160) / 300], 1).ravel())
    hvit = D.materials.new('hvit'); hvit.use_nodes = True; bs = hvit.node_tree.nodes['Principled BSDF']; bs.inputs['Base Color'].default_value = (.8, .8, .8, 1); bs.inputs['Roughness'].default_value = 1; t.data.materials.append(hvit)
    im = D.images.new('lys', 2048, 1336, float_buffer=True); n = hvit.node_tree.nodes.new('ShaderNodeTexImage'); n.image = im; hvit.node_tree.nodes.active = n
    def inst(o, x, y, z, r, k=1): i = D.objects.new('i', o.data); i.location = (x, -z, y); i.rotation_euler.z = r; i.scale = (k,) * 3; s.collection.objects.link(i)
    def lampe(p, e, farge, r=.25): l = D.lights.new('l', 'POINT'); l.energy = e * 4; l.color = farge; l.shadow_soft_size = r; o = D.objects.new('l', l); o.location = p; s.collection.objects.link(o)
    varm = (1, .52, .17)
    for k, (x, y, z, r) in enumerate(K['hytter']):
        inst(kilder[f'hytte{k % 3}'], x, y, z, r); M = Matrix.Translation((x, -z, y)) @ Matrix.Rotation(r, 4, 'Z')
        for p, e in (((-1.28, -2.9, 1.3), 95), ((1.28, -2.9, 1.3), 95), ((0, -3, 1.7), 60), ((3, .1, 1.4), 70), ((-3, .1, 1.4), 70)): lampe(M @ Vector(p), e, varm)
    for x, y, z, k, r in K['steder']: inst(kilder['gran1'], x, y, z, r, k)
    h0 = [h for h in [K['h'][int((-27 + 140) / 2) * W + int(175 / 2)]]][0]; inst(kilder['storetre'], 0, h0 - .2, -27, 0); inst(kilder['pynt'], 0, 0, 0, 0)
    for k in range(18): a = k / 18 * math.tau; lampe((math.cos(a) * 7.6, 27 + math.sin(a) * 7.6, h0 + 1.6), 80, [(1, .25, .25), (1, .7, .2), (.25, .5, 1), (.3, 1, .5)][k % 4])
    for k in range(14): a = (k + .5) / 14 * math.tau; lampe((math.cos(a) * 14.9, math.sin(a) * 14.9, 1.1), 34, varm, .15)
    lampe((K['bal'][0], -K['bal'][1], 1.9), 900, (1, .36, .08), .7)
    for x in range(-24, 176, 8): lampe((x, -(K['LOYPE'] - 7.2), 1.2), 26, [(1, .3, .3), (1, .75, .3), (.35, .55, 1), (.35, 1, .55)][(x // 8) % 4], .15)
    w = s.world; w.use_nodes = True; bg = w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground'); bg.inputs[0].default_value = (.13, .20, .60, 1); bg.inputs[1].default_value = .55
    bpy.ops.object.select_all(action='DESELECT'); t.select_set(True); C.view_layer.objects.active = t; s.render.bake.use_pass_direct = s.render.bake.use_pass_indirect = True; s.render.bake.use_pass_color = False; s.render.bake.margin = 2
    bpy.ops.object.bake(type='DIFFUSE'); px = np.empty(2048 * 1336 * 4, np.float32); im.pixels.foreach_get(px); px = px.reshape(1336, 2048, 4)[::-1, :, :3]
    # Lett støyfjerning, og så gammakoding med rom for sterkt lys (1.0 i bildet = 3.0 i styrke)
    p = np.pad(px, ((1, 1), (1, 1), (0, 0)), 'edge'); px = sum(p[1 + a:1337 + a, 1 + c:2049 + c] * (4 if a == c == 0 else 2 if a * c == 0 else 1) for a in (-1, 0, 1) for c in (-1, 0, 1)) / 16
    print('lys', px.mean((0, 1)), np.percentile(px, [50, 95, 99.5]), flush=True); np.save('.gen/lyskart.npy', np.clip(px / 3, 0, 1) ** (1 / 2.2))
if __name__ == '__main__':
    {'figurer': figurer, 'landsby': landsby, 'lyskart': lyskart}[sys.argv[1]]()
    if sys.argv[1] == 'lyskart':
        import os; from PIL import Image; os.makedirs('modeller/ut', exist_ok=True)
        Image.fromarray((np.load('.gen/lyskart.npy') * 255 + .5).astype(np.uint8)).save('modeller/ut/lyskart.webp', quality=86)
