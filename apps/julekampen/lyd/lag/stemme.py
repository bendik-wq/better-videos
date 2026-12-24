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
from chatterbox.models.t3.inference.alignment_stream_analyzer import LLAMA_ALIGNED_HEADS
from transformers.generation.logits_process import MinPLogitsWarper, RepetitionPenaltyLogitsProcessor
from faster_whisper import WhisperModel
from scipy.signal import resample_poly
from likhet import ren, avstand
os.environ.setdefault('OMP_WAIT_POLICY', 'PASSIVE'); TR = int(os.environ.get('TR', '1')); torch.set_num_threads(TR)  # tråder til hver av de to delene. På en travel maskin går én tråd tre ganger så fort som to som venter på hverandre
ARB = Path(os.environ.get('LYD_ARB', '/tmp/claude-0/s/197411097675/scratchpad/runde4/lyd')); UT = ARB / 'tale'; BIT = UT / 'biter'; BIT.mkdir(parents=True, exist_ok=True)
REPF = Path(os.environ.get('REPLIKKER', Path(__file__).parent.parent / 'replikker.json')); BF16 = 'avx512_bf16' in open('/proc/cpuinfo').read(); FORSOK = int(os.environ.get('FORSOK', '8')); HOER = float(os.environ.get('HOER', '28')); BOLK = int(os.environ.get('BOLK', '8')); SANG = int(os.environ.get('SANG', '4')); STEG = int(os.environ.get('STEG', '10')); LUFT = 1.  # replikker på én gang i de to delene, steg i bølgeformen, og sekunder stille mellom opptakene når talegjenkjenningen hører flere på én gang

class Vakt(AlignmentStreamAnalyzer):
    """Modellens egen vakt mot gjentak og prat etter slutten, men én for hver replikk i bolken."""
    def _add_attention_spy(self, *a): pass
