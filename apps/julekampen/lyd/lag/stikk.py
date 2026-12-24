"""Stikkene: korte musikkstykker med en slutt. Bygd på et lite kjenningsmotiv (c–f–a–g–a–c) som går igjen fra åpningen til jackpoten.

  python stikk.py [navn …]     lager ut/stikk-<navn>.wav
"""
import sys
from musikk import *

MOTIV = 'c5:.5 f5 a5:1 g5:.5 a5 c6:1'
def ny(navn, bpm, slag, hale=2., sal='sal', **k): return Laat('stikk-' + navn, bpm, slag, sloyfe=False, hale=hale, sal=sal, **k)
def akk(t, d, toner, v=.9): return [(t, d, nr(x) if isinstance(x, str) else x, v) for x in (toner.split() if isinstance(toner, str) else toner)]
def glid(t, d, fra, til, skala, v=.5, lengde=1.2):
    """Glissando gjennom en skala fra tone til tone."""
    ps = [p for p in range(min(fra, til), max(fra, til) + 1) if p % 12 in skala]; ps = ps if til > fra else ps[::-1]
    return [(t + d * i / len(ps), lengde, p, v * (.7 + .3 * i / len(ps))) for i, p in enumerate(ps)]
FDUR, CDUR, CMOLL, GDUR = [5, 7, 9, 10, 0, 2, 4], [0, 2, 4, 5, 7, 9, 11], [0, 2, 3, 5, 7, 8, 11], [7, 9, 11, 0, 2, 4, 6]
def tilslag(s, t, pauke='c3', stor=1., cym=.95, tam=None):
    s.legg_til(f'pauke{t}', PAUKE, [(t, 2, nr(pauke), stor)], lu=-19, rom=.3, slipp=1.8); s.legg_til(f'stor{t}', 'sf:8:116', [(t, 2, 36, stor)], lu=-22, rom=.25); s.legg_til(f'crash{t}', SLAG, [(t, 5, 49, cym)], lu=-22, pan=.2, rom=.25, slipp=2.4)
    if tam: s.legg_til(f'gong{t}', SLAG, [(t, 5, 46, tam)], lu=-26, pan=-.2, rom=.3, slipp=3)
def messing(s, t, d, toner, v=.95, lu=-17, slutt=.8):
    ps = sorted(nr(x) for x in toner.split()); h = len(ps) // 2
    s.legg_til(f'tr{t}', TPT, [(t, d, p, v) for p in ps[h:]], kurve=[(0, .9), (t, 1.), (t + d * .25, .62), (t + d * .9, slutt), (t + d, .5)], lu=lu, pan=.22, rom=.3, los=.007); s.legg_til(f'trs{t}', TPS, [(t, .5, p, v) for p in ps[h:]], lu=lu - 2, pan=.3, rom=.3, tidlig=.02)
    s.legg_til(f'tb{t}', TBN, [(t, d, p, v) for p in ps[:h]], kurve=[(0, .9), (t, 1.), (t + d * .25, .65), (t + d * .9, slutt), (t + d, .5)], lu=lu - 1, pan=-.25, rom=.3, los=.007); s.legg_til(f'tbs{t}', TBS, [(t, .5, p, v) for p in ps[:h]], lu=lu - 3, pan=-.3, rom=.3, tidlig=.02)

