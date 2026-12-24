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
# Landsbyen bygges i grupper som skrives til hver sin .gen/landsby-<gruppe>.glb. pakk.mjs slår dem sammen til én fil.
# Alt som skal se ut som filt, ull eller snø lages av overlappende klumper som smeltes til én hud, glattes, får skygge bakt inn og tynnes ut til slutt.
SNO, GULL, MESSING, FLOYEL, TREV = '#f4f8ff', '#ffc93c', '#ffd24a', '#9c1626', '#7a4b2c'
_P = {}
def plass():
    """Plasseringene fra scene/plassering.js, så Blender og nettleseren alltid er enige."""
    if not _P: import subprocess; _P.update(json.loads(subprocess.check_output(['node', '--input-type=module', '-e', "import * as P from './scene/plassering.js'; console.log(JSON.stringify(P))"])))
    return _P
def pol(v, r, y=0): return Vector((math.sin(v) * r, math.cos(v) * r, y))  # som pol() i plassering.js, men i Blender-akser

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
def dreid(P, farge, n=16, p=(0, 0, 0), glod=1, glatt=True):
    """Dreid form: profilen P er [(radius, høyde), ...] nedenfra og opp."""
    V = [(r * math.cos(k / n * math.tau), r * math.sin(k / n * math.tau), z) for r, z in P for k in range(n)]; Fa = [(j * n + k, j * n + (k + 1) % n, (j + 1) * n + (k + 1) % n, (j + 1) * n + k) for j in range(len(P) - 1) for k in range(n)]
    o = objekt('d', V, Fa + [tuple(range(n))[::-1], tuple((len(P) - 1) * n + k for k in range(n))], farge, glod, glatt); o.data.transform(Matrix.Translation(p)); return o
def snor(P, r, farge, n=6, glod=1, lukket=False):
    """Et rør som følger en bane uten skjøter eller vridning. r kan være et tall eller én radius per punkt."""
    P = [Vector(p) for p in P]; N = len(P); R = r if hasattr(r, '__len__') else [r] * N; V = []; s = None
    for i, p in enumerate(P):
        t = ((P[(i + 1) % N] - P[i - 1]) if lukket or 0 < i < N - 1 else (P[1] - P[0]) if i == 0 else (P[-1] - P[-2])).normalized()
        s = (s - t * s.dot(t)).normalized() if s else (Vector((0, 0, 1)) if abs(t.z) < .9 else Vector((1, 0, 0))).cross(t).normalized(); u = t.cross(s); V += [p + (s * math.cos(k / n * math.tau) + u * math.sin(k / n * math.tau)) * R[i] for k in range(n)]
    Fa = [(i * n + k, i * n + (k + 1) % n, ((i + 1) % N) * n + (k + 1) % n, ((i + 1) % N) * n + k) for i in range(N if lukket else N - 1) for k in range(n)]
    return objekt('snor', V, Fa + ([] if lukket else [tuple(range(n))[::-1], tuple((N - 1) * n + k for k in range(n))]), farge, glod)
def stripet(P, r, farger, vri=.9, n=12, per=1):
    """Sukkerstang: stripene er egne remser som snor seg rundt banen P, så kanten mellom fargene er skarp. n må gå opp i antall striper."""
    P = [Vector(p) for p in P]; N = len(P); S = len(farger) * per; b_ = n // S; ut_ = []; ramme = []; s = None; l = 0
    for i in range(N):
        t = ((P[min(N - 1, i + 1)] - P[max(0, i - 1)])).normalized(); s = (s - t * s.dot(t)).normalized() if s else (Vector((0, 1, 0)) if abs(t.y) < .9 else Vector((1, 0, 0))).cross(t).normalized(); l += (P[i] - P[i - 1]).length if i else 0; ramme.append((P[i], s, t.cross(s), l))
    for j in range(S):
        V = [p + (s * math.cos(a) + u * math.sin(a)) * r for p, s, u, l in ramme for a in [(j * b_ + k) / n * math.tau + l * vri for k in range(b_ + 1)]]
        ut_.append(objekt('st', V, [(i * (b_ + 1) + k, i * (b_ + 1) + k + 1, (i + 1) * (b_ + 1) + k + 1, (i + 1) * (b_ + 1) + k) for i in range(N - 1) for k in range(b_)], farger[j % len(farger)]))
    return ut_
def farg(o, f):
    """Ny farge i hvert hjørne: f(punkt, normal, farge) gir (r, g, b) eller (r, g, b, a) i lineære tall."""
    m = o.data; n = len(m.vertices); a = m.color_attributes['Col'].data; c = np.empty(n * 4, np.float32); a.foreach_get('color', c); c = c.reshape(-1, 4)
    for i, v in enumerate(m.vertices): q = f(v.co, v.normal, c[i]); c[i, :len(q)] = q
    a.foreach_set('color', c.ravel()); return o
def klumper(Ms, seg=8, ringer=6):
    """Mange strukne kuler i ett objekt, én for hver matrise."""
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=ringer, radius=1); V = np.array([(*v.co, 1) for v in bm.verts]); Fa = [[v.index for v in f.verts] for f in bm.faces]; bm.free(); n = len(V)
    return objekt('klumper', np.concatenate([(V @ np.array(M).T)[:, :3] for M in Ms]).tolist(), [[i + k * n for i in f] for k in range(len(Ms)) for f in Fa])
def klump(p, s, r=(0, 0, 0)): return Matrix.LocRotScale(Vector(p), __import__('mathutils').Euler(r), Vector(s if hasattr(s, '__len__') else (s, s, s)))
def smelt(obs, voxel, glatting=6, farge=SNO, faktor=.5, stoy=0, oppl=1.4):
    """Smelter overlappende former til én myk hud. stoy gir buler, som i ull og snø."""
    o = slaa(obs if isinstance(obs, list) else [obs], 'hud'); endre(o, ('REMESH', dict(mode='VOXEL', voxel_size=voxel)), ('SMOOTH', dict(factor=faktor, iterations=glatting)))
    if stoy: m = o.data; N = [v.normal.copy() for v in m.vertices]; [setattr(v, 'co', v.co + n * stoy * noise.noise(v.co * oppl)) for v, n in zip(m.vertices, N)]
    o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); return mal(o, farge)
def tynn(o, trekanter):
    n = sum(len(p.vertices) - 2 for p in o.data.polygons)
    if n > trekanter: endre(o, ('DECIMATE', dict(ratio=trekanter / n))); o.data.validate()
    o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); return o
BLA = (.20, .33, .66)  # skyggene i landsbyen er blå, som i snø om natta
def skygge(obs, avstand=1, styrke=.95, samples=32, sky=BLA, gulv=.045):
    """Skygge i krokene for landsbyen. Ingen farge blir mørkere enn gulv, for nesten svart betyr blankt glass i scene/stoff.js."""
    ao(obs, avstand, styrke, sky, samples)
    for o in obs: lysgulv(o, gulv)
    return obs
def lysgulv(o, gulv=.045): return farg(o, lambda p, n, c: c[:3] * max(1, gulv / max(1e-4, c[:3].max())) if c[3] > .98 else c[:3])
def runde(o, fra, opp=0, midt=None, ut_=0):
    """Låner normalene fra den fine utgaven, så få trekanter likevel ser runde og myke ut. opp og ut_ vrir dem litt opp og ut fra stammen."""
    from mathutils.kdtree import KDTree
    t = KDTree(len(fra.data.vertices)); [t.insert(v.co, i) for i, v in enumerate(fra.data.vertices)]; t.balance(); N = []
    for v in o.data.vertices:
        n = sum((fra.data.vertices[i].normal for _, i, _ in t.find_n(v.co, 4)), Vector()) + Vector((0, 0, opp * 4))
        if ut_: n += Vector((v.co.x, v.co.y, 0)).normalized() * ut_ * 4
        N.append(n.normalized())
    o.data.normals_split_custom_set_from_vertices(N); return o
def kopi(o, M=None):
    q = o.copy(); q.data = o.data.copy(); C.scene.collection.objects.link(q)
    if M is not None: q.data.transform(M)
    return q
def skjaer(o, mot, dybde=.02):
    """Fjerner flater som ligger gjemt inni en annen form."""
    from mathutils.bvhtree import BVHTree
    t = BVHTree.FromObject(mot, C.evaluated_depsgraph_get()); bm = bmesh.new(); bm.from_mesh(o.data)
    def inni(p): q, n, _, _ = t.find_nearest(p); return q is not None and (p - q).dot(n) < -dybde
    inne = {v.index for v in bm.verts if inni(v.co)}; bmesh.ops.delete(bm, geom=[f for f in bm.faces if all(v.index in inne for v in f.verts)], context='FACES'); bm.to_mesh(o.data); bm.free(); return o
def snolag(poly, tykk, tetthet=.22, polys=700, stoy=.07):
    """Tykk, myk snø: lukkede klosser smeltes og glattes."""
    o = slaa(poly, 'sno'); endre(o, ('REMESH', dict(mode='VOXEL', voxel_size=tetthet * .5)), ('SMOOTH', dict(factor=.6, iterations=9))); m = o.data; N = [v.normal.copy() for v in m.vertices]
    for v, n in zip(m.vertices, N): v.co += n * (stoy * noise.noise(v.co * 1.5) + tykk * .12)
    endre(o, ('DECIMATE', dict(ratio=min(1, polys / max(1, len(o.data.polygons) * 2)))),); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); return mal(o, SNO)

# ---- Graner. Formen kommer fra granform() i scene/plassering.js, og her males den i hjørnene for lekene som bruker det felles stoffet.
# Landsbyen lager sine egne graner av samme form i verden.js, med snøen lagt på i shaderen.
def granform(**o): import subprocess; return json.loads(subprocess.check_output(['node', '--input-type=module', '-e', f"import {{ granform }} from './scene/plassering.js'; console.log(JSON.stringify(granform({json.dumps(o)})))"]))
def gran(navn, **o):
    d = granform(**o); p = np.array(d['p']).reshape(-1, 3); g = np.array(d['g']).reshape(-1, 4); i = np.array(d['i']).reshape(-1, 3); q = objekt(navn, np.stack([p[:, 0], -p[:, 2], p[:, 1]], 1).tolist(), i.tolist(), '#ffffff'); K_ = np.ones((len(p), 4), np.float32); sn, m, l, st = [np.array(lin(h)) for h in (SNO, '#1f5a44', '#3f8a5a', '#4a3024')]
    glatt = lambda a, b1, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b1 - a), 0, 1))
    for k, (v, (s, L, ao_, w)) in enumerate(zip(p, g)):
        n = .5 + .5 * noise.noise(Vector(v) * 1.1); sno = float(1 - glatt(.68, .92, s * .86 + (1 - L) * .40 + (n - .5) * .5)); c = st if w > .6 else (m + (l - m) * glatt(.1, 1, s) * (.35 + n)) * (1 - sno) + sn * sno; c = c * (np.array((.16, .24, .46)) * (1 - ao_) + ao_); K_[k, :3] = c * max(1, .046 / max(1e-4, c.max()))
    q.data.color_attributes['Col'].data.foreach_set('color', K_.ravel()); return q
def traer(): return [gran('gran0', hoy=5, bred=1.9, lag=6, gren=8, kol=4, ring=3, fro=3), gran('gran1', hoy=5, bred=1.85, lag=5, gren=6, kol=2, ring=2, fro=1, stamme=4)]

# ---- Det store treet midt i landsbyen: showets hjerte. Fot i (0, 0, 0), topp i 17,3 og radius 6,5 nederst, som TRE i plassering.js.
def band(P, b_, farge, tykk=.03, bolge=0):
    """Et silkebånd som følger banen P, med bredden b_ stående på høykant."""
    V = []
    for i, p in enumerate(P): p = Vector(p); V += [p + Vector((0, 0, b_ / 2 + bolge * math.sin(i * 1.7))), p + Vector((0, 0, -b_ / 2 + bolge * math.sin(i * 1.7 + .6)))]
    o = objekt('band', V, [(i * 2, i * 2 + 1, i * 2 + 3, i * 2 + 2) for i in range(len(P) - 1)], farge); endre(o, ('SOLIDIFY', dict(thickness=tykk, offset=0))); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); return o
