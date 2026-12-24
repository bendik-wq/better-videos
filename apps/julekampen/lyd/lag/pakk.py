"""Pakker alt til mp3: sløyfene hver for seg, effekter, stikk og tale i samlefiler. Skriver ../lyd.json og linja «const F = …» i ../../public/lyd.js.

  python pakk.py [bare json]
Sløyfefilene: MARG sekunder av slutten, hele sløyfa, så litt av starten på nytt. Da kan mp3-dekoderen forskyve alt noen millisekunder uten at skjøten høres.
Samlefilene: et knepp på nøyaktig 0,1 sekund (så avspilleren ser forskyvningen), første klipp på 0,3 sekunder, og HULL sekunder stille mellom klippene.
Lista over klipp («navn hundredeler …») ligger i mp3-fila som ID3-merket «klipp».
Alt skrives ferdig i arbeidsmappa først og flyttes så på plass, så ingen som henter fra lyd/ imens, får en halv fil.
"""
import json, os, re, shutil, subprocess, sys
from motor import *

APP = Path(__file__).resolve().parents[2]; LYD, UT, MARG, ETTER, HULL = APP / 'lyd', ARB / 'ut', .1, .25, .1
KVAL = json.loads((Path(__file__).parent / 'kvalitet.json').read_text())  # kilobit i sekundet for hver fil
MUSIKK = dict(lobby='lobby', tenk='tenk-1 tenk-2 tenk-3', fort1='fort1', fort2='fort2', fort3='fort3', rolig='rolig', kupp='kupp', kasino='kasino', vedde='vedde', stilling='stilling', finale='finale', seier='seier', rom='rom'); ENGANG = ['stilling']

HUSKF = ARB / 'mellom/pakk.json'; HUSK = json.loads(HUSKF.read_text()) if HUSKF.exists() else {}
KLAR = []  # (ferdig fil i arbeidsmappa, der den skal ligge)
def paa_plass():
    """Bytter fil for fil på ett øyeblikk hver. Ligger arbeidsmappa på en annen disk, kopieres fila først til en skjult nabo."""
    for fra, til in KLAR:
        try: os.replace(fra, til)
        except OSError: t = til.with_name(f'.{til.name}.ny'); shutil.copyfile(fra, t); os.replace(t, til)
    KLAR.clear()
def tekst(til, s):
    if til.exists() and til.read_text() == s: return
    t = UT / f'_ny-{til.name}'; t.write_text(s); KLAR.append((t, til))
def mp3(navn, x, r=SR, mono=False, klipp=''):
    k = KVAL.get(navn, KVAL['*']); f = LYD / f'{navn}.mp3'; ny = UT / f'_ny-{navn}.mp3'; tmp = UT / '_tmp.wav'; sett = hashlib.md5(np.ascontiguousarray(x, 'float32').tobytes() + f'{k}{r}{mono}{klipp}'.encode()).hexdigest()
    if f.exists() and HUSK.get(navn) == sett: return f.stat().st_size  # uendret siden sist
    sf.write(tmp, x, r, subtype='PCM_24'); HUSK[navn] = sett
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(tmp), '-map_metadata', '-1', '-fflags', '+bitexact', *(['-metadata', f'klipp={klipp};'] if klipp else []), '-c:a', 'libmp3lame', '-abr', '1', '-b:a', f'{k}k', '-compression_level', '0', *(['-ac', '1'] if mono else ['-joint_stereo', '1']), str(ny)], check=True); KLAR.append((ny, f)); return ny.stat().st_size
def les(navn): return sf.read(UT / f'{navn}.wav', dtype='float32', always_2d=True)
def opp(l, r): return int(np.ceil(l / r * 100 - 1e-6)) / 100
def samle(navn, deler, r=SR, mono=False):
    """deler: [(id, lyd)] → mp3 og [(id, start, lengde)]"""
    t, plan, bit = .3, [], []
    for i, x in deler: l = opp(len(x), r); plan.append((i, round(t, 2), l)); bit.append((int(round(t * r)), x)); t = round(t + l + HULL, 2)
    y = np.zeros((int((t + .1) * r), deler[0][1].shape[1]), 'float32'); a = int(round(.1 * r)); k = max(3, int(.0012 * r)); y[a:a + k] = (.95 * np.cos(np.linspace(0, np.pi / 2, k)))[:, None]
    for s, x in bit: y[s:s + len(x)] += x
    return mp3(navn, y, r, mono, ' '.join(f'{i} {round(l * 100)}' for i, a, l in plan)), plan  # lista ligger i mp3-fila, så lyd.js og fila alltid passer sammen
