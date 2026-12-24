"""Musikken i Julekampen: egne arrangementer av melodier som er fri, og noen nykomponerte stykker.

  python musikk.py [navn …]     lager ut/<navn>.wav (uten navn: alle)

Melodier: Jingle Bells (Pierpont 1857), Deck the Halls (walisisk, 1500-tallet), Shchedryk (Leontovytsj, d. 1921), God Rest Ye Merry Gentlemen (engelsk, 1700-tallet),
Joy to the World (Mason 1839), We Wish You a Merry Christmas (engelsk), Good King Wenceslas (Piae Cantiones 1582), Sukkerfeen (Tsjajkovskij, d. 1893), I Dovregubbens hall (Grieg, d. 1907). kupp, vedde og rom er nykomponert.
"""
import sys
from motor import *

VIB, BASS, PIANO, GITAR, CEL, GLOCK, HARPE = 'sf:0:11', 'sf:0:32', 'sf:8:0', 'sf:0:26', 'sf:0:8', 'vsco:Glockenspiel', 'vsco:Harp'
VISP, JAZZ, SLAG = 'sf:128:40', 'sf:128:32', 'vsco:GM-StylePerc'
SPIC1, SPICA, SPICC, SPICB = 'vsco:ViolinEnsSpic', 'vsco:ViolaEnsSpic', 'vsco:CelloEnsSpic', 'vsco:ContrabassSpic'
PIZ1, PIZA, PIZC, PIZB = 'vsco:ViolinEnsPizz', 'vsco:ViolaEnsPizz', 'vsco:CelloEnsPizz', 'vsco:ContrabassPizz'
FIO, FIO2, BRA, CEO, KBA = 'sf:21:48', 'sf:26:48', 'sf:31:48', 'sf:41:48', 'sf:51:48'  # uttrykksfulle strykere: kurve styrer trykket
KOR, HORN, TPT, TBN = 'sf:17:52', 'sf:17:60', 'sf:17:56', 'sf:17:57'
TPS, TBS, HOS, TUS = 'vsco:TrumpetStac', 'vsco:TromboneStac', 'vsco:FHornStac', 'vsco:TubaStac'
PAUKE, RULL = 'vsco:Timpani', 'vsco:TimpaniRolls'

def ved(sk, t):
    for a, l, k in sk:
        if a <= t + 1e-6 < a + l: return k
    return sk[-1][2]
def blokk(m, sk, n=3, v=.62):
    """Melodi med akkordtoner tett under."""
    ut = []
    for t, d, p, a in m:
        r, _, k = akkord(ved(sk, t)); pc = {(r + x) % 12 for x in k}; q, l = p - 1, []
        while len(l) < n and q > p - 13:
            if q % 12 in pc and p - q > 1: l.append(q)
            q -= 1
        ut += [(t, d, p, a)] + [(t, d, x, a * v) for x in l]
    return ut
def okt(m, tr=-12, v=.8): return m + flytt(m, 0, tr, v)
def kort(m, f=.5): return [(t, d * f, p, a) for t, d, p, a in m]
def vekst(m, a, b, t0=None, t1=None):
    t0 = m[0][0] if t0 is None else t0; t1 = max(x[0] for x in m) if t1 is None else t1
    return [(t, d, p, float(np.clip(v * (a + (b - a) * np.clip((t - t0) / max(1e-6, t1 - t0), 0, 1)), .02, 1))) for t, d, p, v in m]
def trom(p, takt, ganger, t0=0, v=1.):
    """p: 'x..x' per 1/len(takt). Slår tone p der det ikke står punktum. X er aksent, o er svakt."""
    st = 4 / len(takt); return [(t0 + g * 4 + i * st, .2, p, v * {'X': 1., 'x': .72, 'o': .42}[c]) for g in range(ganger) for i, c in enumerate(takt) if c in 'Xxo']
def umpa(sk, oktav=36, v=.8, kv=1, midt=60, n=3):
    """Um-pa: bass på en og tre, akkord på to og fire. Gir (bass, akkorder)."""
    b, a, lagt = [], [], legg(sk, midt, n)
    for (t, l, k), (_, _, ps) in zip(sk, lagt):
        r, bb, kk = akkord(k); g = oktav + (bb - oktav) % 12; kv5 = g + (7 if 7 in kk else 6); kv5 = kv5 - 12 if kv5 > oktav + 13 else kv5
        for i in range(int(round(l / kv))):
            (b.append((t + i * kv, .5 * kv, g if i % 4 == 0 else kv5, v)) if i % 2 == 0 else a.extend((t + i * kv, .32 * kv, p, v * .8) for p in ps))
    return b, a

# ---------------------------------------------------------------- melodiene
JB_REF = 'a4:1 a4 a4:2 | a4:1 a4 a4:2 | a4:1 c5 f4:1.5 g4:.5 | a4:4 | bb4:1 bb4 bb4:1.5 bb4:.5 | bb4:1 a4 a4 a4:.5 a4 | a4:1 g4 g4 a4 | g4:2 c5 | a4:1 a4 a4:2 | a4:1 a4 a4:2 | a4:1 c5 f4:1.5 g4:.5 | a4:4 | bb4:1 bb4 bb4:1.5 bb4:.5 | bb4:1 a4 a4 a4:.5 a4 | c5:1 c5 bb4 g4 | f4:4'
JB_VERS = 'c4:1 a4 g4 f4 | c4:3 c4:.5 c4 | c4:1 a4 g4 f4 | d4:4 | d4:1 bb4 a4 g4 | e4:4 | c5:1 c5 bb4 g4 | a4:4 | c4:1 a4 g4 f4 | c4:4 | c4:1 a4 g4 f4 | d4:3 d4:1 | d4:1 bb4 a4 g4 | c5:1 c5 c5 c5 | d5:1 c5 bb4 g4 | f4:2 c5'
DECK = 'c5:1.5 bb4:.5 a4:1 g4 | f4:1 g4 a4 f4 | g4:.5 a4 bb4 g4 a4:1.5 g4:.5 | f4:1 e4 f4:2 | c5:1.5 bb4:.5 a4:1 g4 | f4:1 g4 a4 f4 | g4:.5 a4 bb4 g4 a4:1.5 g4:.5 | f4:1 e4 f4:2 | g4:1.5 a4:.5 bb4:1 g4 | a4:1.5 bb4:.5 c5:1 g4 | a4:.5 b4 c5:1 d5:.5 e5 f5:1 | e5:1 d5 c5:2 | c5:1.5 bb4:.5 a4:1 g4 | f4:1 g4 a4 f4 | d5:.5 d5 d5 d5 c5:1.5 bb4:.5 | a4:1 g4 f4:2'
GUDS = 'd4:1 | d4 a4 a4 g4 | f4 e4 d4 c4 | d4 e4 f4 g4 | a4:3 d4:1 | d4 a4 a4 g4 | f4 e4 d4 c4 | d4 e4 f4 g4 | a4:3 a4:1 | bb4 g4 a4 bb4 | c5 d5 a4 g4 | f4 d4 e4 f4 | g4:2 f4:1 g4 | a4:2 bb4:1 a4 | a4 g4 f4 e4 | d4:2 f4:.5 e4 d4:1 | g4:2 f4:1 g4 | a4 bb4 c5 d5 | a4 g4 f4 e4 | d4:3'  # d-moll, opptakt
GLEDE = 'd5:2 c#5:1.5 b4:.5 | a4:3 g4:1 | f#4:2 e4 | d4:3 a4:1 | b4:3 b4:1 | c#5:3 c#5:1 | d5:7 d5:1 | d5 c#5 b4 a4 | a4:1.5 g4:.5 f#4:1 d5 | d5 c#5 b4 a4 | a4:1.5 g4:.5 f#4:1 f#4 | f#4 f#4 f#4 f#4:.5 g4 | a4:3 g4:.5 f#4 | e4:1 e4 e4 e4:.5 f#4 | g4:3 f#4:.5 e4 | f#4:1 d5:2 b4:1 | a4:1.5 g4:.5 f#4:1 g4 | f#4:2 e4 | d4:4'  # hver takt her er to takter i 2/4

