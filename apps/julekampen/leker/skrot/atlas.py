"""Tegner alle skrotdelene til ett bildeark for mobilen: modeller/ut/skrotdeler.webp og leker/felles/skrot/atlas.js.
Kjøres fra apps/julekampen:  /tmp/bl/bin/python leker/skrot/atlas.py
Mens du modellerer:          … atlas.py ark <a|b> <mappe> [brus,do]   prøveark i mobilstørrelse, stort og skrått (rører ikke atlaset)"""
import sys, os, math, json, traceback
HER = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HER, os.path.join(HER, '..', '..', 'modeller')]
import numpy as np, lag as L
from PIL import Image
from mathutils import Vector as V
bpy, C, D = L.bpy, L.C, L.D
RUTE, MARG, SS, PP = 112, 12, 2, 200
STR = {**{n: (1, 1) for n in 'brus stovsuger foner grot vifte do kjegle lue stjerne spade pizza isopor badeand tonne fjaer hjul tv sekk sete'.split()}, **{n: (1, 2) for n in 'fyrverkeri lovblaser slukker gulrot juletre ballong laken'.split()}, **{n: (1, 3) for n in 'ski strykebrett madrass'.split()}, **{n: (2, 1) for n in 'trampoline akebrett badekar sofa'.split()}}