def pakk():
    js, F, stor = dict(musikk={}, samlinger={}), dict(m=[], s=[]), {}
    for navn, filer in MUSIKK.items():
        fl = [f for f in filer.split() if (UT / f'{f}.wav').exists()]
        if len(fl) < len(filer.split()): print('mangler', navn); continue
        for f in fl:
            x, _ = les(f); meta = json.loads((UT / f'{f}.json').read_text()); L = round(len(x) / SR, 2)
            y = np.concatenate([x[-int(MARG * SR):], x, x[:int(ETTER * SR)]]) if navn not in ENGANG else np.concatenate([np.zeros((int(MARG * SR), 2)), x])
            if navn in ENGANG: L = opp(len(x), SR)
            stor[f] = mp3(f, y)
        js['musikk'][navn] = dict(filer=[f + '.mp3' for f in fl], varighet=L, sloyfe=None if navn in ENGANG else [MARG, round(MARG + L, 2)], bpm=meta.get('bpm'), slag=meta.get('slag')); F['m'].append(f"{navn}{'*' + str(len(fl)) if len(fl) > 1 else '!' if navn in ENGANG else ''} {L:g}")
    grupper = []
    fx = sorted(UT.glob('fx-*.wav')); rekke = ['trom', 'tikk', 'svar', 'inn', 'hjul', 'pling']  # de vanligste først
    fx = sorted(fx, key=lambda p: (rekke.index(p.stem[3:]) if p.stem[3:] in rekke else 99, p.stem)); to = sorted(UT.glob('tone-*.wav'), key=lambda p: (p.stem.split('-')[1], int(p.stem.split('-')[2])))
    if fx: grupper.append(('effekter', [(p.stem[3:], les(p.stem)[0]) for p in fx] + [(('s' if '-sine-' in p.stem else 't') + p.stem.split('-')[2], les(p.stem)[0]) for p in to], SR, False))
    from stikk import STIKK
    st = [n for n in STIKK if (UT / f'stikk-{n}.wav').exists()]; grupper.append(('stikk', [(n, les('stikk-' + n)[0]) for n in st], SR, False))
    tale = UT / 'tale.json'
    if tale.exists():
        ids = json.loads(tale.read_text()); x = [(i, *sf.read(UT / 'tale' / f'{i}.wav', dtype='float32', always_2d=True)) for i in ids]; r = x[0][2]; foerst = [q for q in x if re.match('velkommen|lek-', q[0])]; rest = [q for q in x if q not in foerst]
        for n, d in (('tale-1', foerst), ('tale-2', rest)):
            if d: grupper.append((n, [(q[0], q[1]) for q in d], r, True))
    for n, d, r, mono in grupper:
        stor[n], plan = samle(n, d, r, mono); js['samlinger'][n] = dict(fil=n + '.mp3', knepp=.1, klipp={i: [a, l] for i, a, l in plan}); F['s'].append(n)
    F = {k: ' '.join(v) for k, v in F.items()}
    tekst(LYD / 'lyd.json', json.dumps(js, ensure_ascii=False, indent=1)); s = (APP / 'public/lyd.js').read_text(); s2 = re.sub(r'^const F = .*?;$', lambda _: 'const F = ' + json.dumps(F, ensure_ascii=False, separators=(',', ':')) + ';', s, count=1, flags=re.M); tekst(APP / 'public/lyd.js', s2); paa_plass()
    for f, b in stor.items(): print(f'{f:10s} {b / 1e3:7.0f} kB')
    print('sum mp3 %.2f MB' % (sum(f.stat().st_size for f in LYD.glob('*.mp3')) / 1e6), 'størst', max(LYD.glob('*.mp3'), key=lambda f: f.stat().st_size).name, 'lyd.js', len(s2.encode()), 'B', 'F', len(json.dumps(F, separators=(',', ':'))))
if __name__ == '__main__': pakk(); HUSKF.write_text(json.dumps(HUSK))
