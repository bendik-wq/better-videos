"""Orkesteret: noter inn, ferdig mikset lyd ut.

Instrumentene er samplinger. «sf:bank:program» spilles av FluidSynth med MuseScore_General_Full (MIT),
«vsco:Navn» av en liten egen sampler med VSCO 2 Community Edition (CC0). Se ../kilder.md og hent.sh.
"""
import os, re, subprocess, tempfile, hashlib
from functools import lru_cache
from pathlib import Path
import numpy as np, soundfile as sf, mido
from scipy.signal import fftconvolve, butter, sosfilt, sosfiltfilt, resample_poly

SR = 44100
ARB = Path(os.environ.get('LYD_ARB', '/tmp/claude-0/s/197411097675/scratchpad/runde4/lyd'))
VSCO, SF2, BUFF = ARB / 'ned/vsco', ARB / 'sf2/usr/share/sounds/sf2/MuseScore_General_Full.sf2', ARB / 'mellom/stammer'
BUFF.mkdir(parents=True, exist_ok=True)

# ---------------------------------------------------------------- noter
TONE = dict(c=0, d=2, e=4, f=5, g=7, a=9, b=11)
def nr(s):
    """'f#5' → 78, 'bb3' → 58. c4 er 60."""
    m = re.fullmatch(r'([a-g])(bb|b|##|#)?(-?\d)', s)
    if not m: raise ValueError('ukjent tone: ' + s)
    return TONE[m[1]] + {'': 0, None: 0, '#': 1, 'b': -1, '##': 2, 'bb': -2}[m[2]] + 12 * (int(m[3]) + 1)

def mel(tekst, t=0., v=.7, okt=0, leg=.94, trans=0):
    """'c5:1 d5:.5 (e4 g4):2 r:1 e5!' → [(slag, lengde, tone, anslag)]. Lengden arves. ! er aksent, ~ er svakere, ' er kort, _ er bundet."""
    ut, d = [], 1.
    for o in re.findall(r'\([^)]*\)\S*|\S+', tekst.replace('|', ' ')):
        m = re.fullmatch(r"(\([^)]*\)|r|[a-g](?:bb|b|##|#)?-?\d)([!~'_]*)(?::([\d./]+))?([!~'_]*)", o)
        if not m: raise ValueError('ukjent note: ' + o)
        if m[3]: d = eval(m[3]) if '/' in m[3] else float(m[3])
        if m[1] != 'r':
            q = m[2] + m[4]; a = v * (1.18 if '!' in q else .8 if '~' in q else 1); l = d * (.45 if "'" in q else 1.02 if '_' in q else leg)
            for x in (m[1][1:-1].split() if m[1][0] == '(' else [m[1]]): ut.append((t, l, nr(x) + 12 * okt + trans, min(1, a)))
        t += d
    return ut

def lengde(tekst):
    d, s = 1., 0.
    for o in re.findall(r'\([^)]*\)\S*|\S+', tekst.replace('|', ' ')):
        m = re.search(r":([\d./]+)[!~'_]*$", o)
        if m: d = eval(m[1]) if '/' in m[1] else float(m[1])
        s += d
    return s

def flytt(n, dt=0, tr=0, v=1., l=1.): return [(t + dt, d * l, p + tr, min(1, a * v)) for t, d, p, a in n]
def gjenta(n, hver, ganger, start=0): return [(t + start + i * hver, d, p, a) for i in range(ganger) for t, d, p, a in n]