def apning():
    s = ny('apning', 138, 15, 1.45); sk = [(2, 4, 'F'), (6, 2, 'Bb'), (8, 2, 'Gm7'), (10, 1, 'C7'), (11, 4, 'F')]
    m = mel(MOTIV, 2, .86, 0, .8) + mel('d5:.5 g5 bb5:1 a5:.5 bb5 d6:1', 6, .9, 0, .8) + mel("bb5:.25 c6 d6 e6", 10, .9)
    s.legg_til('trompeter', TPT, blokk(m, sk, 2, .85), kurve=[(0, .8), (4, .95), (11, 1.), (15, .8)], lu=-18, pan=.2, rom=.32, los=.006, sent=-.02); s.legg_til('trstac', TPS, blokk(m, sk, 1, .85), lu=-20, pan=.3, rom=.3, tidlig=.02)
    s.legg_til('horn', HORN, flytt(m, 0, -12), kurve=[(0, .9), (15, .9)], lu=-21, pan=-.3, rom=.4, sent=-.03); s.legg_til('fioliner', FIO, flytt(m, 0, 12) + [(11, 3.6, p, .8) for p in (81, 84, 89)], kurve=[(0, .8), (11, 1.), (15, .7)], lu=-20, pan=-.35, rom=.4, sent=-.04)
    s.legg_til('lop', SPIC1, glid(0, 2, 53, 84, FDUR, .7, .2) + glid(5, 1, 72, 89, FDUR, .7, .15) + glid(10, 1, 72, 88, FDUR, .75, .15), lu=-22, pan=-.3, rom=.3, tidlig=.03, kort=.35); s.legg_til('harpe', HARPE, glid(0, 2, 41, 93, FDUR, .6) + glid(10, 1, 53, 93, FDUR, .6), lu=-23, pan=.4, rom=.35, slipp=1.2)
    b = [(2, .8, 41), (3, .8, 41), (4, .8, 36), (5, .8, 41), (6, .8, 46), (7, .8, 41), (8, .8, 43), (9, .8, 38), (10, .4, 36), (10.5, .4, 40), (11, 3, 41)]; b = [(t, d, p - 12 if p > 40 else p, .9) for t, d, p in b]
    s.legg_til('tuba', TUS, b, lu=-21, rom=.2, tidlig=.02); s.legg_til('basser', KBA, b, kurve=[(0, .9), (15, .9)], lu=-23, pan=.2, rom=.2); s.legg_til('tromboner', TBS, [(t, .4, p, .85) for t in (2, 3, 4, 4.5, 5, 6, 7, 8, 9, 10, 10.5) for p in legg([(0, 1, ved(sk, t))], 54, 3)[0][2]], lu=-21, pan=-.3, rom=.3, tidlig=.02)
    messing(s, 11, 3.6, 'f3 c4 f4 a4 c5 f5 a5 c6', lu=-17); tilslag(s, 11, 'f2', 1., 1.)
    s.legg_til('kor', KOR, flate([(2, 4, [65, 69, 72, 77]), (6, 2, [65, 70, 74, 77]), (8, 2, [67, 70, 74, 79]), (10, 1, [67, 70, 76, 79]), (11, 3.8, [69, 72, 77, 81])], .7), kurve=[(0, .5), (6, .7), (11, 1.), (15, .8)], lu=-22, rom=.5, bredde=1.4, sent=-.06); s.legg_til('klokker', 'vsco:TubularBells', [(2, 3, 65, .8), (6, 3, 70, .75), (11, 4, 77, .9), (12, 4, 72, .8)], lu=-24, pan=-.3, rom=.5); s.legg_til('spill', GLOCK, flytt(m, 0, 24) + [(11, 2, 101, .8)], lu=-25, pan=.1, rom=.3)
    s.legg_til('pauke', PAUKE, [(i * .125, .1, nr('c3'), .25 + .045 * i) for i in range(16)] + [(2, 1, nr('f2'), 1.), (4, .5, nr('c3'), .8), (5, .5, nr('f2'), .8), (6, 1, nr('bb2'), .9), (8, 1, nr('c3'), .9), (9, .5, nr('c3'), .8)] + [(10 + i * .125, .1, nr('c3'), .6 + .04 * i) for i in range(8)], lu=-20, rom=.3, slipp=1.); s.legg_til('skarp', SLAG, [(i * .125, .1, 40, .2 + .04 * i) for i in range(16)] + trom(38, 'x..xx.x.x..xx.xx', 2, 2, .7), lu=-24, pan=.1, rom=.25); s.legg_til('cym', SLAG, [(0, 2, 47, .8), (2, 4, 49, .8), (10, 1.5, 47, .7)], lu=-26, pan=-.15, rom=.25, slipp=1.); s.legg_til('bjeller', SLAG, trom(82, 'x.x.x.x.', 3, 2, .7), lu=-28, pan=-.35, rom=.25, kort=.4)
    return s
