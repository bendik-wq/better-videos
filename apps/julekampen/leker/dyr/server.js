// Adopter et dyr: alle velger seg et kjæledyr med superkraft. Tre ganger velger alle i smug om dyret skal angripe, tisse på noen eller passe matskåla, og så går alt løs på TV-en.
// Deler: adopter → (valg → slag) × 3. TV-en får bare vite HVEM som har valgt, aldri hva.
import { DYR, KATT, dyrene, nyAdopsjon, adopsjonInn, adopsjonFerdig, stell } from '../felles/dyr/dyr.js';
import { ANGRIP, TISS, VAKT, RUNDER, skaal, oppgjor, regi, endringer } from './regler.js';
export const T = { adopter: 20000, valg: 16000, siste: 1700, etter: 700 };
const med = (k, L) => L.med.filter(p => k.pids.includes(p));
const nyRunde = (L, t, r) => { L.f = 'valg'; L.r = r; L.fra = Math.round(t); L.til = Math.round(t + T.valg); L.valg = {}; L.plan = null; };
function slag(k, L, t) {
  const her = k.stokk(med(k, L)), dyr = Object.fromEntries(her.map(p => [p, L.dyr[p]?.[0] ?? 0])), b = Object.fromEntries(her.map(p => [p, L.b[p]])), u = oppgjor(b, L.valg, dyr, L.liv, L.r, her);
  L.f = 'slag'; L.fra = Math.round(t); L.for = { ...L.b }; L.plan = regi(u.akter); L.til = L.fra + L.plan.at(-1).t0 + L.plan.at(-1).D + T.etter; L.b = { ...L.b, ...u.b }; L.liv = u.liv;
  for (const [f, til, s] of u.flytt) { const q = f + '\n' + til; L.flytt[q] = (L.flytt[q] || 0) + s; }
  for (const a of u.akter) { if (a.t === TISS && a.k !== 'bom') for (const o of a.l ? a.l.map(x => x[0]) : [a.o]) { stell(k, o, a.l ? -8 : -16); L.vaat[o] = L.r; } if (a.t === ANGRIP && a.n > 0) stell(k, a.o, -4); if (a.k === 'unge') for (const [p] of a.l) L.unger[p] = (L.unger[p] || 0) + 1; }
  k.hendelse({ t: 'slag' });
}
// Hvilken akt som går nå, hvor langt den er kommet, og skålene slik de står når treffet er skjedd
const TREFF = .46;
export const naaI = (L, t) => { const u = t - L.fra; let i = L.plan.length - 1; while (i > 0 && L.plan[i].t0 > u) i--; return [i, Math.max(0, Math.min(L.plan[i].D, Math.round(u - L.plan[i].t0)))]; };
const boller = (L, i, u) => { const b = { ...L.for }; L.plan.slice(0, i + (u > L.plan[i].D * TREFF ? 1 : 0)).flatMap(endringer).forEach(([p, s]) => { if (p in b) b[p] += s; }); return b; };
const linje = (a, p) => a.t === 'x' ? a.l.map(q => linje(q, p)).filter(Boolean).flat(1) : a.l ? a.l.filter(([o]) => o === p).map(([, s]) => [a.k, a.p === p ? null : a.p, a.t === 'k' ? s : -s]).concat(a.t !== 'k' && a.p === p ? [[a.k + '+', null, a.n]] : []) : a.p === p ? [[a.k + '+', a.o, a.n]] : a.o === p ? [[a.k, a.p, -a.n]] : [];