KLANG = {'': (0, 4, 7), 'm': (0, 3, 7), '7': (0, 4, 7, 10), 'maj7': (0, 4, 7, 11), 'm7': (0, 3, 7, 10), '6': (0, 4, 7, 9), 'm6': (0, 3, 7, 9), 'dim': (0, 3, 6), 'dim7': (0, 3, 6, 9), 'm7b5': (0, 3, 6, 10), 'aug': (0, 4, 8), '9': (0, 4, 7, 10, 14), 'm9': (0, 3, 7, 10, 14), 'maj9': (0, 4, 7, 11, 14), '69': (0, 4, 7, 9, 14), '13': (0, 4, 10, 14, 21), '7b9': (0, 4, 7, 10, 13), '7#9': (0, 4, 7, 10, 15), '9sus': (0, 5, 7, 10, 14), 'sus4': (0, 5, 7), 'sus2': (0, 2, 7), '7sus': (0, 5, 7, 10), 'mmaj7': (0, 3, 7, 11), '5': (0, 7), 'add9': (0, 4, 7, 14), 'madd9': (0, 3, 7, 14), '7#5': (0, 4, 8, 10)}
def akkord(s):
    """'Bbm7/F' → (grunntone, basstone, tonene som 0–11 fra grunntonen)"""
    m = re.fullmatch(r'([A-G])(#|b)?([^/]*)(?:/([A-G])(#|b)?)?', s); f = lambda a, b: (TONE[a.lower()] + {'#': 1, 'b': -1}.get(b, 0)) % 12
    r = f(m[1], m[2]); return r, (f(m[4], m[5]) if m[4] else r), KLANG[m[3]]
def skjema(tekst, slag=4):
    """'F6 Dm7 | Gm7 C7' → [(slag, lengde, 'F6'), …]. Akkordene deler takten likt, 'F6*3 C7' gir tre deler til den første."""
    ut, t = [], 0.
    for tk in [x for x in tekst.split('|') if x.strip()]:
        d = [(a.split('*')[0], float(a.split('*')[1]) if '*' in a else 1.) for a in tk.split()]; s = sum(x[1] for x in d)
        for a, w in d: ut.append((t, slag * w / s, a)); t += slag * w / s
    return ut
def legg(sk, midt=60, antall=4, uten_grunn=False, spenn=9):
    """Tett legging av akkordene med små bevegelser fra den ene til den neste. Gir [(slag, lengde, [toner])]."""
    ut, forrige = [], None
    for t, l, a in sk:
        r, _, k = akkord(a); pc = [(r + x) % 12 for x in k]
        if uten_grunn and len(pc) > 3: pc = pc[1:]
        pc = pc[-antall:] if len(pc) > antall else pc
        best = None
        for base in range(midt - 14, midt + 8):
            if base % 12 not in pc: continue
            i = pc.index(base % 12); v, x = [base], base
            for j in range(1, len(pc)):
                x += (sorted((p - x) % 12 or 12 for p in pc if p not in [q % 12 for q in v]) or [12])[0]; v.append(x)
            while len(v) < antall: v.append(v[len(v) - len(pc)] + 12)
            kost = abs(np.mean(v) - midt) * .6 + (sum(min(abs(q - w) for w in forrige) for q in v) if forrige else 0)
            if best is None or kost < best[0]: best = (kost, v)
        forrige = best[1]; ut.append((t, l, best[1]))
    return ut
def flate(lagt, v=.5, leg=.98): return [(t, l * leg, p, v) for t, l, ps in lagt for p in ps]
def rytme(lagt, monster, v=.6, l=.3):
    """monster: [(slag i takten, lengde, styrke)], spilt på akkorden som gjelder der. Takten er 4 slag."""
    slutt = lagt[-1][0] + lagt[-1][1]; ut = []
    for t0 in np.arange(0, slutt, 4.):
        for s, d, a in monster:
            t = t0 + s; ps = [x[2] for x in lagt if x[0] <= t + .3 < x[0] + x[1] or x[0] <= t < x[0] + x[1]]
            if t < slutt and ps: ut += [(t, d * l / .3 if l != .3 else d, p, v * a) for p in ps[-1]]
    return ut
