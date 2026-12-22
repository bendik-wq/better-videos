// Hvor er vi? Tre omganger med nål og fire svar (Norge, Europa, verden), og til slutt «Sett nåla!», der alle setter sin egen nål og nærmest vinner.
import { kviss } from '../felles/kviss.js';
import { BANK, DEL, STED, NAAL, FOTO } from './bank.js';
import { km } from './regn.js';
const TID = 20, VENT = 4200, NTID = 42, HINT = 15000, SKALA = { N: 160, E: 550, V: 1900 }, OMR = { N: 'Norge', E: 'Europa', V: 'verden' };
const Q = kviss({
  id: 'kart', navn: 'Hvor er vi?', regel: 'Nåla peker på et sted på kartet. Hvor er det? Til slutt setter alle sin egen nål, og nærmest vinner.', bank: BANK, tid: TID, vent: VENT, antall: 4,
  velg: k => { const d = Math.min(2, k.q); return DEL[d][0] + k.trekk(DEL[d][1], 'del' + d); }, ekstra: k => ({ del: Math.min(2, k.q) }),
  spor: (r, L) => ({ tekst: r.q, s: STED[r.valg[0]], v: r.v, del: L.del, ...(r.iso ? { iso: r.iso } : {}), ...(r.elv ? { elv: r.elv } : {}) }),
  tvEkstra: (k, L, t) => { const b = FOTO[BANK[L.i].valg[0]]; return b && b > 0 && t > VENT + (TID * 1000 - VENT) * .42 ? { b } : {}; }, // bildet kommer som hjelp halvveis, og et negativt nummer betyr at det ville røpet svaret
  fasitEkstra: (r, L) => ({ steder: L.valg.map(v => STED[v]), navn: r.valg[0], b: Math.abs(FOTO[r.valg[0]] || 0) || null }),
});
const punkt = v => Array.isArray(v) && v.length === 2 && v.every(Number.isFinite) && Math.abs(v[0]) <= 85 && Math.abs(v[1]) <= 180 ? v.map(x => Math.round(x * 1000) / 1000) : null;
export default {
  ...Q, tid: k => k.q === 3 ? NTID : TID, fasitTid: 11,
  start(k) { if (k.q !== 3) return Q.start(k); return { naal: 1, i: k.trekk(NAAL.length, 'naal'), n: {}, svar: {} }; },
  apent(L) { if (!L.naal) return Q.apent(L); const r = NAAL[L.i]; return { naal: 1, tekst: `Hvor er ${r.navn}?`, navn: r.navn, o: r.o, omr: OMR[r.o], b: Math.abs(FOTO[r.navn] || 0) || null, vent: 0, valg: [] }; },
  inn(k, L, pid, v, t) {
    if (!L.naal) return Q.inn(k, L, pid, v, t); if (!v || typeof v !== 'object' || Object.hasOwn(L.svar, pid)) return;
    const p = punkt(v.n), ny = !Object.hasOwn(L.n, pid); if (p) { L.n[pid] = p; if (ny) k.hendelse({ t: 'satt', p: pid }); }
    if (v.las === 1 && Object.hasOwn(L.n, pid)) { L.svar[pid] = [0, Math.round(t)]; k.svart(pid); k.hendelse({ t: 'laast', p: pid }); }
  },
  tikk: (k, L, t) => L.naal ? t > 2500 && k.alleSvart() : Q.tikk(k, L, t),
  tv: (k, L, t) => L.naal ? { n: Object.keys(L.svar).length, satt: k.pids.filter(p => L.n[p]), ...(t > HINT ? { hint: NAAL[L.i].hint } : {}) } : Q.tv(k, L, t),
  mobil: (k, L, pid, t) => L.naal ? { n: L.n[pid] || null, las: Object.hasOwn(L.svar, pid) ? 1 : 0, ...(t > HINT ? { hint: NAAL[L.i].hint } : {}) } : Q.mobil(k, L, pid),
  fasit(k, L) {
    if (!L.naal) return Q.fasit(k, L); const r = NAAL[L.i], gi = {}, l = k.pids.filter(p => L.n[p]).map(p => [p, ...L.n[p], Math.round(km(L.n[p], r.sted) * 10) / 10]).sort((a, b) => a[3] - b[3]);
    for (const p of k.pids) gi[p] = 0;
    for (const [p, , , d] of l) gi[p] = d === l[0][3] ? 1000 : Math.max(50, Math.round(90 * Math.exp(-((d / SKALA[r.o]) ** .8))) * 10); // nærmest får 1000, resten etter avstand, og alle som prøver får litt
    return { gi, naal: 1, sted: r.sted, navn: r.navn, fordi: r.fordi, b: Math.abs(FOTO[r.navn] || 0) || null, rekke: l, stemmer: [], rett: -1 };
  },
};
