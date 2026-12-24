// Borg og sprettert: bygg en borg med en pepperkakekonge i, og skyt på borgen til den neste i ringen. Tre skudd med hver sin ammunisjon.
// Delene (L.f): bygg → sett (tyngdekraften slås på) → tre ganger sikt → fly → repr (de beste treffene og reparasjon).
// Serveren regner ut borgene med samme fysikk som mobilen og TV-en, litt i hvert tikk. Mister den regnestykket, begynner den bare på nytt: svaret blir likt.
import { Verden, pakk, pakkUt, verdi, reparer, lesPlan, planTekst, fraPlan, ENKLE } from './fysikk.js';
export const T = { bygg: 34000, sett: 2600, sikt: 11000, fly: 2700, repr: 5400 }; // millisekunder
const SKUDD = 3, MED = 70, MEDALJE = 130, STEG = 170; // så mange steg får serveren bruke per tikk (rundt 2 ms)
const tall = x => typeof x === 'number' && Number.isFinite(x), klem = (x, a, b) => Math.min(b, Math.max(a, x)), r3 = x => Math.round(x * 1000) / 1000;
const regn = new WeakMap(), hos = k => { let r = regn.get(k); if (!r) regn.set(k, r = new Map()); return r; }; // halvferdige regnestykker, aldri en del av tilstanden

const her = (k, L) => L.ring.filter(p => k.pids.includes(p));
export const malFor = (k, L, p) => { const l = her(k, L); return l.length > 1 && l.includes(p) ? l[(l.indexOf(p) + 1) % l.length] : L.ring.find(q => q !== p) || p; };
function del(k, L, f, t, ms) { L.f = f; L.fra = Math.round(t); L.til = Math.round(t + ms); regn.get(k)?.clear(); k.hendelse({ t: 'del', f, nr: L.nr }); }

// Regner videre på det som mangler. alt: gjør ferdig nå
function jobb(k, L, alt = false) {
  const R = hos(k); let igjen = alt ? 1e9 : STEG; const kjor = (n, lag) => { let v = R.get(n); if (!v) R.set(n, v = lag()); while (igjen > 0) { igjen--; if (!v.steg()) return v; } return null; };
  if (L.f === 'sett') { for (const p of L.ring) { if (L.o[p] || igjen <= 0) continue; const v = kjor(p, () => new Verden(lesPlan(L.plan[p]).map(fraPlan))); if (v) { L.o[p] = L.b[p] = pakk(v); L.v0[p] = r3(verdi(L.o[p], L.o[p]).sum); } } return; }
  for (const p of L.ring) { const s = L.sk[p]; if (!s || L.res[p] || igjen <= 0) continue; const m = s[3], v = kjor(p, () => new Verden(pakkUt(L.b[m]), false).skyt(L.nr, s[0], s[1])); if (v) L.res[p] = pakk(v); }
}
function runde(k, L, t) { L.nr++; L.sk = {}; L.sikt = {}; L.res = {}; L.best = []; L.nyb = {}; k.ikkeSvart(); del(k, L, 'sikt', t, T.sikt); }
function skyt(k, L, p, a, kraft, t, sov = 0) { L.sk[p] = [a, kraft, Math.max(0, Math.round(t - L.fra)), malFor(k, L, p), sov]; k.svart(p); }
function oppgjor(k, L, t) { // alle skudd er regnet ut: hva ble ødelagt?
  jobb(k, L, true); const treff = [];
  for (const p of L.ring) { const s = L.sk[p]; if (!s || !L.res[p]) continue; const m = s[3], a = verdi(L.o[m], L.b[m]), b = verdi(L.o[m], L.res[p]), d = Math.max(0, a.sum - b.sum); L.skade[p] = r3((L.skade[p] || 0) + d / Math.max(.34, L.v0[m])); if (a.oppe && !b.oppe) L.felt[p] = (L.felt[p] || 0) + 1; treff.push([m, p, Math.round(d * 100), a.oppe && !b.oppe ? 1 : 0]); }
  for (const [m, p] of treff) L.b[m] = L.res[p]; // i ringen er det bare én som skyter på hver borg
  L.best = treff.filter(x => x[2] > 3).sort((x, y) => y[2] + y[3] * 10 - x[2] - x[3] * 10).slice(0, 2); L.kan = {}; if (L.nr < SKUDD - 1) for (const p of Object.keys(L.b)) if (!L.rep[p] && reparer(L.o[p], L.b[p])) L.kan[p] = 1; del(k, L, 'repr', t, L.best.length ? T.repr : T.repr - 1800);
}
const borgpoeng = v => Math.round(650 * klem(v.sum / .68, 0, 1)), skyting = (L, p) => Math.round(350 * klem((L.skade[p] || 0) / 1.35, 0, 1)); // borgen er 65 prosent og skytingen 35
function rekning(k, L) { return Object.fromEntries(L.ring.filter(p => L.b[p]).map(p => { const v = verdi(L.o[p], L.b[p]); return [p, { v, bo: borgpoeng(v), sk: skyting(L, p) }]; })); }

