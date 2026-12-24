"""Programlederen «Nissen»: leser ../replikker.json med Chatterbox Multilingual v3 (MIT) og modellens EGEN innebygde stemme.

Ingen person er klonet, og ingen opptak er brukt. Hver replikk høres av norsk talegjenkjenning (NbAiLab/nb-whisper-medium).
Bare opptak der teksten stemmer, blir med, og det beste av dem velges i velg_stemme.py. Vannmerket til modellen (Perth) er beholdt.

  python stemme.py [gode opptak per replikk] [bare disse id-ene …]
"""
import sys, os, json, re, time, zlib, warnings, logging, gc, ctypes
from pathlib import Path
warnings.filterwarnings('ignore'); logging.disable(logging.WARNING); os.environ['TQDM_DISABLE'] = '1'
import numpy as np, torch, soundfile as sf
import torch.nn.functional as F, queue, threading
import chatterbox.mtl_tts as M
from chatterbox.models.t3.t3 import AlignmentStreamAnalyzer, T3Cond
from transformers.generation.logits_process import MinPLogitsWarper, RepetitionPenaltyLogitsProcessor
from faster_whisper import WhisperModel
from scipy.signal import resample_poly
os.environ.setdefault('OMP_WAIT_POLICY', 'PASSIVE'); torch.set_num_threads(1)  # én tråd til hver del: på en delt maskin går det tre ganger så fort som to tråder som venter på hverandre
ARB = Path(os.environ.get('LYD_ARB', '/tmp/claude-0/s/197411097675/scratchpad/runde4/lyd')); UT = ARB / 'tale'; UT.mkdir(exist_ok=True)
REPF = Path(os.environ.get('REPLIKKER', Path(__file__).parent.parent / 'replikker.json')); LUFT = 1.  # sekunder stille mellom opptakene når talegjenkjenningen hører flere på én gang

@torch.inference_mode()
def tenk_ut(m, tekst, ex, temp, fro, min_p=.05, straff=2.):
    """Teksten til lydbiter (25 i sekundet). Samme uttrekk som i modellen, men uten den doble kjøringen den gjør selv når cfg er 0, og med eget frø, så opptaket kan lages om igjen."""
    t3 = m.t3; ord_ = m.tokenizer.text_to_tokens(M.punc_norm(tekst), language_id='no'); ord_ = F.pad(F.pad(ord_, (1, 0), value=t3.hp.start_text_token), (0, 1), value=t3.hp.stop_text_token); gen = torch.Generator().manual_seed(fro)
    k = m.conds.t3; k = T3Cond(speaker_emb=k.speaker_emb, cond_prompt_speech_tokens=k.cond_prompt_speech_tokens, emotion_adv=ex * torch.ones(1, 1, 1)); ord_ = torch.atleast_2d(ord_).to(torch.long); bos = torch.tensor([[t3.hp.start_speech_token]])
    e, n = t3.prepare_input_embeds(t3_cond=k, text_tokens=ord_, speech_tokens=bos, cfg_weight=0.)
    for l in t3.tfmr.layers: l.self_attn._forward_hooks.clear()
    vakt = AlignmentStreamAnalyzer(t3.tfmr, None, text_tokens_slice=(n, n + ord_.size(-1)), alignment_layer_idx=9, eos_idx=t3.hp.stop_speech_token)
    x, past, ids, ut = torch.cat([e, t3.speech_emb(bos) + t3.speech_pos_emb.get_fixed_embedding(0)], 1), None, bos.clone(), []; minp, rep = MinPLogitsWarper(min_p=min_p), RepetitionPenaltyLogitsProcessor(penalty=straff)
    for i in range(int(25 * (ord_.size(-1) / 9 + 2.5))):  # uten tak kan den snakke i vei
        o = t3.tfmr(inputs_embeds=x.to(t3.tfmr.norm.weight.dtype), past_key_values=past, use_cache=True, output_attentions=True, output_hidden_states=False, return_dict=True); past = o.past_key_values
        l = vakt.step(t3.speech_head(o.last_hidden_state[:, -1:].float())[:, -1], next_token=ids[0, -1].item()); l = minp(ids, rep(ids, l) / temp); q = torch.multinomial(torch.softmax(l, -1), 1, generator=gen); ut.append(q); ids = torch.cat([ids, q], 1)
        if q.item() == t3.hp.stop_speech_token: break
        x = t3.speech_emb(q) + t3.speech_pos_emb.get_fixed_embedding(i + 1)
    return M.drop_invalid_tokens(torch.cat(ut, 1)[0])