export default {
  id: 'dyr', navn: 'Adopter et dyr', regel: 'Velg et dyr med superkraft. Så skal det angripe, tisse på naboen eller passe på matskåla!',
  tid: (T.adopter + RUNDER * (T.valg + 23000)) / 1000, fasitTid: 9, spenn: 0, antall: 1, minSpillere: 2, hz: 10, mobilHver: 3, flytter: true,
  start(k) { const b = {}, inn = {}; for (const p of k.pids) { const s = skaal(k.spiller(p).poeng); b[p] = s.b; inn[p] = s.inn; } return { f: 'adopter', fra: 0, til: T.adopter, ad: nyAdopsjon(T.adopter), dyr: dyrene(k), med: [...k.pids], b, inn, r: 0, valg: {}, liv: {}, vaat: {}, unger: {}, flytt: {}, plan: null }; },
  apent: L => ({ dyr: L.dyr, unger: L.unger }),
  inn(k, L, pid, v, t) {
    if (!v || typeof v !== 'object' || Array.isArray(v) || !L.med.includes(pid)) return;
    if (L.f === 'adopter') { if (adopsjonInn(k, L.ad, pid, v, t)) { L.dyr = dyrene(k); k.hendelse({ t: 'adopterte', p: pid, d: L.dyr[pid][0] }); k.apentEndret(); } return; }
    if (L.f !== 'valg' || t >= L.til || ![ANGRIP, TISS, VAKT].includes(v.t)) return;
    let o = null; if (v.t !== VAKT) { if (typeof v.o !== 'string' || v.o === pid || !med(k, L).includes(v.o)) return; o = v.o; }
    if (!L.valg[pid]) k.hendelse({ t: 'klar', p: pid }); L.valg[pid] = { t: v.t, o }; L.sist = Math.round(t);
  },
  tikk(k, L, t) {
    if (L.f === 'adopter') { if (adopsjonFerdig(k, L.ad, t)) { L.dyr = dyrene(k); for (const p of L.med) if (L.dyr[p]?.[0] === KATT) L.liv[p] = 1; k.apentEndret(); nyRunde(L, t, 0); k.hendelse({ t: 'valg', r: 0 }); } return; }
    if (L.f === 'valg') { const her = med(k, L).filter(k.paa); if (t - L.fra > 4000 && her.length && her.every(p => L.valg[p])) L.til = Math.min(L.til, Math.round(Math.max(t, L.sist) + T.siste)); if (t >= L.til) slag(k, L, t); return; }
    if (t >= L.til) { L.dyr = dyrene(k); k.apentEndret(); if (L.r + 1 >= RUNDER) { L.ferdig = 1; return true; } nyRunde(L, t, L.r + 1); k.hendelse({ t: 'valg', r: L.r }); }
  },
  tv(k, L, t) {
    if (L.f === 'adopter') return { f: 'adopter', ig: Math.max(0, Math.round(L.ad.til - t)), b: L.b };
    if (L.f === 'valg') return { f: 'valg', r: L.r, ig: Math.max(0, Math.round(L.til - t)), klar: med(k, L).filter(p => L.valg[p]), b: L.b };
    const [i, u] = naaI(L, t), { t0, ...a } = L.plan[i]; return { f: 'slag', r: L.r, i, n: L.plan.length, u, a, b: boller(L, i, u) };
  },
  mobil(k, L, pid, t) {
    if (L.f === 'adopter') return { f: 'adopter', ig: Math.max(0, Math.round(L.ad.til - t)), d: L.dyr[pid] || null };
    if (L.f === 'valg') return { f: 'valg', r: L.r, ig: Math.max(0, Math.round(L.til - t)), v: L.valg[pid] || null, b: L.b };
    const [i, u] = naaI(L, t), vist = L.plan.slice(0, i + (u > L.plan[i].D * TREFF ? 1 : 0)); return { f: 'slag', r: L.r, b: { [pid]: boller(L, i, u)[pid] ?? 0 }, l: vist.flatMap(a => linje(a, pid)).slice(-6) };
  },
  fasit(k, L) {
    if (L.f === 'valg') slag(k, L, L.til);
    const her = med(k, L), gi = Object.fromEntries(her.map(p => [p, L.b[p] - L.inn[p]])), rekke = [...her].sort((a, b) => gi[b] - gi[a]).map(p => [p, L.b[p], gi[p]]);
    if (rekke[0]) stell(k, rekke[0][0], 14);
    return { gi, rekke, dyr: dyrene(k), flytt: Object.entries(L.flytt).map(([q, s]) => [...q.split('\n'), s]).filter(([f, t]) => k.pids.includes(f) && k.pids.includes(t)) };
  },
};