def gaabass(sk, lav=28, hoy=48, v=.72, fro=3):
    """Gående bass: grunntone på akkordskiftet, akkordtoner imellom og et halvtonesteg inn mot den neste."""
    R, ut, sist = np.random.default_rng(fro), [], (lav + hoy) // 2 - 3
    def naer(pc, m): c = [x for x in range(lav, hoy + 1) if x % 12 == pc]; return min(c, key=lambda x: abs(x - m) + .15 * abs(x - (lav + hoy) / 2))
    for i, (t, l, a) in enumerate(sk):
        r, b, k = akkord(a); n = int(round(l)); neste = akkord(sk[(i + 1) % len(sk)][2])[1]
        for j in range(n):
            if j == 0: p = naer(b, sist)
            elif j == n - 1:
                m = naer(neste, sist); p = m + (R.choice([-1, 1]) if m != sist else R.choice([-1, 1]) * 2); p = p if lav <= p <= hoy else m + 1
            else:
                x = [q for q in range(lav, hoy + 1) if (q - r) % 12 in [y % 12 for y in k] and q != sist and abs(q - sist) <= 7]; p = int(R.choice(x)) if x else naer((r + 7) % 12, sist)
            ut.append((t + j, .9, int(p), v * (1.04 if j % 2 else .97))); sist = p
    return ut
def sving(n, s):
    """Flytter åttedelene: s=.5 er rett, .62 er lett sving, .67 er triol."""
    f = lambda t: np.floor(t) + ((t % 1) * 2 * s if t % 1 < .5 else s + (t % 1 - .5) * 2 * (1 - s))
    return [(f(t), max(.05, f(t + d) - f(t)), p, a) for t, d, p, a in n]

# ---------------------------------------------------------------- sampler for VSCO (sfz)
@lru_cache(None)
def _prove(sti):
    x, r = sf.read(sti, dtype='float32', always_2d=True)
    if x.shape[1] == 1: x = np.repeat(x, 2, 1)
    if r != SR: x = resample_poly(x, SR, r, axis=0).astype('float32')
    m = np.abs(x).max(1); topp = m.max() or 1; i = int(np.argmax(m > topp * .012)); return x[max(0, i - int(.004 * SR)):]
@lru_cache(None)
def _sfz(navn):
    ut, glob, grp, reg, sti, niv = [], {}, {}, None, '', ''
    for l in (VSCO / f'{navn}.sfz').read_text(errors='ignore').replace('\r', '').split('\n'):
        l = l.split('//')[0].strip()
        for h in re.findall(r'<(\w+)>', l):
            niv = h
            if h == 'group': grp = {}
            if h == 'region': reg = {}; ut.append((dict(glob), grp, reg))
        l = re.sub(r'<\w+>', '', l).strip()
        if l.startswith('default_path='): sti = l[13:].replace('\\', '/'); continue
        for k, w in ([('sample', l[7:])] if l.startswith('sample=') else re.findall(r'(\w+)=(\S+)', l)): {'global': glob, 'group': grp, 'region': reg if reg is not None else {}}.get(niv, {})[k] = w
    return [{**a, **b, **r, 'sti': str(VSCO / (sti + r['sample']))} for a, b, r in ut if 'sample' in r]
def strekk(x, r):
    """Spiller x r ganger så fort (kubisk mellom prøvene)."""
    if abs(r - 1) < 1e-6: return x
    p = np.arange(0, len(x) - 3, r); i = p.astype(int); f = (p - i)[:, None].astype('float32'); i = np.clip(i, 1, len(x) - 3); a, b, c, d = x[i - 1], x[i], x[i + 1], x[i + 2]
    return b + .5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)))
def _forleng(x, n):
    """Lengre toner enn prøven: midtpartiet krysstones med seg selv."""
    a, b, k = int(len(x) * .3), int(len(x) * .72), int(.22 * SR)
    if b - a < 2.5 * k: return x
    ut, u = x[:b].copy(), np.linspace(0, 1, k)[:, None]
    while len(ut) < n + k: s = x[a:b].copy(); ut[-k:] = ut[-k:] * np.cos(u * np.pi / 2) + s[:k] * np.sin(u * np.pi / 2); ut = np.concatenate([ut, s[k:]])
    return np.concatenate([ut, x[b:]])