def runde_a():
    s = ny('runde-a', 144, 8.5, 1.8); m = mel("c5:.5 f5:.5 a5:.75 g5:.25 a5:.5' c6:1'", 1, .9, 0, .75)
    s.legg_til('lop', SPIC1, glid(0, 1, 60, 77, FDUR, .75, .15), lu=-19, pan=-.3, rom=.3, tidlig=.03, kort=.3); s.legg_til('trompeter', TPS, blokk(m, [(0, 5, 'F')], 2, .85), lu=-17, pan=.25, rom=.3, tidlig=.02); s.legg_til('fioliner', SPIC1, flytt(m, 0, 12), lu=-20, pan=-.35, rom=.3, tidlig=.03, kort=.5); s.legg_til('spill', GLOCK, flytt(m, 0, 24), lu=-24, rom=.3)
    s.legg_til('tb', TBS, akk(1, .4, 'f3 a3 c4') + akk(2, .4, 'f3 a3 c4') + akk(3, .4, 'f3 bb3 d4') + akk(4, .4, 'e3 bb3 c4'), lu=-20, pan=-.3, rom=.3, tidlig=.02); s.legg_til('tuba', TUS, mel("f2:1' c2' bb1' c2' f2:2", 1, .9), lu=-20, rom=.2, tidlig=.02); s.legg_til('pauke', PAUKE, [(i * .125, .1, 48, .35 + .06 * i) for i in range(8)] + [(1, .5, 41, .9), (2, .5, 48, .8), (3, .5, 46, .85), (4, .5, 48, .9)], lu=-20, rom=.25, slipp=.7); s.legg_til('skarp', SLAG, [(i * .125, .1, 40, .3 + .06 * i) for i in range(8)] + trom(38, 'x.xxx.xx', 1, 1, .75), lu=-23, rom=.25)
    messing(s, 5, 2.4, 'f3 c4 a4 f5 a5 c6', lu=-16); tilslag(s, 5, 'f2'); return s
def runde_b():
    s = ny('runde-b', 176, 11, 1.6, 'klubb', sv=.62); m = mel("r:.5 c5:.5 eb5 f5 g5 bb5 c6:.5' bb5:.5 | c6:1' a5:.5 f5:1.5' r:1", 0, .9, 0, .8); m2 = [(t, d, p, v) for t, d, p, v in m]
    s.legg_til('sakser', 'sf:0:65', blokk(m2, [(0, 9, 'F7')], 3, .8), lu=-19, pan=-.25, rom=.2, los=.008); s.legg_til('trompeter', TPS, blokk(m2, [(0, 9, 'F7')], 2, .85), lu=-18, pan=.25, rom=.25, tidlig=.02); s.legg_til('tb', TBS, akk(4, .4, 'eb3 a3 d4') + akk(5.5, .5, 'eb3 a3 d4'), lu=-20, pan=.35, rom=.2, tidlig=.02)
    s.legg_til('bass', BASS, mel('f2:1 eb2 d2 c2 | b1 bb1 a1 c2', 0, .85), lu=-21, rom=.05, los=.005); s.legg_til('trommer', JAZZ, trom(51, 'x.xox.xo', 2, v=.7) + [(0, 1, 36, .8), (4, 1, 36, .8), (5.5, 1, 36, .9), (4, 1, 38, .7)] + [(6.5 + .5 * i / 1.5, .2, [38, 45, 43, 41, 38][i], .7 + .05 * i) for i in range(5)] + [(8, 3, 49, 1.), (8, 1, 36, 1.)], lu=-20, rom=.15)
    messing(s, 8, 2.6, 'f3 a3 eb4 g4 d5 a5 c6', lu=-16); s.legg_til('p', 'sf:0:0', akk(8, 2.5, 'f1 f2 a3 eb4 g4 d5', .9), lu=-22, rom=.15); tilslag(s, 8, 'f2', .9, .9); return s
