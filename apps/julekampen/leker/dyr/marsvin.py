"""Julemarsvinet: det frekke marsvinet som løper inn på TV-en og kidnapper en spiller. Lager bare bilder, ingen glb:
modeller/ut/marsvin.webp (8 x 3 ruter à 480 x 400 px) og marsvin-m.webp (halv størrelse). Rad 0: galopp. Rad 1: galopp med nissesekk. Rad 2: åtte positurer.
Kjøres fra apps/julekampen: DYR_HVA=marsvin DYR_BILDE=<mappe> node leker/benk.mjs modell dyr
Kjøringa stopper med vilje før pakkinga, så modell.glb blir stående urørt. MARS_HVEM=0-3,16 tegner bare noen ruter, MARS_SKALA=.5 tegner mindre."""
import os, math, json, numpy as np
from mathutils import Vector as V, Matrix, noise
Tr, Ro = Matrix.Translation, lambda v, ak: Matrix.Rotation(v, 4, ak)
PX, B_, H_, GRUNN = 172, 480, 400, 376  # punkter per enhet, ruta og grunnlinja
AZ, EL = math.radians(30), math.radians(11)  # kamera: 30 grader framover fra siden, litt ovenfra
RAD = math.radians

def lag(L, G):
    """Alle delene, hver med origo i leddet sitt."""
    Q, lin, tr, bl = G.Q, G.lin, G.trinn, G.bland; n9 = noise.noise; D = {}
    ORA, HVI, BRU, ROSA = lin('#ee8a36'), lin('#fff6e8'), lin('#5e3524'), lin('#f4a99c'); GAP = lin('#8e2434'); LOKK = '#d9742a'
    def slaa(navn, obs): D[navn] = L.slaa(obs, 'mv_' + navn); return D[navn]
    def lodden(o, f, roser, amp=.018, ro=None):
        """Kjemmet pels: rundt hver virvel går tottene utover i en bue, og der to virvler møtes, reiser pelsen seg."""
        m = o.data; N = [v.normal.copy() for v in m.vertices]; F = [(V(c), G.ramme(V(c), V(n) + V((.02, .01, 0))).inverted(), k, tw) for c, n, k, tw in roser]; H = []; a = m.color_attributes.get('Col') or m.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
        for j, (v, n) in enumerate(zip(m.vertices, N)):
            c0 = a.data[j].color; p = v.co.copy(); munn = c0[0] > .2 and c0[1] < .03
            if munn: H.append(None); continue
            d = sorted(((p - c).length, i) for i, (c, *_r) in enumerate(F)); r, i = d[0]; c, Mi, k, tw = F[i]; q = Mi @ p; w = math.atan2(q.y, q.x) / math.tau
            ph = w * k + tw * r + .32 * n9(p * 7); s = 1 - abs(2 * (ph % 1) - 1); la = (r / .16 + .5 * (math.floor(ph) % 2) + .25 * n9(p * 5 + V((9, 0, 0)))) % 1; ph2 = ph * 2 + .3 * n9(p * 13); s2 = 1 - abs(2 * (ph2 % 1) - 1)
            h = tr(.01, .09, r) * ((s ** .7 - .5) * .95 + (la - .5) * .75 + (s2 - .5) * .45 * tr(.12, .3, r))
            if len(d) > 1: h += .8 * math.exp(-((d[1][0] - r) / .05) ** 2)
            v.co = p + n * (h * amp * (ro(p, n) if ro else 1)); H.append(h)
        for j, v in enumerate(m.vertices):
            if H[j] is None: continue
            c = f(v.co, N[j]); g = 1 + .17 * max(-1, min(1, H[j])); a.data[j].color = (*[min(1, x * g) for x in c], 1)
        return o
    def tott(p, ut_, bue, l, r, farge, n=6): p, ut_, bue = V(p), V(ut_).normalized(), V(bue); return G.tur(G.kurv([p - ut_ * l * .25, p + ut_ * l * .35 + bue * l * .06, p + ut_ * l * .72 + bue * l * .30, p + ut_ * l * .95 + bue * l * .68], 3), lambda u: r * (1 - u) ** .75 + .004, farge, n=n, sp=.05)

    # ---------------------------------------------------------------- Kroppen: en potet
    kl = [Q((.02, 0, .47), .425, (1.18, 1.05, .97)), Q((-.36, 0, .48), .415, (1.0, 1.08, 1.0)), Q((.34, 0, .46), .365, (1, 1.05, 1.02))]
    def fk(p, n):
        b = .05 * n9(p * 4.3) + .02 * n9(p * 11); foran, bak = tr(.20, .25, p.x + b), tr(-.32, -.37, p.x + b * 1.2 + .10 * (p.z - .5)); q = bl(bl(BRU, HVI, foran), ORA, bak); return bl(q, HVI, tr(.20, .13, p.z + b * .6))
    kr = G.hud(kl, .017, 9); kt = G.treet(kr); L.mal(kr, '#ffffff')
    lodden(kr, fk, [((-.30, -.42, .60), (-.2, -1, .35), 14, 1.6), ((.16, -.44, .40), (.1, -1, -.1), 14, -1.4), ((-.10, 0, .90), (0, 0, 1), 16, 1.2), ((-.77, 0, .52), (-1, 0, .1), 14, 1.5), ((-.30, .42, .60), (-.2, 1, .35), 14, 1.6), ((.16, .44, .40), (.1, 1, -.1), 14, 1.4), ((.05, 0, .05), (0, 0, -1), 12, 1)], .024)
    T_ = [kr]
    for k in range(26):  # totter som bryter omrisset på rumpa og ryggen
        w, v_ = k * 2.4, .25 + .95 * ((k * .618) % 1); d = V((-math.cos(v_ * .9), math.sin(w) * .75, math.sin(v_) * .9 + .1 * math.cos(w))).normalized(); h = kt.ray_cast(V((-.20, 0, .48)) + d * 2, -d, 4)
        if h[0]: c = fk(h[0], h[1]); T_.append(tott(h[0], h[1] * .55 + V((-.6, 0, .1)), V((-.2, 0, -.5 + .3 * math.sin(k * 3))), .115 + .03 * math.sin(k * 5), .030, '#ffffff')); L.mal(T_[-1], c)
    slaa('kropp', T_); T_ = []
    for k in range(74):  # når den er sint, reiser pelsen seg
        z_ = 1 - .92 * (k + .5) / 74; w = k * 2.39996; d = V((math.cos(w) * (1 - z_ * z_) ** .5 * 1.25 - .10, math.sin(w) * (1 - z_ * z_) ** .5, z_)).normalized(); h = kt.ray_cast(V((-.16, 0, .47)) + d * 2, -d, 4)
        if h[0] and h[0].x < .34: T_.append(tott(h[0], h[1] + V((-.25, 0, .15)), V((-.1, .1 * math.sin(k), .1)), .150 + .035 * math.sin(k * 5), .034, '#ffffff')); L.mal(T_[-1], fk(h[0], h[1]))
    slaa('bust', T_)
    # Reima til sekken: over skulderen og under magen
    slaa('reim', [G.baand(kt, [V((.10 + .10 * math.cos(w), math.sin(w) * .5, .48 + math.cos(w) * .5)) for w in [k / 40 * math.tau for k in range(41)]], .040, '#7a4a2a', midt=(.10, 0, .48), n=4, loft=.030)])

    # ---------------------------------------------------------------- Beina: bitte små, med rosa poter
    def bein(navn, farge, h=.28, r=.080, laar=(.125, .11, .125), pote=.092):
        f = lambda p, n: bl(farge, ROSA, tr(-h + .135, -h + .105, p.z + .015 * n9(p * 20))); b = G.bein(h, r, laar, pote, f, polys=5000); t = []
        for k in range(3): y = (k - 1) * pote * .60; t.append(Q((pote * 1.42 - abs(k - 1) * .016, y, -h + pote * .36), pote * .34, (1.25, .95, .95), seg=10, farge='#f4a99c')); t.append(Q((pote * 1.80 - abs(k - 1) * .016, y, -h + pote * .34), pote * .13, (1.7, .8, .8), seg=8, farge='#6a3a30'))
        slaa(navn, [b] + t)
    bein('fram', HVI); bein('bak', ORA)
    # En pote som griper over en kant: brukes når den titter fram
    p_ = G.pels(G.hud([Q((0, 0, .02), .105, (1, 1.15, .85)), Q((-.10, 0, -.06), .085)] + [Q((.075, (k - 1.5) * .056, -.005), .040, (1.25, 1, .95)) for k in range(4)] + [Q((.118, (k - 1.5) * .060, -.050), .036, (.95, 1, 1.35)) for k in range(4)], .012, 4), lambda p, n: ROSA); slaa('pote', [p_] + [Q((.140, (k - 1.5) * .060, -.100), .014, (.8, .9, 1.7), seg=8, farge='#6a3a30') for k in range(4)])

    # ---------------------------------------------------------------- Hodet: stort og butt, med hvit bless, oransje på den ene siden og brunt på den andre
    OY = (.178, .275, .122)
    def fh(p, n):
        b = .022 * n9(p * 8) + .010 * n9(p * 19); bless = tr(.115 + .10 * max(0, .30 - p.z) / .30 * tr(.2, .4, p.x), .075 + .10 * max(0, .30 - p.z) / .30 * tr(.2, .4, p.x), abs(p.y - .015) + b); snute = tr(.40, .47, p.x + b * .8 + .25 * max(0, .10 - p.z)); hake = tr(.02, -.05, p.z + b); return bl(ORA if p.y < .02 else BRU, HVI, max(bless * tr(-.05, .05, p.x), snute, hake))
    def hodeskinn(kinn):
        k, sint = int(kinn == 1), kinn == 2; kl = [Q((0, 0, 0), .22), Q((.10, 0, .20), .36, (1.02, 1.12, .96)), Q((.36, 0, .10), .215, (1.05, 1.15 - .05 * k, .92)), Q((.30, 0, .22), .22, (1.1, 1, .9))] + [Q((.20 + .02 * k, s * (.20 + .075 * k), .06 - .015 * k), .205 + .040 * k) for s in (1, -1)] + ([Q((.27, s * .27, .005), .205, (1, .95, .95)) for s in (1, -1)] if k else [])
        zf, cx, A = .078 if sint else .030, .26, 1.36; ho, tre, kj, K, sm, mu = G.hode(kl, 60000, fh, cx=cx, zf=zf, loft=-.055 if sint else .115 - .075 * k, p=2.1, dyp=.105, A=A - .86 * k, vox=.0165, glatt=9, buler=0, kjevef=lambda p, n: HVI, leppe=.014, skjev=0 if sint else -.020)
        def ro(p, n):
            m = 1 - tr(.19, .13, abs(p.z - OY[1])) * tr(-.12, .0, p.x) if p.x > -.12 else 1; q = tr(.035, .11, abs(p.z - mu['zm'](math.atan2(p.y, p.x - cx)))) if p.x > .0 else 1; return m * q * (1 - .85 * tr(.22, .38, p.x))
        lodden(ho, fh, [((.02, -.06, .55), (.0, 0, 1), 12, 2.2), ((.12, -.395 - .03 * k, .06), (.1, -1, 0), 12, 1.6), ((.12, .395 + .03 * k, .06), (.1, 1, 0), 12, -1.6), ((-.25, 0, .15), (-1, 0, .1), 12, 1.4), ((.59, 0, .10), (1, 0, 0), 14, .6)], .022, ro)
        return ho, tre, kj, K, sm, mu
    for navn, kinn in (('hode', 0), ('hode_t', 1), ('hode_s', 2)):
        ho, tre, kj, K, sm, mu = hodeskinn(kinn); kx = mu['cx'] + mu['R0']; E = [ho, sm]
        # Masken: et svart bånd rundt hodet, brei rundt øynene og smal over nesa
        ny = lambda w: 1.0 if w > 0 else -1.0; vk = [RAD(lerp_) for lerp_ in np.linspace(-150, 150, 61)]; bre = lambda w: .062 + .098 * math.exp(-((abs(w) - .72) / .42) ** 2) - .018 * math.exp(-(w / .16) ** 2)
        P = [V((.10 + .5 * math.cos(w), .5 * math.sin(w), OY[1] + .012 * math.cos(2 * w) + .02 * tr(1.2, 2.2, abs(w)))) for w in vk]; ma = G.baand(tre, P, lambda u: bre(lerp2(vk[0], vk[-1], u)), '#322b3d', midt=(.10, 0, OY[1]), n=10, loft=.016); E.append(ma)
        # Nese, værhår og kinn
        nx = tre.ray_cast(V((2, 0, .185)), V((-1, 0, 0)), 4)[0].x; E += [Q((nx + .006, 0, .190), .055, (.62, 1.35, .82), farge='#e77f8b', seg=16, glod=1.08), G.kappe(G.ramme((nx + .036, -.022, .214), (.8, -.2, .6)) @ Matrix.Diagonal((1.5, .8, .4, 1)), .014, 0, 1.5, 10, 2, '#ffffff', 1.35)] + [Q((nx + .024, s * .034, .180), .012, (.6, 1.2, .8), farge='#8e3b48', seg=8) for s in (1, -1)]
        E.append(G.tur([(nx + .012, 0, .150), (kx + .010, 0, .095), (kx + .006, 0, mu['zf'] + .010)], .010, '#3a1620', n=4))
        for s in (1, -1):
            h = tre.ray_cast(V((.38, s * 2, .13)), V((0, -s, 0)), 4)[0]
            for dz, l_ in ((.045, .27), (.0, .30), (-.04, .25)): E.append(G.blad([h + V((0, 0, dz)), h + V((-.02, s * l_ * .5, dz * 2.0 + .018)), h + V((-.09, s * l_, dz * 3.4))], lambda u: .0085 * (1 - .75 * u), lambda u: .0085 * (1 - .75 * u), '#fff3df', n=4))
            E.append(G.lapp(tre, (.33, s * .30, .085), (.6, s, .05), .056, .043, '#f0705f', n=12, ringer=(.6, 1), loft=.012))
        # To svære fortenner som alltid synes
        for y in (-.050, .050):
            t = L.endre(L.kasse((kx - .016, y, mu['zf'] - .080), (.046, .094, .205), '#fffcee', fas=0), ('BEVEL', dict(width=.022, segments=3))); t.data.polygons.foreach_set('use_smooth', [True] * len(t.data.polygons)); G.snu(t, Tr((kx, y, 0)) @ Ro(-.10 * (1 if y > 0 else -1), 'X') @ Ro(.10, 'Y') @ Tr((-kx, -y, 0))); E.append(t)
        # Bustete totter i panna, på kinnene og i nakken
        for k in range(15):
            w = RAD(-150 + k * 21.5); d = V((math.cos(w), math.sin(w), .72 + .12 * math.sin(k * 2.1))).normalized(); h = tre.ray_cast(V((.04, 0, .22)) + d * 2, -d, 4)
            if h[0]: E.append(tott(h[0], V((d.x * .8, d.y * .8, .62)), V((-.35 + .5 * math.sin(k * 1.7), .8 * math.cos(k * 2.3), -.25)), .155 + .045 * math.sin(k * 2.9), .036, '#ffffff')); L.mal(E[-1], fh(h[0], h[1]))
        for s in (1, -1):
            for k in range(6):
                h = tre.ray_cast(V((-.02 + .035 * k, s * 2, .22 - .055 * k)), V((0, -s, 0)), 4)
                if h[0]: E.append(tott(h[0], V((-.75, s * .75, -.05 - .07 * k)), V((-.3, 0, -.5)), .120 + .02 * math.sin(k * 4), .034, '#ffffff')); L.mal(E[-1], fh(h[0], h[1]))
        slaa(navn, E); D[navn + '_K'] = K.copy(); slaa('kjeve' + navn[4:], kj)
        # Sint: ei rad tenner i underkjeven og hjørnetenner oppe
        if not kinn: tre0 = tre
        if kinn == 2:
            te = []
            for k in range(-4, 5):
                if abs(k) >= 1: a = k * .20; r = mu['R0'] * .86; te.append(L.endre(L.kasse((mu['cx'] + math.cos(a) * r - K.x, math.sin(a) * r * 1.02 - K.y, mu['zm'](a) - K.z + .032), (.040, .046, .070), '#fffcee', fas=0), ('BEVEL', dict(width=.012, segments=2))))
            for t in te: t.data.polygons.foreach_set('use_smooth', [True] * len(t.data.polygons))
            slaa('undertenner', te); te = []
            for k in (-4, -3, -2, 2, 3, 4): a = k * .20; r = mu['R0'] * .90; te.append(L.endre(L.kasse((mu['cx'] + math.cos(a) * r, math.sin(a) * r * 1.02, mu['zm'](a) - .035), (.040, .050, .085), '#fffcee', fas=0), ('BEVEL', dict(width=.012, segments=2))))
            for t in te: t.data.polygons.foreach_set('use_smooth', [True] * len(t.data.polygons))
            slaa('overtenner', te)
    # Øynene: samme øye, flere humør
    y, z, R = OY; ut_, dyp, hoy = .50, .34, 1.12
    def oyne(navn, l1, l2, skj, se, pup=(.42, .42), ir_=(.30, .74)):
        E = []
        for s, l in ((1, l1), (-1, l2)): a, lo, c = G.oye(tre0, s, y, z, R, '#8a4a22', LOKK, lokk=l, skjev=skj, se=se, ut_=ut_, dyp=dyp, hoy=hoy, pup=pup, ir_=ir_); E += a
        slaa('oyne_' + navn, E)
    oyne('frekk', .40, .30, -.62, (-.10, .02)); oyne('stor', 0, 0, 0, (.0, .02), (.34, .34), (.24, .62)); oyne('sint', .46, .42, -1.10, (-.04, .0), (.30, .30), (.22, .56)); oyne('mett', .50, .46, .0, (-.04, .02))
    lukk, glad, svim = [], [], []
    for s in (1, -1):
        a, lo, c = G.oye(tre0, s, y, z, R, '#8a4a22', LOKK, ut_=ut_, dyp=dyp, hoy=hoy); lukk += lo; [L.D.objects.remove(o) for o in a]; d = V((1, s * ut_, .10)).normalized(); M = G.ramme(c, d) @ Matrix.Diagonal((1, hoy, 1, 1)); M3 = M.to_3x3(); rl = 1.17
        glad += [G.kappe(M, R * rl, 0, 1.70, 28, 6, LOKK), G.tur([c + (M3 @ (V((math.sin(w) * .88, -.28 + .52 * math.cos(w), 0)) + V((0, 0, 1)) * max(0, (rl + .015) ** 2 - (math.sin(w) * .88) ** 2 - (-.28 + .52 * math.cos(w)) ** 2) ** .5)) * R for w in np.linspace(-1.35, 1.35, 13)], R * .13, '#2c1826', n=5)]
        svim += [G.kappe(M, R, 0, 1.70, 28, 6, '#fffaf0', 1.05), G.tur([c + (M3 @ V((math.sin(q) * math.cos(t), math.sin(q) * math.sin(t), math.cos(q)))) * R * 1.02 for t, q in [(s * u * 2.6 * math.tau, .04 + 1.02 * u) for u in np.linspace(0, 1, 60)]], R * .075, '#5b2a7a', n=4, sp=.03)]
    slaa('oyne_lukk', lukk); slaa('oyne_glad', glad); slaa('oyne_svim', svim)
    # Brynene: tjukke og frekke
    def bryn(navn, l1, v1, l2, v2, r=.030): slaa('bryn_' + navn, [G.bryn(tre0, 1, y, z, R, r, '#3a2018', loft=l1, vri=v1, ut_=ut_, dyp=dyp, opp=1.42), G.bryn(tre0, -1, y, z, R, r, '#3a2018', loft=l2, vri=v2, ut_=ut_, dyp=dyp, opp=1.42)])
    bryn('frekk', .02, .42, .26, .34); bryn('sint', -.12, .60, -.12, .60, .036); bryn('glad', .30, .0, .30, .0); bryn('slapp', .16, -.25, .16, -.25)
    # Ørene: små runde petaler som henger
    for s, navn in ((-1, 'ore_n'), (1, 'ore_f')):
        P = G.kurv([(0, 0, -.02), (-.015, s * .085, .030), (-.010, s * .165, -.005), (.010, s * .215, -.085), (.030, s * .225, -.170)], 4); far = ORA if s > 0 else BRU
        o = G.pels(G.blad(P, lambda u: G.ende(u, .125 * (.62 + .38 * math.sin(min(1, u * 1.15) * math.pi)), .30), lambda u: G.ende(u, .030, .3), '#ffffff', side=(1, 0, .1), n=12), lambda p, n: bl(far, lin('#d98b78'), .25)); i = G.blad([p + V((.002, s * .020, .010)) for p in P[4:-1]], lambda u: G.ende(u, .078, .35), lambda u: G.ende(u, .018, .35), '#e79a88', side=(1, 0, .1), n=10); slaa(navn, [o, i])
    # Tunga når den er slått ut
    slaa('tunge', [G.blad(G.kurv([(0, 0, 0), (.10, -.01, .012), (.20, -.03, -.03), (.25, -.05, -.12), (.255, -.06, -.20)], 4), lambda u: G.ende(u, .072 + .012 * math.sin(u * 3), .35), lambda u: G.ende(u, .026, .3), '#f2727f', side=(0, 1, 0), n=12, glod=1.07)])
    # Endene på masken, som flagrer bak
    slaa('snipp', [G.blad(G.kurv([(0, s * .02, 0), (-.13, s * .06 - .03, .05), (-.26, s * .09 - .04, .0), (-.38, s * .13 - .03, .06 + .02 * s)], 4), lambda u: .030 + .020 * u, .010, '#322b3d', side=(0, .3, 1), n=6) for s in (1, -1)] + [Q((0, 0, 0), .045, (.8, 1, 1), farge='#322b3d')])

    # ---------------------------------------------------------------- Lua: kanten og dusken er faste, selve lua bygges på nytt for hvert bilde
    ull = lambda p, n: [x * (1 + .10 * n9(p * 30)) for x in HVI]
    slaa('luekant', [G.pels(G.hud([Q((math.cos(a) * .245, math.sin(a) * .245, .008 * math.sin(k * 2.3)), .066 + .006 * math.sin(k * 1.9)) for k in range(22) for a in [k / 22 * math.tau]], .013, 3, .012, 24), ull)])
    slaa('dusk', [G.pels(G.hud([Q((0, 0, 0), .080)] + [Q((math.cos(a) * math.cos(b) * .066, math.sin(a) * math.cos(b) * .066, math.sin(b) * .066), .036, seg=10) for a, b in [(k * 2.4, math.asin(1 - 2 * (k + .5) / 26)) for k in range(26)]], .011, 2, .010, 28), ull)])
    # ---------------------------------------------------------------- Sekken: åpen oppover, med hvit ullkant
    pr = [(.02, 0), (.16, .004), (.27, .035), (.36, .12), (.415, .23), (.43, .34), (.41, .45), (.375, .54), (.352, .60), (.365, .655), (.385, .70), (.355, .70), (.335, .65), (.325, .57), (.335, .48), (.33, .40), (.02, .36)]
    se = G.drei(pr, '#b8182c', 64, f=lambda w, j: 1 + (.030 * math.sin(w * 5 + 1) + .022 * math.sin(w * 9 + 2.2) + .02 * math.sin(w * 3 + j * .5)) * (1 if 1 < j < 9 else .55)); st = G.treet(se); a = se.data.color_attributes['Col'].data
    for j, v in enumerate(se.data.vertices): i = j // 64; c = lin('#b8182c') if i < 11 else lin('#5a0e18'); g = 1 + .16 * n9(v.co * 6) + .10 * math.sin(math.atan2(v.co.y, v.co.x) * 9 + 2.2); a[j].color = (*[min(1, x * g * (1 if i < 12 else max(.35, (v.co.z - .24) / .50))) for x in c], 1)
    def stj(a): q = (a / math.tau * 5 + .25) % 1; t = abs(2 * q - 1); return .46 * 1 / (.46 + (1 - .46) * (1 - t))
    kant = G.pels(G.hud([Q((math.cos(w) * .372, math.sin(w) * .372, .700 + .010 * math.sin(k * 2.3)), .052 + .006 * math.sin(k * 1.7)) for k in range(32) for w in [k / 32 * math.tau]], .013, 3, .012, 24), ull)
    slaa('sekk', [se, kant, G.lapp(st, (.06, -.42, .32), (.14, -1, .05), .160, .160, '#ffd668', vri=.2, n=30, form=stj, loft=.016)])
    # Små stjerner til svimmelheten
    n = 10; ve = [(math.cos(k / n * math.tau + math.pi / 2) * (.075 if k % 2 == 0 else .034), 0, math.sin(k / n * math.tau + math.pi / 2) * (.075 if k % 2 == 0 else .034)) for k in range(n)]; slaa('stjerne', [L.objekt('s', ve + [(0, -.030, 0), (0, .030, 0)], [(k, (k + 1) % n, n) for k in range(n)] + [((k + 1) % n, k, n + 1) for k in range(n)], '#ffd668', 1.2, False)])
    return D