UTENFOR = {}  # toner utenfor omfanget til instrumentet: strekkes fra nærmeste prøve
def vsco(navn, noter, n, fro=1, slipp=None, tidlig=0., angrep=.002, kort=None):
    """noter i sekunder: [(t, lengde, tone, anslag 0–1)]. Gir stereo med n prøver. t=0 ligger PRE sekunder ut i lyden."""
    ut, reg, teller, R = np.zeros((n + 12 * SR, 2), 'float32'), _sfz(navn), {}, np.random.default_rng(fro)
    for t, l, p, a in noter:
        if navn.startswith(('Piccolo', 'Glocken', 'Xylo')): p -= 12  # disse klinger en oktav over tangenten: vi skriver klingende
        v = int(np.clip(a * 127, 1, 127)); k = [r for r in reg if int(r['lokey']) <= p <= int(r['hikey'])]
        if not k: UTENFOR.setdefault(navn, set()).add(p); q = min(reg, key=lambda r: abs(int(r['pitch_keycenter']) - p))['pitch_keycenter']; k = [r for r in reg if r['pitch_keycenter'] == q]
        l_ = [r for r in k if int(r.get('lovel', 0)) <= v <= int(r.get('hivel', 127))] or k
        j = teller.get(p, int(R.integers(0, 9))); teller[p] = j + 1; r = l_[j % len(l_)]
        x = strekk(_prove(r['sti']), 2 ** ((p - int(r['pitch_keycenter']) + float(r.get('tune', 0)) / 100 + R.normal(0, .02)) / 12)); m = int(l * SR); rel = slipp if slipp is not None else float(r.get('ampeg_release', .5))
        if kort: x = x[:int(kort * SR)]
        if m + int(rel * SR) > len(x) and m > len(x) * .8 and slipp is not None and slipp < 1.5: x = _forleng(x, m)
        x = x[:m + int(rel * SR)].copy(); f = np.ones(len(x), 'float32'); s = np.arange(max(0, len(x) - m)); f[m:] = np.exp(-s / SR * 5.2 / max(.02, rel)) * (1 - s / max(1, len(s))) if len(s) else 1
        g = max(2, int(angrep * SR)); f[:g] *= np.linspace(0, 1, g); s0 = int((t - tidlig) * SR)
        if s0 < 0: x, f, s0 = x[-s0:], f[-s0:], 0
        if s0 >= len(ut) or not len(x): continue
        x = x[:len(ut) - s0]; ut[s0:s0 + len(x)] += x * f[:len(x), None] * (10 ** (float(r.get('volume', 0)) / 20) * (v / 127) ** 1.6 * .1)
    return ut[:n]

# ---------------------------------------------------------------- FluidSynth
def fluid(bank, prog, noter, n, kurve=None, bend=None):
    """noter i sekunder. kurve: [(sekund, 0–1)] styrer trykket (CC2) på de uttrykksfulle klangene. bend: [(sekund, halvtoner)]"""
    TPB = 9600; tikk = lambda t: int(round(max(0, t) * TPB * 2)); trom = bank == 128; k = 9 if trom else 0; ev = []
    ev.append((0, 0, mido.Message('control_change', channel=k, control=0, value=0 if trom else bank))); ev.append((0, 1, mido.Message('program_change', channel=k, program=prog)))
    if bend is not None:
        for c_, w in ((101, 0), (100, 0), (6, 12), (38, 0)): ev.append((0, 2, mido.Message('control_change', channel=k, control=c_, value=w)))
        ev += [(tikk(t), 2, mido.Message('pitchwheel', channel=k, pitch=int(np.clip(b / 12 * 8191, -8192, 8191)))) for t, b in bend]
    if kurve is not None:
        T = np.arange(0, n / SR, .02); K = np.interp(T, [x[0] for x in kurve], [x[1] for x in kurve]); sist = -1
        for t, w in zip(T, K):
            w = int(np.clip(w * 127, 1, 127))
            if w != sist: ev.append((tikk(t), 2, mido.Message('control_change', channel=k, control=2, value=w))); sist = w
    for t, l, p, a in noter:
        if 0 <= p < 128: ev.append((tikk(t), 4, mido.Message('note_on', channel=k, note=int(p), velocity=int(np.clip(a * 127, 1, 127))))); ev.append((tikk(t + l), 3, mido.Message('note_off', channel=k, note=int(p), velocity=0)))
    ev.sort(key=lambda e: (e[0], e[1])); f = mido.MidiFile(ticks_per_beat=TPB); s = mido.MidiTrack(); f.tracks.append(s); s.append(mido.MetaMessage('set_tempo', tempo=500000)); naa = 0
    for t, _, m in ev: s.append(m.copy(time=t - naa)); naa = t
    s.append(mido.MetaMessage('end_of_track', time=max(0, tikk(n / SR) - naa)))
    with tempfile.TemporaryDirectory() as d:
        f.save(f'{d}/a.mid'); q = subprocess.run(['fluidsynth', '-ni', '-r', str(SR), '-g', '.6', '-R', '0', '-C', '0', '-o', 'synth.dynamic-sample-loading=1', '-o', 'synth.polyphony=512', '-o', 'synth.cpu-cores=1', '-O', 'float', '-T', 'wav', '-F', f'{d}/a.wav', str(SF2), f'{d}/a.mid'], capture_output=True, text=True)
        if not os.path.exists(f'{d}/a.wav'): raise RuntimeError(q.stderr[-500:])
        x, _ = sf.read(f'{d}/a.wav', dtype='float32', always_2d=True)
    y = np.zeros((n, 2), 'float32'); y[:min(n, len(x))] = x[:n]; return y