def runde_c():
    s = ny('runde-c', 150, 10, 1.6); m = mel("d5:.5' d5' d5' d5' c5:.75 bb4:.25 a4:.5' g4:.5' f4:1'", 1, .88, 0, .8)
    s.legg_til('xyl', 'vsco:Xylophone', flytt(m, 0, 12) + glid(0, 1, 72, 86, FDUR, .7, .2), lu=-20, pan=.1, rom=.25); s.legg_til('pizz', PIZ1, flytt(m, 0, 12), lu=-20, pan=-.3, rom=.3); s.legg_til('fagott', 'vsco:BassoonStac', flytt(m, 0, -12), lu=-20, pan=-.1, rom=.25, tidlig=.02); s.legg_til('piccolo', 'vsco:PiccoloStac', flytt(m, 0, 24), lu=-23, pan=.2, rom=.3, tidlig=.02)
    s.legg_til('tuba', TUS, mel("bb1:.5' f2' bb1' f2' c2' c2' c2' c2' f2' ", 1, .9), lu=-20, rom=.2, tidlig=.02); s.legg_til('svar', TBS, akk(5.5, .3, 'c3 e3') + akk(6, .3, 'c3 e3') , lu=-20, pan=.3, rom=.3, tidlig=.02); s.legg_til('slag', SLAG, [(5.5, .2, 76, .9), (6, .2, 77, .9), (0, 1, 83, .5)] + [(6.5 + i * .125, .1, 40, .4 + .06 * i) for i in range(4)], lu=-23, rom=.25)
    messing(s, 7, 2.2, 'f3 c4 f4 a4 c5 f5 a5', lu=-16); tilslag(s, 7, 'f2'); return s
def rett():
    s = ny('rett', 150, 3, 1.1, 'studio'); m = mel("g5:.25 c6 e6 g6:1.4", 0, .85)
    s.legg_til('spill', GLOCK, m, lu=-19, rom=.3); s.legg_til('cel', CEL, flytt(m, 0, 0), lu=-20, rom=.3, pan=-.2); s.legg_til('pizz', PIZ1, flytt(m, 0, -12), lu=-21, pan=-.3, rom=.3); s.legg_til('tr', TPS, akk(.75, .7, 'e5 g5 c6', .85), lu=-18, pan=.25, rom=.3, tidlig=.02); s.legg_til('st', FIO, akk(.75, 1.6, 'g4 c5 e5 c6', .8), kurve=[(0, .8), (1, .9), (2.4, .2)], lu=-21, pan=-.2, rom=.35); s.legg_til('bass', PIZB, [(.75, 1, 36, .9)], lu=-22, rom=.2); s.legg_til('tri', SLAG, [(.75, 2, 81, .8)], lu=-27, pan=.4, rom=.3); return s
def feil():
    s = ny('feil', 112, 3, .9, 'studio'); m = mel("g#3:.75 g3:1.6", 0, .9)
    s.legg_til('tb', 'sf:17:57', m + flytt(m, 0, -6), kurve=[(0, .9), (.6, .7), (.75, .95), (2.2, .3)], bend=[(0, 0), (.45, 0), (.72, -.6), (.75, 0), (1.5, -.2), (2.3, -1.6)], lu=-18, rom=.25); s.legg_til('tu', TUS, flytt(m, 0, -12), lu=-19, rom=.2, tidlig=.02); s.legg_til('fag', 'vsco:BassoonSus', flytt(m, 0, 0), lu=-22, pan=-.3, rom=.3); s.legg_til('slag', SLAG, [(0, .5, 36, .7), (.75, .8, 36, .9)], lu=-24, rom=.2); return s