@torch.inference_mode()
def tenk_ut(m, jobber, min_p=.05, straff=2.):
    """jobber: [(tekst, innlevelse, tilfeldighet, teksttrohet, frø)] → lydbiter (25 i sekundet) for hver. Flere replikker regnes på én gang, for vektene er store og hvert steg må lese alle.
    Samme uttrekk som i modellen. Teksttrohet er cfg: over 0 regnes replikken en gang til uten tekst, og forskjellen forsterkes. Hver replikk har eget frø, så opptaket kan lages om igjen."""
    t3 = m.t3; tf = t3.tfmr; bos = torch.tensor([[t3.hp.start_speech_token]]); stopp = t3.hp.stop_speech_token; tf.config._attn_implementation = 'eager'; inn, plass, tak, gen, rad, uten = [], [], [], [], [], []  # rad: hvilken replikk hver rad i bolken hører til, uten: er raden uten tekst
    for j, (tekst, ex, temp, cfg, fro) in enumerate(jobber):
        o = m.tokenizer.text_to_tokens(M.punc_norm(tekst), language_id='no'); o = torch.atleast_2d(F.pad(F.pad(o, (1, 0), value=t3.hp.start_text_token), (0, 1), value=t3.hp.stop_text_token)).to(torch.long)
        k = m.conds.t3; k = T3Cond(speaker_emb=k.speaker_emb, cond_prompt_speech_tokens=k.cond_prompt_speech_tokens, emotion_adv=ex * torch.ones(1, 1, 1)); A = 2 if cfg else 1; e, n = t3.prepare_input_embeds(t3_cond=k, text_tokens=o.repeat(A, 1), speech_tokens=bos.repeat(A, 1), cfg_weight=cfg)
        inn += list(torch.cat([e, (t3.speech_emb(bos) + t3.speech_pos_emb.get_fixed_embedding(0)).expand(A, -1, -1)], 1)); rad += [j] * A; uten += [False, True][:A]; plass.append((n, n + o.size(-1))); tak.append(int(25 * (o.size(-1) / 9 + 2.5))); gen.append(torch.Generator().manual_seed(fro))  # uten tak kan den snakke i vei
    L = max(map(len, inn)); foran = [L - len(x) for x in inn]; x = torch.stack([F.pad(q, (0, 0, p, 0)) for q, p in zip(inn, foran)]); maske = torch.stack([torch.cat([torch.zeros(p), torch.ones(L - p)]) for p in foran]).long(); pos = (maske.cumsum(1) - 1).clamp(min=0)
    vakt = [Vakt(tf, None, text_tokens_slice=(a + p, b + p), eos_idx=stopp) for (a, b), p in zip(plass, [foran[rad.index(j)] for j in range(len(jobber))])]; ids = [bos.clone() for _ in jobber]; ut = [[] for _ in jobber]; past = None; minp, rep = MinPLogitsWarper(min_p=min_p), RepetitionPenaltyLogitsProcessor(penalty=straff)
    fang = {}; krok = [tf.layers[l].self_attn.register_forward_hook(lambda _, __, u, l=l: fang.__setitem__(l, u[1])) for l in {l for l, _ in LLAMA_ALIGNED_HEADS}]
    try:
        for i in range(max(tak)):
            o = tf(inputs_embeds=x.to(tf.norm.weight.dtype), attention_mask=maske, position_ids=pos, past_key_values=past, use_cache=True, output_attentions=True, return_dict=True); past = o.past_key_values; L_ = t3.speech_head(o.last_hidden_state[:, -1:].float())[:, -1]; ny, igjen = [], []
            for r, j in enumerate(rad):
                if uten[r]: igjen += [r] * (igjen[-1:] == [r - 1]); ny += ny[-1:] * (igjen[-1:] == [r]); continue
                l = L_[r:r + 1].clone(); cfg = jobber[j][3]
                if cfg: l = l + cfg * (l - L_[r + 1:r + 2])
                vakt[j].last_aligned_attns = [fang[l_][r, h].float() for l_, h in LLAMA_ALIGNED_HEADS]; l = vakt[j].step(l, next_token=ids[j][0, -1].item()); l = minp(ids[j], rep(ids[j], l) / jobber[j][2]); q = torch.multinomial(torch.softmax(l, -1), 1, generator=gen[j]); ut[j].append(q); ids[j] = torch.cat([ids[j], q], 1)
                if q.item() != stopp and i + 1 < tak[j]: igjen.append(r); ny.append(q)
            if not igjen: break
            if len(igjen) < len(rad): v = torch.tensor(igjen); past.batch_select_indices(v); maske, pos, rad, uten = maske[v], pos[v], [rad[r] for r in igjen], [uten[r] for r in igjen]  # de som er ferdige, tas ut
            x = t3.speech_emb(torch.cat(ny)) + t3.speech_pos_emb.get_fixed_embedding(i + 1); maske = F.pad(maske, (0, 1), value=1); pos = pos[:, -1:] + 1
    finally: [k.remove() for k in krok]
    return [M.drop_invalid_tokens(torch.cat(u, 1)[0]) for u in ut]
STILLE, PAUSE = 4299, 10  # lydbiten for stillhet, og hvor mange det er mellom replikkene
@torch.inference_mode()
def syng_ut(m, bolk, fro):
    """Lydbitene til bølgeform, med modellens egen stemme og vannmerke. Replikkene synges etter hverandre med litt stillhet mellom, for stemmeprøven på ti sekunder må regnes med hver gang. Hver bit er nøyaktig 960 prøver."""
    torch.manual_seed(fro); alt, start = [], []
    for b in bolk: start.append(sum(map(len, alt))); alt += [b, torch.full((PAUSE,), STILLE, dtype=b.dtype)]
    w, _ = m.s3gen.inference(speech_tokens=torch.cat(alt), ref_dict=m.conds.gen, n_cfm_timesteps=STEG); w = w.squeeze(0).numpy()
    return [m.watermarker.apply_watermark(w[a * 960:(a + len(b) + PAUSE - 2) * 960], sample_rate=m.sr) for a, b in zip(start, bolk)]