def storetre():
    R = random.Random(21); r_ = lambda z: 6.5 * max(0, 1 - (z - 1.6) / 15.7) + .15; G, S, spiss = [], [], []; L_ = 12
    for i in range(L_):
        u = i / (L_ - 1); z = 2.55 + 13.6 * u ** .97; L0 = r_(z - .5) * 1.0 + .1; n = max(6, round(17 * (1 - u) ** .7 + 3))
        for k in range(n):
            a = (k + (i % 2) * .5 + R.uniform(-.12, .12)) / n * math.tau; L = L0 * R.uniform(.93, 1.05); M = Matrix.Translation((0, 0, z + R.uniform(-.12, .12))) @ Matrix.Rotation(a, 4, 'Z')
            b_ = min(.34, 2.0 / n * 1.12); g, s = gren(M, L, b_, .40 + .20 * u, .30 - .12 * u, (.24 - .09 * u) * R.uniform(.7, 1.25) if R.random() > .12 else 0, R); G += g; S += s; spiss.append((i, k, a, M @ Vector((L * .93, 0, -(.40 + .20 * u) * L * .92)), M @ Vector((L * .72, 0, .13 * L * .6 - (.4 + .2 * u) * L * .5 + .3))))
    G += [klump((0, 0, z), (.50 * r_(z) + .2, .50 * r_(z) + .2, 1.1)) for z in np.arange(2.3, 15.4, .8)] + [klump((0, 0, z), (.34 * k, .34 * k, .8)) for z, k in ((15.4, 2), (16.2, 1.4), (17, .9))]; S += [klump((0, 0, 16.75), (.42, .42, .3)), klump((0, 0, 17.35), (.22, .22, .35))]
    gr = smelt(klumper(G), .13, 2, '#1c5f45', .5, .10, 1.5); sn = smelt(klumper(S), .125, 6, SNO, .55, .09, .9); farg(gr, gronn('#1c5f45', lambda z: r_(z - .4) + .25))
    st = dreid([(1.25, -.4), (1.0, .3), (.85, 1.2), (.8, 2.8)], '#5a3826', 12); hint = kasse((0, 0, -.52), (60, 60, 1), '#ffffff', fas=0); pynt_ = []
    # Glasskuler ytterst på greinene: gull, dyp rød og perlemor, med noen få blå. Glød 1,12 betyr lakk og glass i stoffet.
    K_ = ['#d21230', '#ffc42e', '#c40f2a', '#fff0d8', '#ffb81e', '#d21230', '#2456b8']
    for i, k, a, p, q in spiss:
        u = i / (L_ - 1)
        if (k * 2 + i) % 3 == 2 or i > 10: continue
        r = (.36 - .13 * u) * R.uniform(.82, 1.12); c = p + Vector((math.cos(a) * .12, math.sin(a) * .12, -r * 1.05)); pynt_ += [kule(c, r, K_[(k * 3 + i * 2) % 7], glod=1.12, seg=8), ror(c + Vector((0, 0, r * .95)), c + Vector((0, 0, r * 1.25)), r * .22, r * .2, MESSING, 5)]
        if (k + i) % 6 == 0: pynt_ += [kule(c + Vector((math.cos(a) * r * .9, math.sin(a) * r * .9, -r * .75)), r * .42, '#ffe6b0', glod=1.12, seg=6)]
    # Gullbånd som snor seg i myke buer fra grein til grein
    B = []
    for j in range(300): v = j / 300; z = 2.3 + 13.2 * v; a = v * math.tau * 6.2; q = abs(math.sin(a * 5 * (1 - v * .5))); rr = r_(z) * (.90 + .13 * q) + .10; B.append((math.cos(a) * rr, math.sin(a) * rr, z - .42 * q * (1 - .5 * v) + .2))  # dukker inn mellom greinene og henger ut i buer
    pynt_.append(snor(B, .085, GULL, 4))
    for i, k, a, p, q in spiss:  # røde fløyelssløyfer og små lekter
        if (k * 5 + i * 3) % 13 == 0 and i < 10:
            s = .95 - .35 * i / 11; X = sloyfe(0, 0, 0, s, '#c01228', 10); [o.data.transform(Matrix.Translation(q + Vector((math.cos(a) * .35, math.sin(a) * .35, .12))) @ Matrix.Rotation(a + math.pi / 2, 4, 'Z') @ Matrix.Rotation(1.15, 4, 'X')) for o in X]; pynt_ += X
    # Pakker rundt foten, med snø på lokket
    for (x, y, s, h, c, d) in ((3.7, -4.5, 1.6, 1.3, '#b51c30', GULL), (-3.5, -4.7, 1.35, 1.5, '#1f56a8', '#fff2dc'), (5.4, -2.7, 1.15, 1.0, '#5b2f94', GULL), (-5.3, -2.9, 1.3, .95, '#176a48', '#fff2dc'), (.8, -5.7, 1.25, .85, '#c86a14', '#fff2dc'), (-1.3, -5.5, .9, 1.15, '#8f1524', GULL), (2.3, -5.9, .75, .7, '#176a48', GULL)):
        r = x * .7; M = Matrix.Translation((x, y, 0)) @ Matrix.Rotation(r, 4, 'Z'); X = [kasse((0, 0, h * .42), (s, s, h * .84), c, fas=.05), kasse((0, 0, h * .9), (s * 1.08, s * 1.08, h * .22), c, fas=.04), kasse((0, 0, h * .51), (s * 1.1, s * .2, h * 1.03), d, fas=0), kasse((0, 0, h * .51), (s * .2, s * 1.1, h * 1.03), d, fas=0), *sloyfe(0, 0, h * 1.02, s * .62, d, 10), klumper([klump((s * .3, s * .28, h * 1.03), (s * .26, s * .24, .07)), klump((-s * .33, s * .25, h * 1.03), (s * .2, s * .26, .06)), klump((s * .3, -s * .33, h * 1.03), (s * .22, s * .17, .05))], 8, 5)]; mal(X[-1], SNO); [o.data.transform(M) for o in X]; pynt_ += X
    fonn = smelt(klumper([klump((math.cos(a) * 5.2, math.sin(a) * 5.0, -.12), (1.5, 1.4, .42 + .16 * math.sin(a * 5))) for a in np.linspace(0, math.tau, 22)[:-1]] + [klump((0, 0, -.1), (4.6, 4.6, .42))], 10, 6), .22, 6, SNO, .55, .08, .7); py = slaa(pynt_, 'pynt_')
    skygge([gr, sn, st, py, fonn], 2.4, .92, 40); D.objects.remove(hint); a, d = tynn(kopi(gr), 11000), tynn(kopi(sn), 11500); skjaer(d, gr, .05); runde(a, gr, .1, ut_=.2); runde(d, sn, .25, ut_=.1); tynn(fonn, 700); o = slaa([a, d, st, py, fonn], 'storetre')
    for q in (gr, sn): D.objects.remove(q)
    return [o, stjerne()]
def stjerne():
    """Toppstjernen: tynne, slepne tagger i gull rundt en lysende kjerne."""
    A = []
    for k in range(5):  # hver tagg er en firesidet pyramide
        a = math.pi / 2 + k * math.tau / 5; r = lambda v, l, d=0: (math.cos(v) * l, d, math.sin(v) * l); t, v, h = r(a, 1.0), r(a - math.pi / 5, .42), r(a + math.pi / 5, .42); A.append(objekt('t', [t, v, (0, -.24, 0), h, (0, .24, 0)], [(0, 2, 1), (0, 3, 2), (0, 1, 4), (0, 4, 3)], '#ffbe3a', 1.5, glatt=False))
    for k in range(5): a = math.pi / 2 + math.pi / 5 + k * math.tau / 5; A.append(ror((math.cos(a) * .3, 0, math.sin(a) * .3), (math.cos(a) * .74, 0, math.sin(a) * .74), .035, .008, MESSING, 5))
    A.append(kule((0, 0, 0), .2, '#ffe6a8', glod=2.3, seg=10)); o = slaa(A, 'stjerne'); farg(o, lambda p, n, c: (*c[:3], min(1, c[3] + .42 * min(1, math.hypot(p.x, p.z) / .8)))); return o
def sloyfe(x, y, z, s, farge, n=16):
    R = []
    for sg in (-1, 1):
        V, Fa = [], []
        for k in range(n + 1):
            t = k / n * math.tau; px = sg * (.05 + .62 * math.sin(t / 2) ** 1.1) * s; pz = .34 * math.sin(t) * s * (1 if t < math.pi else .75) + .16 * s
            for w in (-1, 1): V.append((px, w * .21 * s * (.4 + .6 * math.sin(t / 2)), pz))
        Fa = [(k * 2, k * 2 + 2, k * 2 + 3, k * 2 + 1) for k in range(n)]; o = objekt('s', V, Fa); endre(o, ('SOLIDIFY', dict(thickness=.045 * s, offset=0))); R.append(o)
        V = [(sg * (.1 + .5 * k / 5) * s, (-.12 - .10 * k + w * .13 * (1 + k * .1)) * s, (.08 + .05 * math.sin(k * 1.6)) * s) for k in range(6) for w in (-1, 1)]; o = objekt('h', V, [(k * 2, k * 2 + 2, k * 2 + 3, k * 2 + 1) for k in range(5)]); endre(o, ('SOLIDIFY', dict(thickness=.04 * s, offset=0))); R.append(o)
    R.append(kule((0, 0, .14 * s), .16 * s, farge, s=(1, 1.2, .9)))
    for o in R: mal(o, farge); o.data.transform(Matrix.Translation((x, y, z))); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons))
    return R

# ---- Hytter av laft med tykk snø på taket. Døra vender mot -y (mot kameraet), og mønet går langs y.
def vindu(x, y, z, b_, h, vend, dor, lys_=1, pynt_=0):
    """Vindu med karm, sprosser, gardiner og et varmt rom innenfor. Lyset er sterkest nede på midten, der lampa står."""
    N = 6; V = [((i / N - .5) * b_, 0, (j / N - .5) * h) for j in range(N + 1) for i in range(N + 1)]; g = objekt('glass', V, [(j * (N + 1) + i, j * (N + 1) + i + 1, (j + 1) * (N + 1) + i + 1, (j + 1) * (N + 1) + i) for j in range(N) for i in range(N)], '#ffb84a', 2, glatt=False)
    kant_, midt = np.array(lin('#ff8a2a')), np.array(lin('#ffd992'))
    def lyset(p, n, c): q = math.exp(-((p.x / b_ * 1.9) ** 2 + ((p.z / h + .22) * 1.8) ** 2)); f = kant_ + (midt - kant_) * q; return (*f, 1 - (.20 + .32 * q) * lys_)
    farg(g, lyset); R = [g]; k = '#f1e2c8'
    for s in (-1, 1): R += [kasse((s * (b_ / 2 + .06), -.05, 0), (.14, .16, h + .26), k, fas=.025), kasse((0, -.05, s * (h / 2 + .06)), (b_ + .26, .16, .14), k, fas=.025)]
    R += [kasse((0, -.03, 0), (.055, .06, h), k, fas=0), kasse((0, -.03, h * .1), (b_, .06, .055), k, fas=0), kasse((0, -.13, -h / 2 - .1), (b_ + .42, .3, .08), k, fas=.02)]
    R.append(klumper([klump((q * b_ * .33, -.15, -h / 2 - .02), (b_ * .26, .15, .075 + .03 * (q == 0))) for q in (-1, 0, 1)], 6, 4)); mal(R[-1], SNO)
    for s in (-1, 1):  # gardiner og skodder
        G = [(s * b_ * (.5 - .27 * t * (1 - .45 * (j / 5) ** 2)), -.012 - .02 * (t > .4), (j / 5 - .5) * h) for j in range(6) for t in (0, .5, 1)]; R.append(objekt('gard', G, [f for j in range(5) for i in range(2) for f in [(j * 3 + i, j * 3 + i + 1, j * 3 + i + 4, j * 3 + i + 3)]], '#c9452e', 1.75))
        if dor: R += [kasse((s * (b_ / 2 + .32), -.02, 0), (.34, .08, h + .12), dor, fas=0), kasse((s * (b_ / 2 + .32), -.07, h * .25), (.26, .03, .07), k, fas=0), kasse((s * (b_ / 2 + .32), -.07, -h * .25), (.26, .03, .07), k, fas=0)]
    if pynt_ == 1:  # adventsstake
        R += [kasse(((i - 2) * b_ * .11, -.02, -h * .5 + .05 + (.24 - .07 * abs(i - 2)) * h * .5), (.03, .03, (.24 - .07 * abs(i - 2)) * h), '#7a2a1a', fas=0) for i in range(5)] + [kasse(((i - 2) * b_ * .11, -.03, -h * .5 + .09 + (.24 - .07 * abs(i - 2)) * h), (.055, .03, .09), '#fff0c0', glod=3.8, fas=0) for i in range(5)]
    if pynt_ == 2: R += [objekt('st', [(math.cos(math.pi / 2 + i * math.pi / 5) * (.24 if i % 2 == 0 else .1) * h * .8, -.04, h * .14 + math.sin(math.pi / 2 + i * math.pi / 5) * (.24 if i % 2 == 0 else .1) * h * .8) for i in range(10)] + [(0, -.09, h * .14)], [(i, (i + 1) % 10, 10) for i in range(10)], '#fff0c0', 3.4, glatt=False)]  # papirstjerne
    M = Matrix.Translation((x, y, z)) @ Matrix.Rotation(vend, 4, 'Z'); [o.data.transform(M) for o in R]; return R
def lykt(p, s=1, snodekt=True):
    """Lykt i messing med varmt glass."""
    x, y, z = p; R = [dreid([(.17 * s, 0), (.17 * s, .05 * s), (.13 * s, .07 * s)], MESSING, 6, p), dreid([(.115 * s, .06 * s), (.14 * s, .22 * s), (.115 * s, .38 * s)], '#ffc870', 6, p, 3.1), dreid([(.18 * s, .37 * s), (.17 * s, .42 * s), (.07 * s, .55 * s), (.03 * s, .60 * s)], MESSING, 6, p)]
    R += [ror((x + math.cos(a) * .135 * s, y + math.sin(a) * .135 * s, z + .05 * s), (x + math.cos(a) * .135 * s, y + math.sin(a) * .135 * s, z + .39 * s), .014 * s, .014 * s, MESSING, 4) for a in (.52, 1.57, 2.62, 3.67, 4.71, 5.76)[::2]]
    if snodekt: R.append(klumper([klump((x, y, z + .47 * s), (.17 * s, .17 * s, .075 * s))], 8, 5)); mal(R[-1], SNO)
    return R