# ---------------------------------------------------------------- lobby: lun sving
def lobby():
    s = Laat('lobby', 118, 128, sv=.64, sal='klubb')
    sk = skjema('F6 Dm7 | Gm9 C13 | F6 Dm7 | Cm7 F7 | Bbmaj7 Bbm6 | F6 D7 | G9 G9 | Gm7 C7 | F6 Dm7 | Gm9 C13 | F6 Dm7 | Cm7 F7 | Bbmaj7 Bbm6 | F6 D7 | Gm9 C13 | F6 C9 |'
                'F6 Dm7 | Bbmaj7 F6 | Gm7*2 F6 C7 | F6 F6 | F6 Dm7 | Bbmaj7 F6 | Gm7*2 F6 C7 | F6 F6 | C9 Gm7 | F6 C9 | F6 G9 | C6 C9 | F6 Dm7 | Bbmaj7 F6 | Bbmaj7*2 F6 C7 | C13 F6')
    # Refrenget på vibrafon, løst frasert
    a = mel('a4:1 a4:.5 a4:2.5 | a4:1 a4:.5 a4:2.5 | a4:1 c5:1 f4:1.5 g4:.5 | a4:3 r:1 | bb4:1 bb4:.5 bb4:2 bb4:.5 | bb4:.5 a4:1 a4:1.5 a4:.5 a4:.5 | a4:1 g4:.5 g4:1.5 a4:1 | g4:1.5 c5:2.5 | a4:1 a4:.5 a4:2.5 | a4:1 a4:.5 a4:2.5 | a4:1 c5:1 f4:1.5 g4:.5 | a4:3 r:1 | bb4:1 bb4:.5 bb4:2 bb4:.5 | bb4:.5 a4:1 a4:1.5 a4:.5 a4:.5 | c5:1 c5:.5 bb4:1.5 g4:1 | f4:3 r:1', v=.62)
    a = [(t, l, p + (12 if t >= 32 else 0), v) for t, l, p, v in a]  # første gang lunt og lavt, andre gang en oktav opp
    s.legg_til('vibrafon', VIB, blokk(a, sk, 2, .55), lu=-20.5, pan=-.12, rom=.25, los=.011, sent=.012, lp=9000)
    # Svarene: trompet med demper i hullene, så melodien i del to
    sv = mel('r:4 | r:1.5 c6:.5 a5:.5 g5:.5~ r:1 | r:4 | r:1 c5:.5 eb5 f5 a5:1.5 | r:4 | r:4 | r:4 | r:2 r:.5 e5:.5 g5 bb5 | r:4 | r:1.5 c6:.5 a5:.5 g5:.5~ r:1 | r:4 | r:1 a5:.5 c6 bb5 a5 g5 eb5~ | r:4 | r:4 | r:4 | r:1.5 a4:.5 c5 d5 e5 g5', v=.55)
    b = mel('c5:1.5 bb4:.5 a4:.5 g4:1.5 | f4:1 g4:.5 a4:1 f4:1.5 | g4:.5 a4 bb4 g4 a4:1 g4:1 | f4:.5 e4:1 f4:2.5 | c5:1.5 bb4:.5 a4:.5 g4:1.5 | f4:1 g4:.5 a4:1 f4:1.5 | g4:.5 a4 bb4 g4 a4:1 g4:1 | f4:.5 e4:1 f4:2.5', v=.6, t=64, okt=1)
    s.legg_til('trompet', 'sf:17:59', sv + b, kurve=[(0, .5), (64, .55), (80, .75), (96, .6), (128, .5)], lu=-22.5, pan=.28, rom=.3, los=.014, sent=.02)
    c = mel('r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | g4:1.5 a4:.5 bb4:1 g4:1 | a4:1.5 bb4:.5 c5:1 g4:1 | a4:.5 b4 c5:1 d5:.5 e5 f5:1 | e5:.5 d5:1 c5:2.5 | c5:1.5 bb4:.5 a4:.5 g4:1.5 | f4:1 g4:.5 a4:1 f4:1.5 | d5:.5 d5 d5 d5 c5:1 bb4:1 | a4:.5 g4:1 f4:2.5', v=.66, t=64, okt=1)
    s.legg_til('vibrafon2', VIB, blokk([x for x in c], sk, 2, .55), lu=-21, pan=-.12, rom=.25, los=.011, sent=.012, lp=9000)
    # Rytmen
    bs = [(t, 1.7, p, v) for t, d, p, v in gaabass(sk[:16], fro=5) if t % 2 == 0] + [(t - .5, .4, p, v * .6) for t, d, p, v in gaabass(sk[:16], fro=5) if t % 8 == 7] + gaabass([x for x in sk if x[0] >= 32], fro=8)
    s.legg_til('bass', BASS, bs, lu=-24, pan=.03, rom=.06, los=.007, hp=35, lp=3800)
    s.legg_til('visp', VISP, trom(40, 'x.x.x.x.', 32, v=.5) + trom(38, '..o...x.', 32, v=.6) + trom(44, '..x...x.', 32, v=.55), lu=-29, pan=-.05, rom=.14, los=.005, lyshet=-2)
    s.legg_til('fyll', VISP, [(t + x, .3, p, v) for t in (30, 62, 94, 126) for x, p, v in ((0, 38, .4), (.66, 40, .35), (1, 38, .55), (1.33, 38, .4), (1.66, 40, .65))] + [(t, 2, 57, .4) for t in (32, 64, 96)], lu=-32, pan=.05, rom=.2, los=.005, lyshet=-3)
    s.legg_til('ride', JAZZ, trom(51, 'x.xox.xo', 24, 32, v=.42) + trom(51, 'x...x...', 8, v=.3), lu=-33, pan=.25, rom=.12, los=.005, lyshet=-3)
    s.legg_til('gitar', GITAR, [(t, .55, p, .5 + .12 * (t % 2)) for t in range(128) for p in [x for a, l, x in [(q[0], q[1], q[2]) for q in legg(sk, 55, 3, True)] if a <= t < a + l][0]], lu=-28.5, pan=.42, rom=.08, los=.008, lp=4500)
    s.legg_til('bjeller', SLAG, trom(82, '..x...x.', 32, v=.5) + trom(82, 'o.o.o.o.', 8, 96, v=.4), lu=-34, pan=-.4, rom=.2, los=.006, kort=.5)
    s.legg_til('piano', PIANO, [x for x in rytme(legg(sk, 62, 4, True), [(1.5, .3, .8), (3.5, .5, .6)], .42) if x[0] >= 32], lu=-29.5, pan=-.38, rom=.15, los=.01)
    # Et varmt teppe av strykere under del to
    s.legg_til('strykere', FIO, flate(legg(sk, 67, 3, True), .5), kurve=[(0, .0), (30, .1), (48, .35), (64, .4), (96, .6), (112, .5), (126, .15), (128, .0)], lu=-29.5, pan=-.25, rom=.5, sent=-.05, lp=7000)
    s.legg_til('celli', CEO, flate([(t, l, [x - 12 for x in ps[:2]]) for t, l, ps in legg(sk, 62, 3, True)], .5), kurve=[(0, .0), (30, .1), (48, .35), (64, .4), (96, .6), (112, .5), (126, .15), (128, .0)], lu=-32, pan=.3, rom=.5, sent=-.05)
    s.sk, s.melodi = sk, ['vibrafon', 'trompet', 'vibrafon2']; return s, dict(lufs=-18)

# ---------------------------------------------------------------- tenk: tre lag over figuren fra Shchedryk
def tenk_lag():
    n = 24; bpm = 150; fig = [(0, 1, 'bb', 1.), (1, .5, 'a', .75), (1.5, .5, 'bb', .8), (2, 1, 'g', .85)]
    def figur(o, takter, v, tr=0): return [(3 * t + b, d * .8, nr(f'{p}{o}') + tr, v * a) for t in takter for b, d, p, a in fig]
    bs = 'g2 f2 eb2 d2 g2 f2 eb2 d2 eb2 bb2 c3 g2 c3 d3 eb3 d3 d2 d2 d2 d2 d2 d2 d2 d2'.split(); al = 'g4 f4 eb4 d4 g4 f4 eb4 d4 eb4 f4 eb4 d4 eb4 f#4 g4 f#4'.split()
    stig = 'd4:.5 e4 f#4 g4 a4 bb4 | c5:1.5 c5:.5 bb4:1 | d4:.5 e4 f#4 g4 a4 bb4 | c5:1.5 c5:.5 bb4:1 | d4:.5 e4 f#4 g4 a4 bb4 | c5:.5 bb4 a4 bb4 c5 d5 | eb5:.5 d5 c5 d5 eb5 f5 | f#5:.5 eb5 c5 a4 f#4 eb4'
    a = Laat('tenk-1', bpm, 3 * n, sal='studio')
    a.legg_til('pizz', PIZ1, figur(4, range(16), .55) + mel(stig, 48, .5), lu=-23, pan=-.3, rom=.3, los=.006)
    a.legg_til('pizzb', PIZB, [(3 * i, .8, nr(p), .7) for i, p in enumerate(bs)] + [(3 * i + 2, .5, nr(p) + (7 if i % 4 != 3 else 0), .35) for i, p in enumerate(bs)], lu=-24, pan=.2, rom=.2)
    a.legg_til('celesta', CEL, figur(5, range(0, 16), .34) + flytt(mel(stig, 48, .3), 0, 12), lu=-29, pan=.35, rom=.45)
    a.legg_til('klokke', SLAG, [(t, .2, 75, .22 if t % 3 else .34) for t in range(3 * n)], lu=-36, pan=.1, rom=.2, kort=.15)
    b = Laat('tenk-2', bpm, 3 * n, sal='sal')
    b.legg_til('spic', SPIC1, figur(5, range(16), .6) + flytt(mel(stig, 48, .62), 0, 12), lu=-23, pan=-.35, rom=.35, tidlig=.03, kort=.6)
    b.legg_til('spicb', SPICA, figur(4, range(16), .55) + mel(stig, 48, .55), lu=-25, pan=.1, rom=.3, tidlig=.03, kort=.6)
    b.legg_til('bratsj', BRA, [(3 * i, 2.9, nr(p), .6) for i, p in enumerate(al)] + mel('a4:3 bb4 a4 g4 a4 c5 bb4 a4', 48), kurve=[(0, .35), (12, .5), (24, .45), (36, .6), (48, .5), (66, .85), (72, .4)], lu=-26, pan=.25, rom=.5, sent=-.06)
    b.legg_til('celli', CEO, [(3 * i, 2.9, nr(p) + 12, .6) for i, p in enumerate(bs)], kurve=[(0, .4), (24, .5), (48, .5), (66, .9), (72, .45)], lu=-25, pan=.35, rom=.4, sent=-.06)
    b.legg_til('kontrabass', KBA, [(3 * i, 2.8, nr(p), .6) for i, p in enumerate(bs)], kurve=[(0, .4), (48, .5), (66, .85), (72, .4)], lu=-26, pan=.15, rom=.25, sent=-.05)
    c = Laat('tenk-3', bpm, 3 * n, sal='sal')
    c.legg_til('pauke', PAUKE, [(3 * i, 1, nr(p), .62) for i, p in enumerate(bs)] + [(3 * i + 1.5, .5, nr(p), .4) for i, p in enumerate(bs) if i % 2] + [(3 * i + 2, .5, nr(p), .5) for i, p in enumerate(bs) if i > 11], lu=-24, rom=.35, slipp=1.2)
    c.legg_til('skarp', SLAG, [(t * .5, .1, 40, .22 + .5 * (t / (6 * n)) ** 2 + (.12 if t % 6 == 0 else .05 if t % 3 == 0 else 0)) for t in range(6 * n) if t % 6 in (0, 1, 3, 4, 5)], lu=-29, pan=.12, rom=.3, los=.003)
    c.legg_til('tremolo', 'sf:21:44', [(48 + 3 * i, 2.95, nr(p), .6) for i, p in enumerate('d5 eb5 e5 f5 f#5 g5 a5 a5'.split())] + [(24 + 3 * i, 2.95, nr(p), .5) for i, p in enumerate('g5 f5 eb5 d5 eb5 f#5 g5 f#5'.split())], kurve=[(0, .2), (24, .3), (48, .4), (70, .95), (72, .2)], lu=-27, pan=-.3, rom=.5)
    c.legg_til('horn', HORN, mel('g3:3 f3 eb3 d3 g3 f3 eb3 d3 eb3 d3 c3 bb2 c3 d3 eb3 d3 | d3 eb3 e3 f3 f#3 g3 a3 a3', 0, .7), kurve=[(0, .3), (24, .45), (48, .4), (70, .95), (72, .3)], lu=-26, pan=-.15, rom=.5, sent=-.05)
    c.legg_til('basstromme', SLAG, [(3 * i, .5, 36, .55 if i % 4 else .75) for i in range(n)], lu=-29, rom=.3)
    c.legg_til('cymbal', SLAG, [(66, 5, 48, .6)], lu=-30, pan=.3, rom=.4, slipp=.6)
    return [(a, dict(lufs=-22)), (b, dict(lufs=-21)), (c, dict(lufs=-21))]

