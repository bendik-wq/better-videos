"""Effektene: opptak med CC0 (BigSoundBank, VSCO 2) lagt sammen med det vi regner ut selv.

  python effekter.py [navn …]     lager ut/fx-<navn>.wav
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
A_, O_, U_ = [(700, 130, 1.), (1100, 160, .7), (2600, 260, .25)], [(430, 110, 1.), (780, 130, .7), (2500, 260, .14)], [(320, 90, 1.), (700, 120, .5), (2300, 250, .07)]
PIT = [[0, 2, 4, 7, 9][i % 5] + 12 * (i // 5) for i in range(20)]
FX = {}
def fx(lufs=-17., **k):
    def f(g): FX[g.__name__.rstrip('_')] = (g, lufs, k); return g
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
def splatt(): x = stoy(.4, 200, 2600) * env(n_(.4), [(0, 1), (.08, .5), (.3, .15), (1, 0)]); return sum_((0, x, -3), (0, sinus(.16, [(0, 170), (1, 60)], 16), -2), (.015, stoy(.22, 2600, 9000) * env(n_(.22), [(0, .7), (.12, .3), (1, 0)]), -10), *[(float(R.uniform(.05, .3)), stoy(.03, 900, 5000) * env(n_(.03), [(0, 1), (1, 0)]), -14, float(R.uniform(-.7, .7))) for _ in range(12)])
@fx(-16)
def dunk(): return sum_((0, spill('sf:8:116', [(0, 1, 36, .95)], .9), -3), (0, sinus(.5, [(0, 120), (.25, 58), (1, 42)], 7), -3), (0, stoy(.03, 700, 4000) * env(n_(.03), [(0, 1), (1, 0)]), -12), (0, modal(.2, [190, 340, 515], [1, .5, .3], [24, 34, 44]), -9))[:n_(.8)]
@fx(-14, tak=-1.)
def eksplosjon(): x = stoy(2.1, 30, 900) * env(n_(2.1), [(0, 1), (.08, .55), (.35, .16), (1, 0)]); return sum_((0, ut('1807', .0, 1.2, .001, .5), -2), (.02, ut('1808', .0, 1.2, .001, .5), -5, .3), (0, x, 0), (.03, ut('1023', .0, 2.2, .02, 1.), -5), (0, sinus(.9, [(0, 105), (.2, 52), (1, 34)], 3.6), 1), (.05, stoy(1.8, 1200, 7000) * env(n_(1.8), [(0, .5), (.1, .18), (.5, .05), (1, 0)]), -10))
@fx(-17)
def rakett(): a = sveipstoy(2.2, [(0, 220), (.3, 700), (.75, 2300), (1, 4200)], .8); return sum_((0, a * env(len(a), [(0, 0), (.04, .5), (.55, .9), (.8, .8), (1, 0)]), 0), (0, stoy(2.2, 35, 180) * env(n_(2.2), [(0, 0), (.05, 1), (.5, .7), (1, 0)]), 2), (0, ut('1306', .5, 1.8, .02, .5), -12), (.1, sinus(2., [(0, 170), (.4, 420), (1, 1500)], .2, 'sag') * env(n_(2.), [(0, 0), (.2, .5), (.7, .5), (1, 0)]), -24))
@fx(-17)
def skrell(): return sum_((0, ut('1137', KINA[0], .9, .001, .4), 0), (0, sinus(.35, [(0, 160), (.3, 70), (1, 45)], 9), -3), (0, stoy(.5, 400, 6000) * env(n_(.5), [(0, 1), (.05, .3), (1, 0)]), -9), (.01, spill(SLAG, [(0, 1, 49, .9)], 1., slipp=.6), -14))
# ---- publikum
@fx(-19, lengst=4.6)
def applaus(): return sum_((0, ut('0019', 1.2, 4.6, .12, 1.2), 0), (0, ut('0021', 3., 4.6, .2, 1.4), -5))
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
@fx(-17)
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
@fx(-17)
def tatt(): return rommet(sum_((0, spill(TBS, [(0, .2, 'e3', .95), (0, .2, 'bb3', .95)], .6, tidlig=.02), -2), (0, spill(PAUKE, [(0, .4, 40, .95)], .7, slipp=.4), -4), (.06, sinus(.5, [(0, 300), (.3, 160), (.5, 240), (.7, 130), (1, 90)], 6, 'sag'), -16), (0, stoy(.05, 800, 5000) * env(n_(.05), [(0, 1), (1, 0)]), -8)), .14, 'klubb', .2)[:n_(.9)]
@fx(-18)
def mal(): return rommet(sum_((0, spill(GLOCK, [(0, .3, 'g6', .8), (.07, .3, 'c7', .85), (.14, .5, 'e7', .9)], .9, slipp=.4), -4), (0, spill(PIZ1, [(0, .1, 'g4', .8), (.07, .1, 'c5', .8), (.14, .2, 'e5', .9)], .7), -3), (.14, spill(TPS, [(0, .25, 'e5', .85), (0, .25, 'c5', .85)], .5, tidlig=.02), -8)), .12)[:n_(.95)]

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
def lag_fx(n):
    g, lufs, k = FX[n]; x = _baand(g(), 32, None); m = np.abs(x).max(1); i = np.where(m > m.max() * .006)[0]; x = x[max(0, i[0] - n_(.002)):i[-1] + n_(.01)]; x = hylster(x[:n_(k.get('lengst', 3.))], .001, min(.06, len(x) / SR * .2)); tak = k.get('tak', -1.5)
    for _ in range(3): x = begrens(x * db(lufs - styrke(x)), tak, .05)
    lagre('fx-' + n, x); return x
if __name__ == '__main__':
    if sys.argv[1:2] == ['finn']: [print(i, round(len(opptak(i)) / SR, 2), finn(i)[:12]) for i in sys.argv[2:]]; sys.exit()
    for n in sys.argv[1:] or [*FX, 'toner']:
        if n == 'toner': toner(); print('toner'); continue
        x = lag_fx(n); print(f'{n:11s} {len(x) / SR:.2f} s  styrke {styrke(x):.1f}  topp {20 * np.log10(np.abs(x).max()):.1f}', flush=True)