def hytte(nr, vegg, dor):
    U = random.Random(nr + 5); R = []; c = np.array(lin(vegg)); tone = lambda: tuple(c * U.uniform(.72, 1.12) * np.array((U.uniform(.95, 1.05), 1, U.uniform(.92, 1.05)))); F_ = -1.98
    for j in range(8):
        z = .24 + j * .29
        for s in (-1, 1):
            R.append(ror((-2.32 + U.uniform(-.07, .07), s * 1.8, z), (2.32 + U.uniform(-.07, .07), s * 1.8, z), .172, .172, tone(), 7)); R.append(ror((s * 2, -2.12 + U.uniform(-.07, .07), z + .145), (s * 2, 2.12 + U.uniform(-.07, .07), z + .145), .172, .172, tone(), 7))
            R.append(ror((s * 2.33, -1.8, z), (s * 2.40, -1.8, z), .165, .14, '#c99a5e', 7)); R.append(ror((s * 2, -2.13, z + .145), (s * 2, -2.20, z + .145), .165, .14, '#c99a5e', 7))  # lyse endeflater, bare der noen ser dem
    for s in (-1, 1):  # gavl av stående bord, og vindskier med krøll i enden
        for k in range(9): x = -1.78 + k * .445; h = 1.62 * (1 - abs(x) / 2.15); R.append(kasse((x, s * 1.78, 2.50 + h / 2), (.425, .13, h), tone(), fas=.02 if s < 0 else 0))
        if s < 0:
          for q in (-1, 1): R += [kasse((q * 1.34, s * 2.24, 3.36), (3.52, .14, .25), '#f1e2c8', r=q * .665, akse='Y', fas=.03), ring((q * 2.70, s * 2.24, 2.22), .11, .055, '#f1e2c8', n=10, k=5)]
          R.append(kasse((0, s * 2.27, 4.42), (.3, .13, .62), '#f1e2c8', fas=.05))
    for s in (-1, 1): R.append(kasse((s * 1.35, 0, 3.32), (3.55, 4.5, .13), '#5b3626', r=s * .665, akse='Y'))
    tak = [klump((s * (.15 + t * 2.55), y, 4.58 - .785 * (.15 + t * 2.55) + .06), (.52, .55, .30 + .07 * noise.noise((s * t * 3, y, nr)))) for s in (-1, 1) for t in np.linspace(0, 1, 6) for y in np.linspace(-2.05, 2.05, 7)]
    tak += [klump((0, y, 4.60 + .06 * math.sin(y * 2 + nr)), (.5, .55, .26)) for y in np.linspace(-2.1, 2.1, 7)] + [klump((s * 2.72, y, 2.42 - .05 * abs(math.sin(y * 1.9 + s + nr))), (.24, .42, .22 + .05 * math.sin(y * 3 + nr))) for s in (-1, 1) for y in np.linspace(-2.05, 2.05, 8)]
    tk = smelt(klumper(tak), .11, 7, SNO, .55, .07, 1.3); R.append(tynn(tk, 950))
    for s in (-1, 1):
        for k in range(8): y = -2.05 + k * .41 + U.uniform(-.1, .1); l = U.uniform(.12, .55); R.append(ror((s * 2.76, y, 2.34), (s * 2.76, y, 2.34 - l), .05, .006, '#cfe6ff', 5))
    for x, q in ((-1.28, 1), (1.28, 2 if nr != 1 else 1)): R += vindu(x, F_ - .05, 1.36, .84, .92, 0, dor, 1, q)
    for s in (-1, 1): R += vindu(s * 2.22, .1, 1.5, .74, .80, s * math.pi / 2, None, .85)
    g = objekt('loft', [(math.cos(a) * .27, -1.93, 3.42 + math.sin(a) * .27) for a in np.linspace(0, math.tau, 13)[:-1]] + [(0, -1.93, 3.38)], [(k, (k + 1) % 12, 12) for k in range(12)], '#ffb554', 1.7, glatt=False); R += [g, ring((0, -1.95, 3.42), .30, .055, '#f1e2c8', n=14, k=5), kasse((0, -1.96, 3.42), (.04, .04, .56), '#f1e2c8', fas=0), kasse((0, -1.96, 3.42), (.56, .04, .04), '#f1e2c8', fas=0)]
    # Dør med bue, krans, trapp og lykter
    R += [kasse((0, F_ + .02, .98), (1.16, .2, 1.96), '#f1e2c8', fas=.03)] + [kasse((-.37 + k * .185, F_ - .07, .96), (.17, .1, 1.74), dor, fas=0) for k in range(5)] + [kasse((0, F_ - .13, z), (.86, .03, .08), '#2e2426' if 0 else MESSING, fas=0) for z in (.42, 1.52)] + [kule((.34, F_ - .17, .92), .055, MESSING, seg=7)]
    R += [ring((0, F_ - .19, 1.26), .25, .088, '#1f6f4a', n=16, k=6, f=lambda a, t: 1 + .28 * math.sin(a * 11 + t * 3))] + [kule((math.cos(a) * .25, F_ - .28, 1.26 + math.sin(a) * .25), .038, '#d81e30', glod=1.12, seg=5) for a in (.4, 1.6, 2.7, 3.8, 5.3)] + sloyfe(0, F_ - .3, .96, .34, '#c01228', 10)
    R += [kasse((0, F_ - .48, .10), (1.7, .85, .2), '#8a6a4c', fas=.04), kasse((0, F_ - .98, .04), (1.3, .5, .12), '#8a6a4c', fas=.04), kasse((0, F_ - .3, 2.12), (1.85, .8, .09), '#5b3626', r=0, fas=.02)]
    hs = smelt(klumper([klump((q * .38, F_ - .3, 2.23), (.42, .46, .15)) for q in (-2, -1, 0, 1, 2)]), .07, 4, SNO, .5, .03, 2); R.append(tynn(hs, 150))
    for s in (-1, 1): R += [ror((s * .86, F_, 2.08), (s * .86, F_ - .62, 1.72), .035, .035, '#5b3626', 5), *lykt((s * .86, F_ - .22, 1.42), .82, False)]
    # Steinpipe
    for k in range(19): a = k * 2.4; z = 3.3 + k * .092; R.append(kasse((1.15 + math.cos(a) * .22, .7 + math.sin(a) * .22, z), (.40, .36, .25), ['#6f6780', '#857b92', '#5c556e'][k % 3], r=a, fas=.05))
    R += [kasse((1.15, .7, 5.06), (.86, .86, .1), '#6f6780', fas=.04)]; ps = smelt(klumper([klump((1.15 + a, .7 + b2, 5.18), (.27, .27, .15)) for a in (-.2, .2) for b2 in (-.2, .2)]), .07, 4, SNO, .5, .02, 2); R.append(tynn(ps, 110))
    # Grunnmur av stein, fonner, vedstabel og det folk har satt fra seg
    st = klumper([klump((math.cos(a) * 2.28, math.sin(a) * 2.0, .02), (.32, .26, .17), (0, 0, a)) for a in np.linspace(0, math.tau, 26)[:-1] if math.sin(a) < .5], 6, 4); R.append(mal(st, '#736b85'))
    for r_, n in ((0, 6), (1, 5), (2, 4)): R += [ror((2.42 + r_ * .02, .75 + (k - n / 2) * .24, .16 + r_ * .21), (3.0, .75 + (k - n / 2) * .24, .16 + r_ * .21), .115, .115, ['#b07c46', '#94653a', '#a06e3c'][(k + r_) % 3], 7) for k in range(n)]
    vs = klumper([klump((2.72, .75 + (k - 1.5) * .3, .72 - .08 * abs(k - 1.5)), (.36, .24, .09)) for k in range(4)], 7, 4); R.append(mal(vs, SNO))
    if nr == 0:  # ski mot veggen og en kjelke
        for i in (0, 1): R.append(snor([(-2.42 - .05 * i, -1.0 + i * .26, .1), (-2.36, -1.0 + i * .26, 1.4), (-2.30, -1.0 + i * .26, 2.0), (-2.40, -1.0 + i * .26, 2.18)], .06, '#c23a2a', 5))
    elif nr == 1: R += [ror((-2.6, -2.5, 0), (-2.6, -2.5, 1.9), .05, .04, '#7a4b2c', 6), *[ror((-2.6, -2.5, 1.62), (-2.6 + math.cos(a) * .28, -2.5 + math.sin(a) * .28, 2.15 + .08 * math.sin(a * 5)), .05, .11, '#d9ac54', 5) for a in np.linspace(0, math.tau, 9)[:-1]], ring((-2.6, -2.5, 1.68), .1, .045, '#c01228', 'Z', 10, 5)]  # julenek
    else: R += [kasse((-2.75, -.9, .33), (.9, .5, .07), '#b8742f', fas=.02), *[snor([(-2.75 + (.45 - .02) * -1, -.9 + s * .2, .05), (-2.4, -.9 + s * .2, .04), (-2.2, -.9 + s * .2, .16), (-2.18, -.9 + s * .2, .36)], .03, '#8d4a26', 5) for s in (-1, 1)]]
    fonn = smelt(klumper([klump((math.cos(a) * 2.85, math.sin(a) * 2.6, -.05), (.85, .72, .30 + .13 * math.sin(a * 5 + nr)), (0, 0, a)) for a in np.linspace(0, math.tau, 24)[:-1] if not -2.05 < ((a + math.pi) % math.tau) - math.pi < -1.1]), .15, 6, SNO, .55, .07, 1.1); R.append(tynn(fonn, 420))
    return slaa(R, f'hytte{nr}')
def hytter():
    A = [hytte(0, '#9a2530', '#1d5f45'), hytte(1, '#a2632f', '#2b5590'), hytte(2, '#2d5f80', '#b01e30')]
    for o in A: o.hide_render = True
    hint = kasse((0, 0, -.52), (60, 60, 1), '#ffffff', fas=0)
    for o in A: o.hide_render = False; skygge([o], 1.1, .95, 40); o.hide_render = True
    D.objects.remove(hint); return A

# ---- Scenerammen: sarg med messingkant, tribuner, buer, master og porten bak. Alle mål kommer fra plassering.js.
def rett(o): bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); return o
def sveip(P, v0, v1, n, farge, glod=1, glatt=False):
    """Fører profilen P, [(radius, høyde), ...], langs en bue rundt midten av isen."""
    hel = abs(v1 - v0) > math.tau - .001; N = n if hel else n + 1; m = len(P); V = [pol(v0 + (v1 - v0) * i / n, r, y) for i in range(N) for r, y in P]
    return rett(objekt('sveip', V, [(i * m + k, i * m + (k + 1) % m, ((i + 1) % N) * m + (k + 1) % m, ((i + 1) % N) * m + k) for i in range(n) for k in range(m)] + ([] if hel else [tuple(range(m)), tuple((N - 1) * m + k for k in range(m))]), farge, glod, glatt))
def granbar(P, r, fro=0, farge='#1d5c43'):
    """Girlander av granbar: et ujevnt rør langs banen."""
    U = random.Random(fro); o = snor(P, [r * (.82 + .36 * (i % 2)) * U.uniform(.85, 1.15) for i in range(len(P))], farge, 6); c = np.array(lin(farge)); return farg(o, lambda p, n, _: tuple(c * (.75 + .65 * max(0, n.z)) * (1 + .25 * noise.noise(p * 3))))
def master(x, y, h, krans):
    P = [(x, y, .25 + (h - .25) * i / 20) for i in range(21)]; R = stripet(P, .16, ['#b3142a', '#f5ead8'], 1.25, 12, 2)
    R += [dreid([(.46, -.2), (.46, .16), (.38, .22), (.30, .34), (.21, .40)], '#6b3d22', 12, (x, y, 0)), *[dreid([(.17, z - .06), (.215, z - .035), (.215, z + .035), (.17, z + .06)], MESSING, 12, (x, y, 0)) for z in (.44, h * .62, h - .12)], dreid([(.12, h - .05), (.20, h + .05), (.10, h + .13)], MESSING, 10, (x, y, 0)), kule((x, y, h + .42), .33, '#c40f2a', glod=1.12, seg=14), dreid([(.09, h + .72), (.07, h + .82), (.02, h + .9)], MESSING, 8, (x, y, 0))]
    if krans:
        z = h * .62; R += [ring((x, y - .22, z), .40, .12, '#1d5c43', n=20, k=6, f=lambda a, t: 1 + .25 * math.sin(a * 13 + t * 3))] + [kule((x + math.cos(a) * .40, y - .33, z + math.sin(a) * .40), .055, '#d81e30', glod=1.12, seg=6) for a in np.linspace(0, math.tau, 8)[:-1]] + sloyfe(x, y - .36, z - .46, .62, '#c01228', 10)
    return R
def port(s):
    x, z_, h = plass()['PORT']; x *= s; y = -z_; hp = h - 1.42; R = [kasse((x, y, .2), (.95, .95, .44), '#5f361e', fas=.05), kasse((x, y, hp / 2 + .2), (.58, .58, hp - .1), '#7a4b2c', fas=.05), kasse((x, y, hp + .08), (.92, .92, .16), '#5f361e', fas=.04), kasse((x, y, hp + .17), (.78, .78, .05), MESSING, fas=.015), kasse((x, y, .46), (.70, .70, .06), MESSING, fas=.015)]
    # Fløyelsfane med gullstjerne og frynser
    B = [(x + (i / 4 - .5) * .46, y - .32 - .03 * math.sin(i * 1.57 + j), hp - .02 - j * .30 - (.16 * (1 - abs(i / 2 - 1)) if j == 5 else 0)) for j in range(6) for i in range(5)]; f = objekt('fane', B, [(j * 5 + i, (j + 1) * 5 + i, (j + 1) * 5 + i + 1, j * 5 + i + 1) for j in range(5) for i in range(4)], FLOYEL); R += [f, kasse((x, y - .33, hp - .02), (.58, .07, .07), MESSING, fas=.015)] + [kule((B[25 + i][0], B[25 + i][1], B[25 + i][2] - .03), .042, MESSING, seg=6) for i in range(5)]
    st = [(math.cos(math.pi / 2 + i * math.pi / 5) * (.17 if i % 2 == 0 else .075), 0, math.sin(math.pi / 2 + i * math.pi / 5) * (.17 if i % 2 == 0 else .075)) for i in range(10)]; R.append(objekt('stj', [(x + a, y - .37, hp - .72 + c) for a, _, c in st] + [(x, y - .43, hp - .72)], [(i, (i + 1) % 10, 10) for i in range(10)], GULL, glatt=False)); R += lykt((x, y, hp + .19), 2.15); return R