@torch.inference_mode()
def syng_ut(m, biter, fro):
    """Lydbitene til bølgeform, med modellens egen stemme og vannmerke."""
    torch.manual_seed(fro); w, _ = m.s3gen.inference(speech_tokens=biter, ref_dict=m.conds.gen); return m.watermarker.apply_watermark(w.squeeze(0).numpy(), sample_rate=m.sr)

TALL = {'1': 'en', '2': 'to', '3': 'tre', '4': 'fire', '10': 'ti', '5': 'fem'}
def ren(s):
    s = re.sub(r'\d+', lambda m: TALL.get(m[0], m[0]), s.lower().replace('é', 'e')); s = re.sub(r'[^a-zæøå]', '', s)
    for a, b in (('quiz', 'kviss'), ('kvizz', 'kviss'), ('ett', 'et'), ('jøss', 'jøs')): s = s.replace(a, b)  # to skrivemåter av samme lyd
    return s
def avstand(a, b):
    r = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        n = [i]
        for j, y in enumerate(b, 1): n.append(min(r[j] + 1, n[-1] + 1, r[j - 1] + (x != y)))
        r = n
    return r[-1]
def puss(w, sr):
    """Kutter stillhet i endene, men lar pusten og etterklangen være."""
    e = np.sqrt(np.convolve(w ** 2, np.ones(480) / 480, 'same')); i = np.where(e > max(.004, e.max() * .02))[0]
    return w[max(0, i[0] - int(.03 * sr)): min(len(w), i[-1] + int(.12 * sr))] if len(i) else w
def frigjor(): gc.collect(); ctypes.CDLL('libc.so.6').malloc_trim(0)
def minne(hva=''): print('minne', hva, next(l.split()[1] for l in open('/proc/self/status') if l.startswith('VmRSS')), 'kB', flush=True)
def hor(oere, bolk, sr):
    """Hører opptil 28 sekunder i slengen (talegjenkjenningen regner like lenge på 3 sekunder som på 30), og fordeler ordene på opptakene etter tida."""
    x, grenser, t = [], [], 0.
    for w in bolk: grenser.append((t, t + len(w) / sr)); x += [w, np.zeros(int(LUFT * sr), 'float32')]; t += len(w) / sr + LUFT
    y = resample_poly(np.concatenate(x), 16000, sr).astype('float32'); ord_ = [o for s in oere.transcribe(y, language='no', beam_size=5, condition_on_previous_text=False, word_timestamps=True)[0] for o in s.words]
    ut = [[] for _ in bolk]
    for o in ord_: m = (o.start + o.end) / 2; ut[min(range(len(bolk)), key=lambda i: max(grenser[i][0] - m, m - grenser[i][1], 0))].append(o)
    return [(''.join(o.word for o in l).strip(), round(float(np.mean(np.log([max(o.probability, 1e-3) for o in l]))), 3) if l else -9) for l in ut]