export default {
  id: 'borg', navn: 'Borg og sprettert', regel: 'Bygg en borg som tåler juling. Så skyter motstanderen på den med sprettert!',
  tid: (T.bygg + T.sett + SKUDD * (T.sikt + T.fly + T.repr)) / 1000 + 2, fasitTid: 11, spenn: 0, antall: 1, minSpillere: 2, hz: 10, mobilHver: 2,
  start(k) { return { f: 'bygg', fra: 0, til: T.bygg, nr: -1, ring: k.stokk(k.pids), plan: {}, rort: {}, o: {}, b: {}, v0: {}, sk: {}, sikt: {}, res: {}, best: [], skade: {}, felt: {}, rep: {}, nyb: {} }; },
  apent: L => ({ ring: L.ring }),
  inn(k, L, pid, v, t) {
    if (!v || typeof v !== 'object' || Array.isArray(v)) return;
    if (L.f === 'bygg') { if (typeof v.b === 'string') { L.plan[pid] = planTekst(lesPlan(v.b)); L.rort[pid] = 1; } if (v.klar === 1) k.svart(pid); return; }
    if (L.f === 'sikt' && !L.sk[pid] && tall(v.a) && tall(v.p)) { const a = r3(klem(v.a, -.5, 1.5)), p = r3(klem(v.p, 0, 1)); if (v.s === 1) skyt(k, L, pid, a, p, t); else L.sikt[pid] = [a, p]; return; }
    if (L.f === 'repr' && v.r === 1 && L.nr < SKUDD - 1 && !L.rep[pid] && L.b[pid]) { const r = reparer(L.o[pid], L.b[pid]); if (!r) return; L.rep[pid] = 1; L.b[pid] = L.nyb[pid] = r.b; k.hendelse({ t: 'rep', p: pid, konge: r.t === 'k' ? 1 : 0 }); }
  },
  tikk(k, L, t) {
    if (L.f === 'bygg') {
      if (t < L.til && !(t > 4000 && k.alleSvart())) return;
      for (const p of L.ring) if (!L.rort[p] || lesPlan(L.plan[p]).length < 3) L.plan[p] = planTekst(ENKLE[k.tilfeldig(ENKLE.length)]); // den som ikke bygde, får en enkel borg
      k.ikkeSvart(); return void del(k, L, 'sett', t, T.sett);
    }
    if (L.f === 'sett') { jobb(k, L); if (t < L.til) return; jobb(k, L, true); return void runde(k, L, t); }
    if (L.f === 'sikt') {
      jobb(k, L); const l = her(k, L), ferdig = l.every(p => L.sk[p] || !k.paa(p)) && l.some(p => L.sk[p]); if (t < L.til && !ferdig) return;
      for (const p of L.ring) if (!L.sk[p] && k.pids.includes(p)) { const s = L.sikt[p]; skyt(k, L, p, s ? s[0] : r3(.25 + k.rnd() * .5), s ? s[1] : r3(.3 + k.rnd() * .3), t, s ? 0 : 1); } // rakk du ikke å slippe, går skuddet av seg selv
      return void Object.assign(L, { f: 'fly', til: Math.round(t + T.fly) });
    }
    if (L.f === 'fly') { jobb(k, L); if (t >= L.til) oppgjor(k, L, t); return; }
    if (t < L.til) return; if (L.nr >= SKUDD - 1) return true; runde(k, L, t);
  },
  tv(k, L, t) {
    const m = { f: L.f, nr: L.nr, om: Math.max(0, Math.round(L.til - t)), ft: Math.max(0, Math.round(t - L.fra)) }; if (L.f === 'bygg' || L.f === 'sett') return { ...m, b: L.ring.map(p => L.plan[p] || ''), kl: L.f === 'bygg' ? L.ring.filter(p => k.pids.includes(p)).length : 0 };
    // b er borgene slik de var da runden begynte. TV-en skyter på dem selv
    const start = L.f === 'repr' ? L.start : L.b; if (L.f !== 'repr') L.start = { ...L.b };
    return { ...m, b: L.ring.map(p => start?.[p] || L.b[p] || ''), sk: L.ring.map(p => L.sk[p] ? [L.sk[p][0], L.sk[p][1], L.sk[p][2], L.ring.indexOf(L.sk[p][3]), L.sk[p][4]] : 0), si: L.ring.map(p => L.sikt[p] || 0), best: L.best.map(([a, b, d, kg]) => [L.ring.indexOf(a), L.ring.indexOf(b), d, kg]), ny: Object.entries(L.nyb).map(([p, b]) => [L.ring.indexOf(p), b]) };
  },
  mobil(k, L, pid, t) {
    const m = { f: L.f, nr: L.nr, om: Math.max(0, Math.round(L.til - t)), ft: Math.max(0, Math.round(t - L.fra)) }; if (L.f === 'bygg' || L.f === 'sett') return { ...m, plan: L.plan[pid] || '' };
    const mal = L.sk[pid]?.[3] || malFor(k, L, pid), fra = L.ring.find(p => p !== pid && (L.sk[p]?.[3] || malFor(k, L, p)) === pid) || '', start = L.f === 'repr' && L.start ? L.start : L.b, se = L.sk[fra], v = L.f === 'repr' ? verdi(L.o[pid], L.b[pid]) : 0;
    return { ...m, mal, fra, b: start[mal] || '', e: start[pid] || '', sk: L.sk[pid] ? L.sk[pid].slice(0, 3) : 0, se: se ? se.slice(0, 3) : 0, rep: L.rep[pid] || !L.kan?.[pid] ? 0 : 1, ny: L.nyb[pid] || '', sum: v ? [borgpoeng(v), skyting(L, pid), v.oppe ? 1 : 0] : 0 };
  },
  fasit(k, L) {
    for (const p of L.ring) if (!L.b[p]) L.o[p] = L.b[p] = pakk(new Verden(lesPlan(L.plan[p] || planTekst(ENKLE[0])).map(fraPlan)).tilRo()); // bare hvis leken ble avbrutt
    const R = rekning(k, L), l = her(k, L), rekke = [...l].sort((a, b) => R[b].v.sum - R[a].v.sum || R[b].sk - R[a].sk), gi = {}; rekke.forEach((p, i) => { gi[p] = Math.round((MED + R[p].bo + R[p].sk + (i ? 0 : MEDALJE)) / 10) * 10; });
    return { gi, best: rekke[0], borg: L.b[rekke[0]], foer: L.o[rekke[0]], rekke: rekke.slice(0, 40).map(p => [p, R[p].bo + (p === rekke[0] ? MEDALJE : 0), R[p].sk, R[p].v.oppe ? 1 : 0, L.felt[p] || 0]), ring: L.ring, borger: L.ring.length <= 24 ? L.ring.map(p => L.b[p]) : L.ring.map(p => rekke.indexOf(p) < 24 ? L.b[p] : '') };
  },
};