def nissefigur():
    """Publikum: en liten filtnisse med lang lue. Rosa er lua og turkis er kappa. De byttes med hver nisses egne farger i verden.js."""
    LUE, KAPPE = (.55, 0, .55), (0, .42, .42); kr = dreid([(.29, 0), (.335, .07), (.32, .24), (.27, .44), (.19, .64)], KAPPE, 10)
    lue = snor([(0, .03, .62), (0, .02, .78), (.01, .02, .94), (.05, .06, 1.10), (.14, .10, 1.21), (.25, .11, 1.22)], [.225, .185, .13, .085, .052, .03], LUE, 8); R = [kr, lue, ring((0, .01, .665), .195, .062, '#f3ead9', 'Z', 10, 4), kule((.29, .11, 1.19), .066, '#f3ead9', seg=5), kule((0, -.275, .575), .072, '#e08a68', seg=6)]
    sk = klumper([klump((0, -.235, .42), (.165, .105, .20)), klump((0, -.285, .30), (.095, .06, .13)), klump((-.085, -.265, .535), (.115, .06, .055), (0, .4, 0)), klump((.085, -.265, .535), (.115, .06, .055), (0, -.4, 0))], 6, 5); R.append(mal(sk, '#efe6da'))
    for s in (-1, 1): R += [snor([(s * .17, -.02, .52), (s * .31, -.08, .43), (s * .33, -.19, .42)], [.085, .08, .06], KAPPE, 5), kule((s * .33, -.23, .43), .078, LUE, seg=5), kule((s * .13, -.20, .02), .11, '#3a2a30', seg=5, s=(1, 1.2, .6))]
    return slaa(R, 'publ')