def gull():
    s = ny('gull', 96, 4.6, 1.8); s.legg_til('tre', SLAG, [(0, 3, 84, .8)], lu=-23, pan=.3, rom=.35, slipp=2); s.legg_til('harpe', HARPE, glid(0, 1.1, 48, 100, [0, 2, 4, 7, 9], .7, 2.5), lu=-19, pan=-.3, rom=.4, slipp=1.6); s.legg_til('cel', CEL, mel('g6:.25 c7 e7 g7 e7 c7 g7 c8', 1.1, .7), lu=-22, pan=.2, rom=.5); s.legg_til('spill', GLOCK, mel('c6:1.5 e6 g6:.5 c7:1.5', 1.1, .75) , lu=-22, rom=.4)
    s.legg_til('kor', KOR, akk(1.1, 3.4, 'g4 c5 e5 g5 c6', .8), kurve=[(0, .4), (1.1, .5), (2.4, 1.), (4.5, .4)], lu=-19, rom=.6, bredde=1.4, sent=-.05); s.legg_til('st', FIO, akk(1.1, 3.4, 'c5 e5 g5 d6 e6', .7), kurve=[(0, .3), (1.1, .4), (2.4, 1.), (4.5, .3)], lu=-20, pan=-.2, rom=.5); s.legg_til('horn', HORN, akk(1.1, 3.4, 'c3 g3 c4 e4', .8), kurve=[(0, .4), (1.1, .5), (2.4, .9), (4.5, .3)], lu=-22, rom=.4); s.legg_til('cym', SLAG, [(0, 3, 47, .7)], lu=-27, pan=-.3, rom=.3, slipp=2); return s
def ran():
    s = ny('ran', 140, 8, 1.4); m = mel("c3:.5! eb3 f3:.5 f#3:.5 g3:1!", 0, .92, 0, .75)
    s.legg_til('tb', TBS, okt(m, 12, .9), lu=-17, pan=-.2, rom=.3, tidlig=.02); s.legg_til('tu', TUS, flytt(m, 0, -12), lu=-19, rom=.2, tidlig=.02); s.legg_til('ce', SPICC, okt(m, 12, .9), lu=-20, pan=.3, rom=.3, tidlig=.03, kort=.5); s.legg_til('pa', PAUKE, [(0, .5, 48, .9), (1, .5, 53, .8), (2, .5, 43, 1.)] + [(3 + i * .125, .1, 43, .4 + .07 * i) for i in range(8)], lu=-20, rom=.3, slipp=.8)
    s.legg_til('ringe', SLAG, [(3 + i * .083, .1, 59, .5) for i in range(12)], lu=-26, pan=.35, rom=.3); s.legg_til('trille', SPIC1, [(3 + i * .125, .12, 79 + (i % 2), .7 + .02 * i) for i in range(8)], lu=-21, pan=-.3, rom=.3, tidlig=.03, kort=.25); messing(s, 4, 2.6, 'c3 g3 c4 eb4 ab4 b4 eb5 g5', lu=-16); tilslag(s, 4, 'c3', 1., .9); return s
def virvel():
    s = ny('virvel', 120, 9, .02); n = 144; R = np.random.default_rng(8)
    s.legg_til('skarp', SLAG, [(i * 9 / n, .06, 40, float(np.clip(.16 + .8 * (i / n) ** 1.5 + R.normal(0, .03), .05, 1))) for i in range(n)], lu=-19, rom=.2, los=.003, pan=.05); s.legg_til('skarp2', SLAG, [(i * 9 / n + .03, .06, 38, float(np.clip(.12 + .8 * (i / n) ** 1.6 + R.normal(0, .03), .05, 1))) for i in range(n)], lu=-22, rom=.25, los=.004, pan=-.15)
    s.legg_til('pauke', PAUKE, [(i * 9 / 108, .1, 43, float(.12 + .8 * (i / 108) ** 1.5)) for i in range(108)], lu=-20, rom=.3, slipp=.35, los=.004); s.legg_til('trem', 'sf:21:44', akk(0, 8.95, 'g4 ab4 d5 g5', .7), kurve=[(0, .08), (5, .35), (8.9, 1.)], lu=-22, pan=-.2, rom=.4); s.legg_til('bass', 'sf:51:44', akk(0, 8.95, 'g1 g2', .8), kurve=[(0, .1), (8.9, 1.)], lu=-22, rom=.3); s.legg_til('cym', SLAG, [(3.4, 5.5, 50, .9)], lu=-23, pan=.2, rom=.3, slipp=.1); return s