def stoff():
    """Samme regler som i scene/stoff.js: gull er metall, nesten svart og lakk er blankt, resten er filt og malt tre. Alfa forteller hvor mye punktet lyser."""
    m = D.materials.new('vis'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; a = nt.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'Col'; lenke = nt.links.new; lenke(a.outputs['Color'], b.inputs['Base Color'])
    sep = nt.nodes.new('ShaderNodeSeparateColor'); lenke(a.outputs['Color'], sep.inputs[0]); r, g, bl = sep.outputs
    def M(op, *inn):
        n = nt.nodes.new('ShaderNodeMath'); n.operation = op
        for i, x in enumerate(inn): (setattr(n.inputs[i], 'default_value', x) if isinstance(x, (int, float)) else lenke(x, n.inputs[i]))
        return n.outputs[0]
    og = lambda *x: x[0] if len(x) == 1 else M('MULTIPLY', x[0], og(*x[1:]))
    gull = og(M('GREATER_THAN', M('DIVIDE', g, r), .46), M('LESS_THAN', M('DIVIDE', g, r), .86), M('LESS_THAN', M('DIVIDE', bl, r), .115), M('GREATER_THAN', r, .15), M('GREATER_THAN', a.outputs['Alpha'], .98))
    mork = M('LESS_THAN', M('MAXIMUM', r, M('MAXIMUM', g, bl)), .03); lakk = og(M('LESS_THAN', a.outputs['Alpha'], .98), M('GREATER_THAN', a.outputs['Alpha'], .87))
    lenke(M('MULTIPLY', gull, .72), b.inputs['Metallic']); lenke(M('SUBTRACT', .75, M('ADD', M('MULTIPLY', gull, .42), M('MULTIPLY', M('MAXIMUM', mork, lakk), .53))), b.inputs['Roughness'])
    lenke(a.outputs['Color'], b.inputs['Emission Color']); lenke(M('ADD', M('MULTIPLY', M('SUBTRACT', M('SUBTRACT', 1., a.outputs['Alpha']), M('MULTIPLY', lakk, .05)), 2.0), M('MULTIPLY', gull, .22)), b.inputs['Emission Strength']); return m


def oppsett(obs, prover=32):
    s = C.scene; m = stoff()
    for o in s.objects: o.hide_render = o.type == 'MESH'  # haugen og rampa er også bygd, men skal ikke være med
    for o in obs: o.data.materials.clear(); o.data.materials.append(m); o.hide_render = True
    s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = prover; s.cycles.use_denoising = True; s.cycles.max_bounces = 2; s.render.use_persistent_data = True
    s.view_settings.view_transform = 'Standard'; s.view_settings.look = 'None'; s.view_settings.exposure = 0; s.render.film_transparent = True; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
    w = s.world; w.use_nodes = True; nt = w.node_tree; bg = nt.nodes.get('Background') or nt.nodes.new('ShaderNodeBackground'); bg.inputs[1].default_value = 1  # mykt lys: varmt ovenfra, kjølig nedenfra
    ut_ = nt.nodes.get('World Output') or nt.nodes.new('ShaderNodeOutputWorld'); nt.links.new(bg.outputs[0], ut_.inputs[0])
    tc, sep, rampe = nt.nodes.new('ShaderNodeTexCoord'), nt.nodes.new('ShaderNodeSeparateXYZ'), nt.nodes.new('ShaderNodeValToRGB'); nt.links.new(tc.outputs['Generated'], sep.inputs[0]); mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value = -1; nt.links.new(sep.outputs[2], mr.inputs[0]); nt.links.new(mr.outputs[0], rampe.inputs[0]); nt.links.new(rampe.outputs[0], bg.inputs[0])
    e = rampe.color_ramp.elements; e[0].color = (.30, .30, .42, 1); e[1].color = (.80, .76, .72, 1)
    def sol(p, e, f, vinkel):  # sollys, så alle delene får helt likt lys uansett hvor de ligger i bildet
        l = D.lights.new('l', 'SUN'); l.energy = e; l.color = f; l.angle = math.radians(vinkel); o = D.objects.new('l', l); o.rotation_euler = (-V(p)).to_track_quat('-Z', 'Y').to_euler(); s.collection.objects.link(o)
    sol((-3.6, -5.2, 5.6), 2.5, (1, .90, .76), 14); sol((4.5, -5, .5), .65, (.86, .90, 1), 30); sol((3.2, 4.5, 4.2), 3.4, (.62, .78, 1), 12); sol((-4, 4, 1.5), 1.6, (.7, .8, 1), 18)
    kam = D.objects.new('k', D.cameras.new('k')); s.collection.objects.link(kam); s.camera = kam; kam.data.type = 'ORTHO'


def bilder(obs, ppr, marg, side=0, opp=12, ss=SS):
    """{navn: bilde} med ppr piksler per rute og marg rundt. Alt tegnes i ett stort bilde med god luft mellom delene, så de ikke skygger for hverandre, og klippes ut etterpå."""
    s, kam = C.scene, C.scene.camera; luft = round(ppr * .7); maal = {n: (round(STR[n][0] * ppr + 2 * marg), round(STR[n][1] * ppr + 2 * marg)) for n in obs}
    W, H, pl = pakk({n: (w + luft, h + luft) for n, (w, h) in maal.items()}); a, e = math.radians(side), math.radians(opp); ut = V((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e))); q = (-ut).to_track_quat('-Z', 'Y')
    kam.location = ut * 12; kam.rotation_euler = q.to_euler(); kam.data.ortho_scale = max(W, H) / ppr; hoyre, opp_ = q @ V((1, 0, 0)), q @ V((0, 1, 0))
    for n, o in obs.items(): x, y, _, _ = pl[n]; w, h = maal[n]; o.location = hoyre * ((x + w / 2 - W / 2) / ppr) + opp_ * ((H / 2 - y - h / 2) / ppr); o.hide_render = False
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = W * ss, H * ss, 100; fil = f'/tmp/skrot-{os.getpid()}.png'; s.render.filepath = fil; print('tegner', W * ss, H * ss, flush=True); bpy.ops.render.render(write_still=True); print('tegnet', flush=True)
    for o in obs.values(): o.location = (0, 0, 0); o.hide_render = True
    im = Image.open(fil).convert('RGBA'); im.load(); os.remove(fil); q = np.asarray(im, np.float32) / 255; q = np.dstack([q[..., :3] * q[..., 3:], q[..., 3]])  # ganger inn alfa, så kantene ikke blir mørke når bildet krympes
    if ss > 1: q = q.reshape(H, ss, W, ss, 4).mean((1, 3))
    al = np.maximum(q[..., 3:], 1e-4); stor = Image.fromarray((np.clip(np.dstack([q[..., :3] / al, q[..., 3]]), 0, 1) * 255 + .5).astype(np.uint8), 'RGBA')
    return {n: stor.crop((pl[n][0], pl[n][1], pl[n][0] + w, pl[n][1] + h)) for n, (w, h) in maal.items()}


def bygg(gruppe='ab'):
    L.nullstill(); obs = []
    for g in gruppe:
        try: mod = __import__(f'deler_{g}'); obs += getattr(mod, f'deler_{g}')(L)
        except Exception: traceback.print_exc(); print('hopper over gruppe', g)
    return {o.name[6:]: o for o in obs}