if __name__ == '__main__':
    antall = int(sys.argv[1]) if len(sys.argv) > 1 else 2; bare = sys.argv[2:]; stil = json.loads(os.environ.get('STIL', '[[0.5,0.75],[0.6,0.8],[0.55,0.7]]'))  # [innlevelse, tilfeldighet]
    last = M.load_safetensors; M.load_safetensors = lambda p: last(ARB / 'tts/cb/t3_mtl23ls_v3.safetensors')
    m = M.ChatterboxMultilingualTTS.from_local(ARB / 'tts/cb', 'cpu'); m.s3gen.tokenizer = torch.nn.Linear(1, 1)  # den store lydbitleseren trengs bare til kloning
    if os.environ.get('INT8'): from torch.ao.quantization import quantize_dynamic, per_channel_dynamic_qconfig; m.t3.tfmr = quantize_dynamic(m.t3.tfmr.eval(), {torch.nn.Linear: per_channel_dynamic_qconfig}, dtype=torch.qint8)
    else: m.t3.tfmr.to(torch.bfloat16)
    frigjor(); minne('modellen')
    flyt = m.s3gen.flow.inference
    def flyt16(*a, **k):
        with torch.autocast('cpu', dtype=torch.bfloat16): f, c = flyt(*a, **k)
        return f.float(), c
    m.s3gen.flow.inference = flyt16
    oere = WhisperModel(str(ARB / 'tts/nbw'), device='cpu', compute_type='int8', cpu_threads=1); frigjor(); minne('og talegjenkjenningen')
    logg = UT / 'opptak.jsonl'; gjort = [json.loads(l) for l in logg.read_text().splitlines()] if logg.exists() else []; paa_vei, bolk, ko, laas = [], [], queue.Queue(3), threading.Lock()
    def godt(i, t): return sum(g['id'] == i and g['mal'] == t and g['feil'] == 0 for g in gjort)
    def prover(i, t): return sum(g['id'] == i and g['mal'] == t for g in gjort + paa_vei)
    def sjekk():
        if not bolk: return
        t = time.time(); svar = hor(oere, [w for _, w in bolk], m.sr); t = time.time() - t
        for (g, w), (hort, p) in zip(bolk, svar):
            g.update(hort=hort, feil=avstand(ren(g['mal']), ren(hort)), logp=p)
            with laas: gjort.append(g); paa_vei.remove(g)
            with open(logg, 'a') as h: h.write(json.dumps(g, ensure_ascii=False) + '\n')
            print(g['id'], 'OK' if g['feil'] == 0 else f"feil {g['feil']}", g['logp'], f"{g['lengde']} s på {g['tid']} + {t / len(bolk):.0f} s", '' if g['feil'] == 0 else hort, flush=True)
        bolk.clear(); frigjor(); minne()
    def arbeider():  # den andre tråden: bølgeform og kontroll
        while True:
            q = ko.get()
            try:
                if q is None: sjekk()
                else:
                    g, biter = q; t = time.time(); w = puss(np.asarray(syng_ut(m, biter, g['fro']), 'float32'), m.sr); sf.write(UT / g['fil'], w, m.sr); g.update(lengde=round(len(w) / m.sr, 2), tid=f"{g['tid']}+{time.time() - t:.0f}")
                    if sum(len(x) for _, x in bolk) / m.sr + LUFT * len(bolk) + len(w) / m.sr > 28: sjekk()
                    bolk.append((g, w)); del w, biter; frigjor()
            except Exception as e: print('feilet', q and q[0]['id'], repr(e), flush=True)
            ko.task_done()
    for p in sorted(UT.glob('*__*-*.wav')):  # opptak som ble laget, men ikke kontrollert før forrige kjøring stoppet
        i, r = p.stem.split('__'); t = json.loads(REPF.read_text()).get(i)
        if t and p.name not in {g['fil'] for g in gjort} and r.split('-')[0] == str(zlib.crc32(t.encode()) % 9999):
            nrr = int(r.split('-')[1]); w, _ = sf.read(p, dtype='float32'); g = dict(id=i, mal=t, fil=p.name, ex=stil[nrr % len(stil)][0], temp=stil[nrr % len(stil)][1], fro=zlib.crc32(f'{i}/{t}/{nrr}'.encode()) % 2 ** 31, lengde=round(len(w) / m.sr, 2), tid='før'); paa_vei.append(g)
            if sum(len(x) for _, x in bolk) / m.sr + LUFT * len(bolk) + len(w) / m.sr > 28: sjekk()
            bolk.append((g, w))
    sjekk(); minne('før start')
    threading.Thread(target=arbeider, daemon=True).start()
    for mal in range(1, antall + 1):
        for forsok in range(3 if mal == 1 else 2):  # hele lista én gang, så de som ikke satt, om igjen
            for i in list(json.loads(REPF.read_text())):
                tekst = json.loads(REPF.read_text()).get(i)  # replikker kan skrives om mens dette går
                if not tekst or (bare and i not in bare): continue
                with laas:
                    if godt(i, tekst) >= mal: continue
                    nrr = prover(i, tekst); ex, temp = stil[nrr % len(stil)]; fro = zlib.crc32(f'{i}/{tekst}/{nrr}'.encode()) % 2 ** 31; g = dict(id=i, mal=tekst, fil=f'{i}__{zlib.crc32(tekst.encode()) % 9999}-{nrr}.wav', ex=ex, temp=temp, fro=fro); paa_vei.append(g)
                t = time.time(); biter = tenk_ut(m, tekst, ex, temp, fro); g['tid'] = f'{time.time() - t:.0f}'; ko.put((g, biter))
            ko.put(None); ko.join()
    print('FERDIG', flush=True)
