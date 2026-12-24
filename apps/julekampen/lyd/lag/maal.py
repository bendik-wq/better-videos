"""Vi kan ikke høre, så vi måler: styrke, topper, klangbalanse, stereobredde, skjøter, harmoni mot melodi, og om melodien virkelig er i lyden.

  python maal.py lyd [navn …]     styrke og klangbalanse for ut/*.wav
  python maal.py noter [navn …]   melodien mot akkordene, og melodien mot den ferdige lyden
"""
import sys, subprocess, re
from motor import *
BAAND = ((30, 60), (60, 120), (120, 250), (250, 500), (500, 1000), (1000, 2000), (2000, 4000), (4000, 8000), (8000, 16000))
def balanse(x):
    m = x.mean(1); S = np.zeros(8193); n = 0; w = np.hanning(16384)
    for i in range(0, max(1, len(m) - 16384), 8192): y = m[i:i + 16384]; S += np.abs(np.fft.rfft(y * w[:len(y)], 16384)) ** 2; n += 1
    f = np.fft.rfftfreq(16384, 1 / SR); e = np.array([S[(f >= a) & (f < b)].sum() for a, b in BAAND]); return 10 * np.log10(e / e.sum() + 1e-9)
def ebur(fil):
    t = subprocess.run(['ffmpeg', '-nostats', '-i', str(fil), '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr; t = t[t.rfind('Summary'):]; g = lambda r: float(re.search(r, t)[1]); return g(r'I:\s+(-?[\d.]+)'), g(r'LRA:\s+(-?[\d.]+)'), g(r'Peak:\s+(-?[\d.]+)')
def lyd(navn):
    for f in navn:
        p = ARB / f'ut/{f}.wav'; x, _ = sf.read(p, always_2d=True, dtype='float32'); I, L, P = ebur(p); b = balanse(x); m, s = x.mean(1), (x[:, 0] - x[:, 1]) / 2; k = np.corrcoef(x[:, 0], x[:, 1])[0, 1]
        # styrken sekund for sekund viser dynamikken i formen
        t = [20 * np.log10(np.sqrt((x[i:i + SR * 4] ** 2).mean()) + 1e-6) for i in range(0, len(x) - SR * 2, SR * 4)]
        print(f'{f:16s} {len(x) / SR:5.1f} s  I {I:6.1f}  LRA {L:4.1f}  topp {P:5.1f}  likhet {k:.2f}  bånd', ' '.join(f'{v:4.0f}' for v in b), '  form', ' '.join(f'{v:.0f}' for v in t), flush=True)
UNNGAA = {1: 'liten none', 11: 'stor sept mot liten'}
def harmoni(s):
    """Lange melodinoter som ligger en halvtone over en akkordtone, skurrer. Skriver dem ut."""
    ut = []
    for q in s.spor:
        if q['navn'] not in s.melodi or not s.sk: continue
        topp = {}
        for t, l, p, a in q['noter']: topp[round(t, 2)] = max(topp.get(round(t, 2), (0, 0)), (p, l))
        for t, (p, l) in sorted(topp.items()):
            a = next((x for x in s.sk if x[0] <= t % s.slag + .08 < x[0] + x[1]), None)
            if not a or l < .7: continue
            r, _, k = akkord(a[2]); d = [(p - r - x) % 12 for x in k]
            if 0 in d: continue
            if 1 in d: ut.append(f"{q['navn']} slag {t:g} takt {int(t // 4) + 1}: {p} ({'C Db D Eb E F Gb G Ab A Bb B'.split()[p % 12]}) mot {a[2]}, {l:.1f} slag")
    return ut
def melodi_i_lyden(s, x):
    """For hver melodinote: er tonen (i riktig oktav) blant de sterkeste i lyden akkurat da? Gir andelen."""
    import librosa
    C = np.abs(librosa.cqt(x.mean(1).astype('float32'), sr=SR, hop_length=512, fmin=librosa.midi_to_hz(36), n_bins=84 * 3, bins_per_octave=36)); ut = {}
    for q in s.spor:
        if q['navn'] not in s.melodi: continue
        ja, nn, bom = 0, 0, []
        topp = {}
        for t, l, p, a in q['noter']: topp[round(t, 2)] = max(topp.get(round(t, 2), (0, 0)), (p, l))
        for t, (p, l) in sorted(topp.items()):
            T = s.tid(t); i, j = int((T + .02) * SR / 512), int((T + min(.35, l * s.spb)) * SR / 512) + 1
            if l < .3 or j >= C.shape[1] or not 37 <= p < 118: continue
            sp = C[:, max(0, i):j].mean(1); b = (p - 36) * 3; her = sp[max(0, b - 1):b + 2].max(); nabo = max(sp[max(0, b - 4):max(1, b - 2)].max(), sp[b + 3:b + 5].max()); nn += 1; r = her > nabo * 1.0 and her > sp.max() * .06; ja += r
            if not r: bom.append(f'{t:g}:{p}')
        ut[q['navn']] = (ja, nn, bom[:8])
    return ut
if __name__ == '__main__':
    hva, navn = sys.argv[1], sys.argv[2:]
    if hva == 'lyd': lyd(navn or sorted(p.stem for p in (ARB / 'ut').glob('*.wav') if not p.stem.startswith(('fx-', 'tone-', '_'))))
    if hva == 'noter':
        from musikk import ALLE
        for n in navn or ALLE:
            q = ALLE[n](); q = q if isinstance(q, list) else [q]
            for s, _ in q:
                if not s.melodi: continue
                h = harmoni(s); x, _ = sf.read(ARB / f'ut/{s.navn}.wav', always_2d=True, dtype='float32'); print('==', s.navn, {k: f'{a}/{b}' + (f' bom {c}' if a < b else '') for k, (a, b, c) in melodi_i_lyden(s, x).items()}); print('\n'.join('   ' + y for y in h), flush=True)