def pakk(maal):
    """Hylle for hylle, høyest først, med den bredden som gir minst areal."""
    beste = None
    for W in range(560, 4000, 8):
        pl, hyller, y = {}, [], 0
        for n, (w, h) in sorted(maal.items(), key=lambda q: (-q[1][1], -q[1][0], q[0])):
            for hy in hyller:  # hver hylle har søyler der flere små kan stå oppå hverandre
                k = next((k for k in hy['s'] if k[2] == w and k[1] + h <= hy['h']), None)
                if k: pl[n] = (k[0], hy['y'] + k[1], w, h); k[1] += h; break
                if hy['x'] + w <= W and h <= hy['h']: pl[n] = (hy['x'], hy['y'], w, h); hy['s'].append([hy['x'], h, w]); hy['x'] += w; break
            else: hyller.append({'y': y, 'h': h, 'x': w, 's': [[0, h, w]]}); pl[n] = (0, y, w, h); y += h
        b = max(x + w for x, _, w, _ in pl.values())
        p = b * y * (1 + .1 * max(0, max(b, y) / min(b, y) - 1.6))  # helst nesten kvadratisk
        if beste is None or p < beste[0]: beste = (p, b, y, pl)
    return beste[1:]


def ark(gruppe, mappe, bare=''):
    os.makedirs(mappe, exist_ok=True)
    if bare: os.environ['SKROT_BARE'] = bare
    obs = bygg(gruppe); obs = {n: o for n, o in obs.items() if n in STR and (not bare or n in bare.split(','))}; oppsett(list(obs.values()), 10); bg = (38, 34, 62, 255)
    def sett(bilder, W, navn):
        x = y = rad = 0; pl = []
        for im in bilder:
            if x + im.width > W: x, y, rad = 0, y + rad, 0
            pl.append((im, x, y)); x += im.width; rad = max(rad, im.height)
        a = Image.new('RGBA', (W, y + rad), bg)
        for im, x, y in pl: a.alpha_composite(im, (x, y))
        a.convert('RGB').save(f'{mappe}/{navn}.png'); print(f'{mappe}/{navn}.png', a.size)
    front = list(bilder(obs, PP, 24, ss=1).values()); sett(front, 1610, 'front'); sett(list(bilder(obs, PP, 50, 38, 20, 1).values()), 2000, 'skraa')
    sett([im.resize((round(im.width * RUTE / PP), round(im.height * RUTE / PP)), Image.LANCZOS) for im in front] + [im.resize((im.width // 4, im.height // 4), Image.LANCZOS) for im in front], 1100, 'mobil')


def atlas():
    obs = bygg(); obs = {n: o for n, o in obs.items() if n in STR}; mangler = [n for n in STR if n not in obs]; oppsett(list(obs.values()), 14)
    W, H, pl = pakk({n: (STR[n][0] * RUTE + 2 * MARG, STR[n][1] * RUTE + 2 * MARG) for n in obs}); a = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    bi = bilder(obs, RUTE, MARG)
    for n, (x, y, w, h) in pl.items():
        im = bi[n]; assert im.size == (w, h); a.paste(im, (x, y)); q = np.asarray(im)[..., 3]
        if max(q[0].max(), q[-1].max(), q[:, 0].max(), q[:, -1].max()) > 40: print('ADVARSEL: går utenfor bildet:', n)
    for kv in (86, 82, 78, 74, 70):
        a.save('modeller/ut/skrotdeler.webp', quality=kv, alpha_quality=90, method=6); kb = os.path.getsize('modeller/ut/skrotdeler.webp') / 1024
        if kb < 330: break
    os.makedirs('leker/felles/skrot', exist_ok=True)
    with open('leker/felles/skrot/atlas.js', 'w') as f: f.write(f"// Laget av leker/skrot/atlas.py. Piksler i /ut/skrotdeler.webp, medregnet {MARG} px marg rundt hver del ({RUTE} px per rute).\nexport default {{ W: {W}, H: {H}, d: {{\n" + ''.join(f'  {n}: {json.dumps(list(pl[n]))},\n' for n in STR if n in pl) + '} };\n')
    print('atlas', W, H, f'{kb:.0f} kB, kvalitet {kv},', len(pl), 'bilder. Mangler:', mangler)


if __name__ == '__main__': ark(*sys.argv[2:]) if sys.argv[1:2] == ['ark'] else atlas()