def smell():
    s = ny('smell', 120, 4, 1.6); messing(s, 0, 2.6, 'c3 g3 c4 e4 g4 c5 e5 g5 c6', lu=-15.5, slutt=.7); tilslag(s, 0, 'c3', 1., 1., .7); s.legg_til('st', FIO, akk(0, 2.6, 'c5 e5 g5 c6 e6', .9), kurve=[(0, 1.), (.7, .7), (2.4, .9), (2.7, .3)], lu=-20, pan=-.3, rom=.4, sent=-.03); s.legg_til('klokker', 'vsco:TubularBells', [(0, 3, 72, .9), (0, 3, 67, .7)], lu=-24, pan=.3, rom=.4); s.legg_til('spill', GLOCK, akk(0, 2, 'c7 g7', .9), lu=-25, rom=.3); return s
def tyveri():
    s = ny('tyveri', 150, 5.4, .9, 'klubb'); m = mel("g5:.25 f#5 f5 e5 eb5 d5 db5 c5", 0, .85, 0, .8)
    s.legg_til('pizz', PIZ1, m, lu=-19, pan=-.35, rom=.3); s.legg_til('xyl', 'vsco:Xylophone', flytt(m, 0, 12), lu=-22, pan=.3, rom=.25); s.legg_til('fag', 'vsco:BassoonStac', flytt(m, 0, -24), lu=-20, rom=.3, tidlig=.02); s.legg_til('tr', 'sf:17:59', akk(2.5, .3, 'gb4 bb4 eb5') + akk(3, 1.4, 'f4 b4 d5'), kurve=[(0, .9), (3, 1.), (3.4, .5), (4.4, .9)], lu=-17, pan=.2, rom=.3); s.legg_til('bass', PIZB, mel("c2:.5' g2:2", 2.5, .95), lu=-19, rom=.2); s.legg_til('vib', SLAG, [(3, 1.5, 94, .8)], lu=-25, pan=-.2, rom=.25); return s
def tap():
    s = ny('tap', 100, 7, .9, 'klubb'); m = mel("bb3:.95 a3:.95 ab3:.95 g3:2.9", 0, .92, 0, .98); b, sp = [], .6
    for i in range(3): b += [(i * .95 + 0, -.5 if i else 0), (i * .95 + .12, 0), (i * .95 + .6, 0), (i * .95 + .9, -.4)]
    b += [(2.85, -.4), (2.97, 0)] + [(2.97 + k * .07, .45 * np.sin(k * 1.35) * min(1, k / 8)) for k in range(1, 34)] + [(5.4, -.3), (5.75, -2.)]
    s.legg_til('tb', 'sf:17:57', m, kurve=[(0, .9), (.8, .5), (.95, .95), (1.7, .5), (1.9, .95), (2.7, .5), (2.85, 1.), (4.5, .75), (5.8, .15)], bend=b, lu=-16, rom=.3); s.legg_til('tb2', 'sf:17:59', flytt(m, 0, 3), kurve=[(0, .8), (.8, .4), (.95, .8), (1.7, .4), (1.9, .8), (2.7, .4), (2.85, .9), (5.8, .1)], bend=b, lu=-22, pan=.25, rom=.3); s.legg_til('tu', TUS, mel("bb1:.95' a1' ab1' g1:2", 0, .8), lu=-22, rom=.2, tidlig=.02); s.legg_til('pizz', PIZC, akk(0, .5, 'd3 g3') + akk(.95, .5, 'db3 f#3') + akk(1.9, .5, 'c3 f3') + akk(2.85, 1, 'b2 f3'), lu=-23, pan=-.3, rom=.3); return s