def lerp2(a, b, u): return a + (b - a) * u
def lue(G, t0, kr, sving=0, fr=0, lengde=.62):
    """Lua langs en bue: t0 er helningen bakover ved kanten, kr hvor mye den bøyer seg videre, sving til siden. Gir (lua, tuppen)."""
    n = 16; P = [V((0, 0, -.03))]
    for k in range(n): u = (k + .5) / n; t = t0 + kr * u ** 1.15; P.append(P[-1] + V((-math.sin(t) * math.cos(sving * u), math.sin(sving * u) * .8, math.cos(t))) * (lengde / n))
    return G.tur(P, lambda u: (.243 * (1 - u) ** .82 + .040) * (1 + .045 * math.sin(u * 19 + fr)), '#d3202c', n=16, sp=.015), P[-1]

def tegn(L, G, M_, mappe):
    """M_ er modell.py: lys, materiale og kamera er de samme som i bildene av kjæledyrene."""
    M_.tegn(L, [], {}, mappe); D_, C = L.D, L.C; s = C.scene; mat, kam = D_.materials['vis'], s.camera; logg = open(f'{mappe}/logg.txt', 'a')
    def si(*t): print('lek-mars', *t, flush=True); print(*t, file=logg, flush=True)
    s.view_settings.view_transform = 'Standard'; s.view_settings.look = 'None'; s.view_settings.exposure = -.30; s.cycles.samples = int(os.environ.get('DYR_PROVER', '12')); s.render.use_persistent_data = False
    skala = float(os.environ.get('MARS_SKALA', '1')); hvem = [k for d in os.environ.get('MARS_HVEM', '0-23').split(',') for a, _, b in [d.partition('-')] for k in range(int(a), int(b or a) + 1)]
    D = lag(L, G); [(o.data.materials.clear(), o.data.materials.append(mat), setattr(o, 'hide_render', True)) for o in D.values() if hasattr(o, 'data')]; si('delene er bygd', len(D)); pos = []
    d = V((math.sin(AZ) * math.cos(EL), -math.cos(AZ) * math.cos(EL), math.sin(EL))); hx = V((0, 0, 1)).cross(d).normalized(); op = d.cross(hx); kam.data.type = 'ORTHO'; kam.data.ortho_scale = B_ / PX; kam.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); s.render.resolution_x, s.render.resolution_y = round(B_ * skala), round(H_ * skala)
    def sett(navn, M, o=None): q = D_.objects.new('v', (o or D[navn]).data); q.matrix_world = M; s.collection.objects.link(q); pos.append(q); return q
    KR = V((0, 0, .47)); NAKKE, FRAM, BAK, ORE, LUE, HS = V((.47, 0, .56)), (.33, .25, .27), (-.40, .27, .27), (-.03, .325, .385), (.015, 0, .455), 1.10

    def dyr(oyne='frekk', bryn='frekk', hode='hode', pitch=0, st=1, by=1, fram=(0, 0), bak=(0, 0), inn=(0, 0), nikk=0, vri=-32, hell=0, kjeve=12, hatt=(18, 70, 0), ore=0, snipp=0, sekk=None, rull=0, hodeM=None, hodepos=None, armlang=1, tenner=False, tunge=None, kropp=True, fr=0, luevri=None, bust=False):
        """Vinkler i grader. Beina, hodet og sekken står i verdens retninger, så kroppen kan stupe og strekke seg uten at foten vrir seg."""
        R_ = Ro(RAD(rull), 'X') @ Ro(-RAD(pitch), 'Y'); B = Tr(KR) @ R_ @ Matrix.Diagonal((st, by / st ** .5, by / st ** .5, 1)) @ Tr(-KR); pkt = lambda p: B @ V(p); RR = Ro(RAD(rull), 'X')
        if kropp:
            sett('kropp', B); bust and sett('bust', B)
            for (n, p, vv) in (('fram', FRAM, fram), ('bak', BAK, bak)):
                for k, sy in enumerate((-1, 1)): sett(n, Tr(pkt((p[0], sy * p[1], p[2]))) @ RR @ Ro(-RAD(vv[k]), 'Y') @ Ro(RAD(-sy * (inn[0] if n == 'fram' else inn[1])), 'X') @ Matrix.Diagonal((1, 1 if sy < 0 else -1, armlang if n == 'fram' else 1, 1)))
        if sekk is not None:
            sett('reim', B); SM = Tr(pkt((-.21, .02, .80))) @ Ro(RAD(-5 - sekk[0]), 'Y') @ Ro(RAD(21), 'X') @ Matrix.Diagonal((1 - sekk[1] * .5, 1 - sekk[1] * .5, 1 + sekk[1], 1)); sett('sekk', SM)
        else: SM = None
        H = (Tr(hodepos) if hodepos else Tr(pkt(NAKKE))) @ (hodeM if hodeM else Ro(RAD(vri), 'Z') @ Ro(-RAD(nikk), 'Y') @ Ro(RAD(hell), 'X')) @ Matrix.Scale(HS, 4); K = D[hode + '_K']
        sett(hode, H); sett('kjeve' + hode[4:], H @ Tr(K) @ Ro(RAD(kjeve), 'Y')); sett('oyne_' + oyne, H); bryn and sett('bryn_' + bryn, H)
        if tenner: sett('overtenner', H); sett('undertenner', H @ Tr(K) @ Ro(RAD(kjeve), 'Y'))
        if tunge: sett('tunge', H @ Tr(K) @ Ro(RAD(kjeve), 'Y') @ Tr((.27, tunge[0], -.02)) @ Ro(RAD(tunge[1]), 'X') @ Ro(RAD(tunge[2]), 'Y'))
        for n, sy in (('ore_n', -1), ('ore_f', 1)): sett(n, H @ Tr((ORE[0], sy * ORE[1], ORE[2])) @ Ro(RAD(-sy * ore) * -1, 'X'))
        sett('snipp', H @ Tr((-.235, 0, .30)) @ Ro(RAD(snipp), 'Y'))
        LM = H @ Tr(LUE) @ (luevri if luevri else Ro(RAD(-10), 'Y') @ Ro(RAD(6), 'X')); o, tupp = lue(G, RAD(hatt[0]), RAD(hatt[1]), hatt[2], fr); o.data.materials.clear(); o.data.materials.append(mat); o.matrix_world = LM; pos.append(o); sett('luekant', LM); sett('dusk', LM @ Tr(tupp))
        return SM
    def alt(): return np.concatenate([(np.array(o.matrix_world)[:3, :3] @ c.reshape(-1, 3).T + np.array(o.matrix_world)[:3, 3:4]).T for o in pos for c in [np.empty(len(o.data.vertices) * 3, np.float32)] if o.data.vertices.foreach_get('co', c) is None])
    def rute(k, svev=0, xm=.02, bunn=None, SM=None):
        """Setter dyret på grunnlinja (laveste punkt på y = GRUNN, svev løfter det) og tegner ruta."""
        C.view_layer.update(); P = alt(); yy = P @ np.array(op); xx = P @ np.array(hx); base = yy.min() if bunn is None else bunn; cy = base - svev + (GRUNN - H_ / 2) / PX; c = hx * xm + op * cy; kam.location = c + d * 9
        x0, x1, y0, y1 = B_ / 2 + (xx.min() - xm) * PX, B_ / 2 + (xx.max() - xm) * PX, H_ / 2 - (yy.max() - cy) * PX, H_ / 2 - (yy.min() - cy) * PX; info = dict(rute=k, x=[round(x0), round(x1)], y=[round(y0), round(y1)])
        if SM is not None:
            q = [SM @ V((math.cos(w) * .335, math.sin(w) * .335, .715)) for w in np.linspace(0, math.tau, 48, endpoint=False)]; ax, ay = np.array([B_ / 2 + (p.dot(hx) - xm) * PX for p in q]), np.array([H_ / 2 - (p.dot(op) - cy) * PX for p in q]); m = SM @ V((0, 0, .715)); info['apning'] = [round(B_ / 2 + (m.dot(hx) - xm) * PX), round(H_ / 2 - (m.dot(op) - cy) * PX), round(float(ax.max() - ax.min())), round(float(ay.max() - ay.min()))]
        s.render.filepath = f'{mappe}/rute-{k:02d}.png'; L.bpy.ops.render.render(write_still=True); si(json.dumps(info)); [D_.objects.remove(o) for o in pos]; pos.clear(); return info

    #        pitch strekk  fram        bak       svev  nikk kjeve lue            øre  snipp sekk
    GALOPP = [(8, .97, (38, 26), (2, -10), .0, 0, 14, (24, 78, .1), 0, 6, (2, -.03)),
              (14, 1.12, (64, 52), (-38, -50), .02, -3, 20, (34, 92, .0), -12, 12, (6, -.06)),
              (6, 1.22, (78, 66), (-68, -80), .20, 0, 28, (30, 80, -.2), 4, 4, (4, .0)),
              (-6, 1.13, (54, 40), (-60, -70), .16, 3, 26, (10, 52, -.3), 26, -10, (-3, .06)),
              (-14, .98, (16, 4), (-30, -42), .0, 6, 16, (-4, 34, -.1), 30, -18, (-8, .05)),
              (-11, .86, (-26, -38), (16, 4), .01, 5, 10, (6, 46, .2), 10, -8, (-5, -.05)),
              (-1, .81, (-48, -58), (50, 40), .13, 1, 12, (20, 66, .3), -4, 2, (0, .02)),
              (8, .89, (-10, -22), (44, 32), .0, -2, 12, (22, 76, .2), -10, 8, (3, -.05))]
    ap = []
    for rad in (0, 1):
        for k, (p, st, f, b, sv, ni, kj, ha, oe, sn, sek) in enumerate(GALOPP):
            nr = rad * 8 + k
            if nr not in hvem: continue
            SM = dyr(pitch=p, st=st, fram=f, bak=b, nikk=ni + p * .35, kjeve=kj, hatt=(-26 + ha[0] * .35, -62 + ha[1] * .42, ha[2] * .6 - .35) if rad else ha, ore=oe, snipp=sn, sekk=sek if rad else None, fr=k * .8); i = rute(nr, sv, SM=SM); rad and ap.append(i['apning'])
    if ap: si('ÅPNING [x, y, bredde, høyde] for bilde 0 til 7 i rad 1:', json.dumps(ap))
    if 16 in hvem:  # titter fram: bare hode og poter over nederste kant
        dyr(kropp=False, hodepos=V((0, 0, .200)), vri=-38, nikk=2, kjeve=9, hatt=(16, 74, -.2), ore=0); q = [Ro(RAD(-52), 'Z')]
        for x, sk in ((-.20, 1), (.56, -1)): p = hx * x + op * .0 + d * .55; sett('pote', Tr(V((p.x, p.y, .075))) @ q[0] @ Matrix.Scale(1.15, 4) @ Matrix.Diagonal((1, sk, 1, 1)))
        rute(16, bunn=(op.z * .055) + (GRUNN - H_) / PX, xm=.16)
    if 17 in hvem: dyr('stor', 'glad', pitch=17, st=1.14, fram=(88, 112), bak=(-60, -74), inn=(-6, 0), armlang=2.75, nikk=16, vri=-30, kjeve=44, hatt=(38, 88, .1), ore=-22, snipp=14); rute(17, .16, xm=.20)
    if 18 in hvem: dyr('glad', 'glad', pitch=64, st=.98, fram=(34, 30), bak=(22, 14), inn=(24, -6), armlang=1.25, nikk=20, vri=-40, hell=-8, kjeve=36, hatt=(20, 84, .3), ore=-8); rute(18, xm=.06)
    if 19 in hvem: dyr('mett', 'glad', hode='hode_t', pitch=10, st=.95, fram=(10, 4), bak=(30, 24), nikk=2, vri=-36, kjeve=1, hatt=(16, 78, .1)); rute(19)
    if 20 in hvem: dyr('mett', 'frekk', hode='hode_t', pitch=10, st=.95, by=1.02, fram=(10, 4), bak=(30, 24), nikk=-5, vri=-36, hell=5, kjeve=9, hatt=(20, 88, -.1), ore=10); rute(20)
    if 21 in hvem: dyr('lukk', 'slapp', pitch=-4, st=1.05, by=.95, fram=(84, 76), bak=(80, 74), inn=(0, 0), hodepos=V((.50, 0, .30)), nikk=-6, vri=-34, hell=6, kjeve=2, hatt=(40, 120, .5), ore=-14); rute(21)
    if 22 in hvem:  # på ryggen, med ansiktet mot oss og opp
        fr, o_ = V((.16, -.80, .58)).normalized(), V((.80, .10, .18)); o_ = (o_ - fr * o_.dot(fr)).normalized(); y_ = o_.cross(fr); HM = Matrix((fr, y_, o_)).transposed().to_4x4()
        dyr('svim', 'slapp', pitch=0, st=1.0, rull=172, fram=(24, -14), bak=(-22, 18), inn=(-14, -16), hodepos=V((.56, -.06, .34)), hodeM=HM, kjeve=24, tunge=(.05, 10, 8), hatt=(6, 96, .5), ore=12, luevri=Ro(RAD(26), 'X') @ Ro(RAD(14), 'Y'))
        for k in range(4): w = k / 4 * math.tau + .5; sett('stjerne', Tr(V((.62 + .40 * math.cos(w), -.30 + .30 * math.sin(w), 1.24 + .06 * math.cos(w * 2)))) @ Ro(AZ, 'Z') @ Ro(.4 * math.sin(k * 2), 'Y') @ Matrix.Scale(1.15, 4))
        rute(22, xm=.42)
    if 23 in hvem: dyr('sint', 'sint', hode='hode_s', bust=True, pitch=-12, st=.98, by=1.06, fram=(30, 14), bak=(-18, -30), nikk=-3, vri=-36, kjeve=23, tenner=True, hatt=(-4, 10, 0), ore=34, snipp=-14); rute(23)
    si('ferdig')
    if len(hvem) == 24 and skala == 1: pakk(mappe, os.environ.get('MARS_UT', mappe), si)

