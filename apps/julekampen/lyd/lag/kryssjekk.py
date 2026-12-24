"""Uavhengig kontroll av de godkjente opptakene: en svakere talegjenkjenner (whisper-small) hører på dem også.
Den kan lite norsk og retter derfor ikke opp utydelig tale slik nb-whisper gjør. Feilandelen skrives til tale/kryssjekk.jsonl, og velg_stemme.py lar det tydeligste opptaket vinne.

  python kryssjekk.py              hører på nye, godkjente opptak (samme miljø som stemme.py)
"""
import json, os, sys, time
from pathlib import Path
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
from likhet import ren, avstand
ARB = Path(os.environ.get('LYD_ARB', '/tmp/claude-0/s/197411097675/scratchpad/runde4/lyd')); TALE = ARB / 'tale'; UT = TALE / 'kryssjekk.jsonl'; LUFT = 1.2

def hor(oere, bolk):
    x, grenser, t = [], [], 0.
    for _, w in bolk: grenser.append((t, t + len(w) / 16000)); x += [w, np.zeros(int(LUFT * 16000), 'float32')]; t += len(w) / 16000 + LUFT
    ut = [[] for _ in bolk]
    for s in oere.transcribe(np.concatenate(x), language='no', beam_size=3, condition_on_previous_text=False, word_timestamps=True)[0]:
        for o in s.words: m = (o.start + o.end) / 2; ut[min(range(len(bolk)), key=lambda i: max(grenser[i][0] - m, m - grenser[i][1], 0))].append(o)
    with open(UT, 'a') as f:
        for (g, _), o in zip(bolk, ut): hort = ''.join(q.word for q in o).strip(); f.write(json.dumps(dict(id=g['id'], fil=g['fil'], feilandel=round(avstand(ren(g['mal']), ren(hort)) / len(ren(g['mal'])), 3), hort=hort), ensure_ascii=False) + '\n')

if __name__ == '__main__':
    t = time.time(); rep = json.loads((Path(__file__).parent.parent / 'replikker.json').read_text()); har = {json.loads(l)['fil'] for l in UT.read_text().splitlines()} if UT.exists() else set(); bolk = []; n = 0
    opptak = {g['fil']: g for g in map(json.loads, (TALE / 'opptak.jsonl').read_text().splitlines())}; ny = [g for g in opptak.values() if g['fil'] not in har and rep.get(g['id']) == g['mal'] and ren(g['mal']) == ren(g['hort']) and (TALE / g['fil']).exists()]
    if not ny: print('ingen nye'); sys.exit()
    oere = WhisperModel('small', device='cpu', compute_type='int8', cpu_threads=int(os.environ.get('TR', '2')), download_root=str(ARB / 'tts/ws'), local_files_only=True)
    for g in ny:
        y, sr = sf.read(TALE / g['fil'], dtype='float32'); y = resample_poly(y, 16000, sr).astype('float32')
        if sum(len(w) / 16000 + LUFT for _, w in bolk) + len(y) / 16000 > 28: hor(oere, bolk); bolk = []
        bolk.append((g, y)); n += 1
    hor(oere, bolk); print('hørte på', n, 'opptak på', round(time.time() - t), 's')