def gevinst():
    s = ny('gevinst', 160, 7.4, 1.4); m = mel("c5:.5' f5' a5' c6:.5' r:.5 a5:.5' ", 0, .9)
    s.legg_til('tr', TPS, blokk(m, [(0, 9, 'F')], 2, .85), lu=-17, pan=.2, rom=.3, tidlig=.02); s.legg_til('spill', GLOCK, flytt(m, 0, 24) + glid(3, 2.5, 89, 106, FDUR, .6, 1), lu=-22, rom=.3); s.legg_til('tb', TBS, akk(0, .3, 'f3 a3 c4') + akk(1, .3, 'f3 a3 c4') + akk(2.5, .3, 'e3 bb3 c4'), lu=-20, pan=-.3, rom=.3, tidlig=.02); s.legg_til('tu', TUS, mel("f2:1' c2' r:.5 c2:.5' f2:2", 0, .9), lu=-20, rom=.2, tidlig=.02); messing(s, 3, 3.4, 'f3 c4 f4 a4 c5 f5 a5 c6', lu=-16); tilslag(s, 3, 'f2', .9, .85); s.legg_til('bj', SLAG, trom(82, 'xxxxxxxx', 2, 0, .7), lu=-28, pan=-.3, rom=.25, kort=.3); return s
def jackpot():
    s = ny('jackpot', 152, 15, 2.2); m = mel("c5:.25' c5' c5:.5' f5:.5' a5' g5:.25' g5' g5:.5' c6:.5' e6' ", 1, .92) + mel("f6:.25' e6' d6' c6' d6' c6' bb5' a5' ", 5, .92) + mel("g5:.5' a5' bb5' c6' ", 7, .92); sk = [(0, 3, 'F'), (3, 2, 'C7'), (5, 2, 'Bb'), (7, 2, 'C7'), (9, 6, 'F')]
    s.legg_til('tr', TPS, blokk(m, sk, 2, .85), lu=-17, pan=.2, rom=.3, tidlig=.02); s.legg_til('fi', SPIC1, flytt(m, 0, 12), lu=-19, pan=-.35, rom=.3, tidlig=.03, kort=.4); s.legg_til('pic', 'vsco:PiccoloStac', flytt(m, 0, 24), lu=-24, rom=.3, tidlig=.02); s.legg_til('lop', HARPE, glid(0, 1, 53, 89, FDUR, .7, .8) + glid(8, 1, 53, 101, FDUR, .7, 1.), lu=-21, pan=.35, rom=.3); b = mel("f2:1' c2' c2' g1' bb1' d2' c2' e2' f2:4", 1, .9); s.legg_til('tu', TUS, b, lu=-20, rom=.2, tidlig=.02)
    s.legg_til('ring', SLAG, [(i * .125, .1, 79 if i % 2 else 81, .6) for i in range(8 * 9)], lu=-27, pan=.4, rom=.25, kort=.25); s.legg_til('spill', GLOCK, [(9 + i * .25, .5, [101, 96, 93, 89, 84, 89, 93, 96][i % 8], .8) for i in range(20)], lu=-23, pan=-.1, rom=.3); s.legg_til('tr2', SLAG, trom(38, 'x.xxx.xx', 2, 1, .8) + [(8 + i * .125, .1, 40, .5 + .06 * i) for i in range(8)] + trom(54, 'x.x.x.x.', 3, 1, .7), lu=-22, rom=.25); s.legg_til('kor', KOR, akk(9, 5.5, 'c5 f5 a5 c6', .8), kurve=[(0, .8), (9, 1.), (14.5, .7)], lu=-20, rom=.5, bredde=1.4, sent=-.05); s.legg_til('pa', PAUKE, [(8 + i * .125, .1, 48, .5 + .06 * i) for i in range(8)] + [(t, .5, 41, .8) for t in (1, 3, 5, 7)], lu=-20, rom=.3, slipp=.7); messing(s, 9, 5.5, 'f3 c4 f4 a4 c5 f5 a5 c6', lu=-16, slutt=1.); tilslag(s, 9, 'f2'); s.legg_til('cr2', SLAG, [(13, 3, 49, .8)], lu=-26, pan=-.3, rom=.3, slipp=1.5); return s