# ---------------------------------------------------------------- små instrumenter regnet ut i kode
def egen(navn, noter, n, fro=3):
    """'knips': fingerknips av støy gjennom to resonanser, noen få fingre om gangen."""
    R, ut = np.random.default_rng(fro), np.zeros((n + SR, 2), 'float32')
    for t, l, p, a in noter:
        for h in range(3 if navn == 'knips' else 5):
            m = int(.09 * SR); s = R.normal(0, 1, m) * np.exp(-np.arange(m) / SR * R.uniform(120, 190)); f = R.uniform(1750, 2500)
            x = sosfilt(butter(2, [f * .8, f * 1.25], 'band', fs=SR, output='sos'), s) * 2 + sosfilt(butter(1, 3500, 'high', fs=SR, output='sos'), s) * .18 * np.exp(-np.arange(m) / SR * 300)
            i = int((t + abs(R.normal(0, .007))) * SR); g = R.uniform(-.5, .5); v = a * R.uniform(.6, 1) * .3
            ut[i:i + m, 0] += (x * v * (1 - g) / 1.2)[:len(ut) - i]; ut[i:i + m, 1] += (x * v * (1 + g) / 1.2)[:len(ut) - i]
    return ut[:n]

# ---------------------------------------------------------------- klangrom og verktøy
def _baand(x, lo, hi):
    if lo and hi: s = butter(2, [lo, hi], 'band', fs=SR, output='sos')
    elif lo: s = butter(2, lo, 'high', fs=SR, output='sos')
    else: s = butter(2, hi, 'low', fs=SR, output='sos')
    return sosfilt(s, x, axis=0)
