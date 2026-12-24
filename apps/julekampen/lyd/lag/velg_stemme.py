"""Velger det beste opptaket av hver replikk, gjør stemmen litt eldre og varmere, og legger klippene klare for pakk.py.

  python velg_stemme.py            velg og bearbeid → ut/tale/<id>.wav og ut/tale.json
  python velg_stemme.py id id …    bare disse. De andre beholder opptaket de har
  python velg_stemme.py vis        bare vis hva som er valgt, og hva som mangler
Bare opptak der talegjenkjenningen hørte nøyaktig teksten, er med i trekningen. Blant dem teller jevnt tempo, levende
setningsmelodi, ingen lange hull, en slutt som får klinge ut, og at også en svakere talegjenkjenner forstår det (kryssjekk.py). En replikk uten et godt opptak blir ikke med.
"""
import json, sys
from motor import *
import librosa
from likhet import ren
TALE, UTD = ARB / 'tale', ARB / 'ut/tale'; R = 24000; UTD.mkdir(parents=True, exist_ok=True)
REP = json.loads((Path(__file__).parent.parent / 'replikker.json').read_text()); TREGHET = .95  # litt saktere og dypere: samme stemme, eldre kropp

def maal(fil):
    x, sr = sf.read(fil, dtype='float32'); f, v, _ = librosa.pyin(x, fmin=60, fmax=450, sr=sr, hop_length=512); f = f[v]; h = 240; e = np.sqrt(np.array([np.mean(x[i:i + h] ** 2) for i in range(0, len(x) - h, h)]) + 1e-12); tak = e.max()
    stille = e < tak * .03; hull = 0; n = 0
    for q in stille[5:-5]: n = n + 1 if q else 0; hull = max(hull, n)
    return dict(melodi=float(np.std(12 * np.log2(f / np.median(f)))) if len(f) > 5 else 0, hull=hull * h / sr, slutt=float(e[-3:].max() / tak), start=float(e[:2].max() / tak), topp=float(np.abs(x).max()))
BARE = [a for a in sys.argv[1:] if a != 'vis']
def velg():
    opptak = [json.loads(l) for l in (TALE / 'opptak.jsonl').read_text().splitlines()]; HF = ARB / 'mellom/stemmemaal.json'; H = json.loads(HF.read_text()) if HF.exists() else {}; KF = TALE / 'kryssjekk.jsonl'; K = {r['fil']: r['feilandel'] for r in map(json.loads, KF.read_text().splitlines())} if KF.exists() else {}
    gode = [g for g in opptak if REP.get(g['id']) == g['mal'] and ren(g['mal']) == ren(g['hort']) and (TALE / g['fil']).exists()]; fart = np.median([len(g['mal']) / g['lengde'] for g in gode]) if gode else 15; valgt = {}
    for g in gode:
        if BARE and g['id'] not in BARE: continue
        if g['fil'] not in H: H[g['fil']] = maal(TALE / g['fil'])
        m = H[g['fil']]; tempo = len(g['mal']) / g['lengde'] / fart
        # straffepoeng: for fort eller for sakte, flat stemme, hull midt i, kuttet slutt, usikker talegjenkjenning, utydelig for den svake talegjenkjenneren
        g['straff'] = 3 * abs(np.log2(tempo / .97)) + .35 * max(0, 3.2 - m['melodi']) + .12 * max(0, m['melodi'] - 5.5) + 1.2 * max(0, m['hull'] - .7) + 6 * max(0, m['slutt'] - .06) + .8 * max(0, -g['logp'] - .25) + 8 * max(0, K.get(g['fil'], .1) - .05); g['m'] = m | dict(utydelig=K.get(g['fil'], -1))
        if g['id'] not in valgt or g['straff'] < valgt[g['id']]['straff']: valgt[g['id']] = g
    HF.write_text(json.dumps(H)); return valgt, opptak
def bearbeid(x, sr):
    """5 % saktere og 0,9 halvtoner dypere (varm eldre kropp), litt mer bunn, litt mindre skarpe s-er, jevnere styrke, og et lite, tørt treverksrom."""
    from scipy.signal import resample_poly
    x = resample_poly(x, 100, round(100 * TREGHET)).astype('float64'); x = np.concatenate([x, np.zeros(int(.16 * sr))])
    x = sosfilt(butter(2, 70, 'hp', fs=sr, output='sos'), x); lav = sosfiltfilt(butter(1, 220, 'low', fs=sr, output='sos'), x); x = x + .28 * lav
    # s-demper: når båndet 5–9 kHz er sterkt i forhold til resten, dempes det
    s = sosfiltfilt(butter(2, (4800, 9500), 'band', fs=sr, output='sos'), x); h = np.hanning(int(.008 * sr)); h /= h.sum(); es, ex = np.sqrt(np.convolve(s ** 2, h, 'same')), np.sqrt(np.convolve(x ** 2, h, 'same')) + 1e-5; g = np.clip((.45 / np.maximum(es / ex, .45)), .5, 1); x = x - s * (1 - g)
    # myk kompressor, 2,2:1 over −22 dB
    e = np.sqrt(np.convolve(x ** 2, np.ones(int(.02 * sr)) / int(.02 * sr), 'same')) + 1e-6; x *= 10 ** (np.minimum(0, -(20 * np.log10(e / np.sqrt((x ** 2).mean()) + 1e-9) - 2) * .45).clip(-9, 0) / 20)
    rng = np.random.default_rng(9); n = int(.24 * sr); u = np.arange(n) / sr; ir = rng.standard_normal(n) * np.exp(-u * 26) * (u > .006); ir = sosfilt(butter(1, (220, 4200), 'band', fs=sr, output='sos'), ir); ir /= np.sqrt((ir ** 2).sum()); x = x + .085 * fftconvolve(x, ir)[:len(x)]
    v = np.sqrt(np.convolve(x ** 2, np.ones(int(.05 * sr)) / int(.05 * sr), 'same')); prat = v > v.max() * .1; x *= db(-19.5) / np.sqrt((x[prat] ** 2).mean())  # samme styrke der det snakkes, uansett hvor korte replikkene er
    t = db(-1.5); a = np.abs(x); x = np.where(a < t * .7, x, np.sign(x) * (t * .7 + t * .3 * np.tanh((a - t * .7) / (t * .3)))); f = int(.01 * sr); x[:f] *= np.linspace(0, 1, f); x[-f * 4:] *= np.linspace(1, 0, f * 4); return x.astype('float32')
if __name__ == '__main__':
    valgt, opptak = velg()
    for i in BARE or REP:
        g = valgt.get(i); n = sum(o['id'] == i and o['mal'] == REP[i] for o in opptak); print(f"{i:16s}", 'MANGLER' if not g else f"straff {g['straff']:.2f} melodi {g['m']['melodi']:.1f} hull {g['m']['hull']:.2f} slutt {g['m']['slutt']:.3f} utydelig {g['m']['utydelig']:.2f} {len(g['mal']) / g['lengde']:.1f} tegn/s {g['lengde']} s {g['fil']}", f'({n} forsøk)')
    print(len(valgt), 'av', len(BARE or REP))
    if 'vis' not in sys.argv[1:]:
        for i, g in valgt.items(): x, sr = sf.read(TALE / g['fil'], dtype='float32'); sf.write(UTD / f'{i}.wav', bearbeid(x, sr), sr)
        ids = [i for i in REP if i in valgt or BARE and i not in BARE and (UTD / f'{i}.wav').exists()]; (ARB / 'ut/tale.json').write_text(json.dumps(ids)); print('skrev', len(ids))