def nyleder():
    s = ny('nyleder', 138, 8, 1.5); m = mel("c5:.5' c5:.25' c5' f5:1 a5:.5' g5' bb5:.5' a5' ", 0, .9, 0, .85); s.legg_til('horn', HORN, okt(m, -12, .9), kurve=[(0, .95), (8, .95)], lu=-18, pan=-.25, rom=.35, sent=-.02); s.legg_til('tr', TPS, blokk([x for x in m if x[0] >= 2], [(0, 3, 'F'), (3, 2, 'C7')], 1, .9), lu=-19, pan=.2, rom=.3, tidlig=.02); s.legg_til('pa', PAUKE, [(0, .5, 41, .9), (1, 1, 41, .9), (2, .5, 48, .8), (3, .5, 48, .85), (3.5, .5, 48, .9)] , lu=-20, rom=.3, slipp=.8); s.legg_til('sk', SLAG, trom(38, 'x.xxx.xxx.xxxxxx', 1, 0, .7), lu=-23, rom=.25)
    s.legg_til('tu', TUS, mel("f2:2' c2:1' c2' f2:3", 0, .9), lu=-21, rom=.2, tidlig=.02); messing(s, 4, 3.4, 'f3 c4 f4 a4 c5 f5 a5 c6', lu=-16); tilslag(s, 4, 'f2'); s.legg_til('fi', FIO, [(4, 3.4, p, .8) for p in (77, 81, 84, 89)], kurve=[(0, .8), (4, 1.), (7.4, .6)], lu=-20, pan=-.3, rom=.4, sent=-.03); return s

STIKK = {'apning': apning, 'runde-a': runde_a, 'runde-b': runde_b, 'runde-c': runde_c, 'rett': rett, 'feil': feil, 'gull': gull, 'ran': ran, 'virvel': virvel, 'smell': smell, 'tyveri': tyveri, 'tap': tap, 'gevinst': gevinst, 'jackpot': jackpot, 'nyleder': nyleder}
TAKT = {'virvel': 4.5}  # denne skal slutte brått i toppen
def lag_stikk(n):
    s = STIKK[n](); y, st = s.bland()
    m = np.abs(y).max(1); i = np.where(m > m.max() * .004)[0]; a = 0; b = min(len(y), i[-1] + int(.05 * SR)); y = y[a:b]
    if n in TAKT: y = y[int(.02 * SR):][:int(TAKT[n] * SR)]; k = int(.004 * SR)
    else: k = min(len(y) // 3, int(.5 * SR))
    y = y.copy(); y[-k:] *= (np.cos(np.linspace(0, np.pi, k)) * .5 + .5)[:, None]
    # styrken måles på den sterkeste delen (korttid), så stikk med lang hale ikke blir for sterke
    y = _master_stikk(y, -14. if n not in ('feil', 'tyveri', 'tap') else -15.); lagre('stikk-' + n, y, bpm=round(60 / s.spb, 2)); print('stikk-' + n, f'{len(y) / SR:.2f} s', 'styrke %.1f' % styrke(y), 'topp %.1f' % (20 * np.log10(np.abs(y).max())), flush=True)
def _master_stikk(y, lufs):
    y = _b28(y); y = y * db(lufs - styrke(y)); y = kompressor(y, -16, 1.8, .02, .18)
    for _ in range(3): y = begrens(y * db(lufs - styrke(y)), -1.2)
    return y
def _b28(y):
    from motor import _baand
    return _baand(y, 30, None).astype('float32')
if __name__ == '__main__':
    for n in sys.argv[1:] or STIKK: lag_stikk(n)