@lru_cache(None)
def rom(navn):
    """Impulssvar for et rom vi har regnet ut selv: speilkilder for de tidlige ekkoene og støy som dør ut ulikt fort i åtte bånd."""
    (Lx, Ly, Lz), rt, mork, fr = dict(sal=((24, 34, 14), 2.0, 1., 11), studio=((9, 12, 4.5), .75, .8, 12), klubb=((13, 17, 5), 1.15, .7, 13), kirke=((22, 48, 20), 3.2, 1.1, 14))[navn]
    R = np.random.default_rng(fr); n = int(SR * rt * 1.35); y = np.zeros((n, 2)); K, L = np.array([Lx * .47, Ly * .32, 2.]), np.array([Lx * .5, Ly * .74, 2.6]); c0 = np.linalg.norm(K - L)
    for i in range(-2, 3):
        for j in range(-2, 3):
            for k in range(-1, 2):
                s = np.array([(1 - 2 * (i % 2)) * K[0] + 2 * ((i + i % 2) // 2) * Lx if i % 2 == 0 else 2 * ((i + 1) // 2) * Lx - K[0], (j * Ly + K[1]) if j % 2 == 0 else ((j + 1) * Ly - K[1]), (k * Lz + K[2]) if k % 2 == 0 else ((k + 1) * Lz - K[2])]); o = abs(i) + abs(j) + abs(k)
                if not o: continue
                for e, sg in ((0, -1), (1, 1)):
                    d = np.linalg.norm(s - L - np.array([sg * .35, 0, 0])); q = int((d - c0) / 343 * SR); v = .72 ** o * c0 / d * (1 + .25 * sg * np.sign(s[0] - L[0]))
                    if 0 < q < n - 40: m = 3 + 5 * o; y[q:q + m, e] += v * np.hanning(m + 2)[1:-1] / np.hanning(m + 2).sum() * R.choice([1, 1, -1])
    t = np.arange(n) / SR; start = .018 if navn != 'studio' else .008
    for (lo, hi), g in zip(((0, 125), (125, 250), (250, 500), (500, 1000), (1000, 2000), (2000, 4000), (4000, 8000), (8000, 16000)), (1.08, 1.1, 1.05, 1., .92, .74, .5, .3)):
        r_ = rt * g ** (1 if mork <= 1 else mork); s = _baand(R.normal(0, 1, (n, 2)), lo, hi) * np.exp(-6.9 * t / r_)[:, None] * np.clip((t - start) / .035, 0, 1)[:, None]; y += s * .055 / (rt ** .5) * (1 if lo else .5)
    y = _baand(y, 90, None); return (y / np.sqrt((y ** 2).sum(0).mean())).astype('float32')
def klang(x, navn): return fftconvolve(x, rom(navn), axes=0)[:len(x)].astype('float32')
def db(x): return 10 ** (x / 20)
def styrke(x):
    """LUFS der det faktisk spilles: korte lyder måles med strammere vindu, og stillhet teller ikke."""
    import pyloudnorm as pyln, warnings
    m = np.abs(x).max(1); i = np.where(m > m.max() * .001)[0]
    if not len(i): return -70.
    y = np.asarray(x[i[0]:i[-1] + 1], 'float64')
    if len(y) < SR * .5: y = np.concatenate([y, np.zeros((int(SR * .5) - len(y), 2))])
    with warnings.catch_warnings(): warnings.simplefilter('ignore'); r = pyln.Meter(SR).integrated_loudness(y)
    return r if np.isfinite(r) else -70.
def hylle(x, f, g, hoy=True):
    """Enkel hylle: løfter eller senker alt over (under) f med g dB."""
    a = sosfiltfilt(butter(1, f, 'high' if hoy else 'low', fs=SR, output='sos'), x, axis=0); return (x + a * (db(g) - 1)).astype('float32')
def klokkefilter(x, f, g, q=1.):
    """Topp eller dal ved f."""
    A = db(g / 2); w = 2 * np.pi * f / SR; al = np.sin(w) / (2 * q); b = np.array([1 + al * A, -2 * np.cos(w), 1 - al * A]); a = np.array([1 + al / A, -2 * np.cos(w), 1 - al / A])
    return sosfilt(np.array([[*(b / a[0]), *(a / a[0])]]), x, axis=0).astype('float32')
def panorer(x, p, bredde=1.):
    m, s = x.mean(1), (x[:, 0] - x[:, 1]) / 2 * bredde; v = (p + 1) * np.pi / 4
    return np.stack([m * np.cos(v) * 1.414 + s, m * np.sin(v) * 1.414 - s], 1).astype('float32')
def kompressor(x, terskel=-18., forhold=2., ang=.02, slipp=.2, myk=6.):
    e = np.sqrt(np.maximum(1e-12, sosfiltfilt(butter(1, 1 / (2 * np.pi * ang), fs=SR, output='sos'), (x ** 2).mean(1)))); L = 20 * np.log10(np.maximum(e, 1e-6)); o = L - terskel
    g = np.where(o < -myk / 2, 0, np.where(o > myk / 2, o * (1 / forhold - 1), (1 / forhold - 1) * (o + myk / 2) ** 2 / (2 * myk))); g = -sosfiltfilt(butter(1, 1 / (2 * np.pi * slipp), fs=SR, output='sos'), -g)
    return (x * db(g)[:, None]).astype('float32')
def begrens(x, tak=-1.2, slipp=.08):
    """Begrenser med forsyn: ingen topper over taket, målt med fire ganger så tette prøver."""
    o = np.abs(resample_poly(x, 4, 1, axis=0)).max(1); o = o[:len(x) * 4].reshape(-1, 4).max(1); T = db(tak); g = np.minimum(1, T / np.maximum(o, 1e-9)); w = int(.004 * SR)
    from scipy.ndimage import minimum_filter1d, uniform_filter1d
    g = minimum_filter1d(g, 2 * w + 1); k = np.exp(-1 / (slipp * SR));
    r = np.empty_like(g); y = 1.
    for i in range(0, len(g), 32):  # slippet regnes grovt, så går det fort
        m = g[i:i + 32].min(); y = m if m < y else 1 - (1 - y) * k ** 32; y = min(y, m) if m < 1 else y; r[i:i + 32] = y
    return (x * np.minimum(g, uniform_filter1d(np.minimum(r, g), w))[:, None]).astype('float32')

# ---------------------------------------------------------------- låta
PRE = 2.  # sekunder før første slag, så opptakter og tidlige anslag får plass
class Laat:
    """takter × slag gir sløyfelengden. Tempoet justeres ørlite så sløyfa går opp i hele hundredeler."""
    def __init__(s, navn, bpm, slag, sv=.5, fro=1, sal='sal', sloyfe=True, hale=3.):
        s.navn, s.slag, s.sv, s.sal, s.sloyfe, s.hale = navn, slag, sv, sal, sloyfe, hale
        s.L = round(slag * 60 / bpm, 2) if sloyfe else slag * 60 / bpm; s.spb = s.L / slag; s.spor, s.R, s.rit, s.sk, s.melodi = [], np.random.default_rng(fro), None, None, []
    def tid(s, b): return b * s.spb if s.rit is None else float(np.interp(b, s.rit[0], s.rit[1]))
    def ritardando(s, fra, til, faktor):
        """Tempoet synker jevnt fra slag «fra» til «til», der ett slag varer faktor ganger så lenge."""
        b = np.linspace(0, s.slag + 16, 4000); f = np.interp(b, [0, fra, til, s.slag + 16], [1, 1, faktor, faktor]); s.rit = (b, np.concatenate([[0], np.cumsum((f[1:] + f[:-1]) / 2 * np.diff(b))]) * s.spb)
    def legg_til(s, navn, instr, noter, db=0., pan=0., rom=.2, los=.006, ujevn=.05, sent=0., hp=None, lp=None, topp=None, kurve=None, fader=None, bredde=1., rett=False, bend=None, lyshet=0., lu=None, **kw):
        """los: hvor løst det spilles (sekunder), sent: bak (+) eller foran (−) slaget, fader: [(slag, dB)] som en volumspak, kurve: [(slag, 0–1)] uttrykk."""
        s.spor.append(dict(navn=navn, instr=instr, noter=noter if rett else sving(noter, s.sv) if s.sv != .5 else noter, db=db, pan=pan, rom=rom, los=los, ujevn=ujevn, sent=sent, hp=hp, lp=lp, topp=topp, kurve=kurve, fader=fader, bredde=bredde, bend=bend, lyshet=lyshet, lu=lu, kw=kw)); return s
    def _stamme(s, q, n):
        R = np.random.default_rng(int(hashlib.md5((s.navn + q['navn']).encode()).hexdigest()[:8], 16)); grupper = {}
        N = []
        for t, l, p, a in sorted(q['noter']):  # tonene i en akkord følges nesten ad, men aldri helt
            g = grupper.setdefault(round(t, 3), R.normal(0, q['los'])); T = s.tid(t); N.append((T + PRE + q['sent'] + g + R.normal(0, q['los'] * .35), max(.03, s.tid(t + l) - T), p, float(np.clip(a * (1 + R.normal(0, q['ujevn'])), .02, 1))))
        ks = lambda k: [(s.tid(b) + PRE, w) for b, w in k] if k else None; nokkel = hashlib.md5(repr((q['instr'], N, n, q['kw'], q['kurve'], q['bend'], 4)).encode()).hexdigest(); f = BUFF / f'{nokkel}.npy'
        if f.exists(): x = np.load(f)
        else:
            typ, *r = q['instr'].split(':'); x = fluid(int(r[0]), int(r[1]), N, n, ks(q['kurve']), ks(q['bend'])) if typ == 'sf' else egen(r[0], N, n) if typ == 'egen' else vsco(r[0], N, n, **q['kw']); np.save(f, x)
        if q['hp']: x = _baand(x, q['hp'], None)
        if q['lp']: x = _baand(x, None, q['lp'])
        for f_, g_, q_ in (q['topp'] or []): x = klokkefilter(x, f_, g_, q_)
        if q['lyshet']: x = hylle(x, 5000, q['lyshet'])
        x = panorer(x, q['pan'], q['bredde']) * db(q['db'])
        if q['lu'] is not None: x = x * db(q['lu'] - styrke(x))
        if q['fader']: k = ks(q['fader']); x = x * db(np.interp(np.arange(n) / SR, [a for a, _ in k], [b for _, b in k]))[:, None]
        return x.astype('float32')
    def bland(s, bare=None):
        """Tørr miks og klang. Gir (lyd, stammer). Sløyfas hale legges over starten, så den går rundt uten skjøt."""
        n = int((PRE + s.L + (4.5 if s.sloyfe else s.hale + (s.tid(s.slag) - s.L))) * SR); tor, vat, st = np.zeros((n, 2), 'float32'), np.zeros((n, 2), 'float32'), {}
        for q in s.spor:
            if bare and q['navn'] not in bare: continue
            x = s._stamme(q, n); st[q['navn']] = x; tor += x; vat += x * q['rom']
        y = tor + klang(vat, s.sal)
        if not s.sloyfe: return y[int((PRE - .02) * SR):], st
        a, L = int(PRE * SR), int(round(s.L * SR)); u = y[a:a + L].copy(); hale = y[a + L:]; u[:len(hale)] += hale[:L]; u[-a:] += y[:a]; return u, st

def rundt(f, x, foran=6.):
    """Kjører f på sløyfa med litt av den foran og bak, så kompressor og filtre går rundt uten hopp."""
    k = min(len(x), int(foran * SR)); return f(np.concatenate([x[-k:], x, x[:k]]))[k:k + len(x)]
def master(x, lufs=-18., tak=-1.5, sloyfe=True, lim=(-20., 1.7), bass=0., diskant=0.):
    """Felles sluttbehandling: rydder i dypet, limer sammen, stiller styrken og fanger de siste toppene."""
    import pyloudnorm as pyln
    def f(y):
        y = _baand(y, 28, None)
        if bass: y = hylle(y, 140, bass, False)
        if diskant: y = hylle(y, 6500, diskant)
        r = pyln.Meter(SR).integrated_loudness(np.asarray(y, 'float64')); y = y * db(-18 - r); return kompressor(y, lim[0], lim[1], .03, .25)
    y = rundt(f, x) if sloyfe else f(x)
    for _ in range(3): y = y * db(lufs - pyln.Meter(SR).integrated_loudness(np.asarray(y, 'float64'))); y = rundt(lambda z: begrens(z, tak), y) if sloyfe else begrens(y, tak)
    return y.astype('float32')
def lagre(navn, x, **meta):
    import json
    (ARB / 'ut').mkdir(exist_ok=True); sf.write(ARB / f'ut/{navn}.wav', x, SR, subtype='PCM_24'); (ARB / f'ut/{navn}.json').write_text(json.dumps(dict(navn=navn, lengde=len(x) / SR, **meta), ensure_ascii=False))