def ramme():
    Q = plass(); T_ = Q['TRIB']; R = []; U = random.Random(12)
    # Sargen rundt isen: treplanker med messingskinne
    s = sveip([(13.42, -.1), (13.42, .19), (13.47, .25), (13.93, .25), (13.99, .19), (13.99, -.1)], 0, math.tau, 108, '#6b3d22'); c = np.array(lin('#6b3d22')); farg(s, lambda p, n, _: tuple(c * (.82 + .36 * ((int((math.atan2(p.x, p.y) + 7) * 108 / math.tau + .2) // 3) * 7919 % 5) / 4))); R += [s, sveip([(13.455, .245), (13.455, .285), (13.53, .285), (13.53, .245)], 0, math.tau, 108, MESSING), sveip([(13.87, .245), (13.87, .275), (13.93, .275), (13.93, .245)], 0, math.tau, 72, MESSING)]
    # Snøkanten utenfor sargen, lavere foran og med åpning mot stien bak
    kl = []
    for k in range(96):
        v = k / 96 * math.tau; a = abs((v + math.pi) % math.tau - math.pi); trib = T_['v0'] - .06 < a < T_['v1'] + .06; h = (.15 if a < .13 else .30 + .12 * math.sin(k * 1.7) + .06 * math.sin(k * 4.1)) * (.55 if a > 2.2 else 1)
        kl.append(klump(pol(v, 14.42 + .1 * math.sin(k * 2.3), 0), (.62, .50, h), (0, 0, -v)))
        if not trib: kl.append(klump(pol(v + .02, 15.25 + .25 * math.sin(k * 3.1), -.05), (.85, .85, h * .85 + .04), (0, 0, -v)))
    sk = smelt(klumper(kl), .13, 6, SNO, .55, .09, .8); fin = sk; R.append(None)
    for sd in (-1, 1):
        v0, v1 = sd * (T_['v0'] - .035), sd * (T_['v1'] + .035); vm = lambda u, a=0: v0 + (v1 - v0) * u
        for (r0, r1, h, f_) in ((15.18, 16.36, .26, '#8a1a28'), (16.36, 17.62, .78, '#8a1a28')):
            R += [sveip([(r0 + .03, -.2), (r0 + .03, h - .02), (r1, h - .02), (r1, -.2)], v0, v1, 16, '#5f361e'), sveip([(r0 - .05, h - .07), (r0 - .05, h), (r1, h), (r1, h - .07)], v0, v1, 16, '#7a4b2c'), sveip([(r0 - .075, h - .06), (r0 - .075, h - .01), (r0 - .045, h - .01), (r0 - .045, h - .06)], v0, v1, 16, MESSING)]
            n = 17; b2 = abs(v1 - v0) * r0 / n
            for k in range(n): v = vm((k + .5) / n); R.append(kasse((0, 0, 0), (b2 * .95, .05, h - .05), ['#8f1b2b', '#7c1524', '#9a2030'][k * 5 % 3], fas=0)); R[-1].data.transform(Matrix.Translation(pol(v, r0, (h - .1) / 2)) @ Matrix.Rotation(-v, 4, 'Z'))
            R.append(sveip([(r0 + .10, h), (r0 + .10, h + .055), (r0 + .16, h + .08), (r1 - .16, h + .08), (r1 - .10, h + .055), (r1 - .10, h)], vm(.012), vm(.988), 16, FLOYEL, glatt=True))
        # Rygg av bord med bølget kant og snø på toppen
        n = 26; b2 = abs(v1 - v0) * 17.7 / n
        for k in range(n): v = vm((k + .5) / n); h = 1.06 + .10 * math.cos((k + .5) / n * math.tau * 5); R.append(kasse((0, 0, 0), (b2 * .95, .07, h), ['#6b3d22', '#7a4b2c', '#74452a'][k * 7 % 3], fas=0)); R[-1].data.transform(Matrix.Translation(pol(v, 17.72, .3 + h / 2)) @ Matrix.Rotation(-v, 4, 'Z'))
        kl2 = [klump(pol(vm((k + .5) / n), 17.72, .33 + 1.06 + .10 * math.cos((k + .5) / n * math.tau * 5)), (b2 * .72, .13, .075 + .03 * math.sin(k * 2.2)), (0, 0, -vm((k + .5) / n))) for k in range(n)] + [klump(pol(vm(u), r, h), (.28, .30, .10), (0, 0, -vm(u))) for r, h in ((15.75, .33), (16.98, .85)) for u in (-.004, 1.004)]; q = smelt(klumper(kl2), .075, 4, SNO, .5, .03, 2); R.append(tynn(q, 620))
        G = [pol(vm(u), 15.08, .20 - .15 * abs(math.sin(u * math.pi * 5))) for u in np.linspace(0, 1, 46)]; R.append(granbar(G, .085, 5))
        # Buene bak tribunen
        B = Q['BUER']; VB = B['v']
        for i, v in enumerate(VB): p = pol(sd * v, B['r']); R += [dreid([(.20, -.2), (.20, .5), (.13, .62), (.105, .8), (.105, 1.25), (.15, 1.36), (.15, B['hoyde'] + .04)], '#6b3d22', 9, p), dreid([(.155, 1.30), (.17, 1.33), (.155, 1.36)], MESSING, 9, p), kule(p + Vector((0, 0, B['hoyde'] + .22)), .17, GULL, seg=10), dreid([(.14, B['hoyde'] + .33), (.12, B['hoyde'] + .40), (.03, B['hoyde'] + .44)], SNO, 8, p)]
        for i in range(2):
            A = [pol(sd * (VB[i] + (VB[i + 1] - VB[i]) * (.5 - .5 * math.cos(t * math.pi))), B['r'], B['hoyde'] + B['opp'] * math.sin(t * math.pi)) for t in np.linspace(0, 1, 19)]; R += [snor(A, .06, '#7a4b2c', 6), granbar([a + Vector((0, 0, -.02)) for a in A], .105, i + 7)]
        # Lite pyntehjørne mellom tribunen og masta: glasskuler, sukkerstang og en fakkel
        for (v, r, rr, f_) in ((1.175, 14.95, .80, '#c40f2a' if sd < 0 else '#1f4fa8'), (1.255, 14.72, .46, '#ffc42e'), (1.135, 14.62, .33, '#fff0d8')): p = pol(sd * v, r); R += [kule(p + Vector((0, 0, rr * .93)), rr, f_, glod=1.12, seg=22), dreid([(rr * .24, rr * 1.86), (rr * .26, rr * 1.9), (rr * .22, rr * 2.1), (rr * .1, rr * 2.14)], MESSING, 10, p), ring(p + Vector((0, 0, rr * 2.22)), rr * .11, rr * .03, MESSING, n=10, k=5)]
        for v, r, h, rk in ((1.30, 15.35, 2.25, .62), (1.395, 15.2, 1.45, .42)):
            p = pol(sd * v, r); P = [p + Vector((0, 0, z)) for z in np.linspace(-.3, h, 12)] + [p + Vector((-sd * (rk - rk * math.cos(t)), 0, h + rk * math.sin(t))) for t in np.linspace(.25, 3.45, 13)]; R += stripet(P, .19 * rk / .62 + .03, ['#c2152c', '#f7ecd9'], 2.1, 12, 2) + [kule(P[-1], .19 * rk / .62 + .03, '#f7ecd9', seg=9), *sloyfe(p.x, p.y - .24, h * .62, .7 * rk / .62, '#1f6f4a', 10)]
        for i, (x, z, h) in enumerate(Q['MAST']): R += master(sd * x, -z, h, i == 0)
        R += port(sd)
    for v, r, h in Q['FAKLER']: p = pol(v, r); R += [ror(p + Vector((0, 0, -.2)), p + Vector((0, 0, h - .22)), .05, .06, '#6b3d22', 6), dreid([(.06, h - .32), (.15, h - .1), (.17, h - .02), (.12, h - .03), (.05, h - .12)], MESSING, 9, p), dreid([(.13, h - .06), (.05, h + .04)], '#ff7a1e', 8, p, 2.6)]
    for v, r, h in Q['ISLYKTER']:  # islykter: frosset vann rundt et lys, varmt nederst og kaldt øverst
        p = pol(v, r); o = dreid([(.20, .02), (.25, .10), (.28, .34), (.26, .56), (.21, .60), (.17, .46), (.04, .30)], '#7fb4e8', 9, p, 1.6); varm, kald = np.array(lin('#ff7a1c')), np.array(lin('#5f9fe0')); farg(o, lambda q, n, c: (*(varm + (kald - varm) * min(1, max(0, (q.z - .16) / .34)) ** .8), .70 + .12 * min(1, max(0, (q.z - .1) / .5)))); R += [o, dreid([(.06, .26), (.06, .52), (.01, .54)], '#ffd9a0', 6, p, 2)]
    for x, z in Q['STILYKTER']: R += lykt((x, -z, .16), 1.25) + [ror((x, -z, -.2), (x, -z, .2), .06, .06, '#6b3d22', 5)]
    R = [o for o in R if o]; fast = slaa(R, 'fast'); hint = kasse((0, 0, -.55), (90, 90, 1), '#ffffff', fas=0); skygge([fast, fin], 1.1, .95, 40); D.objects.remove(hint); tynn(fin, 3000); o = slaa([fast, fin], 'ramme')
    n = nissefigur(); o.hide_render = True; n.data.transform(Matrix.Translation((60, 60, 0))); hint = kasse((60, 60, -.5), (8, 8, 1), '#ffffff', fas=0); ao([n], .5, .8, (.4, .4, .4), 40); D.objects.remove(hint); n.data.transform(Matrix.Translation((-60, -60, 0))); return [o, n]

# ---- Småting: gaver, slede, pall, bål og sledeløypa
def gaver():
    R = []
    for i, (f, m) in enumerate((('#c81e36', '#f0566a'), ('#2360c0', '#5f97ee'), ('#17774e', '#46b184'), ('#7638b0', '#a874dc'))):
        U = random.Random(i); prikk = []
        for x, z in ((-.35, .42), (1.18, .48), (-.32, 1.95), (1.2, 1.92), (.42, 1.2), (.44, .2), (.46, 2.2)): prikk.append(klumper([klump((x, -1.315, z), (.13, .02, .13))], 9, 4)) if i % 2 else prikk.append(objekt('st', [(x + math.cos(math.pi / 2 + k * math.pi / 5) * (.17 if k % 2 == 0 else .075), -1.315, z + math.sin(math.pi / 2 + k * math.pi / 5) * (.17 if k % 2 == 0 else .075)) for k in range(10)] + [(x, -1.345, z)], [(k, (k + 1) % 10, 10) for k in range(10)]))
        for s in (-1, 1): prikk += [klumper([klump((s * 1.465, y, z), (.02, .14, .14)) for y, z in ((-.6, .6), (.6, 1.1), (-.5, 1.75), (.5, .35))], 8, 4)]
        for o in prikk: mal(o, m)
        boks = objekt('b', [(a * 1.45, c * 1.3, d * 2.5) for a in (-1, 1) for c in (-1, 1) for d in (0, 1)], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]); endre(boks, ('BEVEL', dict(width=.11, segments=3))); mal(boks, f); lokk = objekt('l', [(a * 1.59, c * 1.44, d * .55) for a in (-1, 1) for c in (-1, 1) for d in (0, 1)], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]); endre(lokk, ('BEVEL', dict(width=.12, segments=3))); mal(lokk, f)
        for o in (boks, lokk): o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); endre(o, ('WEIGHTED_NORMAL', dict(keep_sharp=True)))
        R.append(slaa([boks, kasse((-.95, 0, 1.25), (.44, 2.68, 2.52), GULL, fas=.03), kasse((0, 0, 2.42), (2.6, 2.3, .3), '#fff2c0', glod=1.8, fas=0), *prikk], f'gave{i}'))
        R.append(slaa([lokk, kasse((-.95, 0, .28), (.46, 2.97, .59), GULL, fas=.03), kasse((0, 0, .28), (3.27, .46, .59), GULL, fas=.03), *sloyfe(-.95, 0, .56, 1.55, GULL, 10)], f'lokk{i}'))
    return R
def slede():
    R = []; TR = '#8a5a34'
    for s in (-1, 1):
        P = [(-1.05, s * .36, .16), (-.96, s * .36, .08), (-.80, s * .36, .055)] + [(x, s * .36, .05) for x in (-.4, 0, .4)] + [(.62 + math.sin(t) * .42, s * .36, .47 - math.cos(t) * .42) for t in np.linspace(.15, 3.9, 13)]; R += [snor(P, .045, MESSING, 7), kule(P[-1], .065, MESSING, seg=7)] + [ror((x, s * .36, .05), (x * .95, s * .33, .4), .04, .045, TR, 6) for x in (-.7, 0, .55)]
    R += [kasse((-.05, y, .42), (1.75, .2, .07), ['#a81a2e', '#bb2236'][k % 2], fas=.025) for k, y in enumerate((-.33, -.11, .11, .33))] + [kasse((-.93, 0, .8), (.09, .84, .78), '#a81a2e', r=-.2, akse='Y', fas=.05), kasse((-.99, 0, 1.17), (.13, .9, .1), MESSING, r=-.2, akse='Y', fas=.025)]
    st = [(math.cos(math.pi / 2 + i * math.pi / 5) * (.2 if i % 2 == 0 else .085), math.sin(math.pi / 2 + i * math.pi / 5) * (.2 if i % 2 == 0 else .085)) for i in range(10)]; o = objekt('st', [(-.05, a, b2) for a, b2 in st] + [(-.09, 0, 0)], [(i, (i + 1) % 10, 10) for i in range(10)], GULL, glatt=False); o.data.transform(Matrix.Translation((-.99, 0, .82)) @ Matrix.Rotation(-.2, 4, 'Y')); R.append(rett(o))
    R += [kasse((-.55, .05, .7), (.5, .52, .46), '#17774e', fas=.035), kasse((-.55, .05, .7), (.52, .1, .48), GULL, fas=.01), kasse((-.55, .05, .7), (.1, .54, .48), GULL, fas=.01), *sloyfe(-.55, .05, .92, .36, GULL, 10)]; return slaa(R, 'slede')
def pall():
    """Søyla går fra 0 til 1 i høyden og strekkes av spillet, så den har bare loddrette folder. Det som skal beholde høyden sin, ligger i foten og toppen."""
    R = []
    for navn, stoff, bort in (('pallsoyle', FLOYEL, GULL), ('pallsoyle1', '#e8ae2c', '#fff0cf'), ('pallsoyle2', '#9fb0d2', '#f4f8ff'), ('pallsoyle3', '#a8562a', GULL)):
        n = 84; c = np.array(lin(stoff)); V = []; f = lambda a: .5 + .5 * math.cos(a * 14)
        for y, r in ((0, .905), (.33, .875), (.67, .85), (1, .835)): V += [((r + .035 * f(a)) * math.cos(a), (r + .035 * f(a)) * math.sin(a), y) for a in np.linspace(0, math.tau, n + 1)[:-1]]
        o = objekt('s', V, [(j * n + k, j * n + (k + 1) % n, (j + 1) * n + (k + 1) % n, (j + 1) * n + k) for j in range(3) for k in range(n)], stoff); farg(o, lambda p, q, _: tuple(c * (.42 + .72 * f(math.atan2(p.y, p.x))) * (.80 + .25 * p.z))); S = [o]
        for k in range(14):
            a = (k + .5) / 14 * math.tau
            if k % 2 == 0: S.append(snor([(math.cos(a) * (.905 - .07 * y + .012), math.sin(a) * (.905 - .07 * y + .012), y) for y in (0, .5, 1)], .024, bort, 5))
        R.append(lysgulv(slaa(S, navn)))
    T_ = [dreid([(.84, -.16), (.99, -.14), (1.02, -.10), (1.02, -.04), (.98, .0), (.90, .02)], '#6b3d22', 40), ring((0, 0, -.07), 1.025, .032, MESSING, 'Z', 40, 6), ring((0, 0, -.145), .985, .02, MESSING, 'Z', 40, 5)]
    B = []; n = 60  # bølget fløyelskappe med frynser under kanten
    for j, (r, z) in enumerate(((.985, -.13), (.985, -.21), (.975, -.29))): B += [(r * math.cos(a), r * math.sin(a), z - (.075 * abs(math.sin(a * 6)) if j == 2 else 0)) for a in np.linspace(0, math.tau, n + 1)[:-1]]
    kp = objekt('k', B, [(j * n + (k + 1) % n, j * n + k, (j + 1) * n + k, (j + 1) * n + (k + 1) % n) for j in range(2) for k in range(n)], '#7c1220'); endre(kp, ('SOLIDIFY', dict(thickness=.02))); T_ += [mal(kp, '#7c1220'), snor([(.985 * math.cos(a), .985 * math.sin(a), -.30 - .075 * abs(math.sin(a * 6))) for a in np.linspace(0, math.tau, n + 1)[:-1]], .02, GULL, 4, lukket=True)]
    T_ += [kule((1.045 * math.cos(a), 1.045 * math.sin(a), -.07), .042, '#ffd48a', glod=2.3, seg=6) for a in np.linspace(.13, math.tau + .13, 17)[:-1]]
    sn = smelt(klumper([klump((0, 0, .02), (.86, .86, .085))] + [klump((math.cos(a) * .82, math.sin(a) * .82, .015 + .015 * math.sin(a * 3)), (.24, .21, .105 + .02 * math.sin(a * 5)), (0, 0, a)) for a in np.linspace(0, math.tau, 19)[:-1]], 12, 7), .05, 5, SNO, .5, .02, 2.2); m = sn.data
    for v in m.vertices: v.co.z = min(v.co.z, .10 + .035 * max(0, math.hypot(v.co.x, v.co.y) - .55) / .4)  # flat i midten, så figuren står støtt
    T_.append(tynn(sn, 620)); R.append(slaa(T_, 'palltopp'))
    F = [dreid([(1.10, 0), (1.10, .09), (1.05, .12), (.98, .12), (.98, .20), (.94, .23), (.88, .23)], '#6b3d22', 40), ring((0, 0, .115), 1.07, .026, MESSING, 'Z', 40, 5), ring((0, 0, .225), .945, .022, MESSING, 'Z', 40, 5)]; fs = smelt(klumper([klump((math.cos(a) * 1.16, math.sin(a) * 1.16, 0), (.20 + .05 * math.sin(a * 7), .24, .085 + .035 * math.sin(a * 4 + 1)), (0, 0, a)) for a in np.linspace(0, math.tau, 24)[:-1] if math.sin(a * 2.5 + 1) > -.55], 8, 5), .05, 4, SNO, .5, .02, 2); F.append(tynn(fs, 420)); R.append(slaa(F, 'pallfot')); return R
def balet():
    R = []; U = random.Random(6)
    def stokk(p, q, r, f, n=9):
        c = np.array(lin(f)); o = snor([Vector(p).lerp(Vector(q), t) for t in np.linspace(0, 1, 5)], [r * U.uniform(.94, 1.06) for _ in range(5)], f, n); farg(o, lambda v, nn, _: tuple(c * (1 + .55 * noise.noise(Vector((v.x * 5, v.y * 5, v.z * 9))))))
        d = (Vector(q) - Vector(p)).normalized(); return [o] + [ror(e - d * s * .01, e + d * s * .015, r * .92, r * .86, '#c79a62', n) for e, s in ((Vector(p), -1), (Vector(q), 1))] + [ror(e, e + d * s * .022, r * .5, r * .45, '#a3743f', n) for e, s in ((Vector(p), -1), (Vector(q), 1))]
    for i in range(7): a = i * .9 + .2; R += stokk((math.cos(a) * 1.08, math.sin(a) * 1.08, .10), (math.cos(a + .25) * -.14, math.sin(a + .25) * -.14, 1.5 + .12 * math.sin(i * 2)), .17, ['#5a3418', '#6b4022', '#4a2a16'][i % 3])
    for i in range(16): a = i * 2.4; r = .12 + .045 * i; R.append(kule((math.cos(a) * r, math.sin(a) * r, .13), .16, ['#ff5a14', '#ff8a20', '#c02a08'][i % 3], glod=[2.8, 3.4, 2][i % 3], seg=6, s=(1.2, 1, .8)))
    R.append(dreid([(1.45, .0), (1.2, .035), (.6, .05), (.05, .06)], '#3b2a2c', 20)); st = [klump((math.cos(a) * 1.62, math.sin(a) * 1.62, .12), (.36 + .06 * math.sin(i * 3), .31, .25 + .04 * math.sin(i * 5)), (0, 0, a + i)) for i, a in enumerate(np.linspace(0, math.tau, 15)[:-1])]; o = klumper(st, 8, 6)
    for v in o.data.vertices: v.co += Vector((noise.noise(v.co * 3), noise.noise(v.co * 3 + Vector((9, 0, 0))), noise.noise(v.co * 3 + Vector((0, 9, 0))))) * .05
    c = np.array(lin('#747c9c')); farg(mal(o, '#747c9c'), lambda p, n, _: tuple(c * (1 + .5 * noise.noise(p * 2.2)))); R.append(o); ss = smelt(klumper([klump((math.cos(a) * 1.72, math.sin(a) * 1.72, .31 + .04 * math.sin(i * 5)), (.27, .23, .085), (0, 0, a + i)) for i, a in enumerate(np.linspace(0, math.tau, 15)[:-1]) if i % 4 != 1], 8, 5), .06, 4, SNO, .5, .03, 2); R.append(tynn(ss, 420))
    def sittestokk(m, t, a, i):
        c = np.array(lin('#6d4226')); N = 13; o = snor([m + t * x for x in np.linspace(-1.25, 1.25, N)], [.36 * (1 + .05 * math.sin(k * 1.9 + i)) for k in range(N)], '#6d4226', 20); K_ = [v.co.copy() for v in o.data.vertices]
        for v, k in zip(o.data.vertices, K_): v.co = k + v.normal * .035 * noise.noise(Vector((k.dot(t) * 1.1, k.z * 7, (k - m).cross(t).z * 7 + i)))
        farg(o, lambda p, n, _: tuple(c * (1 + .75 * noise.noise(Vector((p.dot(t) * 1.3, p.z * 9, (p - m).cross(t).z * 9 + i)))))); R_ = [o]
        for s_ in (-1, 1): e = m + t * 1.25 * s_; R_ += [ror(e - t * s_ * .05, e + t * s_ * f, r, r * .97, h, 20) for f, r, h in ((.02, .335, '#c79a62'), (.03, .25, '#b0814a'), (.04, .17, '#c79a62'), (.05, .09, '#9a6a38'))]
        topp = [klump(m + t * x + Vector((0, 0, .31 + .02 * math.sin(x * 5))), (.26, .27, .10 + .02 * math.sin(x * 7)), (0, 0, a + math.pi / 2)) for x in np.linspace(-1.1, 1.1, 10) if abs(x - (.0 if i % 2 else .32)) > .36]
        fot = [klump(m + t * x + Vector((math.cos(a) * d, math.sin(a) * d, -.38)), (.42, .46 + .08 * math.sin(x * 4), .20 + .05 * math.sin(x * 3 + i)), (0, 0, a + math.pi / 2)) for x in np.linspace(-1.45, 1.45, 9) for d in (.22, -.24)]
        R_ += [tynn(smelt(klumper(topp, 9, 6), .05, 5, SNO, .5, .02, 2), 340), tynn(smelt(klumper(fot, 9, 6), .07, 6, SNO, .5, .04, 1.5), 460)]
        # Et ullteppe brettet over stokken
        x0 = .0 if i % 2 else .32; V = [m + t * (x0 + u * .34) + Vector((math.cos(a) * r * math.sin(w), math.sin(a) * r * math.sin(w), r * math.cos(w))) for u in np.linspace(-1, 1, 5) for w in np.linspace(-1.5, 1.5, 13) for r in (.415,)]; te = rett(objekt('teppe', V, [(j * 13 + k, (j + 1) * 13 + k, (j + 1) * 13 + k + 1, j * 13 + k + 1) for j in range(4) for k in range(12)], '#ffffff')); f1, f2 = [np.array(lin(h)) for h in [('#a51c30', '#f0e2c6'), ('#1f5f88', '#f0e2c6'), ('#2a6b48', '#e2b13e'), ('#c07a1c', '#f0e2c6')][i]]
        farg(te, lambda p, n, _: tuple(f2 if abs(abs((p - m).dot(t) - x0) - .17) < .09 else f1)); endre(te, ('SOLIDIFY', dict(thickness=.05, offset=0))); te.data.polygons.foreach_set('use_smooth', [True] * len(te.data.polygons)); return R_ + [te]
    for i, a in enumerate((2.35, 3.6, -.45, .8)): R += sittestokk(Vector((math.cos(a) * 6.6, math.sin(a) * 6.6 + 1.5, .34)), Vector((-math.sin(a), math.cos(a), 0)), a, i)
    return slaa(R, 'bal')
def loype():
    """Stolper, vimpler og målport langs sledeløypa. Vimpelen er fire meter lang og ligger langs x."""
    R = [slaa([*stripet([(0, 0, z) for z in np.linspace(-.25, 1.12, 7)], .085, ['#c2152c', '#f7ecd9'], 4.2, 8, 1), dreid([(.10, 1.08), (.12, 1.12), (.10, 1.18)], MESSING, 7), mal(klumper([klump((0, 0, .02), (.30, .30, .13))], 9, 5), SNO)], 'stolpe0')]; mal_ = R[0]
    k = klumper([klump((0, 0, .60), (.17, .17, .10)), klump((0, 0, .02), (.34, .31, .13)), klump((.13, .08, .0), (.30, .26, .11))], 10, 6); mal(k, SNO); R.append(slaa([*stripet([(0, 0, z) for z in np.linspace(-.25, .57, 8)], .105, ['#c2152c', '#f7ecd9'], 3.4, 12, 2), dreid([(.115, .47), (.135, .50), (.115, .53)], MESSING, 12), k], 'stolpe1'))
    T_ = [snor([(x, 0, 1.06 - .30 * (1 - (x / 2 - 1) ** 2)) for x in np.linspace(0, 4, 8)], .018, '#f1e2c8', 4)]
    for i in range(7): x = .32 + i * .56; z = 1.05 - .30 * (1 - (x / 2 - 1) ** 2); f = objekt('v', [(x - .19, .0, z), (x + .19, .0, z), (x, .03, z - .42)], [(0, 1, 2)], ['#b81c30', '#f0e2c6', '#1d6b4a', '#e2a21e'][i % 4]); endre(f, ('SOLIDIFY', dict(thickness=.02))); T_.append(f)
    R.append(slaa(T_, 'vimpel')); M = []
    for s in (-1, 1): y = -(s * 7.75); M += [*stripet([(0, y, z) for z in np.linspace(-.3, 7.2, 24)], .34, ['#c2152c', '#f7ecd9'], .85, 16, 2), dreid([(.75, -.1), (.75, .35), (.6, .45), (.42, .6)], '#6b3d22', 14, (0, y, 0)), *[dreid([(.36, z - .08), (.43, z - .04), (.43, z + .04), (.36, z + .08)], MESSING, 14, (0, y, 0)) for z in (.72, 5.9, 7.15)], kule((0, y, 7.75), .55, '#ffc42e', glod=1.12, seg=16), klumper([klump((0, y, 8.2), (.34, .34, .14)), klump((.2, y, 0), (1.25, 1.2, .34)), klump((-.4, y + .4, 0), (1.1, 1, .28))], 10, 6)]; mal(M[-1], SNO)
    M += [kasse((0, 0, 6.75), (.34, 14.9, 1.5), '#8a1a28', fas=.05), kasse((0, 0, 7.52), (.46, 15.0, .10), MESSING, fas=.03), kasse((0, 0, 5.98), (.46, 15.0, .10), MESSING, fas=.03)]
    for sx in (-1, 1):
        for i in range(30):
            for r in range(2):
                for zz in (6.13, 7.21): y = -7.25 + i * .5; o = objekt('r', [(sx * .178, y, zz), (sx * .178, y + .5, zz), (sx * .178, y + .5, zz + .12), (sx * .178, y, zz + .12)], [(0, 1, 2, 3) if sx > 0 else (3, 2, 1, 0)], ['#2b2230', '#f7ecd9'][(i + r) % 2], glatt=False); o.data.transform(Matrix.Translation((0, 0, r * .12))); M.append(lysgulv(o))
        cu = D.curves.new('t', 'FONT'); cu.body = 'MÅL'; cu.size = 1.05; cu.extrude = .05; cu.bevel_depth = .02; cu.bevel_resolution = 0; cu.resolution_u = 2; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; cu.space_character = 1.25
        try: cu.font = D.fonts.load(__import__('os').path.abspath('node_modules/@fontsource/titan-one/files/titan-one-latin-400-normal.woff'))
        except Exception as e: print('skrift', e)
        tx = D.objects.new('t', cu); C.scene.collection.objects.link(tx); me = D.meshes.new_from_object(tx.evaluated_get(C.evaluated_depsgraph_get())); D.objects.remove(tx); o = D.objects.new('tekst', me); C.scene.collection.objects.link(o); o.data.transform(Matrix.Translation((sx * .2, 0, 6.75)) @ Matrix.Rotation(sx * math.pi / 2, 4, 'Z') @ Matrix.Rotation(math.pi / 2, 4, 'X')); M.append(mal(o, GULL))
    sn = klumper([klump((0, y, 7.60 + .03 * math.sin(y * 2)), (.32, .75, .15 + .04 * math.sin(y * 3))) for y in np.linspace(-6.9, 6.9, 17)], 8, 5); M.append(mal(sn, SNO))
    for i in range(20):
        for k in range(2): y = -7.5 + i * .75; o = objekt('g', [(k * .8, y, .05), (k * .8 + .8, y, .05), (k * .8 + .8, y + .75, .05), (k * .8, y + .75, .05)], [(0, 1, 2, 3)], ['#2b2230', '#e9edf8'][(i + k) % 2], glatt=False); M.append(lysgulv(o))
    R.append(slaa(M, 'malport')); return R
def smaa():
    A = [*gaver(), slede(), *pall(), balet(), *loype()]
    for o in A: o.hide_render = True
    hint = kasse((0, 0, -.52), (60, 60, 1), '#ffffff', fas=0)
    for o in A: o.hide_render = False; hint.hide_render = o.name.startswith(('gave', 'lokk', 'pallsoyle', 'palltopp')); skygge([o], .8 if o.name in ('bal', 'malport') else .55, .9, 40); o.hide_render = True
    D.objects.remove(hint); return A

# ---- Fjellene: støyterreng med spor av erosjon i tre lag bak hverandre, med skog og noen få hus i åsene foran.
# Lyset er bakt i hjørnene: rød er månelys med skygge, grønn er hvor mye snø som ligger, blå er himmellys i krokene. Alfa er laget (1, .8, .6), og .3 er et vindu.
def stoyfelt(fro):
    q = np.random.default_rng(fro); P = q.permutation(512); P = np.concatenate([P, P]); V = q.uniform(-1, 1, 512)
    def f(x, y):
        """Myk støy med de deriverte, som trengs for å la erosjonen følge helningen."""
        xi, yi = np.floor(x).astype(int), np.floor(y).astype(int); u, v = x - xi, y - yi; xi &= 511; yi &= 511; h = lambda i, j: V[P[(P[i & 511] + j) & 511]]
        su, sv, du, dv = u ** 3 * (u * (u * 6 - 15) + 10), v ** 3 * (v * (v * 6 - 15) + 10), 30 * u * u * (u * (u - 2) + 1), 30 * v * v * (v * (v - 2) + 1); a, b1, c, d = h(xi, yi), h(xi + 1, yi), h(xi, yi + 1), h(xi + 1, yi + 1); k1, k2, k3 = b1 - a, c - a, a - b1 - c + d
        return a + k1 * su + k2 * sv + k3 * su * sv, du * (k1 + k3 * sv), dv * (k2 + k3 * su)
    return f
def terreng(f, x, y, okt=8, vekt=1.0, rygg=.0):
    """Støy i flere oktaver der bratte partier får mindre detaljer (erosjon). rygg gir skarpe kammer."""
    s = np.zeros_like(x); dx = np.zeros_like(x); dy = np.zeros_like(x); a = 1.0; t = 0
    for _ in range(okt):
        v, p, q = f(x, y); k = np.sign(v); v, p, q = v * (1 - rygg) + rygg * (1 - 2.4 * np.abs(v)), p * ((1 - rygg) - 2.4 * rygg * k), q * ((1 - rygg) - 2.4 * rygg * k)
        dx += p * a * vekt; dy += q * a * vekt; s += a * v / (1 + dx * dx + dy * dy); t += a; a *= .5; x, y = 1.6 * x - 1.2 * y + 17.3, 1.2 * x + 1.6 * y + 5.1
    return s / t * 2
def fjell():
    CX, CZ = 45, 20; A0, A1 = math.radians(-152), math.radians(112); L_ = np.array((-.86, .50, .28)); L_ /= np.linalg.norm(L_)  # månen lyser inn fra venstre, i three-akser
    glatt = lambda a, b1, x: np.clip((x - a) / (b1 - a), 0, 1) ** 2 * (3 - 2 * np.clip((x - a) / (b1 - a), 0, 1)); ut_ = []; U = random.Random(5); deler = 6
    for lag, (r0, r1, hoy, skala, fro, rg, tri, dal) in enumerate(((158, 246, 21, 58, 3, .25, 11000, .25), (238, 330, 47, 74, 11, .75, 14000, .42), (318, 440, 84, 96, 19, .85, 13000, .46))):
        NA, NR = 1500, 120; th = np.linspace(A0, A1, NA); r = np.linspace(r0, r1, NR); TH, R_ = np.meshgrid(th, r, indexing='ij'); X, Z = CX + np.sin(TH) * R_, CZ - np.cos(TH) * R_; f = stoyfelt(fro); g = stoyfelt(fro + 1); u = (R_ - r0) / (r1 - r0)
        store = g(TH * 3.1 + 7, np.full_like(TH, .5))[0] * .30 + g(TH * 7.3, np.full_like(TH, 3.5))[0] * .16; toppen = .80 + store; toppen *= 1 - dal * np.exp(-((TH + math.radians(9)) / math.radians(12)) ** 2)  # dalen bak det store treet
        t = terreng(f, X / skala, Z / skala, 8, .85, rg); t = (t - np.percentile(t, 2)) / (np.percentile(t, 99.5) - np.percentile(t, 2)); E = glatt(0, .72, u) * (1 - .55 * glatt(.86, 1, u))
        H_ = -5 + (hoy + 5) * toppen * E * (.34 + .74 * np.clip(t, 0, 1.15)) + .5 * terreng(g, X / 9, Z / 9, 3)
        P = np.stack([X, H_, Z], -1); d1, d2 = np.gradient(P, axis=0), np.gradient(P, axis=1); N = np.cross(d2, d1); N /= np.linalg.norm(N, axis=-1, keepdims=True); N *= np.sign(N[..., 1:2])
        lys_ = np.clip(N @ L_, 0, 1); S = np.ones_like(H_)  # skygge fra andre topper: gå mot månen og se om terrenget stikker opp
        dth, dr = th[1] - th[0], r[1] - r[0]; LX, LZ = L_[0] / np.hypot(L_[0], L_[2]), L_[2] / np.hypot(L_[0], L_[2]); stig = L_[1] / np.hypot(L_[0], L_[2])
        for k in range(1, 26):
            d = k * 2.4; x, z = X + LX * d - CX, Z + LZ * d - CZ; i, j = np.clip((np.arctan2(x, -z) - A0) / dth, 0, NA - 1).astype(int), np.clip((np.hypot(x, z) - r0) / dr, 0, NR - 1).astype(int); S = np.minimum(S, 1 - np.clip((H_[i, j] - H_ - stig * d) / 3.5, 0, 1))
        hel = N[..., 1]; snoen = glatt(.42, .74, hel + .13 * f(X / 5, Z / 5)[0] + .06 * f(X / 2.1, Z / 2.1)[0]) if lag else glatt(.3, .6, hel + .1 * f(X / 5, Z / 5)[0]); ku = np.zeros_like(H_)
        for w in (3, 9, 20): ku += (np.roll(H_, w, 0) + np.roll(H_, -w, 0) + H_[:, np.clip(np.arange(NR) + w // 3 + 1, 0, NR - 1)] + H_[:, np.clip(np.arange(NR) - w // 3 - 1, 0, NR - 1)] - 4 * H_) / w
        ao_ = np.clip(.72 - ku * .09, .25, 1); far = np.stack([lys_ * S, snoen, ao_], -1)
        o = objekt(f'l{lag}', np.stack([X, -Z, H_], -1).reshape(-1, 3).tolist(), [(i * NR + j, i * NR + j + 1, (i + 1) * NR + j + 1, (i + 1) * NR + j) for i in range(NA - 1) for j in range(NR - 1)]); endre(o, ('DECIMATE', dict(ratio=tri / (2 * (NA - 1) * (NR - 1)))))
        n = len(o.data.vertices); q = np.empty(n * 3, np.float32); o.data.vertices.foreach_get('co', q); q = q.reshape(-1, 3); a_ = (np.arctan2(q[:, 0] - CX, q[:, 1] + CZ) - A0) / dth; b2 = (np.hypot(q[:, 0] - CX, q[:, 1] + CZ) - r0) / dr
        i, j = np.clip(a_, 0, NA - 1.001), np.clip(b2, 0, NR - 1.001); i0, j0 = i.astype(int), j.astype(int); fi, fj = (i - i0)[:, None], (j - j0)[:, None]; c = (far[i0, j0] * (1 - fi) + far[i0 + 1, j0] * fi) * (1 - fj) + (far[i0, j0 + 1] * (1 - fi) + far[i0 + 1, j0 + 1] * fi) * fj
        mal(o, '#ffffff'); o.data.color_attributes['Col'].data.foreach_set('color', np.concatenate([c, np.full((n, 1), 1 - lag * .2)], 1).astype(np.float32).ravel()); ut_.append(o)
        if lag < 2:  # skog i åsene, tett i belter, og bittesmå hus med lys i
            V, Fa, K_ = [], [], []; antall = 1500 if lag == 0 else 700; pl = 0
            while pl < antall:
                i, j = U.randrange(20, NA - 20), int(NR * (U.uniform(.04, .72) if lag == 0 else U.uniform(.05, .42))); tett = g(np.array([X[i, j] / 26]), np.array([Z[i, j] / 26]))[0][0]
                if tett < U.uniform(-.25, .55) or hel[i, j] < .62: pl += .15; continue
                pl += 1; s = U.uniform(2.6, 5.2) * (1 if lag == 0 else 1.15); p = Vector((X[i, j], -Z[i, j], H_[i, j] - .4)); b0 = len(V); lj = lys_[i, j] * S[i, j]; V += [p + Vector((0, 0, s))] + [p + Vector((math.cos(a) * s * .27, math.sin(a) * s * .27, s * .08)) for a in (0, 1.257, 2.513, 3.77, 5.027)]; Fa += [(b0, b0 + 1 + k, b0 + 1 + (k + 1) % 5) for k in range(5)]
                K_ += [(lj * .8 + .1, .52, .9, 1 - lag * .2)] + [((lj * .6 if 0 < k < 4 else lj * .2), .02, .4, 1 - lag * .2) for k in range(5)]
            o = objekt('skog', V, Fa, '#ffffff'); o.data.color_attributes['Col'].data.foreach_set('color', np.array(K_, np.float32).ravel()); ut_.append(o)
        if lag == 0:
            V, Fa, K_ = [], [], []
            for ang in (-33, -30.5, -29, -19, -17.5, 6, 8, 9.5, 17, 24, 25.5, -62, -48, -80, 40, 52, 70, -100):
                i = int((math.radians(ang) - A0) / dth); j = int(NR * U.uniform(.16, .34)); p = Vector((X[i, j], -Z[i, j], H_[i, j])); mot = (Vector((0, -20, 0)) - Vector((p.x, p.y, 0))).normalized(); sd = Vector((-mot.y, mot.x, 0)); b0 = len(V); w, h, d = 2.2, 1.9, 1.7
                for e, dyp in ((-w, d), (w, d), (w, -d), (-w, -d)): V += [p + sd * e + mot * dyp + Vector((0, 0, -1.2)), p + sd * e + mot * dyp + Vector((0, 0, h))]
                V += [p + mot * d + Vector((0, 0, h + 1.8)), p - mot * d + Vector((0, 0, h + 1.8))]; Fa += [(b0, b0 + 2, b0 + 3, b0 + 1), (b0 + 2, b0 + 4, b0 + 5, b0 + 3), (b0 + 6, b0, b0 + 1, b0 + 7), (b0 + 1, b0 + 3, b0 + 8)]; K_ += [(.1, .02, .5, 1)] * 10
                b0 = len(V); V += [p + sd * e + mot * (d + .3) + Vector((0, 0, h + z)) for e, z in ((-w - .6, -.5), (0, 2.1), (w + .6, -.5))] + [p + sd * e - mot * (d + .3) + Vector((0, 0, h + z)) for e, z in ((-w - .6, -.5), (0, 2.1), (w + .6, -.5))]; Fa += [(b0, b0 + 1, b0 + 4, b0 + 3), (b0 + 1, b0 + 2, b0 + 5, b0 + 4)]; K_ += [(.5, 1, 1, 1)] * 6
                for e in (-1.0, 1.0): b0 = len(V); V += [p + sd * (e + a) + mot * (d + .15) + Vector((0, 0, z)) for a, z in ((-.62, .15), (.62, .15), (.62, 1.4), (-.62, 1.4))]; Fa.append((b0, b0 + 1, b0 + 2, b0 + 3)); K_ += [(1, 1, 1, .3)] * 4
            o = objekt('hus', V, Fa, '#ffffff', glatt=False); o.data.color_attributes['Col'].data.foreach_set('color', np.array(K_, np.float32).ravel()); ut_.append(o)
    hele = slaa(ut_, 'fjell'); A = []  # deles i sektorer, så bare det som er i bildet blir tegnet
    for s in range(deler):
        q = kopi(hele); bm = bmesh.new(); bm.from_mesh(q.data); a0, a1 = A0 + (A1 - A0) * s / deler, A0 + (A1 - A0) * (s + 1) / deler; mid = lambda f: (lambda c: math.atan2(c.x - CX, c.y + CZ))(f.calc_center_median())
        bmesh.ops.delete(bm, geom=[f for f in bm.faces if not (a0 <= mid(f) < a1 or (s == deler - 1 and mid(f) >= a1) or (s == 0 and mid(f) < a0))], context='FACES'); bm.to_mesh(q.data); bm.free(); q.name = q.data.name = f'fjell{s}'; A.append(q)
    D.objects.remove(hele); return A

GRUPPER = {n: globals()[n] for n in ('traer', 'storetre', 'hytter', 'ramme', 'smaa', 'fjell') if n in globals()}
def landsby(kun=None):
    for n, f in GRUPPER.items():
        if kun and n not in kun: continue
        nullstill(); random.seed(4); ut(f'landsby-{n}', f()); bpy.ops.wm.save_as_mainfile(filepath=f'.gen/landsby-{n}.blend')

# ---- Flatene i isen og snøen
def flater(ut='modeller/ut/verden-flater.webp', kval=72):
    """Ett gråbilde med fire felter: sprekker, skøytespor og bobler til isen, og skavler, korn og støy til snøen. verden.js deler det opp igjen."""
    from PIL import Image
    R = np.random.default_rng(11); N = 1024; S = N / 28.0  # punkter per meter på isen
    def tegn(linjer, D):  # avstandsfelt til nærmeste strek: 1 på streken, 0 ved avstand D (i punkter)
        F = np.zeros((N, N), np.float32)
        for P, styrke in linjer:
            P = np.asarray(P, float)
            for (x0, y0), (x1, y1), s in zip(P[:-1], P[1:], styrke):
                a, b = int(max(0, min(x0, x1) - D - 1)), int(min(N, max(x0, x1) + D + 2)); c, d = int(max(0, min(y0, y1) - D - 1)), int(min(N, max(y0, y1) + D + 2))
                if a >= b or c >= d: continue
                X, Y = np.meshgrid(np.arange(a, b), np.arange(c, d)); dx, dy = x1 - x0, y1 - y0; L = dx * dx + dy * dy + 1e-9; t = np.clip(((X - x0) * dx + (Y - y0) * dy) / L, 0, 1)
                q = np.hypot(X - x0 - t * dx, Y - y0 - t * dy); F[c:d, a:b] = np.maximum(F[c:d, a:b], np.clip(1 - q / D, 0, 1) * s)
        return F
    # Sprekker: lange, seige brudd med skarpe knekk og greiner som blir tynnere
    spr = []
    def brudd(x, y, v, lengde, s, dyp=0):
        P = [(x, y)]; st = []; n = int(lengde / 7); bue = R.normal(0, .018)
        for i in range(n):
            v += bue + R.normal(0, .10); 
            if R.random() < .10: v += R.choice([-1, 1]) * R.uniform(.25, .7)
            l = R.uniform(4, 10); x += math.cos(v) * l; y += math.sin(v) * l; P.append((x, y)); st.append(s * (1 - .75 * (i / n) ** 1.6))
            if dyp < 3 and R.random() < (.10 if dyp == 0 else .07): brudd(x, y, v + R.choice([-1, 1]) * R.uniform(.45, 1.1), lengde * (1 - i / n) * R.uniform(.25, .6), st[-1] * .8, dyp + 1)
        spr.append((P, st))
    for a, r, v, l in ((.4, .43, 3.4, 640), (2.2, .44, -1.2, 560), (3.9, .42, .9, 700), (5.2, .45, 2.2, 520), (1.4, .30, 4.1, 380), (3.1, .22, .2, 420), (4.6, .15, 5.5, 300), (.1, .2, 1.9, 340), (5.9, .36, 3.0, 420)):
        brudd(N / 2 + math.cos(a) * r * N, N / 2 + math.sin(a) * r * N, v, l, R.uniform(.8, 1))
    for cx, cy in ((.30, .66), (.71, .36)):  # to steder noen har landet hardt
        for k in range(9): brudd(cx * N, cy * N, k / 9 * 6.283 + R.normal(0, .2), R.uniform(50, 150), .75, 2)
    sprekk = tegn(spr, 11)
    # Skøytespor: store svinger, sløyfer og åttetall
    spor = []
    for k in range(74):
        a = R.uniform(0, 6.283); r = R.uniform(0, .43) * N; x, y, v = N / 2 + math.cos(a) * r, N / 2 + math.sin(a) * r, R.uniform(0, 6.283); kr = R.normal(0, .011); type_ = R.random(); n = int(R.uniform(22, 90)); P = [(x, y)]
        for i in range(n):
            v += kr * (1 if type_ < .6 else math.cos(i / n * 6.283) * 2.4) * (1 + (i / n) * (1.8 if type_ > .85 else 0)); x += math.cos(v) * 9; y += math.sin(v) * 9; P.append((x, y))
        s = R.uniform(.35, 1); spor.append((P, [s * min(1, i / 6, (n - i) / 6) for i in range(n)]))
        if R.random() < .35: o = R.uniform(4, 8); Q = np.array(P); T = np.gradient(Q, axis=0); T /= np.linalg.norm(T, axis=1)[:, None] + 1e-9; spor.append((Q + np.stack([-T[:, 1], T[:, 0]], 1) * o, spor[-1][1]))
    spor = tegn(spor, 6)
    # Jevn, flisbar støy laget i frekvensrommet
    def felt(n, topp, bredde, fro, retn=None, helning=0):
        q = np.random.default_rng(fro); fx = np.fft.fftfreq(n) * n; X, Y = np.meshgrid(fx, fx)
        if retn is not None: c, s, st = math.cos(retn[0]), math.sin(retn[0]), retn[1]; X, Y = X * c + Y * s, (-X * s + Y * c) * st
        k = np.hypot(X, Y) + 1e-6; A = np.exp(-(np.log(k / topp) / bredde) ** 2) if not helning else np.where(k >= topp, k ** -helning, 0) * np.exp(-(k / (n * .42)) ** 4)
        f = np.fft.ifft2(np.fft.fft2(q.normal(size=(n, n))) * A).real; return (f - f.mean()) / f.std()
    def u8(f, lo=None, hi=None): lo, hi = (np.percentile(f, .3), np.percentile(f, 99.7)) if lo is None else (lo, hi); return np.clip((f - lo) / (hi - lo), 0, 1)
    # Bobler i søyler og melkehvite skyer i isen
    B = np.zeros((N, N), np.float32); sky = u8(felt(N, 3, 1, 5, helning=1.7)) ** 2.2
    for k in range(26):
        cx, cy = R.uniform(.08, .92, 2) * N; m = R.integers(5, 26); sp = R.uniform(14, 60)
        for j in range(m):
            x, y, r = cx + R.normal(0, sp), cy + R.normal(0, sp), min(9, abs(R.normal(0, 1)) * 2.6 + 1.2); a, b, c, d = int(max(0, x - r - 2)), int(min(N, x + r + 3)), int(max(0, y - r - 2)), int(min(N, y + r + 3))
            if a >= b or c >= d: continue
            X, Y = np.meshgrid(np.arange(a, b), np.arange(c, d)); q = np.hypot(X - x, Y - y) / r; B[c:d, a:b] = np.maximum(B[c:d, a:b], np.clip((1.12 - q) * r, 0, 1) * (.55 + .45 * np.clip(q, 0, 1) ** 3))
    boble = np.maximum(sky * .42, .5 * (B > .02) + B * .5)
    # Vindskavler: rygger på tvers av vinden med bratt leside, og korn oppå
    M = 512; r1 = felt(M, 9, .55, 21, (1.2, .42)); r2 = felt(M, 20, .5, 22, (1.45, .5)); vr = felt(M, 3, .8, 23); h = np.tanh(r1 * .9 + .5 * vr) * .8 + .32 * np.tanh(r2 * 1.1) + .30 * vr + .05 * felt(M, 90, .5, 24)
    sno = u8(h - .35 * np.abs(r1) ** 1.3)
    fbm = u8(felt(M, 2, 1, 31, helning=1.55)); a = felt(M, 3, 1, 32, helning=1.35); rygg = u8(-np.abs(a) + .15 * felt(M, 2, 1, 33, helning=1.6)); fin = u8(felt(M, 26, .7, 34) + .6 * felt(M, 60, .5, 35))
    A = np.zeros((2048, 2048), np.float32); A[:1024, :1024] = sprekk; A[:1024, 1024:] = spor; A[1024:, :1024] = boble; A[1024:1536, 1024:1536] = sno; A[1024:1536, 1536:] = fbm; A[1536:, 1024:1536] = rygg; A[1536:, 1536:] = fin
    im = Image.fromarray((A * 255 + .5).astype(np.uint8)); im.save(ut, quality=kval, method=6); return im

# ---- Lyset på snøen, bakt med Cycles: vinduer, lykter, pærer, fakler og bål, og blå skygge under trær og hytter
def lyskart(hva=('maane', 'lys')):
    nullstill(); s = C.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = 26; s.cycles.max_bounces = 3; s.render.threads_mode = 'FIXED'; s.render.threads = 3; Q = plass(); kilder = {}
    for g, navn in (('hytter', ('hytte0', 'hytte1', 'hytte2')), ('traer', ('gran0', 'gran1')), ('storetre', ('storetre',)), ('ramme', ('ramme',)), ('smaa', ('bal', 'malport'))):
        with D.libraries.load(f'.gen/landsby-{g}.blend') as (fra, til): til.objects = [n for n in fra.objects if n in navn]
        kilder.update({o.name: o for o in til.objects})
    NX, NZ = K['NX'], K['NZ']; W = NX + 1; V = [(-175 + i * 2, 140 - j * 2, K['h'][j * W + i]) for j in range(NZ + 1) for i in range(W)]; h = lambda x, z: K['h'][int(round((z + 140) / 2)) * W + int(round((x + 175) / 2))]
    t = objekt('terreng', V, [(j * W + i, (j + 1) * W + i, (j + 1) * W + i + 1, j * W + i + 1) for j in range(NZ) for i in range(NX)])
    uv = t.data.uv_layers.new(name='uv'); co = np.array(V); lp = np.empty(len(t.data.loops), int); t.data.loops.foreach_get('vertex_index', lp); q = co[lp]; uv.data.foreach_set('uv', np.stack([(q[:, 0] + 175) / 460, (q[:, 1] + 160) / 300], 1).ravel())
    hvit = D.materials.new('hvit'); hvit.use_nodes = True; bs = hvit.node_tree.nodes['Principled BSDF']; bs.inputs['Base Color'].default_value = (.8, .8, .8, 1); bs.inputs['Roughness'].default_value = 1; t.data.materials.append(hvit)
    im = D.images.new('lys', 2048, 1336, float_buffer=True); n = hvit.node_tree.nodes.new('ShaderNodeTexImage'); n.image = im; hvit.node_tree.nodes.active = n
    def inst(navn, x, y, z, r=0, k=1): i = D.objects.new('i', kilder[navn].data); i.location = (x, -z, y); i.rotation_euler.z = r; i.scale = (k,) * 3; s.collection.objects.link(i)
    def lampe(p, e, farge, r=.2): l = D.lights.new('l', 'POINT'); l.energy = e * 4; l.color = farge; l.shadow_soft_size = r; o = D.objects.new('l', l); o.location = p; s.collection.objects.link(o)
    varm, gul = (1, .50, .16), (1, .60, .24)
    for k, (x, y, z, r) in enumerate(K['hytter']):
        inst(f'hytte{k % 3}', x, y, z, r); M = Matrix.Translation((x, -z, y)) @ Matrix.Rotation(r, 4, 'Z')
        for p, e in (((-1.28, -2.9, 1.3), 95), ((1.28, -2.9, 1.3), 95), ((0, -3, 1.7), 60), ((3, .1, 1.4), 70), ((-3, .1, 1.4), 70), ((0, -3.2, 3.6), 30)): lampe(M @ Vector(p), e, varm)
    for x, y, z, k, r in K['steder']: inst('gran0', x, y, z, r, k)
    for x, z, k, r in Q['bakskog']: inst('gran1', x, h(x, z) - .1, z, r, k)
    h0 = h(0, -27) - .2; inst('storetre', 0, h0, -27); inst('ramme', 0, 0, 0); inst('bal', Q['BAL'][0], 0, Q['BAL'][1]); inst('malport', Q['MAL'], 0, Q['LOYPE'])
    for k in range(18): a = k / 18 * math.tau; lampe((math.cos(a) * 7.7, 27 + math.sin(a) * 7.7, h0 + 1.7), 78, [gul, (1, .32, .16), gul, varm, (.55, .85, .50), gul][k % 6])
    for v, r, _ in Q['ISLYKTER']: lampe(pol(v, r, 1.0), 24, varm, .12)
    for v, r, hh in Q['FAKLER']: lampe(pol(v, r, hh + .3), 95, (1, .42, .11), .15)
    for x, z in Q['STILYKTER']: lampe((x + (.45 if x < 0 else -.45), -z, 1.0), 34, varm); lampe((x - (.45 if x < 0 else -.45), -z, 1.0), 34, varm)
    for sd in (-1, 1):
        x, z, hh = Q['PORT']; [lampe((sd * x + dx, -z + dy, hh - .5), 48, varm) for dx, dy in ((.7, 0), (-.7, 0), (0, .7), (0, -.7))]
        for b in range(2):
            for k in range(5): u = (k + .5) / 5 * math.pi; v = Q['BUER']['v']; lampe(pol(sd * (v[b] + (v[b + 1] - v[b]) * (.5 - .5 * math.cos(u))), Q['BUER']['r'] + .3, Q['BUER']['hoyde'] + Q['BUER']['opp'] * math.sin(u)), 13, gul, .1)
    for k in range(30): v = k / 30 * math.tau; lampe(pol(v, 14.25, .62), 6, gul, .1)
    for a, b, heng, m in Q['lenker']:
        for i in range(m // 3): u = (i + .5) / (m // 3); p = [a[k] + (b[k] - a[k]) * u for k in range(3)]; p[1] -= 4 * u * (1 - u) * heng + .3; lampe((p[0], -p[2], p[1]), 13, gul, .1)
    for i in Q['lystraer']:
        x, z, k, r = Q['steder'][i]
        for j in range(3): a = r + j * 2.1; lampe((x + math.cos(a) * 2.2 * k, -z + math.sin(a) * 2.2 * k, h(x, z) + 1.0), 13, gul, .2)
    lampe((Q['BAL'][0], -Q['BAL'][1], 1.9), 900, (1, .36, .08), .7)
    for x in range(-24, 176, 4): lampe((x, -(Q['LOYPE'] - 8.05), 1.5), 13, gul, .1)
    for k in range(6): lampe((Q['MAL'], -(Q['LOYPE'] - 6.5 + k * 2.6), 5.6), 60, gul, .3)
    w = s.world or D.worlds.new('w'); s.world = w; w.use_nodes = True; bg = w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground'); ut_ = w.node_tree.nodes.get('World Output') or w.node_tree.nodes.new('ShaderNodeOutputWorld'); w.node_tree.links.new(bg.outputs[0], ut_.inputs[0]); bg.inputs[0].default_value = (.13, .20, .60, 1); bg.inputs[1].default_value = .55
    bpy.ops.object.select_all(action='DESELECT'); t.select_set(True); C.view_layer.objects.active = t; s.render.bake.use_pass_direct = s.render.bake.use_pass_indirect = True; s.render.bake.use_pass_color = False; s.render.bake.margin = 2
    def bak(): bpy.ops.object.bake(type='DIFFUSE'); px = np.empty(2048 * 1336 * 4, np.float32); im.pixels.foreach_get(px); return px.reshape(1336, 2048, 4)[::-1, :, :3].copy()
    def mykt(px, n):
        for _ in range(n): p = np.pad(px, ((1, 1), (1, 1), (0, 0)), 'edge'); px = sum(p[1 + a:1337 + a, 1 + c:2049 + c] * (4 if a == c == 0 else 2 if a * c == 0 else 1) for a in (-1, 0, 1) for c in (-1, 0, 1)) / 16
        return px
    # Først månelyset alene: lange skygger etter trær og hus. Så legges skavler og stier på som relieff, lyst på siden mot månen og mørkt på den andre
    if 'maane' in hva:
        lamper = [o for o in s.collection.objects if o.type == 'LIGHT']; [setattr(o, 'hide_render', True) for o in lamper]; bg.inputs[1].default_value = 0; M_ = Vector((-.268, .823, .50)).normalized(); sol = D.lights.new('sol', 'SUN'); sol.energy = math.pi; sol.angle = .05; so = D.objects.new('sol', sol); so.rotation_euler = (-M_).to_track_quat('-Z', 'Y').to_euler(); s.collection.objects.link(so)
        s.cycles.samples = 14; ny_ = s.render.bake.use_pass_indirect; s.render.bake.use_pass_indirect = False; m_ = mykt(bak(), 1)[:, :, 0] / M_.z; s.render.bake.use_pass_indirect = ny_; np.save('.gen/maane.npy', m_); so.hide_render = True; [setattr(o, 'hide_render', False) for o in lamper]; bg.inputs[1].default_value = .55; s.cycles.samples = 26; print('maane', m_.mean(), np.percentile(m_, [5, 50, 95]), flush=True)
    if 'lys' not in hva: return
    px = bak()
    # Lett støyfjerning, og så gammakoding med rom for sterkt lys (1.0 i bildet = 3.0 i styrke)
    px = np.minimum(px, 6)
    px = mykt(px, 3)
    print('lys', px.mean((0, 1)), np.percentile(px, [5, 50, 95, 99.5]), flush=True); np.save('.gen/lyskart.npy', np.clip(px / 3, 0, 1) ** (1 / 2.2))
def relieff(m):
    """Legger skavler, stier og spor på månelyset. H er små høyder i snøen, og helningen mot månen gjør dem lyse eller mørke."""
    Q = plass(); X, Z = np.meshgrid((np.arange(2048) + .5) / 2048 * 460 - 175, (np.arange(1336) + .5) / 1336 * 300 - 140); f = stoyfelt(21); g = stoyfelt(22); H = np.zeros_like(X); u, v = X * .92 + Z * .39, Z * .92 - X * .39  # u går med vinden
    n1 = f(u / 11 + .7 * g(u / 23, v / 13)[0], v / 3.6)[0]; H += .15 * np.sqrt((1 - np.abs(n1)) ** 2 + .02) + .42 * f(X / 15, Z / 10)[0] + .020 * g(u / 2.8, v / 1.1)[0]
    def linje(P, bredde, dybde, kant=.35, tr=0):  # en tråkket sti: grop med myk kant på hver side
        nonlocal H
        P = np.array(P, float)
        for (a, b1) in zip(P[:-1], P[1:]):
            x0, x1 = sorted((a[0], b1[0])); z0, z1 = sorted((a[1], b1[1])); k = (X > x0 - 4) & (X < x1 + 4) & (Z > z0 - 4) & (Z < z1 + 4)
            if not k.any(): continue
            d = b1 - a; t = np.clip(((X[k] - a[0]) * d[0] + (Z[k] - a[1]) * d[1]) / (d @ d), 0, 1); q = np.hypot(X[k] - a[0] - d[0] * t, Z[k] - a[1] - d[1] * t) + .25 * f(X[k] / 1.7, Z[k] / 1.7)[0]
            H[k] = np.minimum(H[k], H[k] * np.clip(q / bredde - .4, 0, 1) - dybde * np.exp(-(q / bredde) ** 2)) + kant * dybde * np.exp(-((q - bredde * 1.55) / (bredde * .45)) ** 2) + (tr * g(X[k] / .55, Z[k] / .55)[0] * np.exp(-(q / bredde / .75) ** 2) if tr else 0)
    def sti(a, b1, sving, n=14, **o): a, b1 = np.array(a, float), np.array(b1, float); d = b1 - a; nn = np.array((-d[1], d[0])) / np.hypot(*d); linje([a + d * t + nn * sving * math.sin(t * math.pi) * (1 + .35 * math.sin(t * 9)) for t in np.linspace(0, 1, n)], **o)
    torg = lambda v, r=16.2: (math.sin(v) * r, -math.cos(v) * r); o1 = dict(bredde=.70, dybde=.17, tr=.07)
    for k, (x, z, r) in enumerate(Q['hytter']):
        dx, dz = math.sin(r), math.cos(r); dor = (x + dx * 3.6, z + dz * 3.6)
        if math.hypot(x, z) < 50 and z < 0: v = math.atan2(dor[0], -dor[1]); v = (1 if v > 0 else -1) * (.36 if abs(v) < .7 else 1.62 if abs(v) > 1.05 else .47); sti(dor, torg(v, 15.6), 2.2 * (-1 if k % 2 else 1), **o1)
        elif z > 50: sti(dor, (x + 3, 81.5), 1.5, **o1)
        elif x < -40: sti(dor, (Q['BAL'][0] + 7 * (1 if x > -70 else -1), Q['BAL'][1] - 4), 2.5, **o1)
    sti((-1.6, -19.8), (-.9, -14.4), .4, bredde=.9, dybde=.15, tr=.06); sti((1.6, -19.8), (.9, -14.4), -.4, bredde=.9, dybde=.15, tr=.06); sti((-14.8, 3), (-61, 17), -5, 26, **o1); sti((9, 15), (20, 60), 5, 26, **o1)
    for a, b1, sv in (((-34, -50), (40, -52), 9), ((-120, -20), (-46, -44), -12), ((40, -8), (120, -60), 14), ((-60, 44), (-6, 76), 6)):  # skispor: to smale striper
        for e in (-.32, .32): sti((a[0] + e, a[1] + e), (b1[0] + e, b1[1] + e), sv, 40, bredde=.20, dybde=.13, kant=.2)
    d = 460 / 2048; gz, gx = np.gradient(H, d); rel = 1 + .86 * (gx * .536 + gz * 1.646); flat = np.clip((np.hypot(X, Z) - 13.6) / 1.5, 0, 1); lo = np.abs(Z - Q['LOYPE']); i_l = 1 - np.clip((lo - 6.8) / 1.5, 0, 1) * 1.; spor = g(X / 26, Z / .42)[0] * .30 + g(X / 40, Z / 1.3)[0] * .34 + f(X / 9, Z / 5)[0] * .30; rel = 1 + ((rel - 1) * (1 - i_l) + spor * i_l) * flat; rel = np.pad(rel, 1, 'edge'); rel = (rel[1:-1, 1:-1] * 4 + rel[:-2, 1:-1] + rel[2:, 1:-1] + rel[1:-1, :-2] + rel[1:-1, 2:]) / 8; return np.clip(m * np.clip(rel, .35, 1.55), 0, 1.6)
def sett_lyskart():
    """Ett bilde med to halvdeler: lampelyset øverst og månelyset nederst. Som gråtoner blir månelyset under halvparten så stort som i en alfakanal."""
    from PIL import Image; a = np.clip(relieff(np.load('.gen/maane.npy')) / 1.35, 0, 1); a = np.where(a <= .0031308, a * 12.92, 1.055 * np.maximum(a, 1e-6) ** (1 / 2.4) - .055)
    b = np.vstack([np.load('.gen/lyskart.npy'), np.repeat(a[:, :, None], 3, 2)]); Image.fromarray((np.clip(b, 0, 1) * 255 + .5).astype(np.uint8)).save('modeller/ut/lyskart.webp', quality=80, method=6)

if __name__ == '__main__':
    if sys.argv[1] == 'landsby': landsby(sys.argv[2:])
    elif sys.argv[1] == 'figurer': figurer()
    elif sys.argv[1] == 'flater': flater()
    elif sys.argv[1] == 'lyskart':  # python modeller/lag.py lyskart [maane] [lys] [sett]
        if sys.argv[2:] != ['sett']: lyskart(sys.argv[2:] or ('maane', 'lys'))
        sett_lyskart()