def pakk(mappe, ut, si):
    """Setter rutene sammen til marsvin.webp og marsvin-m.webp. Pillow ligger ikke i Blender, så det gjøres utenfor. Tomme ruter og ruter som stikker ut, avvises."""
    import subprocess
    si(subprocess.run(['python3', '-c', """import io, os, sys
from PIL import Image
m, ut = sys.argv[1:]; A = Image.new('RGBA', (3840, 1200)); feil = []
for k in range(24):
    i = Image.open(f'{m}/rute-{k:02d}.png').convert('RGBA'); b = i.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox(); assert i.size == (480, 400) and b, f'rute {k} er tom'
    if b[0] < 2 or b[1] < 2 or b[2] > 478 or (b[3] > 398 and k != 16): feil.append((k, b))
    A.paste(i, (k % 8 * 480, k // 8 * 400))
if feil: print('STIKKER UT', feil)
for navn, a, maks in (('marsvin', A, 445e3), ('marsvin-m', A.resize((1920, 600), Image.LANCZOS), 148e3)):
    for q in range(94, 30, -3):
        f = io.BytesIO(); a.save(f, 'webp', quality=q, alpha_quality=90, method=6)
        if f.tell() <= maks: break
    open(f'{ut}/{navn}.webp.ny', 'wb').write(f.getvalue()); os.replace(f'{ut}/{navn}.webp.ny', f'{ut}/{navn}.webp'); print(navn, a.size, 'kvalitet', q, f.tell(), 'byte')
""", mappe, ut], capture_output=True, text=True, env={k: v for k, v in os.environ.items() if not k.startswith('PYTHON')}).stdout.strip())