# ---------------------------------------------------------------- fort2: I Dovregubbens hall
DG1 = "b2:.5 c#3 d3 e3 f#3 d3 f#3:1 | f3:.5! c#3 f3:1 e3:.5! c3 e3:1 | b2:.5 c#3 d3 e3 f#3 d3 f#3 b3 | a3:.5! f#3 d3 f#3 a3:2"
DG2 = "f#3:.5 g#3 a#3 b3 c#4 a#3 c#4:1 | d4:.5! a#3 d4:1 c#4:.5! a#3 c#4:1 | f#3:.5 g#3 a#3 b3 c#4 a#3 c#4:1 | d4:.5! a#3 d4:1 c#4:2"
def fort2():
    s = Laat('fort2', 144, 96, sal='sal'); T = 16
    def tema(o, deler, v=.8): return [x for i, d in enumerate(deler) if d.strip() for x in mel({'a': DG1, 'b': DG2}[d], i * T, v * (.85 + .03 * i), o, leg=.55)]
    form = 'aabbaa'; sk = skjema('B5 | B5 | B5 | D5 | ' * 2 + 'F# | F#aug F# | F# | F#aug F# | ' * 2 + 'Bm | C# C | Bm | D | Bm | C# C | Bm | D F#7')
    s.legg_til('cellopizz', PIZC, tema(0, 'aa    '), lu=-21, pan=.3, rom=.3); s.legg_til('fagott', 'vsco:BassoonStac', tema(0, form), lu=-22, pan=-.1, rom=.3, tidlig=.02)
    s.legg_til('celli', SPICC, tema(0, ['', 'a', 'b', 'b', 'a', 'a']), lu=-21, pan=.35, rom=.25, tidlig=.03, kort=.7); s.legg_til('basser', SPICB, tema(-1, ['', '', '', 'b', 'a', 'a']) , lu=-24, pan=.2, rom=.2, tidlig=.03, kort=.7)
    s.legg_til('fioliner', SPIC1, tema(2, ['', '', 'b', 'b', 'a', 'a']), lu=-21, pan=-.4, rom=.3, tidlig=.03, kort=.6); s.legg_til('bratsjer', SPICA, tema(1, ['', '', 'b', 'b', 'a', 'a']), lu=-23, pan=.05, rom=.3, tidlig=.03, kort=.6)
    s.legg_til('piccolo', 'vsco:PiccoloStac', tema(3, ['', '', '', 'b', '', 'a']), lu=-25, pan=-.2, rom=.35, tidlig=.02); s.legg_til('obo', 'vsco:OboeStac', tema(2, ['', 'a', 'b', '', 'a', 'a']), lu=-25, pan=-.15, rom=.35, tidlig=.02); s.legg_til('klarinett', 'vsco:ClarinetStac', tema(1, ['', 'a', '', 'b', 'a', 'a']), lu=-25, pan=.15, rom=.3, tidlig=.02)
    b, a = umpa(sk, 35, .8, 1, 62, 3)
    s.legg_til('tuba', TUS, b, lu=-24, pan=.1, rom=.2, tidlig=.02); s.legg_til('hornpa', HOS, a, lu=-26, pan=-.3, rom=.35, tidlig=.02); s.legg_til('pizzpa', PIZA, a, lu=-27, pan=.1, rom=.3)
    s.legg_til('messing', TBS, [(t, d, p, v) for t, d, p, v in tema(1, ['', '', '', '', 'a', 'a']) ], lu=-22, pan=.3, rom=.35, tidlig=.02); s.legg_til('trompet', TPS, tema(2, ['', '', '', '', '', 'a']) + [(t, .4, p, .8) for t, l, ps in legg(skjema('Bm | C# C | Bm | D'), 67, 3) for p in ps for t in [64 + t]], lu=-23, pan=.2, rom=.35, tidlig=.02)
    s.legg_til('pauke', PAUKE, [(t, .5, nr('b2') if ved(sk, t) in ('Bm', 'D') else nr('f#2') + 0, .5 + .3 * (t > 60)) for t in range(0, 96, 2)] + [(t + .5, .3, nr('f#2'), .5) for t in range(63, 96, 4)] + [(92 + i * .5, .3, nr('f#2'), .4 + i * .06) for i in range(8)], lu=-24, rom=.3, slipp=.9)
    s.legg_til('slagverk', SLAG, [(t, .5, 36, .6 if t % 4 else .8) for t in range(32, 96, 2)] + [(t + 1, .2, 54, .5) for t in range(32, 96, 2)] + [(t, .2, 38, .6) for t in range(65, 96, 2)] + [(64, 3, 49, .9), (80, 3, 49, 1.)] + [(94 + i * .25, .1, 40, .5 + i * .05) for i in range(8)], lu=-26, pan=.05, rom=.3, slipp=1.)
    s.legg_til('tikk', SLAG, [(t * .5, .1, 76 if t % 2 else 77, .4) for t in range(0, 64)], lu=-33, pan=-.35, rom=.25)
    s.sk, s.melodi = sk, ['fagott', 'fioliner', 'celli']; return s, dict(lufs=-17)

# ---------------------------------------------------------------- fort3: Jingle Bells som polka med trekkspill
def fort3():
    s = Laat('fort3', 172, 128, sv=.53, sal='klubb')
    sk = skjema('F | F | F | Bb | Bb | C7 | C7 | F | F | F | F | Bb | Bb | C7 | C7 | F C7 | F | F | F | F | Bb | F | G7 | C7 | F | F | F | F7 | Bb | F | C7 | F C7')
    v, r = mel(JB_VERS, 0, .74, 0, .7), mel(JB_REF, 64, .8, 0, .7)
    s.legg_til('trekkspill', 'sf:8:21', blokk(flytt(v, 0, 12), sk, 1, .6) + blokk(flytt(r, 0, 12), sk, 2, .6), lu=-20.5, pan=-.2, rom=.2, los=.008, lp=9500)
    s.legg_til('klarinett', 'vsco:ClarinetStac', [x for x in flytt(r, 0, 12)] + mel('r:32 c5:.5 d5 e5 f5 g5 a5 bb5 b5 c6:1 a5 f5 c5 | r:20', 0, .7), lu=-23, pan=.35, rom=.25, tidlig=.02)
    b, a = umpa(sk, 29, .85, 1, 62, 3)
    s.legg_til('tuba', TUS, b, lu=-22, pan=.05, rom=.12, tidlig=.02); s.legg_til('banjo', 'sf:0:105', a + [(t + .5, .2, p, x * .55) for t, d, p, x in a], lu=-26, pan=.4, rom=.12); s.legg_til('hornpa', HOS, a, lu=-26, pan=-.35, rom=.25, tidlig=.02)
    s.legg_til('trompeter', TPS, blokk([x for x in flytt(r, 0, 0) if x[0] >= 96], sk, 2, .8) + mel("r:12 f5:.5' f5' a5:1' c6:1' r:1 | r:12 e5:.5' e5' g5:1' c5:1' r:1", 0, .75) + mel("r:8 r:4 f5:.5' f5' a5:1' c6:1' r:1", 64, .75), lu=-22, pan=.2, rom=.3, tidlig=.02)
    s.legg_til('trombone', TBS, mel("r:14 bb2:.5 b2 | c3:1' r:15 r:1", 0, .8) + mel("r:14 f3:1' f3:1' | r:16 | r:14 e3:1 eb3 | d3:1' ", 64, .8), lu=-24, pan=.3, rom=.25, tidlig=.02)
    s.legg_til('xylofon', 'vsco:Xylophone', [(t, .3, p + 24, x * .8) for t, d, p, x in v if 32 <= t < 64] + [(t, .3, p + 12, x * .8) for t, d, p, x in r if t >= 96], lu=-25, pan=-.4, rom=.2)
    s.legg_til('trommer', JAZZ, trom(36, 'x.......x.......', 32, v=.8) + trom(38, '....x.......x...', 32, v=.62) + trom(38, '..............oo', 32, v=.5) + trom(42, 'x.o.x.o.x.o.x.o.', 32, v=.45) + [(0, 2, 49, .7), (64, 2, 49, .8), (96, 2, 57, .8)] + [(60 + i * .5, .2, 38, .5 + i * .05) for i in range(8)] + [(124 + i * .5, .2, 38, .5 + i * .05) for i in range(8)], lu=-24, rom=.12, los=.004)
    s.legg_til('bjeller', SLAG, trom(82, 'x.o.x.o.', 32, v=.6), lu=-31, pan=-.3, rom=.15, kort=.35)
    s.sk, s.melodi = sk, ['trekkspill', 'klarinett']; return s, dict(lufs=-17)

