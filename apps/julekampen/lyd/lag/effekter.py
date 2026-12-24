"""Effektene: opptak med CC0 (BigSoundBank, VSCO 2) lagt sammen med det vi regner ut selv.

  python effekter.py [navn …]     lager ut/fx-<navn>.wav
  python effekter.py finn <id>    viser hvor det er lyd i et opptak
"""
import sys
from musikk import *
from motor import _baand
from scipy.signal import resample_poly

BSB = ARB / 'ned/bsb'
R = np.random.default_rng(12)
def n_(l): return int(l * SR)
@lru_cache(None)
def opptak(id):
    x, r = sf.read(BSB / f'{id}.ogg', dtype='float32', always_2d=True); x = np.repeat(x, 2, 1) if x.shape[1] == 1 else x[:, :2]
    return x if r == SR else resample_poly(x, SR, r, axis=0).astype('float32')
def ut(id, a, l, inn=.002, slipp=.05, fart=1., topp=1.):
    """Et utklipp av opptaket: fra a, l sekunder langt, normalisert."""
    x = strekk(opptak(id)[n_(a):n_(a + l * fart) + 4], fart).copy(); return hylster(x / max(1e-6, np.abs(x).max()) * topp, inn, slipp)
def hylster(x, inn=.002, slipp=.05):
    a, b = max(1, n_(inn)), min(len(x), max(1, n_(slipp))); x = x.astype('float32').copy(); x[:a] *= np.linspace(0, 1, a)[:, None]; x[-b:] *= (np.cos(np.linspace(0, np.pi, b)) * .5 + .5)[:, None]; return x
def st(x, pan=0.): v = (pan + 1) * np.pi / 4; return np.stack([x * np.cos(v), x * np.sin(v)], 1).astype('float32') * 1.414
def sum_(*lag):
    """lag: (tid, lyd, dB[, pan])"""
    n = max(n_(q[0]) + len(q[1]) for q in lag); y = np.zeros((n, 2), 'float32')
    for t, x, g, *p in lag: x = panorer(x, p[0]) if p else x; y[n_(t):n_(t) + len(x)] += x * db(g)
    return y
def stoy(l, lo=None, hi=None, bredde=.6):
    m, s = R.normal(0, 1, n_(l)), R.normal(0, 1, n_(l)); x = np.stack([m + bredde * s, m - bredde * s], 1) * .3; return (_baand(x, lo, hi) if lo or hi else x).astype('float32')
def sveipstoy(l, f, q=1.2, bredde=.6):
    """Støy gjennom et filter som beveger seg. f: [(u, Hz)], u fra 0 til 1."""
    x = stoy(l, None, None, bredde); n = len(x); B = 256; y = np.zeros_like(x); lp = np.zeros(2); bp = np.zeros(2); F = np.interp(np.arange(0, n, B) / n, [a for a, _ in f], [np.log(b) for _, b in f])
    for i, k in enumerate(range(0, n, B)):
        w = 2 * np.pi * np.exp(F[i]) / SR; al = np.sin(w) / (2 * q); b = np.array([al, 0, -al]) / (1 + al); a = np.array([1, -2 * np.cos(w) / (1 + al), (1 - al) / (1 + al)]); s = np.array([[*b, *a]])
        if i == 0: z = np.zeros((1, 2, 2))
        y[k:k + B], z = sosfilt(s, x[k:k + B], axis=0, zi=z)
    return y
def env(n, pkt): return np.interp(np.arange(n) / n, [a for a, _ in pkt], [b for _, b in pkt])[:, None].astype('float32')
def sinus(l, f, dor=8., form='sin', pan=0.):
    n = n_(l); fr = np.exp(np.interp(np.arange(n) / n, [a for a, _ in f], [np.log(b) for _, b in f])) if isinstance(f, list) else np.full(n, f); p = 2 * np.pi * np.cumsum(fr) / SR
    x = np.sin(p) if form == 'sin' else sum(np.sin(k * p) / k * (k * fr < 9000) for k in range(1, 24)); return st(x * np.exp(-np.arange(n) / SR * dor), pan)
def modal(l, f, a, d, stoykilde=.0):
    """Metall, tre og keramikk: summen av toner som dør ut hver for seg."""
    t = np.arange(n_(l)) / SR; x = sum(v * np.sin(2 * np.pi * h * t + R.uniform(0, 6)) * np.exp(-t * k) for h, v, k in zip(f, a, d)); k = n_(.004); x[:k] += R.normal(0, stoykilde, k) * np.linspace(1, 0, k); return st(x)
def spill(instr, noter, l, kurve=None, bend=None, **kw):
    """Noter i sekunder på et av orkesterets instrumenter."""
    typ, *r = instr.split(':'); n = n_(l + PRE); N = [(t + PRE, d, nr(p) if isinstance(p, str) else p, v) for t, d, p, v in noter]; k = lambda q: [(t + PRE, v) for t, v in q] if q else None
    x = fluid(int(r[0]), int(r[1]), N, n, k(kurve), k(bend)) if typ == 'sf' else vsco(r[0], N, n, **kw); x = x[n_(PRE - .004):]; return x / max(1e-6, np.abs(x).max())
def rommet(x, v=.12, navn='studio', hale=.5): x = np.concatenate([x, np.zeros((n_(hale), 2), 'float32')]); return x + klang(x, navn) * v
def folkemengde(l, midt, glid, vokal, antall=34, spredt=.12, seed=5, lo=95, hi=330):
    """Et publikum av regnede stemmer: hver har egen tonehøyde, egen start og egen munnstilling (formanter)."""
    Q = np.random.default_rng(seed); n = n_(l); y = np.zeros((n + n_(.6), 2)); t = np.arange(n) / SR
    for i in range(antall):
        f0 = np.exp(Q.uniform(np.log(lo), np.log(hi))); s = n_(abs(Q.normal(0, spredt))); u = t / l; f = f0 * 2 ** ((np.interp(u, [a for a, _ in glid], [b for _, b in glid]) + Q.normal(0, 1.2) * u + .25 * np.sin(2 * np.pi * Q.uniform(4, 6.5) * t + Q.uniform(0, 6)) + np.cumsum(Q.normal(0, .0025, n))) / 12)
        p = 2 * np.pi * np.cumsum(f) / SR; kilde = sum(np.sin(k * p) / k ** 1.15 * (k * f < 5000) for k in range(1, 28)) + Q.normal(0, .5, n) * .5; g = Q.uniform(.92, 1.13) * (1.12 if f0 > 190 else 1.); x = np.zeros(n)
        for F, B, A in vokal: x += sosfilt(butter(1, [F * g - B / 2, F * g + B / 2], 'band', fs=SR, output='sos'), kilde) * A
        e = np.interp(u, [0, .08 + Q.uniform(0, .06), .45, .8, 1], [0, 1, .85, .35 * Q.uniform(.5, 1), 0]); x *= e * Q.uniform(.5, 1); v = (Q.uniform(-.8, .8) + 1) * np.pi / 4; y[s:s + n, 0] += x[:len(y) - s] * np.cos(v); y[s:s + n, 1] += x[:len(y) - s] * np.sin(v)
    return (y / np.abs(y).max()).astype('float32')
def klapp(l, folk, seed):
    """De som sitter nærmest: hver klapper i sin egen takt, med sine egne hender."""
    Q = np.random.default_rng(seed); y = np.zeros((n_(l + .2), 2), 'float32')
    for i in range(folk):
        fr, takt, p, v = Q.uniform(750, 2100), Q.uniform(3.3, 4.7), Q.uniform(-.8, .8), Q.uniform(.35, 1); t = Q.uniform(0, .3)
        while t < l: n = n_(.07); u = np.arange(n) / SR; g = fr * Q.uniform(.93, 1.07); x = _baand(Q.normal(0, 1, (n, 1)), g * .6, g * 1.7)[:, 0] * (np.exp(-u * Q.uniform(90, 150)) + .5 * (u > .006) * np.exp(-np.maximum(0, u - .006) * 110)); y[n_(t):n_(t) + n] += st(x, p) * v * Q.uniform(.6, 1); t += Q.normal(1, .06) / takt
    return y / np.abs(y).max()
