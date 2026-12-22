// Gjett låta: TV-en spiller en melodi, først bare noen få toner. Potten smelter mens låta vokser. Tre ulike omganger.
import { kviss, stokkValg } from '../felles/kviss.js';
import { LAATER, LOKK } from './laater.js';
export const TID = 28, VENT = 2000, FULL = 1000, BUNN = 400, GEHOR = 7000;
export const pott = t => Math.round((FULL - (FULL - BUNN) * Math.min(1, Math.max(0, (t - 3000) / 22000))) / 10) * 10;
const hvor = f => LAATER.map((s, i) => f(s) ? i : -1).filter(i => i >= 0);
const KJENT = hvor(s => s.st !== 'rolig' && (s.kat === 'jul' && s.g === 'dans' || s.kat === 'barn')), VERDEN = hvor(s => s.kat === 'verden'), JUL = hvor(s => s.kat === 'jul'), BARN = hvor(s => s.kat === 'barn'), LIKT = /^(2|4)\/4$/;
// 0: en julelåt som bygger seg opp. 1: spilledåse eller tre toner om gangen. 2: rask miks i en annen stil
function velg(k) {
  const q = Math.min(2, k.q), to = k.tilfeldig(2), liste = q === 0 ? JUL : q === 1 ? (to ? BARN : JUL) : to ? VERDEN : KJENT, navn = q === 0 || q === 1 && !to ? 'jul' : q === 1 ? 'barn' : to ? 'verden' : 'kjent', i = liste[k.trekk(liste.length, navn)], s = LAATER[i];
  return { i, st: q === 0 ? 'vanlig' : q === 1 ? (k.tilfeldig(2) ? 'tre' : 'dase') : !to && LIKT.test(s.M) ? k.stokk(['rock', 'marsj', 'vals'])[0] : s.st };
}
export function svar(k, s) { const egne = k.stokk(LAATER.filter(x => x.g === s.g && x.t !== s.t).map(x => x.t)), l = k.stokk(LOKK[s.g]); return [s.t, ...k.stokk([...egne.slice(0, 2), l[0]])]; }
const Q = kviss({ id: 'laat', navn: 'Gjett låta', regel: 'Hvilken låt spiller bandet? Jo færre toner du trenger, jo mer er svaret verdt. Hjelp fjerner to svar, men halverer.', tid: TID, vent: VENT, antall: 3, fasitTid: 14.5, bank: LAATER, musikk: false, spor: (r, L) => ({ tekst: 'Hvilken låt er dette?', st: L.st }) });
export default {
  ...Q,
  start(k) { const v = velg(k), L = { ...v, svar: {}, hj: {} }; stokkValg(k, L, svar(k, LAATER[v.i])); return L; },
  inn(k, L, pid, v, t) {
    if (!v || typeof v !== 'object' || t < VENT) return;
    if (v.hjelp === 1) { if (Object.hasOwn(L.svar, pid) || Object.hasOwn(L.hj, pid)) return; L.hj[pid] = k.stokk([0, 1, 2, 3].filter(i => i !== L.rett)).slice(0, 2); return k.hendelse({ t: 'hjelp', p: pid }); }
    if (Object.hasOwn(L.hj, pid) && L.hj[pid].includes(v.s)) return;
    Q.inn(k, L, pid, v, t);
  },
  tv: (k, L, t) => ({ n: Object.keys(L.svar).length, l: L.i, pott: pott(t) }), // l er bare et nummer i låtlista
  mobil: (k, L, pid, t) => ({ s: L.svar[pid]?.[0] ?? null, b: L.hj[pid] || null, pott: pott(L.svar[pid]?.[1] ?? t) }),
  fasit(k, L) {
    const gi = {}, gehor = [], hjelp = [];
    for (const p of k.pids) { const s = L.svar[p], h = Object.hasOwn(L.hj, p); if (h) hjelp.push(p); gi[p] = s && s[0] === L.rett ? Math.round(pott(s[1]) / (h ? 2 : 1) / 10) * 10 : 0; if (gi[p] && !h && s[1] < GEHOR) { gehor.push(p); gi[p] += 100; } }
    return { gi, rett: L.rett, fordi: LAATER[L.i].fordi, l: L.i, st: L.st, gehor, hjelp, stemmer: L.valg.map((_, i) => k.pids.filter(p => L.svar[p]?.[0] === i)) };
  },
};