# ---------------------------------------------------------------- fort1: julejigg med fele, fløyte og bodhrán
def fort1():
    s = Laat('fort1', 258, 192, sal='klubb'); T = 24
    B = "g4:1 g4 g4 | f#4:2 f#4:1 | g4:1 f#4 e4 | d4:2 a4:1 | b4:1 a4 g4 | d5:1 d4 d4:.5 d4 | e4:1 a4 f#4 | g4:2 d4:1"
    A = "g4:1 g4:.5 a4 g4 f#4 | e4:1 e4 e4 | a4 a4:.5 b4 a4 g4 | f#4:1 d4 d4 | b4 b4:.5 c5 b4 a4 | g4:1 e4 d4:.5 d4 | e4:1 a4 f#4 | g4:2 d4:1"
    VAR = "g4:.5 b4 d5 b4 g4 f#4 | e4 g4 c5 g4 e4 g4 | a4 c#5 e5 c#5 a4 g4 | f#4 a4 d5 a4 f#4 d4 | b4 d5 f#5 d5 b4 a4 | g4 b4 e5 b4 d4 d4 | e4 a4 c5 a4 f#4 a4 | g4 b4 d5 b4 g4 d4"
    K = "g4:1 g4 g4 | a4:2 g4:1 | g4:1.5 f#4:.5 e4:1 | d4:3 | e4:2 d4:1 | e4:2 f#4:1 | g4:3 | g4:2 d5:1"; K2 = "d5:2 c5:1 | b4:2 a4:1 | b4:2 a4:1 | g4:3 | e4:2 d4:1 | e4:2 f#4:1 | g4:3 | g4:2 d4:1"  # Good King Wenceslas i tretakt
    aS, bS = 'G C A7 D7 B7 Em C*1_D7 G', 'G D Em D G D C*1_D7 G'
    def sk3(t, t0):
        ut = []
        for i, x in enumerate(t.split()):
            if '_' in x: ut += [(t0 + 3 * i, 1, 'Am7'), (t0 + 3 * i + 1, 2, 'D7')]
            else: ut.append((t0 + 3 * i, 3, x))
        return ut
    kS, kS2 = 'G D7 Em D C D7 G G', 'G G D7 G C D7 G G'; form = [(A, aS), (VAR, aS), (B, bS), (A, aS), (K, kS), (K2, kS2), (B, bS), (A, aS)]; sk = [x for i, (_, k) in enumerate(form) for x in sk3(k, i * T)]
    d = [mel(m, i * T, .78, 0, .8) for i, (m, _) in enumerate(form)]; L = lambda ix, o=0, v=1.: [y for i in ix for y in flytt(d[i], 0, 12 * o, v)]
    s.legg_til('fele', 'sf:0:110', L((0, 1, 2, 3), 1) + L((6, 7), 1), lu=-20.5, pan=-.25, rom=.25, los=.007, lp=9500); s.legg_til('fele2', 'vsco:SViolinSpic', L((1, 3, 5, 7), 1), lu=-24, pan=-.4, rom=.3, tidlig=.02)
    s.legg_til('floyte', 'vsco:FluteStac', L((2, 4, 5, 7), 1) + L((3,), 2, .8), lu=-22.5, pan=.25, rom=.35, tidlig=.02); s.legg_til('tinn', 'sf:0:72', L((4, 5, 7), 2, .8), lu=-25, pan=.35, rom=.35, los=.007)
    s.legg_til('trekkspill', 'sf:0:21', blokk(L((3, 5, 7), 0), sk, 1, .6) + [(t, .5 * l, p, .55) for t, l, ps in legg(sk, 60, 3) for p in ps if t % 3 == 0], lu=-25, pan=.4, rom=.2)
    bs = [(t, .9, 36 + (akkord(a)[1]) % 12 if akkord(a)[1] % 12 >= 2 else 48 + akkord(a)[1] % 12, .85) for t, l, a in sk]; s.legg_til('bass', PIZB, bs, lu=-23, pan=.05, rom=.15); s.legg_til('bass2', BASS, [(t, 1.6, p - (12 if p > 45 else 0), v) for t, _, p, v in bs], lu=-25, rom=.05, lp=3000)
    gt = [(t + x, .8, p, v) for t, l, ps in legg([(3 * i, 3, ved(sk, 3 * i)) for i in range(64)], 60, 4) for x, v in ((0, .75), (1, .4), (2, .58)) for p in ps]; s.legg_til('gitar', 'sf:0:25', gt, lu=-26.5, pan=-.45, rom=.12, los=.009)
    bod = [(3 * i + x, .3, p, v * (1 if i % 2 == 0 else .82)) for i in range(64) for x, p, v in ((0, 64, .85), (1, 63, .35), (1.5, 63, .3), (2, 63, .6), (2.5, 63, .3))]; s.legg_til('tromme', SLAG, bod, lu=-24, rom=.2, hp=50); s.legg_til('dunk', SLAG, [(3 * i, .5, 36, .6 if i % 2 else .85) for i in range(24, 64)], lu=-28, rom=.15)
    s.legg_til('tamburin', SLAG, [(3 * i + x, .1, 54, v) for i in range(72 // 3, 64) for x, v in ((0, .35), (1, .25), (2, .5))], lu=-31, pan=.3, rom=.25); s.legg_til('bjeller', SLAG, [(3 * i, .4, 82, .5) for i in range(64)], lu=-33, pan=-.3, rom=.2, kort=.4)
    s.legg_til('skjeer', SLAG, [(3 * i + x, .1, 75, v) for i in range(96 // 3, 64) for x, v in ((0, .5), (1, .3), (1.5, .3), (2, .4))], lu=-33, pan=.45, rom=.2, kort=.1)
    s.sk, s.melodi = sk, ['fele', 'floyte']; return s, dict(lufs=-17)

# ---------------------------------------------------------------- rolig: etter Sukkerfeens dans
SF = "r:.5 g6:.25 e6 g6:.5 f#6 | d#6:.5 e6 d6:.25 d6 d6:.5 | c#6:.25 c#6 c#6:.5 c6:.25 c6 c6:.5 | b5:.25 e6 c6 e6 b5:.5 r | r:.5 g5:.25 e5 g5:.5 f#5 | c6:.5 b5 g6:.25 g6 g6:.5 | f#6:.25 f#6 f#6:.5 e6:.25 e6 e6:.5 | d#6:.25 f#6 e6 f#6 d#6:.5 r"
def rolig():
    s = Laat('rolig', 74, 56, sal='sal')
    s.legg_til('celesta', CEL, mel(SF, 8, .6) + mel(SF, 24, .62) , lu=-20.5, pan=.1, rom=.4, los=.006)
    sk = skjema('Em | Em | E7 | Am | Em | C | F#7 | B7', 2); q = []
    for k in (4, 12):
        for t, l, a in sk: r, b, kk = akkord(a); q += [(2 * k + t + i * .5, .3, [40 + (r - 4) % 12, 52 + (r + 7 - 4) % 12][i % 2] + (0 if i % 2 == 0 else 0), .6 - .12 * (i % 2)) for i in range(int(l * 2))]
    q += [(i * .5, .3, [40, 47][i % 2], .55) for i in range(16)] + [(40 + i * .5, .3, [40, 47, 39, 47, 38, 47, 37, 45][i // 4 % 4 * 2 + i % 2], .55) for i in range(32)]
    s.legg_til('pizz', PIZC, q, lu=-24, pan=.3, rom=.35); s.legg_til('pizz2', PIZA, [(t + 0, d, p + 24, v * .8) for t, d, p, v in q if (t * 2) % 2 == 1], lu=-27, pan=-.3, rom=.35)
    s.legg_til('bassklarinett', 'vsco:ClarinetSus', mel('r:3 e4:.25 d4 c#4 c4 | b3:1 r:3 | ', 12, .6, -1) + mel('r:3 b4:.25 a#4 a4 g#4 | g4:.5 r', 28, .6, -1) + mel('r:3 e4:.25 d4 c#4 c4 | b3:1 r', 28 + 4, .6, -1), lu=-24, pan=-.2, rom=.4, tidlig=.03, slipp=.15)
    f = mel("r:1 b2:.5' b2:.25 c3 | d3:.5' b2' d3:1 | c#3:.5' a2' c#3:1 | c3:.5' a2' c3:1 | b2:.5' g2' b2:1 | r:1 b2:.5' b2:.25 c3 | d3:.5' f3' e3' d3' | c3:.5' b2' a2' f#2' ", 40, .7)
    s.legg_til('fagott', 'vsco:BassoonStac', f + mel("e2:.5' r:3.5", 0, .6), lu=-22, pan=-.15, rom=.35, tidlig=.02)
    s.legg_til('svar', CEL, mel('r:3 e6:.25 g6 f#6 d#6 | r:3 e6:.25 a6 g6 e6 | r:3 d6:.25 g6 f#6 d6 | r:2 d#6:.25 e6 f#6 a6 b6 c7 b6:.5', 40, .5), lu=-24, pan=.2, rom=.45)
    s.legg_til('strykere', 'sf:21:44', flate(legg(skjema('Em | E7 | A | Am | Em | Em | F | B7', 2), 64, 3), .5) and [(40 + t, l * .98, p, .5) for t, l, ps in legg(skjema('Em | E7 | A | Am | Em | Em | F | B7', 2), 66, 3) for p in ps], kurve=[(0, .2), (40, .15), (54, .5), (56, .2)], lu=-31, pan=-.3, rom=.5)
    s.legg_til('triangel', SLAG, [(t, 1, 81, .3) for t in (8, 16, 24, 32, 40, 48)], lu=-36, pan=.4, rom=.4)
    s.sk, s.melodi = None, ['celesta']; return s, dict(lufs=-19)

# ---------------------------------------------------------------- kupp: tyvemusikk
def kupp():
    s = Laat('kupp', 112, 88, sv=.66, sal='klubb'); R = 22
    riff = "c2:1 r:.5 eb2:.5 f2:1 f#2 | g2:1 r:.5 bb2:.5 a2:1 ab2 | g2:1 r:.5 eb2:.5 f2:1 d2 | c2:1 r:.5 g1:.5 c2:1 r"
    br = "ab1:1 r:.5 c2:.5 eb2:1 c2 | ab1:1 r:.5 c2:.5 eb2:1 e2 | f2:1 ab2 g2 f2 | g2:1 f2 eb2 d2 | ab1:1 c2 eb2 gb2 | g1:1 b1 d2 f2"
    s.legg_til('bass', BASS, mel(riff, 0, .74) + mel(riff, 16, .74) + mel(riff, 32, .76) + mel(br, 48, .74) + mel(riff, 72, .76), lu=-22, rom=.07, los=.006, hp=35, lp=4200)
    s.legg_til('basspizz', PIZB, [(t, .5, p, .55) for t, d, p, v in mel(riff, 0) + mel(riff, 16) + mel(riff, 32) + mel(br, 48) + mel(riff, 72)], lu=-29, pan=.1, rom=.15)
    m = "r:2 r:.5 g4:.5 bb4 b4 | c5:1.5 bb4:.5 g4:1 r | r:1.5 f#4:.5 g4:.5 bb4 g4 f4 | eb4:.5 c4:2.5 r:1 | r:2 r:.5 g4:.5 bb4 b4 | c5:1 eb5:.5 c5 bb4 g4:1.5 | r:1.5 f#4:.5 f4:.5 eb4 c4 bb3 | c4:3 r:1"
    b = "r:.5 c5:.5 eb5:1 r:.5 c5:.5 d5 eb5 | f5:1.5 eb5:.5 c5:2 | r:.5 ab4:.5 c5 eb5 f5:1 eb5:.5 c5 | d5:1.5 b4:.5 g4:2 | gb5:1.5 eb5:.5 c5:1 ab4 | g4:.5 ab4 b4 d5 f5:1 r"
    s.legg_til('trompet', 'sf:17:59', mel(m, 16, .66) + mel(b, 48, .72), kurve=[(0, .5), (16, .5), (30, .65), (48, .6), (66, .85), (72, .5), (88, .5)], lu=-20.5, pan=.18, rom=.35, los=.016, sent=.025)
    s.legg_til('visp', VISP, trom(40, 'x...x...', R, v=.45) + trom(38, '.o.....o', R, v=.35) + trom(44, '..x...x.', R, v=.5), lu=-31, pan=-.1, rom=.15); s.legg_til('ride', JAZZ, trom(51, 'x..ox..o', R - 4, 16, v=.4), lu=-34, pan=.3, rom=.15, lyshet=-3)
    s.legg_til('knips', 'egen:knips', trom(60, '..x...x.', R, v=.7), lu=-27, pan=-.22, rom=.3, los=.007, rett=True)
    ti = "r:.5 c4:.5' eb4' c4' f#4' r:1.5 | r:.5 c4:.5' eb4' c4' a4' r:1.5 | r:.5 b3:.5' d4' f4' ab4' r:1.5 | c4:.5' g4' c5:1' r:2"
    s.legg_til('taspiss', PIZ1, flytt(mel(ti, 0, .55), 0, 12) + flytt(mel(ti, 32, .55), 0, 12) + flytt(mel(ti, 72, .55), 0, 12), lu=-25, pan=-.35, rom=.3)
    s.legg_til('vibrafon', VIB, rytme(legg(skjema('Cm6 | Cm6 | G7b9 | Cm6 |' * 3 + 'Abmaj7 | Abmaj7 | Fm7 | G7b9 | Ab7 | G7#9 |' + 'Cm6 | Cm6 | G7b9 | Cm6'), 60, 3, True), [(1.5, .4, .9), (3, .8, .6)], .5), lu=-28, pan=-.3, rom=.35, los=.01)
    s.legg_til('trombone', 'vsco:TromboneSus', mel('r:3.5 g3:.5 | c3:2 r:14 | r:12 r:2 ab2:1 g2', 32, .5) + mel('ab2:4 | ab2 | f2 | g2 | ab2 | g2', 48, .45), lu=-29, pan=.35, rom=.4, slipp=.25)
    s.legg_til('barisax', 'sf:17:67', mel("r:2 r:.5 eb3:.5' d3:1' | r:4 | r:2 r:.5 d3:.5' b2:1' | c3:1' r:3", 32, .6) + mel("r:2 r:.5 eb3:.5' d3:1' | r:4 | r:2 r:.5 d3:.5' b2:1' | c3:1' r:3", 72, .6), kurve=[(0, .6), (88, .6)], lu=-27, pan=.25, rom=.25)
    s.legg_til('strykere', 'sf:21:44', [(48 + t, l * .98, p, .5) for t, l, ps in legg(skjema('Ab | Ab | Fm | G7 | Ab7 | G7'), 70, 3) for p in ps], kurve=[(0, .2), (48, .2), (70, .7), (72, .1), (88, .1)], lu=-31, pan=-.3, rom=.5)
    s.sk, s.melodi = skjema('Cm6 | Cm6 | G7b9 | Cm6 |' * 3 + 'Abmaj7 | Abmaj7 | Fm7 | G7b9 | Ab7 | G7#9 |' + 'Cm6 | Cm6 | G7b9 | Cm6'), ['trompet']; return s, dict(lufs=-18)

# ---------------------------------------------------------------- kasino: storband
def kasino():
    s = Laat('kasino', 178, 160, sv=.62, sal='klubb')
    ak = 'Dm6 | Dm7 Bbmaj7 | Bb6 Gm7 | A7*3 Dm6 | Dm6 | Dm7 Bbmaj7 | Bb6 Gm7 | A7 D7 | Gm7 C7 | F6 C7 | Dm6 E7b9 | C7 C9sus | F6*2 Gm7 A7 | A7*2 Dm7 A7 | Dm6*3 D7 | Gm7 C9sus | F6 Gm7 Am7 Bb6 | A7*2 Dm7 A7 | Dm6 | Em7b5*2 A7 Dm6'
    sk = skjema(ak + '|' + ak); g = [(t - 1, d, p, v) for t, d, p, v in mel(GUDS, 0, .76, leg=.8)]
    jazz = [(t - .5 if (t % 4) in (2,) and d <= 1 else t, d, p, v) for t, d, p, v in g]; f1 = [x if x[0] >= 0 else (x[0] + 160, *x[1:]) for x in jazz]; f2 = [(t + 80, d, p, v) for t, d, p, v in jazz]
    s.legg_til('sakser', 'sf:0:65', blokk(flytt(f1, 0, 12), sk, 0), lu=-22, pan=-.25, rom=.2, los=.01); s.legg_til('sakser2', 'sf:0:66', [x for x in blokk(flytt(f1, 0, 12), sk, 3, .8) if x[2] not in [q[2] for q in flytt(f1, 0, 12) if q[0] == x[0]]] + flytt(f1, 0, 0, .8), lu=-23, pan=-.35, rom=.2, los=.012); s.legg_til('barisax', 'sf:0:67', flytt(f1, 0, -12, .8), lu=-27, pan=-.45, rom=.15, los=.012)
    s.legg_til('trompeter', TPS, [x for x in blokk(flytt(f2, 0, 12), sk, 3, .85)], lu=-20.5, pan=.25, rom=.3, los=.009, tidlig=.02)
    st = [(3.5, .3, 1.), (1.5, .3, .8)]; s.legg_til('stotmessing', TPS, [x for x in rytme(legg(sk, 70, 4, True), st, .7) if x[0] % 16 >= 12 and x[0] < 80], lu=-23, pan=.3, rom=.3, tidlig=.02)
    s.legg_til('tromboner', TBS, [x for x in rytme(legg(sk, 55, 3, True), [(0, .5, .7), (1.5, .3, 1.), (3.5, .3, .9)], .7) if x[0] >= 80 or x[0] % 16 >= 12], lu=-23.5, pan=.38, rom=.25, tidlig=.02)
    s.legg_til('bass', BASS, gaabass(sk, fro=11, v=.8), lu=-22.5, rom=.06, los=.006, hp=35, lp=4200); s.legg_til('gitar', GITAR, [(t, .5, p, .55 + .1 * (t % 2)) for t in range(160) for p in [q[2] for q in legg(sk, 56, 3, True) if q[0] <= t < q[0] + q[1]][0]], lu=-30, pan=.45, rom=.08, lp=4500)
    s.legg_til('piano', 'sf:0:0', [x for x in rytme(legg(sk, 66, 4, True), [(.5, .3, .8), (2, .3, .7), (3.5, .4, 1.)], .6) if x[0] % 8 >= 4], lu=-27, pan=-.4, rom=.12)
    s.legg_til('trommer', JAZZ, trom(51, 'x.xox.xo', 40, v=.62) + trom(44, '..x...x.', 40, v=.6) + trom(36, 'o.o.o.o.', 40, v=.5) + trom(38, '.......o', 40, v=.55) + [(t + .5 * i, .2, 38, .45 + .06 * i) for t in (76, 156) for i in range(8)] + [(80, 3, 49, .85), (0, 3, 49, .7), (112, 3, 57, .7)] + [(t + 3.5, .2, 38, .8) for t in range(80, 160, 8)], lu=-24, rom=.14, los=.005)
    s.legg_til('bjeller', SLAG, trom(82, '..x...x.', 40, v=.5), lu=-33, pan=-.35, rom=.15, kort=.4)
    s.sk, s.melodi = sk, ['sakser', 'trompeter']; return s, dict(lufs=-17)

# ---------------------------------------------------------------- vedde: tikkende og lystig
def vedde():
    s = Laat('vedde', 116, 32, sal='studio')
    s.legg_til('pizz', PIZC, mel("c3:.5' g3' e3' g3' | c3:.5' g3' eb3' g3' | d3:.5' f3' b2' f3' | g2:.5' d3' b2' g2' | c3:.5' g3' e3' g3' | a2:.5' e3' c#3' e3' | d3:.5' a3' ab3' f3' | g2:.5' ab2' a2' b2'".replace('| ', '| '), 0, .7) + mel("c3:.5' g3' e3' g3' | c3:.5' g3' eb3' g3' | d3:.5' f3' b2' f3' | g2:.5' d3' b2' g2' | c3:.5' bb2' a2' ab2' | g2:.5' f2' e2' eb2' | d2:.5' f#2' a2' c3' | b2:.5' g2' a2' b2'", 16, .7), lu=-22, pan=.25, rom=.25)
    s.legg_til('fagott', 'vsco:BassoonStac', mel("r:1 e4:.5' g4' r:1 eb4:.5' g4' r:1 f4:.5' d4' g3:1' r | r:1 e4:.5' g4' r:1 c#4:.5' e4' r:1 ab3:.5' f4' r:2 | r:1 e4:.5' g4' r:1 eb4:.5' g4' r:1 f4:.5' d4' g3:1' r | r:4 r:4", 0, .7), lu=-22, pan=-.2, rom=.3, tidlig=.02)
    s.legg_til('celesta', CEL, mel('r:7 g5:.25 a5 b5 d6 | c6:.5 r:6.5 r | g5:.25 ab5 a5 b5 | c6:.5 r:7.5 | r:7 g6:.25 f6 d6 b5', 0, .5), lu=-24, pan=.3, rom=.35)
    s.legg_til('treblokk', 'sf:0:115', [(t * .5, .1, 84 if t % 2 == 0 else 79, .6 if t % 4 == 0 else .4) for t in range(64)], lu=-27, pan=.08, rom=.2, los=.002); s.legg_til('klokketikk', SLAG, [(t, .1, 75, .3) for t in range(32)], lu=-33, pan=-.35, rom=.2, kort=.12)
    s.legg_til('tremolo', 'sf:21:44', [(24, 7.6, p, .5) for p in (nr('d5'), nr('g5'), nr('b5'))], kurve=[(0, .05), (24, .1), (31.6, .9), (32, .05)], lu=-28, pan=-.2, rom=.4)
    return s, dict(lufs=-19)

# ---------------------------------------------------------------- stilling: tavla, med avslutning
def stilling():
    s = Laat('stilling', 132, 24, sal='sal', sloyfe=False, hale=2.6); sk = skjema('F Dm | Bb F | C7 F | F/C C7 F*2 | F Dm | Bb C7')
    m = mel("c5:.75! bb4:.25 a4:1' g4:1' f4' g4' a4' f4' g4:.5 a4 bb4 g4 a4:1.5 g4:.5 f4:1' e4' f4:1 r", 0, .82, 0, .8)
    s.legg_til('trompeter', TPS, blokk(flytt(m, 0, 12), sk, 2, .85) + [(t, d, p, .95) for t, d in ((16, .3), (16.5, .3), (17, .8), (18, .8), (19, .8)) for p in {16: (65, 69, 72), 16.5: (65, 69, 72), 17: (69, 72, 77), 18: (70, 74, 77), 19: (70, 74, 79)}[t]], lu=-20.5, pan=.2, rom=.35, tidlig=.02)
    s.legg_til('slutt', TPT, [(20, 3.2, p, .9) for p in (nr('f5'), nr('a5'), nr('c6'))], kurve=[(0, .7), (20, .95), (20.7, .55), (23, .95), (24, .5)], lu=-20.5, pan=.2, rom=.4); s.legg_til('horn', HORN, flytt([x for x in m], 0, 0) + [(20, 3.2, p, .9) for p in (nr('f4'), nr('a4'), nr('c5'))], kurve=[(0, .8), (24, .9)], lu=-24, pan=-.3, rom=.4)
    b, a = umpa(sk, 36, .85); s.legg_til('tuba', TUS, b + [(20, 2.5, nr('f2'), .9)], lu=-23, rom=.2, tidlig=.02); s.legg_til('tromboner', TBS, a + [(t, .4, p, .85) for t in (16, 16.5, 17, 18, 19) for p in (53, 57, 60)], lu=-24, pan=.35, rom=.3, tidlig=.02)
    s.legg_til('tbsus', TBN, [(20, 3.2, p, .9) for p in (nr('f3'), nr('c4'))], kurve=[(0, .8), (24, .9)], lu=-24, pan=.3, rom=.3)
    s.legg_til('fioliner', SPIC1, flytt(m, 0, 12) + [(16 + i * .25, .2, p, .7) for i, p in enumerate([77, 79, 81, 82, 84, 86, 88, 89, 88, 86, 84, 82, 81, 79, 77, 76])], lu=-23, pan=-.4, rom=.35, tidlig=.03, kort=.6)
    s.legg_til('klokkespill', GLOCK, flytt(m, 0, 24, .8) + [(20, 2, nr('f7') - 12, .8)], lu=-26, pan=-.2, rom=.35); s.legg_til('pauke', PAUKE, [(t, .5, nr('f2') if ved(sk, t)[0] in 'FDB' else nr('c2') + 12, .7) for t in range(0, 16, 2)] + [(16 + i * .25, .2, nr('c3'), .4 + .03 * i) for i in range(16)] + [(20, 2, nr('f2'), 1.)], lu=-23, rom=.3, slipp=1.5)
    s.legg_til('slagverk', SLAG, trom(38, '....x.......x.oo', 4, v=.7) + trom(54, 'x.x.x.x.', 4, v=.5) + [(0, 2, 49, .8), (20, 5, 49, 1.), (20, 1, 36, .9), (16, 4, 47, .8)], lu=-25, pan=.1, rom=.3, slipp=2.5)
    s.sk, s.melodi = sk, ['trompeter']; return s, dict(lufs=-16)

# ---------------------------------------------------------------- finale: stort alvor
def finale():
    s = Laat('finale', 84, 48, sal='kirke'); ak = 'Dm | Dm | Bb | A7 | Dm | Gm | Bb | A7 | Dm | C | Bb | Asus4 A'; sk = skjema(ak)
    ost = [(t + i * .25, .2, p, .5 + (.25 if i == 0 else .08 if i % 2 == 0 else 0)) for t in range(48) for i, p in enumerate([(lambda r, k: [57 + (r + k[0] - 9) % 12, 57 + (r + k[2 % len(k)] - 9) % 12, 57 + (r + k[1] - 9) % 12, 57 + (r + k[2 % len(k)] - 9) % 12])(akkord(ved(sk, t))[0], akkord(ved(sk, t))[2])][0])]
    s.legg_til('ostinat', SPICA, ost, lu=-24, pan=.15, rom=.25, tidlig=.03, kort=.5); s.legg_til('ostinat2', SPIC1, flytt(ost, 0, 12, .9), lu=-25, pan=-.35, rom=.25, tidlig=.03, kort=.5); s.legg_til('dyp', SPICC, [(t + i * .5, .35, 36 + akkord(ved(sk, t))[1] + (0 if akkord(ved(sk, t))[1] < 10 else -12), .7 - .15 * (i % 2)) for t in range(48) for i in range(2)], lu=-24, pan=.3, rom=.2, tidlig=.03, kort=.7)
    m = mel('d4:1.5 e4:.5 f4:1 a4 | a4:3 g4:.5 f4 | d5:2 c5:1 bb4 | a4:3 g4:1 | f4:1.5 g4:.5 a4:1 d5 | d5:2 bb4:1 g4 | f5:2 e5:1 d5 | c#5:3 a4:1 | f5:2 e5:1 d5 | e5:2 c5:1 g4 | d5:1.5 e5:.5 f5:1 g5 | e5:2 c#5', 0, .8, leg=1.)
    s.legg_til('kor', KOR, okt(m, -12, .8) + flate(legg(sk, 62, 3), .5), kurve=[(0, .55), (12, .7), (16, .55), (28, .85), (32, .75), (44, 1.), (48, .6)], lu=-21, rom=.5, bredde=1.4, sent=-.08); s.legg_til('horn', HORN, flytt(m, 0, -12), kurve=[(0, .6), (16, .6), (28, .85), (32, .8), (44, 1.), (48, .6)], lu=-22, pan=-.25, rom=.45, sent=-.04)
    s.legg_til('fioliner', FIO, [x for x in flytt(m, 0, 12) if x[0] >= 16], kurve=[(0, .4), (16, .5), (28, .85), (32, .8), (44, 1.), (48, .4)], lu=-22, pan=-.35, rom=.45, sent=-.05); s.legg_til('messing', TBN, flate([(t, l, [p - 12 for p in ps]) for t, l, ps in legg(sk, 60, 3) if t >= 16], .7), kurve=[(0, .4), (16, .45), (28, .8), (32, .7), (44, 1.), (48, .4)], lu=-24, pan=.3, rom=.4, sent=-.04)
    s.legg_til('basser', KBA, [(t, l, 28 + (akkord(a)[1] - 4) % 12, .8) for t, l, a in sk], kurve=[(0, .7), (44, 1.), (48, .7)], lu=-24, pan=.15, rom=.25, sent=-.05); s.legg_til('tuba', 'vsco:TubaSus', [(t, l, 28 + (akkord(a)[1] - 4) % 12, .7) for t, l, a in sk if t >= 16], lu=-26, pan=.05, rom=.3, slipp=.4)
    d, a = nr('d3'), nr('a2'); s.legg_til('pauke', PAUKE, [(t + x, .5, p, v) for t in range(0, 48, 4) for x, p, v in ((0, d, .95), (.75, d, .5), (1, a, .75), (2, d, .85), (3, a, .7), (3.5, a, .6))] + [(46 + i * .125, .1, a, .4 + i * .035) for i in range(16)], lu=-21, rom=.35, slipp=1.6)
    s.legg_til('stor', 'sf:8:116', [(t, 2, 36, .95) for t in range(0, 48, 4)] + [(t + 2.5, 1, 36, .6) for t in range(0, 48, 4)], lu=-25, rom=.4); s.legg_til('cymbal', SLAG, [(0, 6, 49, .9), (32, 6, 49, 1.), (12, 4, 48, .7), (44, 4, 48, .9), (28, 4, 47, .7)], lu=-28, pan=.25, rom=.4, slipp=2.); s.legg_til('klokke', 'vsco:TubularBells', [(0, 3, nr('d4'), .7), (16, 3, nr('d4'), .7), (32, 3, nr('d4'), .8), (40, 3, nr('bb3') + 12, .7)], lu=-27, pan=-.3, rom=.5)
    s.sk, s.melodi = sk, ['kor', 'fioliner']; return s, dict(lufs=-17)

# ---------------------------------------------------------------- seier: hele orkesteret
def seier():
    """Orkesteret i jubel, men ikke alle på én gang: messing og kor åpner, strykere og treblås synger «la hvert hjerte», alt vokser mot toppen, og Deck the Halls går fra lek til full fest."""
    s = Laat('seier', 135, 112, sal='sal'); fra = lambda m, *d: [x for x in m if any(a <= x[0] < b for a, b in d)]
    g = mel(GLEDE, 0, .84, 0, .9); d = mel(' | '.join(DECK.split(' | ')[:4] + DECK.split(' | ')[12:16]), 80, .84, 0, .85, trans=-3); m = g + d
    sk = skjema('D A7 | D*3 G | D A7 | D | G | A7 | D | D | D | D | D | D | D | D | A7 | A7 | D*3 G | D*3 A7 | D A7 | D | D | Bm | A7 D | D A7 D*2 | D | Bm | G D | D A7 D*2'); lg = legg(sk, 57, 3)
    A, B, C1, C2, D1, D2 = (0, 31), (31, 47), (47, 64), (64, 80), (80, 96), (96, 112); full = (A, C2, D2)
    s.legg_til('trompeter', TPT, blokk(fra(m, *full), sk, 2, .8), kurve=[(0, .85), (24, .9), (31, .6), (64, .9), (80, .75), (96, .85), (110, 1.), (112, .9)], lu=-20.5, pan=.22, rom=.35, los=.008, sent=-.02); s.legg_til('trstac', TPS, fra(m, *full), lu=-23.5, pan=.12, rom=.3, tidlig=.02)
    s.legg_til('fioliner', FIO, flytt(fra(m, A, B, C2, D2), 0, 12), kurve=[(0, .8), (24, .85), (30, .5), (33, .45), (40, .6), (47, .5), (64, .95), (80, .7), (96, .8), (112, .95)], lu=-20.5, pan=-.32, rom=.42, sent=-.03)
    s.legg_til('bratsj', BRA, blokk(fra(m, B), sk, 1, .8), kurve=[(0, .5), (33, .5), (40, .65), (47, .5), (112, .5)], lu=-24, pan=.12, rom=.42, sent=-.03)
    s.legg_til('spic', SPIC1, fra(m, C1) + flytt(fra(m, C1), 0, 12, .8), lu=-22, pan=-.3, rom=.35, tidlig=.03, kort=.6); s.legg_til('pizz', PIZ1, flytt(fra(m, D1), 0, 12) + fra(m, D1), lu=-22, pan=-.28, rom=.32)
    s.legg_til('floyte', 'vsco:FluteStac', flytt(fra(m, B, C1, D1), 0, 12), lu=-23.5, pan=.15, rom=.4, tidlig=.02); s.legg_til('klarinett', 'vsco:ClarinetStac', blokk(fra(m, C1, D1), sk, 1, .8), lu=-24, pan=.3, rom=.35, tidlig=.02); s.legg_til('piccolo', 'vsco:PiccoloStac', flytt(fra(m, D2), 0, 24), lu=-28, pan=-.1, rom=.4, tidlig=.02)
    # Hornene holder harmonien, og svarer strykerne med en egen linje. Trombonene er ekkoet i «og himmel og jord»
    s.legg_til('horn', HORN, [(t, l, p, .7) for t, l, ps in lg for p in ps[:2] if any(a <= t < b for a, b in full)] + flytt(fra(m, A, C2), 0, -12, .8) + mel('d4:3 e4:1 | f#4:3 d4:1 | d4:1.5 e4:.5 f#4:1 g4 | f#4:3 r:1', 32, .7), kurve=[(0, .75), (24, .85), (32, .5), (40, .65), (47, .5), (64, .9), (80, .6), (112, .9)], lu=-23, pan=-.25, rom=.42)
    s.legg_til('ekko', TBS, blokk(mel("d4:1 d4 d4 d4:.5 e4 | c#4:1' r:3 | c#4:1 c#4 c#4 c#4:.5 d4 | d4:1' r:3", 52, .8, 0, .7), sk, 1, .8), lu=-24, pan=.35, rom=.35, tidlig=.02)
    s.legg_til('tromboner', TBN, [(t, l * .95, p, .75) for t, l, ps in legg(sk, 52, 3) for p in ps if any(a <= t < b for a, b in full)], kurve=[(0, .75), (24, .9), (31, .5), (64, .9), (80, .7), (112, .95)], lu=-24, pan=.35, rom=.3)
    b, _ = umpa(sk, 35, .85); s.legg_til('tuba', TUS, fra(b, *full), lu=-24, rom=.2, tidlig=.02); s.legg_til('basser', KBA, [(t, 1.8, p, .8) for t, _, p, v in fra(b, A, C2, D2)], kurve=[(0, .8), (112, .8)], lu=-25, pan=.18, rom=.22); s.legg_til('basspizz', PIZB, fra(b, B, C1, D1), lu=-24, pan=.15, rom=.22)
    sek = [(t + i * .5, .3, p, .5 + .1 * (i % 2 == 0)) for t, l, ps in legg(sk, 74, 3) for i in range(int(l * 2)) for p in [ps[[0, 1, 2, 1][i % 4]]]]; s.legg_til('lop', SPICA, vekst(fra(sek, C1), .6, 1.1) + fra(sek, C2, D2), lu=-26.5, pan=.1, rom=.3, tidlig=.03, kort=.5)
    s.legg_til('klokkespill', GLOCK, flytt(fra(m, A, D1, D2), 0, 24, .8), lu=-28, pan=.12, rom=.4); s.legg_til('harpe', HARPE, [(t + i * .5, 1.5, p, .5) for t, l, ps in legg(sk, 62, 4) if 31 <= t < 47 for i, p in enumerate((ps + [ps[0] + 12]) * int(l // 2.5 + 1)) if i * .5 < l], lu=-25, pan=-.4, rom=.42, slipp=1.)
    s.legg_til('kor', KOR, [(t, l, p, .6) for t, l, ps in legg(sk, 66, 4) for p in ps if any(a <= t < b for a, b in full)], kurve=[(0, .7), (24, .9), (31, .4), (64, .9), (80, .5), (96, .8), (112, .95)], lu=-24.5, rom=.5, bredde=1.3, sent=-.06)
    pk = lambda t: nr('d3') if akkord(ved(sk, t))[0] in (2, 7, 11) else nr('a2')
    s.legg_til('pauke', PAUKE, [(t, .5, pk(t), .85 if t % 4 == 0 else .6) for a, b_ in full for t in range(a, b_ - 1, 2)] + [(60 + i * .25, .2, nr('a2'), .3 + .04 * i) for i in range(16)] + [(92 + i * .25, .2, nr('a2'), .3 + .04 * i) for i in range(16)] + [(110 + i * .25, .2, nr('a2'), .5 + .05 * i) for i in range(8)], lu=-22.5, rom=.3, slipp=1.)
    s.legg_til('skarp', SLAG, vekst(trom(38, 'x..xx.x.x..xx.xx', 4, 48, .55), .5, 1.1) + trom(38, 'x..xx.xxx..xx.xx', 4, 64, .6) + trom(38, 'x..xx.xxx..xx.xx', 4, 96, .6), lu=-27, pan=.05, rom=.3); s.legg_til('stor', 'sf:8:116', [(t, 1.5, 36, .7) for a, b_ in full for t in range(a, b_ - 1, 4)], lu=-27, rom=.25)
    s.legg_til('cymbaler', SLAG, [(t, 4, 49, .8) for t in (0, 24, 64, 96, 104)] + [(60, 4, 48, .7), (92, 4, 48, .7), (109, 3, 47, .6)], lu=-28, pan=.2, rom=.3, slipp=2.); s.legg_til('triangel', SLAG, [(t, 1, 81, .5) for t in range(32, 48, 2)] + [(80 + i, .8, 79 if i % 2 else 81, .5) for i in range(16)], lu=-33, pan=.4, rom=.35)
    s.legg_til('tamburin', SLAG, trom(54, '..x...x.', 4, 80, .6) + trom(54, '..x...x.', 4, 96, .8) + trom(54, '..x...x.', 4, 64, .6), lu=-31, pan=.3, rom=.3); s.legg_til('bjeller', SLAG, trom(82, 'x.x.x.x.', 8, 48, .6) + trom(82, 'x.x.x.x.', 8, 80, .6), lu=-33, pan=-.35, rom=.25, kort=.4)
    s.legg_til('rorklokker', 'vsco:TubularBells', [(t, 2, p, .7) for t, p in ((0, 74), (4, 69), (8, 66), (12, 62), (24, 74), (26, 69), (64, 74), (66, 69), (96, 74), (108, 74))], lu=-28, pan=.3, rom=.45)
    s.sk, s.melodi = sk, ['trompeter', 'fioliner', 'spic', 'pizz']; return s, dict(lufs=-16.5)

# ---------------------------------------------------------------- rom: undring og fart
def rom_():
    s = Laat('rom', 128, 96, sal='sal'); ak = 'D | D | E/D | E/D | G | D/F# | Em7 | A7sus | D | D | E/D | E/D | G | A | Bm | E7 | C | G/B | Bb | F/A | Gm | D/F# | Em7 | A7'; sk = skjema(ak); L = legg(sk, 69, 3)
    ar = [(t + i * .25, .2, p, .48 + (.2 if i % 4 == 0 else 0)) for t, l, ps in L for i in range(int(l * 4)) for p in [(ps + [ps[0] + 12])[[0, 2, 1, 3, 2, 1, 3, 2][i % 8]]]]
    s.legg_til('ostinat', SPIC1, ar, lu=-25, pan=-.35, rom=.35, tidlig=.03, kort=.45); s.legg_til('ostinat2', SPICA, [(t, d, p - 12, v) for t, d, p, v in ar if (t * 4) % 2 == 0], lu=-26, pan=.2, rom=.3, tidlig=.03, kort=.5); s.legg_til('celesta', CEL, [(t, d, p + 12, v * .8) for t, d, p, v in ar if (t * 4) % 2 == 0], lu=-29, pan=.35, rom=.5)
    m = mel('a3:3 d4:.5 e4 | f#4:3 e4:.5 d4 | g#4:3 e4:1 | b4:4 | b4:3 a4:.5 g4 | a4:2 f#4:1 d4 | g4:2 f#4:1 e4 | e4:3 r:1 | a4:3 d5:.5 e5 | f#5:3 e5:.5 d5 | g#5:3 e5:1 | b5:4 | b5:2 a5:1 g5 | a5:2 e5:1 a5 | f#5:2 d5:1 b4 | g#4:2 b4:1 e5 | g5:3 e5:1 | d5:3 b4:1 | f5:3 d5:1 | c5:3 a4:1 | bb4:1.5 c5:.5 d5:1 g5 | f#5:2 d5:1 a4 | b4:1.5 d5:.5 g5:1 f#5 | e5:4', 0, .8, leg=1.)
    s.legg_til('horn', HORN, [x for x in m if x[0] < 64], kurve=[(0, .55), (12, .75), (28, .6), (32, .75), (44, 1.), (64, .8), (96, .6)], lu=-20.5, pan=-.2, rom=.45, sent=-.04); s.legg_til('fioliner', FIO, okt([x for x in m if x[0] >= 32], 12, .8), kurve=[(0, .4), (32, .65), (44, 1.), (64, .75), (90, 1.), (96, .5)], lu=-21.5, pan=-.35, rom=.45, sent=-.05); s.legg_til('trompet', TPT, [x for x in m if x[0] >= 64], kurve=[(0, .5), (64, .7), (90, 1.), (96, .5)], lu=-23, pan=.25, rom=.45, sent=-.03)
    s.legg_til('kor', 'sf:17:53', flate(legg(sk, 72, 3), .5), kurve=[(0, .5), (28, .7), (44, .9), (64, .7), (90, 1.), (96, .5)], lu=-26, rom=.6, bredde=1.4, sent=-.08); s.legg_til('celli', CEO, [(t, l * .98, 38 + (akkord(a)[1] - 2) % 12, .8) for t, l, a in sk], kurve=[(0, .6), (44, .9), (96, .7)], lu=-25, pan=.35, rom=.3, sent=-.05); s.legg_til('basser', KBA, [(t, l * .98, 26 + (akkord(a)[1] - 2) % 12 + (12 if (akkord(a)[1] - 2) % 12 < 2 else 0), .8) for t, l, a in sk], kurve=[(0, .6), (44, .9), (96, .7)], lu=-26, pan=.2, rom=.2, sent=-.05)
    s.legg_til('puls', SPICC, [(t + i * .5, .3, 38 + (akkord(ved(sk, t))[1] - 2) % 12, .7 - .2 * (i % 2)) for t in range(96) for i in range(2)], lu=-25, pan=.3, rom=.2, tidlig=.03, kort=.6); s.legg_til('pauke', PAUKE, [(t, .5, nr('d3') if t % 8 == 0 else nr('a2'), .7) for t in range(0, 96, 4)] + [(t + i * .25, .2, nr('a2'), .35 + .05 * i) for t in (30, 62, 94) for i in range(8)], lu=-24, rom=.35, slipp=1.4)
    s.legg_til('slagverk', SLAG, [(32, 5, 49, .8), (64, 5, 49, .9), (28, 4, 47, .7), (60, 4, 48, .8), (92, 4, 47, .8)] + trom(40, 'o.oxo.oxo.oxo.xx', 16, 32, .5), lu=-28, pan=.1, rom=.4, slipp=2.); s.legg_til('harpe', HARPE, [(t + i * .125, 1.5, p, .45) for t in (31, 63) for i, p in enumerate([62, 64, 66, 69, 71, 74, 76, 78])] + [(95 + i * .125, 1.2, p, .45) for i, p in enumerate([57, 61, 64, 67, 69, 73, 76, 79])], lu=-28, pan=.4, rom=.45, slipp=1.5)
    s.sk, s.melodi = sk, ['horn', 'fioliner', 'trompet']; return s, dict(lufs=-17.5)

ALLE = dict(lobby=lobby, tenk=tenk_lag, fort1=fort1, fort2=fort2, fort3=fort3, rolig=rolig, kupp=kupp, kasino=kasino, vedde=vedde, stilling=stilling, finale=finale, seier=seier, rom=rom_)
def lag(navn):
    q = ALLE[navn](); q = q if isinstance(q, list) else [q]
    for s, o in q:
        if not s.spor: print(navn, 'mangler noter'); continue
        y, st = s.bland(); m = master(y, o.get('lufs', -18), sloyfe=s.sloyfe, bass=o.get('bass', 0), diskant=o.get('diskant', 0))
        if not s.sloyfe: k = int(.4 * SR); m[-k:] *= np.linspace(1, 0, k)[:, None] ** 1.5
        lagre(s.navn, m, bpm=round(60 / s.spb, 3), slag=s.slag, sloyfe=s.sloyfe)
        print(s.navn, f'{len(m) / SR:.2f} s', f'{60 / s.spb:.1f} bpm', 'topp %.1f dB' % (20 * np.log10(np.abs(m).max())), 'styrke %.1f' % styrke(m), {k: round(styrke(x), 1) for k, x in st.items()} if '-v' in sys.argv else '', flush=True)
if __name__ == '__main__':
    for n in [a for a in sys.argv[1:] if a[0] != '-'] or ALLE: lag(n)