def uttale(s):
    """Hjelp til modellen: bindestrek i sammensatte ord, trykkstrek der den ellers gjetter feil, og en liten pust mellom ord som flyter sammen."""
    s = re.sub(r'\b(Skrot|super|vakt|dyre|søppel|Jule|Oppussings|Prompe)(?=(?:krefter|dyr|utstillingen|kasse|marsvinet|festen|raketten)\b)|\bSkrot(?=[a-zæøå])', lambda m: m[0] + '-', s)
    for a, b in (('Smakspanelet', 'Smakspanélet'), ('stjele og tisse', 'stjele, og tisse'), ('Fri igjen', 'Fri, igjen'), ('spretterten', 'sprettærten')): s = s.replace(a, b)
    return s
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
    antall = int(sys.argv[1]) if len(sys.argv) > 1 else 2; bare = sys.argv[2:]; stil = json.loads(os.environ.get('STIL', '[[0.5,0.75,0],[0.5,0.6,0.3],[0.5,0.55,0],[0.5,0.65,0.5],[0.4,0.6,0.3],[0.5,0.7,0],[0.55,0.6,0.5],[0.5,0.5,0.3]]'))  # [innlevelse, tilfeldighet, teksttrohet] for hvert nye forsøk
    last = M.load_safetensors; M.load_safetensors = lambda p: last(ARB / 'tts/cb/t3_mtl23ls_v3.safetensors')
    # Vektene legges rett inn, uten først å fylle modellen med tilfeldige tall og så kopiere. Det halverer minnetoppen
    I, L0 = torch.nn.init, torch.nn.Module.load_state_dict; gml = {n: getattr(I, n) for n in ('kaiming_uniform_', 'uniform_', 'normal_', 'xavier_uniform_')}; [setattr(I, n, lambda t, *a, **k: t) for n in gml]
    torch.nn.Module.load_state_dict = lambda self, d, strict=True, assign=False: L0(self, d, strict=strict, assign=True)
    m = M.ChatterboxMultilingualTTS.from_local(ARB / 'tts/cb', 'cpu'); torch.nn.Module.load_state_dict = L0; [setattr(I, n, f) for n, f in gml.items()]
    print('størst', next(l.split()[1] for l in open('/proc/self/status') if l.startswith('VmHWM')), 'kB', flush=True)
    m.s3gen.tokenizer = torch.nn.Linear(1, 1)  # den store lydbitleseren trengs bare til kloning
    frigjor(); minne('modellen')
    flyt = m.s3gen.flow.inference
    def flyt16(*a, **k):
        with torch.autocast('cpu', dtype=torch.bfloat16): f, c = flyt(*a, **k)
        return f.float(), c
    if BF16: m.s3gen.flow.inference = flyt16
    oere = WhisperModel(str(ARB / 'tts/nbw'), device='cpu', compute_type='int8', cpu_threads=TR); frigjor(); minne('og talegjenkjenningen')
    logg = UT / 'opptak.jsonl'; gjort = [json.loads(l) for l in logg.read_text().splitlines()] if logg.exists() else []; [g.update(feil=avstand(ren(g['mal']), ren(g['hort']))) for g in gjort]; paa_vei, bolk, ko, laas = [], [], queue.Queue(2), threading.Lock()
    def godt(i, t): return sum(g['id'] == i and g['mal'] == t and g['feil'] == 0 for g in gjort)
    def prover(i, t): return sum(g['id'] == i and g['mal'] == t for g in gjort + paa_vei)
    tunge = threading.Semaphore(int(os.environ.get('TUNGE', '2')))  # aldri mer enn to tunge regnestykker på én gang, eller ett på en travel maskin
    def sjekk():
        with laas: d = bolk[:]; bolk.clear()
        if not d: return
        with tunge:
            t = time.time(); svar = hor(oere, [w for _, w in d], m.sr); svar = [s if s[0] else hor(oere, [np.concatenate([np.zeros(m.sr // 2, 'float32'), w])], m.sr)[0] for s, (_, w) in zip(svar, d)]; t = time.time() - t  # det hender at en hel slenge ikke blir hørt. Da høres de én og én
        for (g, w), (hort, p) in zip(d, svar):
            g.update(hort=hort, feil=avstand(ren(g['mal']), ren(hort)), logp=p)
            with laas: gjort.append(g); paa_vei.remove(g)
            with open(logg, 'a') as h: h.write(json.dumps(g, ensure_ascii=False) + '\n')
            print(g['id'], 'OK' if g['feil'] == 0 else f"feil {g['feil']}", g['logp'], f"{g['lengde']} s på {g['tid']} + {t / len(d):.0f} s", '' if g['feil'] == 0 else hort, flush=True)
        frigjor(); minne()
    def legg(g, w):
        with laas: fullt = sum(len(x) for _, x in bolk) / m.sr + LUFT * len(bolk) + len(w) / m.sr > HOER
        if fullt: sjekk()
        with laas: bolk.append((g, w))
    def arbeider():  # to slike: bølgeform og kontroll
        while True:
            d = ko.get()
            try:
                with tunge: t = time.time(); svar = syng_ut(m, [x for _, x in d], d[0][0]['fro']); t = (time.time() - t) / len(d)
                for (g, _), w in zip(d, svar): w = puss(np.asarray(w, 'float32'), m.sr); sf.write(UT / g['fil'], w, m.sr); g.update(lengde=round(len(w) / m.sr, 2), tid=f"{g['tid']}+{t:.0f}"); legg(g, w)
                del svar, w; frigjor()
            except Exception as e: print('feilet', [g['id'] for g, _ in d], repr(e), flush=True)
            ko.task_done()
    for p in sorted(UT.glob('*__*-*.wav')):  # opptak som ble laget, men ikke kontrollert før forrige kjøring stoppet
        i, r = p.stem.split('__'); t = json.loads(REPF.read_text()).get(i)
        if t and p.name not in {g['fil'] for g in gjort} and r.split('-')[0] == str(zlib.crc32(t.encode()) % 9999):
            nrr = int(r.split('-')[1]); w, _ = sf.read(p, dtype='float32'); g = dict(id=i, mal=t, fil=p.name, ex=stil[nrr % len(stil)][0], temp=stil[nrr % len(stil)][1], fro=zlib.crc32(f'{i}/{t}/{nrr}'.encode()) % 2 ** 31, lengde=round(len(w) / m.sr, 2), tid='før'); paa_vei.append(g)
            legg(g, w)
    sjekk(); minne('før start')
    for _ in range(2): threading.Thread(target=arbeider, daemon=True).start()
    while True:  # øverst i lista først. En replikk som ikke satt, prøves om igjen med nytt frø før vi går videre nedover, høyst FORSOK ganger
        gr = []; D = json.loads(REPF.read_text())  # replikker kan skrives om, og rekkefølgen endres, mens dette går
        with laas:
            paa = {(g['id'], g['mal']) for g in paa_vei}
            for i, tekst in D.items():
                if len(gr) == BOLK: break
                nrr = prover(i, tekst)
                if (i, tekst) in paa or (bare and i not in bare) or godt(i, tekst) >= antall or nrr >= FORSOK: continue
                ex, temp, cfg = stil[nrr % len(stil)]; fro = zlib.crc32(f'{i}/{tekst}/{nrr}'.encode()) % 2 ** 31; g = dict(id=i, mal=tekst, fil=f'{i}__{zlib.crc32(tekst.encode()) % 9999}-{nrr}.wav', ex=ex, temp=temp, cfg=cfg, fro=fro); paa_vei.append(g); gr.append(g)
        if not gr:
            if not paa: break
            ko.join(); sjekk(); continue
        t = time.time(); ny = [g for g in gr if not (BIT / f"{g['fil']}.npy").exists()]
        with tunge: svar = tenk_ut(m, [(uttale(g['mal']), g['ex'], g['temp'], g['cfg'], g['fro']) for g in ny]) if ny else []
        for g, x in zip(ny, svar): np.save(BIT / f"{g['fil']}.npy", x.numpy())  # lagres, så lite går tapt om kjøringen stoppes
        for g in gr: g['tid'] = f'{(time.time() - t) / len(gr):.0f}'
        gr = [(g, torch.from_numpy(np.load(BIT / f"{g['fil']}.npy"))) for g in gr]
        for k in range(0, len(gr), SANG): ko.put(gr[k:k + SANG])
    print('FERDIG', flush=True)