A_, O_, U_ = [(700, 130, 1.), (1100, 160, .7), (2600, 260, .25)], [(430, 110, 1.), (780, 130, .7), (2500, 260, .14)], [(320, 90, 1.), (700, 120, .5), (2300, 250, .07)]
PIT = [[0, 2, 4, 7, 9][i % 5] + 12 * (i // 5) for i in range(20)]
FX = {}
def fx(lufs=-17., navn=None, **k):
    def f(g): FX[navn or g.__name__.rstrip('_')] = (g, lufs, k); return g
    return f

# ---- penger og kasino
@fx(-19)
def mynt(): return rommet(sum_((0, spill(GLOCK, [(0, .5, 'c7', .85)], .8, slipp=.4), -6), (0, spill(CEL, [(0, .5, 'c6', .7)], .8), -11), (0, modal(.5, [4210, 6120, 8330, 10900], [.5, .4, .25, .12], [14, 18, 24, 34], .3), -13)), .1)[:n_(.8)]
@fx(-18)
def mynter(): return rommet(sum_((0, ut('0194', 2.94, 1.75, .01, .5), -3), (.1, ut('0194', 6.55, 1.5, .01, .4), -7, -.4), (.25, ut('0194', 7.72, 1.3, .01, .4), -7, .4), *[(.04 + i * .075 + R.uniform(0, .03), spill(GLOCK, [(0, .4, 84 + PIT[int(R.integers(2, 11))], .6)], .6, slipp=.3), -15, float(R.uniform(-.6, .6))) for i in range(18)]), .1)[:n_(1.9)]
@fx(-17)
def kasse(): return rommet(sum_((0, ut('1500', DRA, .25, .001, .1), -8), (.02, modal(.08, [310, 820, 1650], [1, .6, .4], [60, 80, 90], 1.), -10), (.1, ut('2844', 0, 1.2, .001, .6), -3), (.12, modal(1.1, [2093, 4186, 5640], [1, .5, .3], [4.5, 6, 9]), -14), (.16, ut('0792', .4, .5, .02, .2), -12), (.3, ut('0194', 4.2, .6, .01, .3), -10)), .1)[:n_(1.4)]
@fx(-22)
def hjul(): return sum_((0, modal(.09, [640, 1480, 2350, 3900], [.8, 1, .6, .3], [70, 85, 110, 160], 1.6), -3), (0, stoy(.012, 1800, 7000) * env(n_(.012), [(0, 1), (1, 0)]), -4))
@fx(-18)
def terning(): return rommet(ut('0581', TERN[0], TERN[1], .003, .15), .06)
@fx(-21)
def kort(): return sum_((0, ut('2213', .0, .28, .004, .08), -2), (.05, stoy(.05, 2500, 9000) * env(n_(.05), [(0, 0), (.1, 1), (1, 0)]), -12), (.09, modal(.04, [1900, 3300, 5200], [1, .7, .5], [130, 150, 200], .8), -14))
@fx(-20)
def sjetong(): k = lambda s, d: modal(.12, [2480 * s, 3950 * s, 5870 * s, 7900 * s], [1, .8, .5, .25], [55 * d, 70 * d, 90 * d, 130 * d], .9); return rommet(sum_((0, k(1, 1), -2, -.1), (.055, k(1.07, 1.1), -5, .1), (.09, k(.96, 1.2), -8, 0.), (0, modal(.05, [420, 760], [1, .6], [90, 110]), -12)), .06, hale=.1)
# ---- bevegelse
@fx(-20)
def sus(): x = sveipstoy(.62, [(0, 260), (.55, 2600), (1, 900)], 1.1); return sum_((0, x * env(len(x), [(0, 0), (.5, 1), (.62, .8), (1, 0)]), 0), (.05, ut('1797', 0, .5, .05, .2), -9))
@fx(-20)
def sus2(): x = sveipstoy(.7, [(0, 3400), (.4, 1500), (1, 240)], 1.1); return sum_((0, x * env(len(x), [(0, 0), (.28, 1), (.5, .6), (1, 0)]), 0), (0, ut('1799', 0, .5, .02, .2), -9))
@fx(-22)
def kast(): x = sveipstoy(.34, [(0, 420), (.6, 2100), (1, 1300)], 1.6, .3); return x * env(len(x), [(0, 0), (.45, 1), (1, 0)])
@fx(-17)
def splatt(): x = stoy(.4, 200, 2600) * env(n_(.4), [(0, 1), (.08, .5), (.3, .15), (1, 0)]); return sum_((0, x, -3), (0, sinus(.16, [(0, 190), (1, 80)], 18), -8), (.015, stoy(.22, 2600, 9000) * env(n_(.22), [(0, .7), (.12, .3), (1, 0)]), -10), *[(float(R.uniform(.05, .3)), stoy(.03, 900, 5000) * env(n_(.03), [(0, 1), (1, 0)]), -14, float(R.uniform(-.7, .7))) for _ in range(12)])
@fx(-16, bass=True)
def dunk(): return sum_((0, spill('sf:8:116', [(0, 1, 36, .95)], .9), -3), (0, sinus(.5, [(0, 120), (.25, 58), (1, 42)], 7), -3), (0, stoy(.03, 700, 4000) * env(n_(.03), [(0, 1), (1, 0)]), -12), (0, modal(.2, [190, 340, 515], [1, .5, .3], [24, 34, 44]), -9))[:n_(.8)]
@fx(-14, tak=-1.)
def eksplosjon(): x = stoy(2.1, 70, 900) * env(n_(2.1), [(0, 1), (.08, .55), (.35, .16), (1, 0)]); return sum_((0, ut('1807', .0, 1.2, .001, .5), 0), (.02, ut('1808', .0, 1.2, .001, .5), -2, .3), (0, x, -2), (.03, ut('1023', .0, 2.2, .02, 1.), -2), (0, stoy(.9, 60, 320) * env(n_(.9), [(0, 1), (.12, .6), (.5, .15), (1, 0)]), 2), (0, sinus(.4, [(0, 140), (.2, 70), (1, 48)], 9), -7), (.05, stoy(1.8, 1200, 7000) * env(n_(1.8), [(0, .5), (.1, .18), (.5, .05), (1, 0)]), -9))
@fx(-17)
def rakett(): a = sveipstoy(2.2, [(0, 220), (.3, 700), (.75, 2300), (1, 4200)], .8); return sum_((0, a * env(len(a), [(0, 0), (.04, .5), (.55, .9), (.8, .8), (1, 0)]), 0), (0, stoy(2.2, 35, 180) * env(n_(2.2), [(0, 0), (.05, 1), (.5, .7), (1, 0)]), 2), (0, ut('1306', .5, 1.8, .02, .5), -12), (.1, sinus(2., [(0, 170), (.4, 420), (1, 1500)], .2, 'sag') * env(n_(2.), [(0, 0), (.2, .5), (.7, .5), (1, 0)]), -24))
@fx(-17)
def skrell(): return sum_((0, ut('1137', KINA[0], .9, .001, .4), 0), (0, sinus(.25, [(0, 190), (.3, 95), (1, 70)], 14), -9), (0, stoy(.5, 400, 6000) * env(n_(.5), [(0, 1), (.05, .3), (1, 0)]), -9), (.01, spill(SLAG, [(0, 1, 49, .9)], 1., slipp=.6), -14))
# ---- publikum
@fx(-19, lengst=4.6)
def applaus(): return sum_((0, ut('0019', 1.2, 4.6, .12, 1.2), 0), (0, ut('0021', 3., 4.6, .2, 1.4), -7), (0, hylster(klapp(4.6, 16, 3), .25, 1.4), -1))
@fx(-17)
def jubel(): return sum_((0, ut('0237', JUB[0], 2.6, .02, .9), 0), (.05, ut('0021', 3., 2.6, .1, 1.1), -5), (0, folkemengde(1.7, 0, [(0, 0), (.2, 5), (1, 2)], A_, 26, .1, 8, 120, 420), -10))
@fx(-18)
def oi(): return rommet(folkemengde(1.05, 0, [(0, 0), (.25, 4), (1, -3)], O_, 40, .07, 5, 110, 380), .16)
@fx(-18)
def buu(): return rommet(folkemengde(1.7, 0, [(0, 1), (.15, 0), (1, -3)], U_, 40, .14, 9, 90, 240), .14)
@fx(-16)
def latter():  # Kullnissen: dype, runde ho-ho i et stort rom
    f = lambda t, h, l, v: (t, _ho(h, l), v); return rommet(sum_(f(0, 92, .26, -1), f(.36, 88, .26, -1), f(.71, 84, .27, 0), f(1.08, 78, .52, 0)), .5, 'kirke', .8)[:n_(2.4)]
def _ho(f0, l):
    n = n_(l); t = np.arange(n) / SR; u = t / l; y = np.zeros(n)
    for q in (0, .07, -.06): f = f0 * 2 ** ((np.interp(u, [0, .15, 1], [-1, 1.5, -4]) + q) / 12); p = 2 * np.pi * np.cumsum(f) / SR; y += sum(np.sin(k * p) / k ** .9 * (k * f < 4500) for k in range(1, 40)); y += .25 * R.normal(0, 1, n) * np.sin(p) ** 2
    x = sum(sosfilt(butter(1, [F - B / 2, F + B / 2], 'band', fs=SR, output='sos'), y) * A for F, B, A in [(400, 100, 1.), (740, 120, .8), (2200, 300, .16), (3000, 400, .1)]); h = _baand(R.normal(0, 1, n), 500, 2500) * np.exp(-t * 40) * .5
    return st(np.tanh((x / np.abs(x).max() * np.interp(u, [0, .08, .5, 1], [0, 1, .8, 0]) + h) * 1.6))
# ---- spenning
@fx(-17, bass=True)
def hjerte(): x = lambda f, l: sinus(l, [(0, f * 1.6), (.2, f), (1, f * .7)], 11); return sum_((0, x(62, .22), 0), (0, x(124, .16), -7), (0, x(190, .1), -13), (.21, x(54, .24), -3), (.21, x(110, .16), -10), (0, stoy(.05, 60, 300) * env(n_(.05), [(0, 0), (.2, 1), (1, 0)]), -8))
@fx(-17, lengst=3.2)
def gong(): return ut('1483', GNG, 3.2, .001, 1.8)
@fx(-18)
def tyv(): return rommet(sum_((0, spill(PIZ1, [(0, .2, 'c4', .6), (.17, .2, 'eb4', .62), (.34, .2, 'd4', .64), (.51, .2, 'f#4', .7)], .9), -2, -.2), (0, spill('vsco:BassoonStac', [(0, .1, 'c3', .6), (.17, .1, 'eb3', .6), (.34, .1, 'd3', .6), (.51, .1, 'f#3', .7)], .8), -7, .2), (.7, kast(), -8), (.86, egen('knips', [(0, .1, 60, 1.)], n_(.2)) * 3, -3)), .12)[:n_(1.2)]
@fx(-17)
def alarm():
    b = [2150, 2890, 4030, 5320, 6900]; y = sum_(*[(i * .062, modal(.35, [f * 1.0 for f in b], [1, .7, .6, .4, .2], [11, 14, 18, 24, 34], .4), -6 + (0 if i % 2 else -2), -.15 + .3 * (i % 2)) for i in range(20)]); return rommet(y, .1)[:n_(1.5)]
@fx(-16)
def sikring(): return rommet(sum_((0, ut('0378', LAS[0], .5, .002, .1), -5), *[(.42 + i * .085, modal(.06, [1200, 2650, 4100], [1, .8, .5], [90, 100, 130], 1.2), -9) for i in range(5)], (.92, ut('1539', LAV[0], .7, .002, .25), -2), (.95, sinus(.7, [(0, 95), (.2, 55), (1, 40)], 5), -3), (1.0, modal(1.2, [118, 236, 391, 640, 1010], [1, .8, .5, .4, .2], [3, 3.6, 4.6, 6, 8]), -8), (1.02, sveipstoy(.9, [(0, 5200), (1, 1600)], .8) * env(n_(.9), [(0, 0), (.06, 1), (1, 0)]), -11)), .2, 'klubb', .4)[:n_(2.3)]
@fx(-16)
def hund(): return rommet(sum_((0, ut('2955', HND[0], HND[1], .003, .12, 1.05), -1), (.36, ut('2955', HND[0], HND[1], .003, .14, .98), 0), (0, sinus(.12, [(0, 210), (1, 120)], 14), -14), (.36, sinus(.12, [(0, 200), (1, 110)], 14), -13)), .1)
@fx(-22, lengst=2.8)
def vind(): return ut('0155', 2., 2.8, .7, 1.1)
# ---- små signaler
@fx(-19)
def glitter(): return rommet(sum_((0, spill(SLAG, [(0, 1.5, 84, .9)], 1.6, slipp=.8), -4), *[(i * .055 + R.uniform(0, .02), spill(CEL, [(0, .5, 84 + PIT[int(R.integers(2, 12))], .55)], .8), -13, float(R.uniform(-.7, .7))) for i in range(16)]), .22, 'sal', .5)[:n_(1.7)]
@fx(-18)
def bjelle(): return ut('2531', BJL[0], 1.3, .001, .7)
@fx(-19)
def pling(): return rommet(sum_((0, spill(GLOCK, [(0, .6, 'g6', .8)], .9, slipp=.5), -2), (0, spill(CEL, [(0, .6, 'g5', .7)], .9), -8), (0, spill(PIZ1, [(0, .2, 'g4', .6)], .5), -9)), .14)[:n_(1.)]
@fx(-17)
def feil(): x = sinus(.5, 92., .2, 'sag') + sinus(.5, 97.6, .2, 'sag') + .6 * sinus(.5, 185., .2, 'sag'); x = _baand(np.tanh(x * .8), 90, 1500); return sum_((0, x * env(len(x), [(0, 0), (.02, 1), (.36, 1), (.4, .1), (.46, 1), (.92, .9), (1, 0)]), -3), (0, spill(TUS, [(0, .16, 'f#2', .8), (.22, .3, 'f2', .9)], .7, tidlig=.02), -5))
@fx(-15)
def tada():
    y = sum_(*[(0, spill(i, [(0, .11, p, v * .85) for p in a.split()] + [(.17, 1.05, p, v) for p in b.split()], 1.7, **k), g, pan) for i, a, b, v, g, pan, k in ((TPS, 'e5 g5 c6', 'g5 c6 e6', .95, -3, .25, dict(tidlig=.02)), (TBS, 'c4 g4', 'c4 g4 c5', .95, -5, -.25, dict(tidlig=.02)))], (.17, spill('sf:0:61', [(0, 1., p, .85) for p in ('c4', 'g4', 'c5', 'e5', 'g5')], 1.5), -6), (.17, spill(SLAG, [(0, 1.2, 49, .85)], 1.5, slipp=.8), -9), (.17, spill(PAUKE, [(0, 1, 48, .9)], 1.5, slipp=.8), -6)); return rommet(y, .2, 'klubb', .3)[:n_(1.9)]
@fx(-19)
def inn(): return rommet(sum_((0, spill(CEL, [(0, .4, 'g5', .7), (.09, .5, 'c6', .8)], .8), -4), (0, spill(PIZ1, [(0, .2, 'g4', .7), (.09, .3, 'c5', .8)], .7), -3), (.05, spill(SLAG, [(0, .3, 82, .8)], .5, kort=.35), -13)), .12)[:n_(.8)]
@fx(-22)
def svar(): return rommet(sum_((0, spill('sf:0:12', [(0, .2, 'g5', .7)], .4), -3), (.05, spill(GLOCK, [(0, .2, 'd7', .5)], .4, slipp=.2), -12)), .08, hale=.1)[:n_(.4)]
@fx(-22)
def tikk(): return sum_((0, modal(.07, [1350, 2700, 4300], [1, .6, .35], [75, 95, 130], .9), -2), (0, modal(.05, [520], [1], [80]), -7))
@fx(-26)
def trom(): return modal(.045, [2050, 3400], [1, .5], [130, 160], .6)
@fx(-17)
def gull(): p = [72, 76, 79, 84, 88, 91]; return rommet(sum_((0, spill(GLOCK, [(i * .065, .6, x + 12, .75) for i, x in enumerate(p)], 1.4, slipp=.6), -3), (0, spill(CEL, [(i * .065, .5, x, .75) for i, x in enumerate(p)], 1.3), -7), (0, spill(HARPE, [(i * .065, .6, x - 12, .7) for i, x in enumerate(p)], 1.4, slipp=.8), -5, -.3), (.36, spill(SLAG, [(0, 1, 83, .8)], 1.2, slipp=.6), -13, .3)), .2, 'sal', .4)[:n_(1.6)]
@fx(-16)
def kull(): return rommet(sum_(*[(t, ut('0581', TERN[0], .3, .001, .1, .33), g, p) for t, g, p in ((0, -4, -.2), (.1, -6, .2), (.19, -8, 0.))], (0, sinus(.5, [(0, 100), (.3, 52), (1, 40)], 7), -2), (.02, stoy(.5, 80, 900) * env(n_(.5), [(0, 1), (.1, .4), (1, 0)]), -8), (.12, spill('sf:0:57', [(0, .3, 'eb3', .9), (.33, .8, 'd3', .9), (0, .3, 'a2', .8), (.33, .8, 'ab2', .8)], 1.3, bend=[(0, 0), (.33, 0), (1.1, -1.2)]), -4)), .16, 'klubb', .3)[:n_(1.6)]
@fx(-18)
def stopp(): t = np.arange(n_(.42)) / SR; f = 2650 + 90 * np.sin(2 * np.pi * 34 * t); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * (.75 + .25 * np.sin(2 * np.pi * 34 * t)) + .15 * R.normal(0, 1, len(t)); return rommet(sum_((0, st(x) * env(len(x), [(0, 0), (.05, 1), (.8, .9), (1, 0)]), -10), (0, sinus(.25, [(0, 150), (1, 60)], 10), -3)), .12, hale=.2)
@fx(-20)
def lur(): return rommet(sum_((0, sinus(.2, [(0, 420), (.6, 760), (1, 1050)], 5) * env(n_(.2), [(0, 0), (.1, 1), (.8, .8), (1, 0)]), -6), (0, spill(PIZ1, [(0, .1, 'g4', .8), (.1, .2, 'd5', .8)], .4), -2)), .08, hale=.15)[:n_(.45)]
@fx(-17, bass=True)
def tatt(): return rommet(sum_((0, spill(TBS, [(0, .2, 'e3', .95), (0, .2, 'bb3', .95)], .6, tidlig=.02), -2), (0, spill(PAUKE, [(0, .4, 40, .95)], .7, slipp=.4), -4), (.06, sinus(.5, [(0, 300), (.3, 160), (.5, 240), (.7, 130), (1, 90)], 6, 'sag'), -16), (0, stoy(.05, 800, 5000) * env(n_(.05), [(0, 1), (1, 0)]), -8)), .14, 'klubb', .2)[:n_(.9)]
@fx(-18)
def mal(): return rommet(sum_((0, spill(GLOCK, [(0, .3, 'g6', .8), (.07, .3, 'c7', .85), (.14, .5, 'e7', .9)], .9, slipp=.4), -4), (0, spill(PIZ1, [(0, .1, 'g4', .8), (.07, .1, 'c5', .8), (.14, .2, 'e5', .9)], .7), -3), (.14, spill(TPS, [(0, .25, 'e5', .85), (0, .25, 'c5', .85)], .5, tidlig=.02), -8)), .12)[:n_(.95)]

# ---- skrot: byggelekene. Navnene begynner med skrot-, og -1, -2 … er varianter som trekkes
BOKS = [('0246', .015, .1), ('0247', .015, .12), ('0248', .015, .1), ('0249', .015, .14), ('0246', .465, .22), ('0796', 7.25, .22), ('0796', 8.22, .18), ('0796', 13.18, .12)]  # blikk og metall
TREV = [('1588', .02, .2), ('0581', 4.1, .16), ('1299', 1.12, .1), ('1299', 3.74, .1)]; PLATE = [('1771', .04, .5), ('1776', .05, .7), ('1266', .58, .5), ('1266', 3.63, .55), ('1266', 5.62, .5), ('1266', 8.6, .5)]
def bit(q, fart=1., slipp=.06): return ut(q[0], q[1], q[2] / fart, .001, min(slipp, q[2] / fart * .5), fart)
def klirr(l, antall, seed, utvalg, form=1.7, sterk=0., svak=-20., lo=.7, hi=1.5):
    """Mange små biter som faller om hverandre, tettest først. form styrer hvor fort det stilner."""
    Q = np.random.default_rng(seed); ut_ = [(0, np.zeros((n_(l), 2), 'float32'), 0)]
    for u in sorted(Q.random(antall) ** form): q = utvalg[Q.integers(len(utvalg))]; ut_.append((float(u * (l - .15)), bit(q, float(np.exp(Q.uniform(np.log(lo), np.log(hi))))), float(sterk + (svak - sterk) * u + Q.uniform(-4, 1)), float(Q.uniform(-.75, .75))))
    return sum_(*ut_)[:n_(l + .1)]
def dunk_(f0, f1, dor=16, l=.25): return sinus(l, [(0, f0), (.3, f1), (1, f1 * .8)], dor)
@fx(-18, 'skrot-klikk-1')
def _(): return rommet(sum_((0, bit(TREV[0], 1.1), 0), (.004, modal(.16, [540, 1130, 1980, 3150], [1, .6, .35, .2], [42, 60, 85, 110], .5), -6), (0, dunk_(190, 95, 30, .14), -7)), .08, hale=.1)[:n_(.26)]
@fx(-18, 'skrot-klikk-2')
def _(): return rommet(sum_((0, bit(BOKS[1], 1.25), -1), (.0, bit(TREV[0], .9), -5), (.045, bit(BOKS[3], 1.7), -10, .2), (0, dunk_(170, 90, 30, .14), -8)), .08, hale=.1)[:n_(.28)]
@fx(-18, 'skrot-klikk-3')
def _(): return rommet(sum_((0, modal(.05, [1900, 3150, 4700], [1, .8, .5], [90, 110, 140], 1.), -8), (.055, modal(.05, [2050, 3300, 4900], [1, .8, .5], [90, 110, 140], 1.), -7), (.11, bit(BOKS[2], 1.1), -2), (.11, bit(TREV[1], 1.), -4), (.11, dunk_(200, 100, 30, .14), -7)), .08, hale=.1)[:n_(.34)]
@fx(-18, 'skrot-klikk-4')
def _(): return rommet(sum_((0, bit(BOKS[0], .85), -1), (.012, bit(TREV[1], 1.2), -6), (.0, modal(.22, [820, 1390, 2480], [1, .5, .3], [26, 38, 60], .4), -11), (0, dunk_(150, 80, 28, .15), -7)), .08, hale=.1)[:n_(.3)]
@fx(-19, 'skrot-tilbake')
def _(): x = sveipstoy(.2, [(0, 1500), (1, 500)], 1.2); return rommet(sum_((0, x * env(len(x), [(0, 0), (.6, 1), (1, 0)]), -13), (.15, bit(BOKS[4], .9), -1, -.2), (.16, bit(TREV[1], .7), -4, .1), (.17, klirr(.42, 9, 4, BOKS + TREV, 1.4, -5, -16), -2)), .1, hale=.15)[:n_(.72)]
@fx(-20, 'skrot-rot')
def _(): Q = np.random.default_rng(3); rasl = ut('0775', .13, .6, .03, .15, 1.) ; return rommet(sum_((0, klirr(.55, 22, 8, BOKS + TREV, .9, -3, -8, .8, 1.9), 0), (0, rasl, -7), (.05, ut('0359', 2.26, .4, .03, .15, 1.3), -7, .3), (0, stoy(.58, 500, 3500) * env(n_(.58), [(0, 0), (.15, .8), (.3, .3), (.5, 1), (.7, .35), (.85, .7), (1, 0)]), -17)), .08, hale=.1)[:n_(.64)]
@fx(-17, 'skrot-tenning')
def _():  # lunta freser, noe rister løs, og det bygger seg opp helt til siste slutt. Slutter brått, så skrot-lift kan ta over
    l = 2.5; Q = np.random.default_rng(7); rist = np.concatenate([[0], np.cumsum(np.interp(np.linspace(0, 1, 60), [0, 1], [.13, .035]))]); rist = rist[(rist > .5) & (rist < l - .05)]; bu = stoy(l, 55, 320) * env(n_(l), [(0, 0), (.25, .08), (.6, .35), (1, 1)]); t = np.arange(n_(l)) / SR; bu = bu * (1 + .22 * np.sin(2 * np.pi * np.cumsum(np.interp(t / l, [0, 1], [13, 29])) / SR))[:, None].astype('float32')
    gn = stoy(l, 2500, 11000) * (Q.random(n_(l)) > .9985).astype('float32')[:, None] * 9; gn = _baand(gn, 1500, 9000); f = sveipstoy(l, [(0, 4200), (.5, 3000), (1, 1500)], .7) * env(n_(l), [(0, .6), (.1, .35), (.6, .5), (1, 1)])
    return hylster(sum_((0, ut('1306', 1., l, .02, .05)[:n_(l)] * env(n_(l), [(0, 1), (.5, .8), (1, .5)]), -1), (0, bu, 5), (.6, ut('0203', .9, 1.9, 1.2, .03, .7), -3), (0, f, -15), (0, gn, -19), *[(float(a), bit(BOKS[Q.integers(len(BOKS))], float(Q.uniform(1., 1.9))), float(-28 + 14 * a / l + Q.uniform(-2, 2)), float(Q.uniform(-.5, .5))) for a in rist], (.0, sinus(l, [(0, 58), (.5, 74), (1, 118)], 0) * env(n_(l), [(0, 0), (.4, .15), (1, 1)]), -11))[:n_(l)], .01, .04)
@fx(-14, 'skrot-lift', lengst=3.1)
def _():  # brøl som tar av, knitrer, og blir mørkere og fjernere
    l = 3.; Q = np.random.default_rng(11); br = stoy(l, 70, 1100) * (1 + .3 * _baand(Q.normal(0, 1, (n_(l), 1)), None, 45) * 13).clip(.4, 1.9).astype('float32'); kn = np.repeat((Q.random(n_(l)) > .996).astype('float32')[:, None], 2, 1) * Q.uniform(.2, 1, (n_(l), 1)); kn = _baand(kn, 500, 5000) * 7; sv = sveipstoy(l, [(0, 1500), (.25, 1100), (.6, 500), (1, 200)], .6); e = env(n_(l), [(0, 1), (.05, .85), (.3, .95), (.55, .5), (.8, .16), (1, 0)]); bren = ut('0203', .58, 2.75, .004, 1.2, .92)
    return sum_((0, ut('1807', .0, 1.1, .001, .5, .8), 0), (0, bren, 1), (.03, ut('0203', .7, 2.6, .05, 1.2, .6), 0, -.3), (0, br * e, 0), (0, sv * e, -2), (0, kn * env(n_(l), [(0, .5), (.2, 1), (.6, .5), (1, 0)]), -11), (0, sinus(l, [(0, 120), (.15, 88), (.6, 74), (1, 52)], .3) * e, -17), (.02, stoy(1., 45, 160) * env(n_(1.), [(0, 1), (.3, .6), (1, 0)]), 1), (.05, klirr(.9, 12, 5, PLATE[:3] + BOKS, 1.2, -9, -20), -5))
@fx(-19, 'skrot-hvin')
def _():  # tegnefilmfallet: en fløyte som siger, med luft rundt, og litt nærmere mot slutten
    l = 1.5; n = n_(l); u = np.arange(n) / n; f = np.exp(np.interp(u, [0, .12, 1], np.log([1750, 1900, 520]))) * (1 + .012 * np.sin(2 * np.pi * 6.2 * u * l)); p = 2 * np.pi * np.cumsum(f) / SR; x = st(np.sin(p) + .16 * np.sin(2 * p) + .07 * np.sin(3 * p)); luft = sveipstoy(l, [(0, 1750), (.12, 1900), (1, 520)], 9.)
    return rommet(sum_((0, x * env(n, [(0, 0), (.05, .7), (.7, 1), (.95, .9), (1, 0)]), -6), (0, luft * env(n, [(0, 0), (.1, .7), (1, 1)]), 1), (.25, sveipstoy(1.25, [(0, 500), (1, 1500)], .8) * env(n_(1.25), [(0, 0), (.9, 1), (1, 0)]), -14)), .16, 'sal', .2)[:n_(1.55)]
def krasj(seed, lokk):
    x = [(0, ut('1808', .0, .8, .001, .4), -3), (0, dunk_(120, 42, 6, .6), -1), (0, bit(PLATE[1], .75, .3), -3, -.2), (.03, bit(PLATE[3], .9, .25), -3, .3), (.05, ut('1643', .05, .6, .001, .3, .95), -9, .4), (.09, bit(PLATE[0], 1.1, .2), -8, .5), (.02, klirr(1.55, 46, seed, BOKS + TREV + PLATE[2:4], 1.9, -3, -19), 0), (0, stoy(.4, 200, 5000) * env(n_(.4), [(0, 1), (.15, .4), (1, 0)]), -10)]
    if lokk:  # et lokk som snurrer rundt på kanten, fortere og fortere, og legger seg
        T, d = .55, .15
        while T < 1.7 and d > .018: x.append((T, modal(.2, [640, 1510, 2380, 3720], [1, .7, .5, .3], [20, 24, 30, 40], .15), -13 - 5 * (T - .55), .35)); T += d; d *= .87
    return rommet(sum_(*x), .1, 'studio', .1)[:n_(1.85)]
@fx(-14, 'skrot-krasj-1')
def _(): return krasj(21, False)
@fx(-14, 'skrot-krasj-2')
def _(): return krasj(33, True)
@fx(-17, 'skrot-boing')
def _():  # stor fjær: opptak av en ekte fjær under, og en gummiaktig tone som dirrer over
    l = .95; n = n_(l); t = np.arange(n) / SR; f = 118 * 2 ** ((5 * np.exp(-t * 9) + 2.6 * np.exp(-t * 3.2) * np.sin(2 * np.pi * (15 - 4 * t) * t)) / 12); p = 2 * np.pi * np.cumsum(f) / SR; k = sum(np.sin(i * p) / i ** .8 for i in range(1, 22)); y = np.zeros(n); B = 256; z = np.zeros((1, 2))
    for i in range(0, n, B): F = 900 + 750 * np.exp(-i / SR * 2.) * np.sin(2 * np.pi * 9 * i / SR + 1.); w = 2 * np.pi * F / SR; al = np.sin(w) / 5; y[i:i + B], z = sosfilt(np.array([[al, 0, -al, 1 + al, -2 * np.cos(w), 1 - al]]) / (1 + al), k[i:i + B], zi=z)
    return rommet(sum_((0, st(y / np.abs(y).max() * np.exp(-t * 3.6)), -1), (0, ut('0206', .08, .85, .001, .5, 1.25), -9), (0, dunk_(230, 110, 14, .2), -8)), .08, hale=.1)[:n_(1.)]
@fx(-21, 'skrot-skrens', ring=True)
def _():  # glir på snø: hundrevis av små biter av ekte skritt i snø, strødd ut i en ring, så den kan gjentas uten at det høres
    n = n_(1.5); Q = np.random.default_rng(17); y = np.zeros((n, 2)); steg = [(.36, .75), (1.44, 1.96), (2.69, 3.29), (3.9, 4.29), (5.11, 5.52), (6.26, 6.77), (7.37, 7.87), (8.69, 9.2), (11.16, 11.59)]
    for i in range(210): a, z = steg[Q.integers(len(steg))]; l = float(Q.uniform(.05, .13)); x = strekk(opptak('2890')[n_(Q.uniform(a, z - .05)):][:n_(l * 2)], float(Q.uniform(.75, 1.5)))[:n_(l)]; x = x / max(1e-4, np.sqrt((x ** 2).mean())) * np.hanning(len(x))[:, None]; p = float(Q.uniform(-.6, .6)); np.add.at(y, (n_(i / 210 * 1.5) + np.arange(len(x))) % n, x * [1 - max(0, p), 1 + min(0, p)] * Q.uniform(.5, 1))
    k = n_(.15); v = _baand(Q.normal(0, .3, (n + k, 2)), 300, 2600); w = np.linspace(0, np.pi / 2, k)[:, None]; g = v[:n].copy(); g[:k] = v[:k] * np.sin(w) + v[n:] * np.cos(w); y /= np.sqrt((y ** 2).mean()); g /= np.sqrt((g ** 2).mean()); return ((y + .45 * g) * .1).astype('float32')
@fx(-15, 'skrot-plask')
def _():  # stort plask, et hult dump og bobler etterpå
    Q = np.random.default_rng(5); bob = [(float(.35 + 1.1 * u), sinus(float(d), [(0, float(a)), (1, float(a * 1.9))], 22, pan=float(p)), float(-20 - 6 * u)) for u, d, a, p in zip(Q.random(14) ** 1.3, Q.uniform(.05, .12, 14), Q.uniform(260, 900, 14), Q.uniform(-.6, .6, 14))]
    return rommet(sum_((0, ut('1521', .12, 1.75, .001, .6), 0), (0, ut('1519', .14, 1., .001, .5, .8), -2, -.2), (0, dunk_(140, 46, 8, .5), -3), (.02, stoy(1.1, 700, 7000) * env(n_(1.1), [(0, .2), (.06, 1), (.35, .4), (1, 0)]), -12), *bob), .08, hale=.1)[:n_(1.8)]

# ---- dyrene, toget, bæsjen, utstillingen, baren. Navnene begynner med dyr-, tog-, baesj-, utst- og drink-
def tone(u, k): return np.exp(np.interp(u, [a for a, _ in k], [np.log(b) for _, b in k]))
def strupe(l, f, formanter, luft=.1, skjelv=0., ruhet=0., seed=3):
    """En stemme som er regnet ut: stemmebånd med tonehøyden f [(u, Hz)] gjennom en munnhule [(Hz, bredde, styrke)]."""
    Q = np.random.default_rng(seed); n = n_(l); u = np.arange(n) / n; f0 = tone(u, f) * (1 + skjelv * np.sin(2 * np.pi * 9.5 * u * l) + ruhet * 14 * _baand(Q.normal(0, 1, (n, 1)), None, 70)[:, 0]); p = 2 * np.pi * np.cumsum(f0) / SR
    y = sum(np.sin(k * p) / k ** .9 * (k * f0 < 6500) for k in range(1, 40)) + luft * Q.normal(0, 1, n) * (1.3 + np.sin(p)); x = sum(sosfilt(butter(1, [F - B / 2, F + B / 2], 'band', fs=SR, output='sos'), y) * A for F, B, A in formanter); return st(x / np.abs(x).max())
def plystre(l, f, luft=.5, seed=1):
    """En munn som plystrer: tonen vakler litt, og pusten høres rundt den."""
    Q = np.random.default_rng(seed); n = n_(l); u = np.arange(n) / n; f0 = tone(u, f) * (1 + .5 * _baand(Q.normal(0, 1, (n, 1)), 4, 40)[:, 0]); p = 2 * np.pi * np.cumsum(f0) / SR; a = 1 + 2.2 * _baand(Q.normal(0, 1, (n, 1)), None, 45)[:, 0]
    return st((np.sin(p) + .09 * np.sin(2 * p) + .03 * np.sin(3 * p)) * a) * .7 + sveipstoy(l, f, 5., .2) * luft + stoy(l, 2500, 9000) * .06
def runde(id, a, l, k, fart=1., lo=70):
    """l sekunder av et opptak som kan gå i ring: slutten glir over i begynnelsen på k sekunder, og styrken er jevnet ut."""
    n, k = n_(l), n_(k); x = _baand(strekk(opptak(id)[n_(a) - 4:n_(a) + int((n + k) * fart) + 8], fart)[:n + k].copy(), lo, None); v = np.hanning(n_(.5)); v /= v.sum(); x = x / np.sqrt(np.convolve((x ** 2).mean(1), v, 'same') / np.convolve(np.ones(len(x)), v, 'same') ** 2)[:, None]
    w = np.linspace(0, np.pi / 2, k)[:, None]; y = x[:n].copy(); y[:k] = x[:k] * np.sin(w) + x[n:] * np.cos(w); return y / np.abs(y).max()
@lru_cache(None)
def flapp(id, a, b, hz):
    """Ett og ett slag ut av opptaket av en promp, hvert med myke kanter over to perioder, så de kan legges tettere, glisnere og lengre uten at klangen blir en annen."""
    from scipy.signal import find_peaks
    x = opptak(id); m = _baand(x.mean(1)[:, None], 30, hz * 5)[:, 0]; e = np.convolve(np.abs(m), np.hanning(n_(.006)), 'same')[n_(a):n_(b)]; p = find_peaks(e, distance=int(SR / hz * .7))[0] + n_(a); P = int(np.median(np.diff(p))); w = np.hanning(2 * P)[:, None]; return [(x[i - P:i + P] * w).astype('float32') for i in p if i > P and i + P < len(x)]
def promp(l, takt, form, seed, fart=1., uro=.05, kilde=('1031', .55, .86, 66)):
    """takt: slag i sekundet [(u, Hz)], form: styrken [(u, 0 til 1)]. Slagene er ekte, lengden og melodien er vår."""
    Q = np.random.default_rng(seed); K = flapp(*kilde); N = len(K); y = np.zeros((n_(l + .2), 2), 'float32'); t, k, vei = 0., 0, 1
    while t < l:
        u = t / l; x = strekk(K[k], float(fart * Q.uniform(.97, 1.03))) * float(np.interp(u, *zip(*form)) * Q.uniform(.8, 1)); i = n_(t); y[i:i + len(x)] += x[:len(y) - i]; t += max(.4, 1 + Q.normal(0, uro)) / float(tone(u, takt)); k += vei * int(Q.integers(1, 3))
        if not 0 <= k < N: vei = -vei; k = min(max(k, 0), N - 1)
    return y / np.abs(y).max()
def draaper(tider, seed, lo=500, hi=1500, sterk=-16.):
    """Små drypp og bobler: korte toner som glir oppover."""
    Q = np.random.default_rng(seed); return [(float(t), sinus(float(Q.uniform(.03, .07)), [(0, float(a)), (1, float(a * Q.uniform(1.5, 2.2)))], 34, pan=float(Q.uniform(-.6, .6))), float(sterk + Q.uniform(-4, 1))) for t, a in zip(tider, np.exp(Q.uniform(np.log(lo), np.log(hi), len(tider))))]
def fjaer(l, f0, vipp, dor):
    """Boing: en gummiaktig tone som dirrer. Overtonene dør først, så halen blir rund."""
    n = n_(l); t = np.arange(n) / SR; f = f0 * 2 ** ((9 * np.exp(-t * 16) + 4 * np.exp(-t * 5) * np.sin(2 * np.pi * (vipp - 7 * t) * t)) / 12); p = 2 * np.pi * np.cumsum(f) / SR; m = 2.2 + 1.4 * np.sin(2 * np.pi * vipp * .8 * t)  # munnhulen vipper mellom overtonene
    return st(sum(np.sin(i * p) * np.exp(-.5 * ((i - m) / 1.3) ** 2 - t * dor * (.6 + .4 * i)) for i in range(1, 9))) * .6
@fx(-16, 'dyr-hund')
def _(): return rommet(sum_((0, ut('0682', .70, .24, .004, .05, .94), 0, -.08), (.31, ut('0682', .90, .3, .006, .1, .94), 1, .08), (0, dunk_(240, 130, 20, .1), -17), (.31, dunk_(240, 130, 20, .1), -16)), .07, hale=.1)[:n_(.68)]
@fx(-17, 'dyr-katt')
def _(): return rommet(sum_((0, ut('1901', 4.14, .5, .01, .09, 1.2), 0), (.47, _baand(ut('1881', .2, .62, .02, .26, 1.12), 1600, None), 0), (.47, _baand(ut('0817', 1.36, .56, .03, .25, 1.05), 800, None), -6)), .06, hale=.08)[:n_(1.14)]
@fx(-16, 'dyr-rev')
def _(): return rommet(sum_((0, _baand(ut('0682', .72, .13, .004, .04, 1.36), 600, None), -3, -.15), (.17, _baand(ut('0682', .72, .13, .004, .04, 1.42), 600, None), -2, .1), (.36, _baand(ut('0682', .72, .2, .006, .08, 1.05), 450, None), 0), (.37, _baand(ut('rev-nps', .665, .5, .02, .2, .9), 420, 4500), -4)), .12, 'sal', .15)[:n_(1.)]
@fx(-18, 'dyr-pinnsvin')
def _(): return rommet(sum_(*[(t, _baand(ut(i, a, l, .015, .04, f), 350, 9000), g, p) for t, i, a, l, f, g, p in ((0, '1095', .15, .13, 1.5, -5, -.2), (.17, '1095', 1.03, .12, 1.6, -3, .1), (.33, '1095', .15, .13, 1.6, -6, .2), (.55, '1095', 2.8, .13, 1.6, -4, -.1), (.71, '0784', 3.2, .2, 1.4, -1, 0))], *[(t, _baand(ut('1658', a, .1, .01, .04, 1.9), 300, 5000), g, p) for t, a, g, p in ((.03, .61, -7, -.2), (.2, .92, -5, .1), (.36, 1.75, -8, .2), (.57, .61, -6, -.1), (.75, 2.62, -2, 0))], (.93, ut('0941', 10.2, .16, .01, .05, 1.), -10)), .05, hale=.08)[:n_(1.12)]
@fx(-18, 'dyr-skunk')
def _():  # pst! … pssssst
    j = lambda x: np.tanh(x / np.sqrt((x ** 2).mean()) * .55); return sum_((0, j(ut('0043', .078, .13, .004, .05, 1.1)), -1, -.15), (.24, j(ut('0043', 2.07, .6, .006, .24, 1.05)[:n_(.6)]) * env(n_(.6), [(0, 1), (.2, .7), (.45, 1), (.7, .75), (1, 0)]), 0, .1), (.24, sveipstoy(.6, [(0, 3600), (.45, 6400), (1, 2600)], 1.6) * env(n_(.6), [(0, 0), (.04, 1), (.7, .8), (1, 0)]), 0, .1))[:n_(.86)]
@fx(-15, 'dyr-elg')
def _(): return rommet(sum_((0, ut('2382', 1.31, 1.18, .02, .3, .74), 0), (.02, ut('2382', 1.33, 1.12, .05, .3, .56), -8), (0, strupe(1.15, [(0, 78), (.3, 96), (.75, 92), (1, 70)], [(300, 120, 1.), (620, 140, .7), (1500, 300, .2)], .3, 0., .03) * env(n_(1.15), [(0, 0), (.1, .8), (.7, 1), (1, 0)]), -9)), .2, 'sal', .1)[:n_(1.24)]
@fx(-16, 'dyr-gris')
def _(): return rommet(sum_((0, ut('1658', .60, .18, .004, .05), -2, -.1), (.23, ut('1658', .91, .13, .004, .04, 1.05), -3, .1), (.43, ut('1658', 2.6, .26, .004, .08), 0)), .06, hale=.1)[:n_(.76)]
@fx(-17, 'dyr-kanin')
def _(): return rommet(sum_((0, ut('1719', .6, .21, .01, .03, 1.45), -4), (.17, fjaer(.62, 150, 11, 2.6), 0), (.17, FX['skrot-boing'][0]()[:n_(.6)] * env(n_(.6), [(0, 1), (.5, .3), (1, 0)]), -4)), .07, hale=.1)[:n_(.82)]
@fx(-16, 'dyr-bitt')
def _(): return rommet(sum_((0, bit(TREV[0], 1.7), -4), (0, dunk_(230, 90, 26, .14), -4), (.004, ut('1114', .585, .13, .001, .05), 0), (.02, ut('1114', .38, .36, .004, .12, .9), -7, .2), (.21, ut('1114', .675, .09, .002, .04, .85), -5, -.2), (.21, dunk_(180, 90, 30, .1), -11)), .05, hale=.08)[:n_(.46)]
@fx(-18, 'dyr-tiss')
def _():  # full stråle, så tre små skvetter til slutt, som det skal være. Snøen freser under
    v = lambda t, a, l, g: (t, ut('1717', a, l, .012, min(.05, l * .4), 1.06), g); e = env(n_(1.12), [(0, 0), (.05, 1), (.7, .9), (.9, .35), (1, 0)]); fres = lambda l: _baand(stoy(l, 2600, 10500), 2600, None) * (.55 + .45 * np.abs(_baand(R.normal(0, 1, (n_(l), 1)), None, 22) * 26).clip(0, 1.6)).astype('float32')
    return sum_((0, ut('1717', 1.02, 1.12, .02, .1, 1.06)[:n_(1.12)] * e, 0), (0, ut('1717', 5.55, 1.12, .02, .1, .92)[:n_(1.12)] * e, -5, .3), (0, fres(1.12) * e, -12), v(1.15, 2.05, .12, -4), (1.15, fres(.12) * env(n_(.12), [(0, 1), (1, 0)]), -15), v(1.32, 3.5, .1, -7), v(1.47, 6.45, .07, -11), *draaper([1.27, 1.42, 1.53, 1.57], 4, 700, 1400, -17))[:n_(1.62)]
@fx(-17, 'dyr-rist')
def _():  # våt pels som rister: ett langt blafr som svinger fra side til side, med klirrende halsbånd og vann som spruter
    l = 1.08; n = n_(l); u = np.arange(n) / n; Q = np.random.default_rng(6); fase = np.cumsum(np.interp(u, [0, .25, .7, 1], [5, 8.2, 7.6, 4.2])) / SR; sv = np.sin(2 * np.pi * fase); e = np.interp(u, [0, .2, .72, 1], [.1, 1, .9, 0]); bl = (.3 + .7 * np.abs(sv) ** 1.6) * e
    pels, vann = stoy(l, 120, 1000, 0.) * 2.2, stoy(l, 2000, 9000, 0.); y = np.stack([(pels[:, k] + 1.1 * vann[:, k]) * bl * (1 + (-1) ** k * .65 * sv) for k in (0, 1)], 1).astype('float32'); kl = [(float(np.argmax(fase >= (i + .5) / 2) / SR), ut('0194', [2.94, 6.55, 7.72][i % 3] + float(Q.uniform(0, .3)), .08, .012, .04, 1.4), float(-15 + 4 * np.sin(np.pi * i / 13)), .5 * (-1) ** i) for i in range(1, 13)]
    return rommet(sum_((0, y / np.abs(y).max(), 0), *kl, *draaper(Q.uniform(.45, 1.15, 14), 8, 1100, 3000, -21)), .05, hale=.08)[:n_(1.22)]
@fx(-16, 'dyr-slaas')
def _():  # slåsskamp i en støvsky: slag, hvin og ting som flyr
    Q = np.random.default_rng(15); S = [('0806', a, .14) for a in (.07, 1.1, 2.16, 3.2, 4.38, 5.56)] + [('0597', a, .1) for a in (.28, 2.07, 4.83)] + [('2460', .06, .2)]; x = [(float(t), ut(*S[Q.integers(len(S))], .001, .05, float(Q.uniform(.85, 1.35))), float(Q.uniform(-5, 0)), float(Q.uniform(-.7, .7))) for t in np.arange(0, .95, .088) + Q.uniform(-.02, .02, 11).clip(0)]
    return rommet(sum_(*x, *[(t, ut(i, a, l, .006, .03, f), g, p) for t, i, a, l, f, g, p in ((.1, '1895', .36, .13, 1.35, -5, .5), (.3, '0682', .73, .14, 1.2, -4, -.5), (.5, '1658', .61, .11, 1.3, -3, .3), (.68, '1895', .62, .12, 1.5, -5, -.4))], (0, stoy(1.05, 90, 700) * env(n_(1.05), [(0, 0), (.1, 1), (.8, .8), (1, 0)]), -10), *[(t, kast(), -13, p) for t, p in ((.05, -.6), (.35, .6), (.62, -.3))], (.1, klirr(.85, 10, 9, BOKS + TREV, 1., -9, -12), -3), (.86, fjaer(.3, 260, 19, 9.), -9, .2)), .07, hale=.1)[:n_(1.18)]
@fx(-17, 'dyr-snork')
def _(): return rommet(sum_((0, ut('0170', 8.64, 1.12, .06, .08, 1.13), 0), (1.1, plystre(.4, [(0, 850), (.2, 1300), (1, 700)]) * env(n_(.4), [(0, 0), (.15, 1), (.7, .8), (1, 0)]), -12), (1.1, stoy(.4, 700, 3800) * env(n_(.4), [(0, 0), (.2, 1), (1, 0)]), -18)), .04, hale=.05)[:n_(1.52)]
# toget
@fx(-16, 'tog-floyte')
def _(): return rommet(sum_((0, ut('3315', .165, 1.2, .004, .3, 1.12), 0), (0, ut('3315', .165, 1.2, .004, .3, 1.4), -9, .2), (0, _baand(stoy(1.05, 2000, 8000), 2000, None) * env(n_(1.05), [(0, 1), (.09, .8), (.13, 0), (.24, 0), (.27, 1), (.9, .7), (1, 0)]), -20)), .12, 'sal', .15)[:n_(1.34)]
@fx(-18, 'tog-tuff', ring=True)
def _():  # tolv tøff på 2,4 sekunder fra et ekte damplokomotiv som passerer, og damp som puster med. Går i ring
    t = np.arange(n_(2.4)) / SR; return ((runde('3009', 13.075, 2.4, .08, .1843 / .2) + .5 * runde('0227', .8, 2.4, .1, 1., 2500) * (.35 + .65 * np.exp(-(((t - .075) % .2) / .06)))[:, None]) * .4).astype('float32')
@fx(-17, 'tog-knirk')
def _(): return rommet(sum_((0, ut('3211', .32, 1.25, .05, .1, .92), 0, -.1), (.05, ut('3207', 1.05, 1.1, .08, .3, .62), -3, .3), (.1, ut('0306', .4, 1.05, .1, .3, .7), -9, -.3), *[(t, ut('1299', a, .1, .001, .05, .55), g, p) for t, a, g, p in ((.18, 1.12, -9, .4), (.62, 3.73, -8, -.4), (.93, 1.96, -10, .2))]), .12, 'studio', .15)[:n_(1.36)]
@fx(-14, 'tog-brak')
def _():  # et siste knirk, så ryker bjelkene en etter en
    Q = np.random.default_rng(31); K = [('1300', .165, .12), ('1299', 1.11, .12), ('1299', 3.72, .14), ('1299', 1.96, .1), ('1299', 2.76, .1), ('1300', .45, .1)]; return rommet(sum_((0, ut('3211', 1.3, .16, .01, .04, 1.1), -6), *[(float(t), ut(*K[i % 6], .001, .06, float(Q.uniform(.38, .8))), float(-6 * u + Q.uniform(-2, 0)), float(Q.uniform(-.6, .6))) for i, (t, u) in enumerate((.12 + .95 * u ** 1.5, u) for u in np.linspace(0, 1, 15))], (.12, ut('2750', 18.62, 1.05, .004, .4, .9), -3), (.12, dunk_(130, 50, 8, .5), -3), (.38, dunk_(105, 46, 9, .4), -5), (.14, klirr(1.05, 22, 13, TREV, 1.2, -4, -14, .35, .8), 0), (.12, stoy(.9, 120, 1600) * env(n_(.9), [(0, 1), (.15, .5), (1, 0)]), -9)), .1, hale=.12)[:n_(1.36)]
@fx(-15, 'tog-plask')
def _(): return rommet(sum_((0, ut('1520', .1, 1.5, .001, .5, .92), 0), (.015, ut('1521', .12, 1.4, .001, .6, .84), -1, .25), (0, dunk_(130, 48, 9, .35), -9), (.03, stoy(1.3, 700, 7500) * env(n_(1.3), [(0, .2), (.06, 1), (.3, .45), (1, 0)]), -8), (.35, _baand(ut('0227', .6, 1.1, .15, .6), 1500, None), -13), *draaper(.4 + 1.05 * np.random.default_rng(3).random(18) ** 1.1, 12, 320, 1100, -15)), .1, 'sal', .1)[:n_(1.6)]
# bæsjen
@fx(-17, 'baesj-press')
def _():  # noen tar i så knærne skjelver, og det piper lysere og lysere. Slutter brått, så en promp kan ta over
    n = n_(1.52); N = [(270, 90, 1.), (980, 180, .22), (2250, 300, .16)]; a = strupe(1.52, [(0, 135), (.34, 150), (.42, 145), (.7, 205), (1, 285)], N, .16, .035, .02) * env(n, [(0, 0), (.05, .55), (.3, .6), (.36, 0), (.43, 0), (.48, .7), (.95, 1), (1, .9)]); q = lambda t, l, f, g: (t, ut('1719', .6, l, .015, .03, f), g, .15)
    return hylster(sum_((0, a, -2), (.56, stoy(.07, 900, 4500) * env(n_(.07), [(0, 0), (.5, 1), (1, 0)]), -20), q(.28, .3, .62, -13), q(.66, .27, .8, -9), q(.93, .22, 1., -6), q(1.14, .18, 1.2, -4), q(1.31, .15, 1.42, -2), q(1.45, .13, 1.7, -1), (.8, promp(.09, [(0, 60), (1, 80)], [(0, .6), (1, .3)], 2, 1.3), -11), (0, stoy(1.52, 60, 260) * env(n, [(0, 0), (.45, .1), (1, 1)]), -9))[:n_(1.6)], .01, .02)
@fx(-18, 'baesj-promp-1')
def _(): return rommet(sum_((0, promp(.24, [(0, 105), (.5, 135), (1, 175)], [(0, .7), (.5, 1), (1, .3)], 4, 1.65, .03), 0), (.02, ut('0241', .02, .12, .01, .06, 1.2), -9)), .05, hale=.08)[:n_(.38)]
@fx(-17, 'baesj-promp-2')
def _(): return rommet(sum_((0, ut('1031', .535, .5, .003, .16, 1.1), 0), (0, promp(.4, [(0, 78), (.4, 96), (1, 58)], [(0, .8), (.3, 1), (1, .3)], 8, 1.15), -5)), .06, hale=.1)[:n_(.6)]
@fx(-16, 'baesj-promp-3', bass=True)
def _(): x = promp(1., [(0, 62), (.12, 84), (.4, 66), (.55, 90), (.8, 54), (1, 32)], [(0, .7), (.1, 1), (.75, .9), (1, .4)], 14, 1.05); return rommet(sum_((0, np.tanh(x * 1.6), 0), (0, ut('1031', .535, .5, .003, .2), -4)), .08, 'studio', .12)[:n_(1.24)]
@fx(-14, 'baesj-promp-4', bass=True)
def _():  # den store: den synger, sakner av til enkeltslag, og til slutt kommer det et lite pip
    f = [(0, .75), (.08, 1), (.7, 1), (.86, .8), (1, .6)]; x = promp(1.85, [(0, 48), (.08, 78), (.24, 60), (.38, 92), (.52, 64), (.7, 46), (.86, 26), (1, 14)], f, 21, .95, .05); y = promp(1.6, [(0, 58), (.3, 76), (.7, 52), (1, 22)], f, 22, 1.25, .06)
    return rommet(sum_((0, np.tanh(x * 1.8), 0), (.02, y, -5, .3), (.1, klirr(1.6, 26, 6, TREV[:2], 1., -19, -24, .5, .9), 0), (2.05, promp(.12, [(0, 150), (1, 230)], [(0, 1), (1, .5)], 5, 1.9, .02), -7)), .14, 'klubb', .2)[:n_(2.35)]
@fx(-19, 'baesj-plopp')
def _(): return rommet(sum_((0, ut('1074', .17, .13, .001, .04, .6), 0), (.07, ut('1529', .055, .3, .002, .18, 1.1), -9), (.08, sinus(.09, [(0, 420), (1, 980)], 26), -9), *draaper([.17, .25], 3, 900, 1600, -17)), .09, hale=.12)[:n_(.42)]
@fx(-15, 'baesj-klask')
def _(): return rommet(sum_((0, ut('0597', .275, .2, .001, .1, .5), 0), (0, ut('0495', 1.575, .3, .002, .18, .75), 0, -.2), (0, dunk_(150, 52, 11, .3), -2), (0, stoy(.34, 180, 2300) * env(n_(.34), [(0, 1), (.12, .5), (.4, .14), (1, 0)]), -4), (.09, ut('0508', 1.49, .3, .02, .12, .62), -7, .2), (.03, ut('0495', 1.33, .4, .01, .2, .9), -9, .4), *draaper([.24, .31, .4, .5], 9, 260, 620, -15)), .07, hale=.1)[:n_(.72)]
@fx(-17, 'baesj-dor')
def _(): return rommet(sum_((0, ut('1539', LAV[0], .2, .002, .1, 1.3), -14, -.2), (.08, ut('3206', 2.3, 1.55, .05, .12), 0, .1)), .1, 'studio', .15)[:n_(1.72)]
@fx(-13.5, 'baesj-bom', tak=-1., bass=True)
def _():  # doen går i lufta: smell, planker som lander én etter én, og så det andre som også skal ned igjen
    Q = np.random.default_rng(41); P = [(float(.62 + .75 * u), ut(*[('1299', 1.11, .13), ('1299', 3.72, .16), ('1588', .02, .16), ('1300', .165, .12)][i % 4], .001, .08, float(Q.uniform(.4, .75))), float(-9 - 5 * u + Q.uniform(-3, 0)), float(Q.uniform(-.75, .75))) for i, u in enumerate(np.linspace(0, 1, 7))]; k = FX['baesj-klask'][0]()
    return rommet(sum_((0, FX['eksplosjon'][0](), 3), (.3, klirr(.9, 9, 17, TREV[2:], 1.1, -12, -18, .4, .9), 0), *P, (1.32, k, -8, .25), (1.68, k, -14, -.45), (2.02, FX['baesj-plopp'][0](), -14)), .1, 'studio', .15)[:n_(2.4)]
# dyreutstillingen
@fx(-19, 'utst-skrubb')
def _(): return rommet(sum_((0, ut('1856', 2.2, .25, .03, .05, 1.5), 0, -.25), (.27, ut('1856', 3.2, .27, .03, .06, 1.62), -1, .25), (.0, ut('0778', .28, .28, .03, .08, 1.1), -5), (.28, ut('0778', 1.5, .28, .03, .08, 1.1), -5), *[(t, ut('1074', a, .06, .001, .03, f), g, p) for t, a, f, g, p in ((.07, .18, 1.5, -14, -.4), (.17, 1.51, 2.1, -15, .4), (.3, 2.83, 1.9, -13, .1), (.41, .18, 2.5, -15, -.3), (.5, 1.51, 1.7, -13, .4))]), .06, hale=.1)[:n_(.64)]
@fx(-20, 'utst-borst')
def _(): return hylster(sum_((0, _baand(ut('1858', .62, .37, .08, .05, .82), None, 7000), 0), (.02, _baand(ut('1857', 8.45, .33, .06, .1, .8), 200, 5000), -2, .2)), .02, .05)[:n_(.42)]
@fx(-18, 'utst-fon')
def _():  # bryteren, så en stor vifte som kommer opp i fart, og stoff som begynner å flagre
    l = 1.62; n = n_(l); u = np.arange(n) / n; fl = (.5 + .5 * np.sin(2 * np.pi * np.cumsum(np.interp(u, [0, 1], [5, 15])) / SR))[:, None].astype('float32'); return sum_((0, ut('0721', .05, .4, .002, .1), -7), (.0, ut('0721', .5, 1.62, .05, .16, 1.75), 0), (0, _baand(ut('2680', 13.4, l, .9, .16), None, 5000), -5), (0, stoy(l, 200, 1100) * fl * env(n, [(0, 0), (.4, .15), (.85, 1), (1, 0)]), -7))[:n]
@fx(-16, 'utst-wow')
def _():  # salen går «wooo», og én plystrer
    return rommet(sum_((0, ut('0236', .05, 1.65, .03, .5), 2, -.3), (.06, ut('0236', .3, 1.6, .06, .5, .93), 0, .45), (.05, folkemengde(1.5, 0, [(0, -2), (.35, 5), (.6, 4), (1, -2)], U_, 30, .08, 11, 130, 420), -9), (.38, plystre(.27, [(0, 900), (.5, 1500), (1, 2500)]) * env(n_(.27), [(0, 0), (.15, 1), (.9, 1), (1, 0)]), -5, .25), (.74, plystre(.52, [(0, 1050), (.32, 2150), (.45, 2100), (1, 820)], .5, 2) * env(n_(.52), [(0, 0), (.1, 1), (.8, .9), (1, 0)]), -5, .25)), .12, 'sal', .1)[:n_(1.72)]
@fx(-16, 'utst-tomat')
def _(): return rommet(sum_((0, ut('0597', 4.8, .14, .001, .07, .85), 0), (0, ut('0495', 1.575, .22, .001, .14, 1.15), -1, .2), (0, dunk_(210, 85, 18, .18), -4), (.005, stoy(.24, 700, 5200) * env(n_(.24), [(0, 1), (.1, .4), (.4, .1), (1, 0)]), -7), (.05, ut('0508', 1.6, .16, .01, .06, 1.05), -7, -.2), *draaper([.2, .27, .36, .46], 5, 600, 1500, -14)), .07, hale=.1)[:n_(.62)]
@fx(-18, 'utst-blits')
def _(): return rommet(sum_((0, ut('2390', .92, .98, .003, .12), 0), *[(t, ut('2821', .06, .16, .001, .08, f), g, p) for t, f, g, p in ((.04, 1.1, -5, -.6), (.31, .95, -4, .6), (.52, 1.15, -6, -.2), (.74, 1., -5, .4))], *[(t, stoy(.09, 900, 7000) * env(n_(.09), [(0, 1), (.2, .3), (1, 0)]), -13, p) for t, p in ((.05, -.6), (.32, .6), (.53, -.2), (.75, .4))], (.1, sinus(.6, [(0, 3100), (1, 6800)], 1.) * env(n_(.6), [(0, 0), (.2, 1), (1, 0)]), -31, -.5), (.4, sinus(.5, [(0, 2800), (1, 6200)], 1.) * env(n_(.5), [(0, 0), (.2, 1), (1, 0)]), -31, .5)), .06, hale=.08)[:n_(1.04)]
# baren
@fx(-18, 'drink-hell')
def _(): return rommet(sum_((0, ut('1721', 2.47, .8, .004, .2, 1.4), 0), (0, ut('1242', .5, .8, .02, .3, 1.1), -5, .2), (0, sveipstoy(.8, [(0, 750), (1, 1900)], 6., .3) * env(n_(.8), [(0, 0), (.08, 1), (.8, .8), (1, 0)]), -7), *draaper([.1, .24, .37, .49, .6, .7], 6, 420, 800, -11)), .05, hale=.06)[:n_(.84)]
@fx(-18, 'drink-is')
def _(): return rommet(sum_((0, ut('2123', .045, .1, .001, .05), -1, -.15), (.17, ut('2126', .08, .24, .001, .14, .94), 0, .15)), .06, hale=.08)[:n_(.44)]
@fx(-17, 'drink-rist')
def _():  # åtte rist fram og tilbake: isen slår i metallet i hver ende, og det skvulper imellom
    Q = np.random.default_rng(19); I = [('2123', .05, .07), ('2124', .08, .07), ('2125', .08, .08), ('2126', .095, .07), ('2127', .06, .07), ('2128', .085, .07)]; x = []
    for i in range(9):
        t = .02 + i * .132; g = (0, -2.5)[i % 2] - (3 if i == 0 else 0); x += [(t + float(d), ut(*I[Q.integers(6)], .001, .03, float(Q.uniform(.85, 1.25))), g + float(Q.uniform(-7, -1)), (-.35, .35)[i % 2]) for d in np.sort(Q.uniform(0, .05, 5))] + [(t, bit(BOKS[i % 2 * 2], 1.35), g - 5), (t, ut('0197', 4.15 + i % 3 * .11, .09, .01, .04, .8), g - 8), (t + .03, sveipstoy(.1, [(0, 900 + 500 * (i % 2)), (1, 1500 - 500 * (i % 2))], 1.2) * env(n_(.1), [(0, 0), (.4, 1), (1, 0)]), g - 6)]
    return rommet(sum_(*x), .05, hale=.08)[:n_(1.24)]
@fx(-17, 'drink-slurk')
def _(): return rommet(sum_((0, ut('0508', 1.345, .39, .02, .04, .95), 0), (.42, sinus(.09, [(0, 240), (1, 520)], 18), -7), (.43, ut('1074', .17, .07, .001, .03, .45), -8), (.6, strupe(.6, [(0, 175), (.15, 205), (1, 118)], [(720, 130, 1.), (1150, 170, .7), (2550, 280, .25)], .5, .004, .012) * env(n_(.6), [(0, 0), (.12, 1), (.45, .7), (1, 0)]), -4), (.58, ut('3247', 7.81, .62, .03, .3, .95), -8)), .06, hale=.08)[:n_(1.24)]
@fx(-18, 'drink-rap')
def _(): return rommet(sum_((0, ut('1338', .09, .4, .01, .06, 1.12), 0), (0, ut('1709', .15, .1, .005, .04, .9), -8)), .08, hale=.1)[:n_(.52)]

# julemarsvinet. Ingen opptak av marsvin var å finne fritt, så pipene er regnet ut
def pip(l, f, seed=1, skurr=.35, luft=.12):
    """Et marsvin: en tone som skyter oppover, med sterke overtoner, litt skurr i starten og pust rundt."""
    Q = np.random.default_rng(seed); n = n_(l); u = np.arange(n) / n; t = u * l; f0 = tone(u, f) * (1 + .25 * _baand(Q.normal(0, 1, (n, 1)), 6, 70)[:, 0]); p = 2 * np.pi * np.cumsum(f0) / SR; x = sum(a * np.sin(k * p) * np.clip((13000 - k * f0) / 4000, 0, 1) for k, a in ((1, 1.), (2, .62), (3, .34), (4, .17), (5, .08)))
    x *= 1 - skurr * (1 - u) ** 1.5 * (.5 + .5 * np.sin(2 * np.pi * 62 * t)); x = st(x) * np.interp(u, [0, .06, .3, .75, .93, 1], [0, .45, .7, 1, .8, 0])[:, None]; return (x + sveipstoy(l, [(a, b * 1.5) for a, b in f], 2.5, .3) * luft * env(n, [(0, 0), (.2, 1), (.9, .8), (1, 0)])).astype('float32') * .6
def hihi(antall, topp, bunn, sprang=.094, seed=5):
    """Marsvinet ler: korte pip på rad nedover, det siste litt lengre."""
    Q = np.random.default_rng(seed); return [(i * sprang + float(Q.uniform(0, .008)), pip(.07 if i < antall - 1 else .17, [(0, h * .72), (.35, h), (1, h * (.66 if i < antall - 1 else .45))], 20 + i, .15, .2), -3 * (i % 2) - (2 if i == 0 else 0), .12 * (-1) ** i) for i, h in enumerate(np.geomspace(topp, bunn, antall))]
POTE = (.4, .55, 1.5, 1.7, 2.75, 3., 3.95, 5.16, 6.31, 7.42, 7.6, 8.75, 11.2)  # der det knaser i opptaket av skritt i snø
def tass(seed, fart):
    """Én liten pote i snøen: et knas på 55 millisekunder og et mykt dunk."""
    Q = np.random.default_rng(seed); x = ut('2890', float(Q.choice(POTE)), .055, .003, .035, fart); return sum_((0, _baand(x, 350, None), 0), (0, dunk_(210, 110, 40, .05), -9))
@fx(-18, 'marsvin-piip-1')
def _(): return rommet(sum_((0, pip(.2, [(0, 640), (.3, 980), (1, 2100)], 1), -2, -.1), (.265, pip(.3, [(0, 700), (.25, 1100), (.75, 2250), (1, 2850)], 2), 0, .1)), .07, hale=.1)[:n_(.66)]
@fx(-18, 'marsvin-piip-2')
def _(): return rommet(sum_((0, pip(.085, [(0, 1000), (1, 1900)], 3), -4, -.15), (.13, pip(.085, [(0, 1050), (1, 2050)], 4), -3, 0), (.265, pip(.36, [(0, 680), (.2, 1050), (.65, 2200), (.85, 2900), (1, 2700)], 5), 0, .12)), .07, hale=.1)[:n_(.72)]
@fx(-18, 'marsvin-piip-3')
def _(): return rommet(sum_((0, pip(.46, [(0, 560), (.22, 900), (.5, 1900), (.62, 1650), (.74, 2250), (.84, 1950), (1, 2950)], 6), 0, 0), (.52, pip(.075, [(0, 1700), (.4, 2300), (1, 1500)], 7), -4, .2)), .07, hale=.1)[:n_(.7)]
@fx(-19, 'marsvin-lop', ring=True)
def _():  # fire små sprang på 1,2 sekunder, fire poter i hvert, og bjella rundt halsen som henger med. Går i ring
    n = n_(1.2); y = np.zeros((n, 2)); legg = lambda t, x, g, p=0.: np.add.at(y, (n_(t) + np.arange(len(x))) % n, panorer(x, p) * db(g)); Q = np.random.default_rng(17)
    for i in range(4):
        for k, (d, g) in enumerate(((0, 0), (.052, -2.5), (.148, -1), (.2, -3.5))): legg(i * .3 + d + float(Q.uniform(0, .006)), tass(40 + 4 * i + k, float(Q.uniform(1.5, 2.1))), g + float(Q.uniform(-1.5, 0)), (-.22, .22)[k % 2])
        legg(i * .3 + .02, _baand(ut('0585', (.06, .68, 1.15, 1.72)[i], .2, .004, .12, 1.25), 1800, None), -17)
    return (y / np.abs(y).max()).astype('float32') * .5
@fx(-16, 'marsvin-tatt')
def _():  # et pip, sekken dras over hodet, noen mumler der inne, og så er de borte
    return rommet(sum_((0, pip(.21, [(0, 700), (.3, 1200), (1, 2700)], 8), -2, -.2), (.2, ut('1104', 4.55, .3, .01, .1, 1.), -1, -.1), (.24, sveipstoy(.34, [(0, 4200), (1, 420)], 1.2) * env(n_(.34), [(0, 0), (.25, 1), (.8, .7), (1, 0)]), -4), (.53, dunk_(150, 62, 16, .2), -4), (.53, ut('0576', .0, .22, .002, .12), -7), *[(t, _baand(strupe(l, [(0, f), (.5, f * 1.25), (1, f * .95)], [(290, 90, 1.), (950, 260, .45), (2100, 400, .2)], .1, 0., .03), None, 1800) * env(n_(l), [(0, 0), (.2, 1), (.7, .8), (1, 0)]), -8, .1) for t, l, f in ((.62, .15, 235), (.8, .2, 265))],
        (.86, sveipstoy(.5, [(0, 500), (.45, 3400), (1, 800)], 1.1) * env(n_(.5), [(0, 0), (.45, 1), (1, 0)]), -3, .45), *[(.95 + i * .062, tass(70 + i, 1.8), -8 - 1.6 * i, .3 + .06 * i) for i in range(8)]), .1, hale=.12)[:n_(1.5)]
@fx(-16, 'marsvin-fri')
def _():  # propp ut av sekken, og en liten fanfare oppover med bjeller
    A = [(0, .09, 'c5', .75), (.1, .09, 'e5', .8), (.2, .09, 'g5', .85), (.32, .1, 'e5', .8), (.42, .1, 'g5', .9), (.53, .6, 'c6', .98)]; return rommet(sum_((0, ut('1719', .93, .1, .001, .05, 1.1), -3), (.07, spill(TPS, A, 1.3, tidlig=.02), -3, .2), (.07, spill(TBS, [(t, d, {'c5': 'c4', 'e5': 'g4', 'g5': 'c5', 'c6': 'e5'}[p], v) for t, d, p, v in A], 1.3, tidlig=.02), -7, -.25), (.6, spill('sf:0:61', [(0, .55, p, .85) for p in ('c4', 'g4', 'c5', 'e5', 'g5')], .9), -7), (.6, spill(GLOCK, [(0, .3, 'g6', .8), (.07, .3, 'c7', .85), (.14, .5, 'e7', .9)], .9, slipp=.4), -8), (.6, ut('0585', .05, .9, .003, .5), -9), (.6, spill(PAUKE, [(0, .6, 48, .8)], .9, slipp=.5), -9)), .16, 'klubb', .25)[:n_(1.6)]
@fx(-16, 'marsvin-tapt')
def _():  # «wah-wah-waaah», og så ler marsvinet av deg
    m = [(0, .24, 'a4', .85), (.27, .24, 'ab4', .85), (.54, .5, 'g4', .95)]; return rommet(sum_((0, spill('sf:17:59', m, 1.2, kurve=[(0, .95), (.2, .5), (.27, .95), (.47, .5), (.54, 1.), (.8, .6), (1.1, .2)], bend=[(0, 0), (.6, 0), (1.05, -1.8)]), 0, -.15), (0, spill('sf:17:57', [(t, d, {'a4': 'f3', 'ab4': 'e3', 'g4': 'eb3'}[p], v * .8) for t, d, p, v in m], 1.2, kurve=[(0, .8), (1.1, .4)], bend=[(0, 0), (.6, 0), (1.05, -1.8)]), -6, .2), (0, spill(TUS, [(0, .16, 'f2', .8), (.27, .16, 'e2', .8), (.54, .3, 'eb2', .9)], .95, tidlig=.02), -6), *[(1.04 + t, x, g - 3, p) for t, x, g, p in hihi(8, 2500, 1500)]), .1, hale=.12)[:n_(1.98)]
@fx(-19, 'marsvin-hopp')
def _(): return hylster(sum_((0, spill(PIZA, [(0, .05, 'e5', .85)], .16), -4), (0, sinus(.11, [(0, 360), (1, 1150)], 20), -2), (0, tass(90, 1.6), -9)), .001, .04)[:n_(.17)]
@fx(-18, 'marsvin-gnag')
def _(): return rommet(sum_(*[(t, ut(i, a, l, .001, .035, f), g, p) for t, i, a, l, f, g, p in ((0, '1594', .322, .07, 1.25, 0, -.1), (.12, '1595', .378, .07, 1.4, -2, .1), (.17, '0185', 1.84, .1, 1.1, -9, 0), (.25, '1594', .322, .06, 1.5, -2, -.1), (.36, '1595', .378, .08, 1.2, -1, .1), (.41, '0185', 1.84, .12, 1.25, -9, 0))]), .04, hale=.06)[:n_(.52)]
# Klokketonene som gamle og nye leker spiller på (lyd.klokke): rund og lys, og plukket og mørk
def toner():
    for f, inst2, noter, l in (('sine', ((CEL, -3), (GLOCK, -14)), (60, 67, 74, 81, 88, 95), 1.3), ('triangle', ((PIZC, -2), (BASS, -7)), (33, 41, 49, 57, 65), .9)):
        for p in noter:
            y = sum_(*[(0, spill(i, [(0, l * .8, p, .8)], l), g) for i, g in inst2 if not (i == GLOCK and p < 79)]); y = hylster(y[:n_(l)], .001, .25); m = np.abs(y[:n_(.2)]).max(); lagre(f'tone-{f}-{p}', y / m * .5)
# Hvor i opptakene de gode bitene ligger (funnet ved å måle, se finn())
TERN, DRA, KINA, JUB, GNG, LAS, LAV, HND, BJL = (4.1, .8), .0, (.02,), (.0,), .13, (1.25,), (1.6,), (.04, .42), (.14,)
def finn(id, terskel=.12, hull=.12):
    """Hvor det er lyd i et opptak: [(start, slutt, topp)]"""
    x = np.abs(opptak(id)).max(1); k = n_(.01); e = x[:len(x) // k * k].reshape(-1, k).max(1); e /= e.max(); ut_, a = [], None
    for i, v in enumerate(e):
        if v > terskel and a is None: a = i; s = i
        if v > terskel: s = i
        if a is not None and (i - s) * .01 > hull: ut_.append((round(a * .01, 2), round(s * .01 + .01, 2), round(float(e[a:s + 1].max()), 2))); a = None
    if a is not None: ut_.append((round(a * .01, 2), round(len(e) * .01, 2), 1.))
    return ut_
def baerbar(x):
    """Dunk og hjerteslag må høres på en TV-høyttaler også: vi demper det aller dypeste og legger på overtoner av det."""
    lav = _baand(x, None, 100); m = np.abs(lav).max()
    return (_baand(_baand(x, 52, None), 52, None) + _baand(np.tanh(4 * lav / m) + np.abs(lav / m) * 1.3, 110, 800) * m).astype('float32')
def lag_fx(n):
    g, lufs, k = FX[n]
    if k.get('ring'): x = g(); x = begrens(x * db(lufs - styrke(x)), -1.5, .05); lagre('fx-' + n, x); return x  # skal gå i ring: ikke noe toning i endene
    x = baerbar(_baand(g(), 32, None)) if k.get('bass') else _baand(g(), 45, None); m = np.abs(x).max(1); i = np.where(m > m.max() * .006)[0]; x = x[max(0, i[0] - n_(.002)):i[-1] + n_(.01)]; x = hylster(x[:n_(k.get('lengst', 3.))], .001, min(.06, len(x) / SR * .2)); tak = k.get('tak', -1.5)
    for _ in range(3): x = begrens(x * db(lufs - styrke(x)), tak, .05)
    lagre('fx-' + n, x); return x
if __name__ == '__main__':
    if sys.argv[1:2] == ['finn']: [print(i, round(len(opptak(i)) / SR, 2), finn(i)[:12]) for i in sys.argv[2:]]; sys.exit()
    for n in sys.argv[1:] or [*FX, 'toner']:
        if n == 'toner': toner(); print('toner'); continue
        x = lag_fx(n); print(f'{n:11s} {len(x) / SR:.2f} s  styrke {styrke(x):.1f}  topp {20 * np.log10(np.abs(x).max()):.1f}', flush=True)
