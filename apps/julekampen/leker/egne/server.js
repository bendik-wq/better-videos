// Verten har lagt inn sine egne musikkfiler på TV-en. TV-en spiller et utdrag, og alle gjetter hva det er.
import { kviss, stokkValg } from '../felles/kviss.js';
const def = kviss({ id: 'egne', navn: 'Våre egne låter', regel: 'TV-en spiller en låt fra samlingen deres. Først dempet, så klarere og klarere. Hva heter den?', antall: 3, tid: 26, spenn: .8, fasitTid: 13, bank: [], spor: () => ({ tekst: 'Hva heter låta?' }) });
export default { ...def, laater: true, // laater: bare med når verten har lagt inn minst fire
  start(k) {
    const l = k.laater, r = l[k.trekk(l.length)], L = { id: r[0], tittel: r[1], u: Math.round(k.rnd() * 100) / 100, svar: {} };
    stokkValg(k, L, [r[1], ...k.stokk(l.filter(x => x[0] !== r[0])).slice(0, 3).map(x => x[1])]); return L;
  },
  apent: L => ({ valg: L.valg, vent: 0, tekst: 'Hva heter låta?' }),
  tv: (k, L) => ({ n: Object.keys(L.svar).length, id: L.id, u: L.u }),
  fasit(k, L) {
    const gi = {}; for (const p of k.pids) { const s = L.svar[p]; gi[p] = s && s[0] === L.rett ? 400 + Math.round(60 * (1 - Math.min(1, s[1] / 26000))) * 10 : 0; }
    return { gi, rett: L.rett, fordi: '', id: L.id, u: L.u, stemmer: L.valg.map((_, i) => k.pids.filter(p => L.svar[p]?.[0] === i)) };
  },
};
