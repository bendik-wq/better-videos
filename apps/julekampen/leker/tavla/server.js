// Kortveggen: fem emner og fem verdier. Den som ligger sist, velger først. De fleste kortene er spørsmål som blir vanskeligere jo mer de er verdt.
// Seks av de 25 kortene er noe annet, og det vet ingen før kortet snur: bombe, tyveri, lureri, dobbel eller gaveregn.
import { BANK } from './sporsmal.js';
import { KAT, VERDI } from './emner.js';
export const TUR = 6, TID = 172;
export const F = { start: 2800, velg: 8000, vend: 1900, vis: 2700, kast: 6000, smell: 4300, retur: 5900, ran: 4000, regn: 4300, spor: 15000, svar: 5000 }; // ms per del
const MINST = F.velg + F.vend + 9000 + F.svar; // en tur starter ikke med mindre enn dette igjen
const sett = (s, i, c) => s.slice(0, i) + c + s.slice(i + 1), saldo = (k, L, p) => Math.max(0, (k.spiller(p)?.poeng || 0) + (L.gi[p] || 0)), lagNr = (k, p) => k.spiller(p)?.lag;
const medLag = (k, l) => l.every(p => Number.isInteger(lagNr(k, p))) && new Set(l.map(p => lagNr(k, p))).size > 1;
const faar = (L, p, n) => { L.gi[p] = (L.gi[p] || 0) + n; L.d[p] = (L.d[p] || 0) + n; }, taper = (k, L, p, n) => { const x = Math.min(n, saldo(k, L, p)); faar(L, p, -x); return x; }; // ingen mister mer enn de har

function til(k, L, f, t, tid = F[f]) { L.f = f; L.t0 = Math.round(t); L.tid = Math.round(tid); L.nr++; k.hendelse({ t: 'del', f }); k.apentEndret(); }
// Den med færrest poeng som har valgt færrest ganger. Spilles det i lag, går turen på rundgang mellom lagene.
export function finnVelger(k, L) {
  const her = k.pids.filter(p => k.paa(p)); let l = her.length ? her : k.pids; const har = p => L.har[p] || 0, poeng = p => k.spiller(p).poeng, sum = (l, f) => l.reduce((s, p) => s + f(p), 0);
  if (medLag(k, l)) { const av = n => l.filter(p => lagNr(k, p) === n), nr = k.stokk([...new Set(l.map(p => lagNr(k, p)))]).sort((a, b) => sum(av(a), har) - sum(av(b), har) || sum(av(a), poeng) - sum(av(b), poeng))[0]; l = av(nr); }
  return k.stokk(l).sort((a, b) => har(a) - har(b) || poeng(a) - poeng(b))[0] ?? null;
}
// De man kan kaste på eller stjele fra: de rikeste først, høyst tolv. Eget lag slipper unna.
function finnMaal(k, L) { const v = L.velger, andre = k.pids.filter(p => p !== v), fi = medLag(k, k.pids) ? andre.filter(p => lagNr(k, p) !== lagNr(k, v)) : andre; return (fi.length ? fi : andre).sort((a, b) => saldo(k, L, b) - saldo(k, L, a)).slice(0, 12); }
function nesteTur(k, L, t) {
  if (L.tur + 1 >= TUR || TID * 1000 - t < MINST) { L.slutt = 1; return; }
  const v = finnVelger(k, L); if (!v) { L.slutt = 1; return; }
  Object.assign(L, { tur: L.tur + 1, velger: v, valgt: null, selv: 0, type: '', verdi: 0, grunn: 0, niva: 0, i: null, valg: null, rett: -1, svar: {}, d: {}, onske: {}, maal: [], mal: null, retur: 0, sum: 0 }); L.har[v] = (L.har[v] || 0) + 1; k.ikkeSvart(); til(k, L, 'velg', t);
}
function apneKort(k, L, i, t, selv) {
  const rad = i / 5 | 0, lukket = [...L.apne].map((c, j) => c === '.' && j !== i ? j : -1).filter(j => j >= 0), bytt = j => { if (j !== undefined) [L.kort[i], L.kort[j]] = [L.kort[j], L.kort[i]]; };
  // Veggen er lagt på forhånd, men skjebnen hjelper til: minst to overraskelser hver gang, aldri mer enn tre. Kortene bytter plass, så avsløringen til slutt stemmer.
  if (!L.kort[i] && (L.tur >= 2 && L.spes < 1 || L.tur >= 4 && L.spes < 2)) bytt(k.stokk(lukket.filter(j => L.kort[j] && !(L.kort[j] === 'dobbel' && rad > 3)))[0]);
  else if (L.kort[i] && L.spes > 2) bytt(k.stokk(lukket.filter(j => !L.kort[j]))[0]);
  L.type = L.kort[i]; if (L.type) L.spes++; L.valgt = i; L.selv = selv ? 1 : 0; L.grunn = L.verdi = VERDI[rad]; k.ikkeSvart(); til(k, L, 'vend', t);
}
function snudd(k, L, t) { // kortet har snudd seg, og alle ser hva det er
  const x = L.type; if (!x) return sporsmal(k, L, t, (L.valgt / 5 | 0) + 1);
  if (x === 'lureri') L.verdi = L.grunn >= 600 || (L.grunn === 400 && k.tilfeldig(2)) ? 50 : 800; if (x === 'dobbel') L.verdi = L.grunn * 2;
  if (x === 'gave') { for (const p of k.pids) faar(L, p, 100); L.apne = sett(L.apne, L.valgt, 'g'); return til(k, L, 'regn', t); }
  if (x === 'bombe' || x === 'tyveri') { L.maal = finnMaal(k, L); L.sum = L.verdi / 2; } til(k, L, 'vis', t);
}
function sporsmal(k, L, t, niva) {
  const kat = L.kat[L.valgt % 5], l = BANK.map((_, j) => j).filter(j => BANK[j].kat === kat && BANK[j].niva === niva), igjen = TID * 1000 - 800 - t - F.svar - (TUR - 1 - L.tur) * 26000;
  L.niva = niva; L.i = l[k.trekk(l.length, kat + niva, i => BANK[l[i]].tekst + BANK[l[i]].valg[0])]; L.valg = k.stokk(BANK[L.i].valg); L.rett = L.valg.indexOf(BANK[L.i].valg[0]); L.svar = {}; k.ikkeSvart(); til(k, L, 'spor', t, Math.max(9000, Math.min(F.spor, igjen)));
}
function kast(k, L, p, t) { // bomben er kastet, eller tyven har valgt offer. p er null når bomben smeller i hendene på den som ikke rakk å kaste
  const v = L.velger; L.mal = p;
  if (L.type === 'bombe') { L.retur = p && k.tilfeldig(4) === 0 ? 1 : 0; L.offer = p && !L.retur ? p : v; L.sum = k.spiller(L.offer) ? taper(k, L, L.offer, L.verdi / 2) : 0; L.apne = sett(L.apne, L.valgt, 'b'); return til(k, L, 'smell', t, L.retur ? F.retur : F.smell); }
  L.offer = p; L.sum = k.spiller(p) ? taper(k, L, p, L.verdi / 2) : 0; if (L.sum && k.spiller(v)) { faar(L, v, L.sum); L.flytt.push([p, v, L.sum]); } L.apne = sett(L.apne, L.valgt, 't'); til(k, L, 'ran', t);
}
function gjorOpp(k, L, t) { // velgeren vinner alt eller taper halvparten. De andre får 30 prosent for riktig svar
  const v = L.velger, s = L.svar[v]; for (const p of k.pids) if (p !== v && L.svar[p] === L.rett) faar(L, p, Math.round(L.verdi * .03) * 10);
  if (k.spiller(v)) { if (s === L.rett) faar(L, v, L.verdi); else if (s !== undefined || (L.selv && k.paa(v))) taper(k, L, v, L.verdi / 2); }
  L.apne = sett(L.apne, L.valgt, s === L.rett ? 'r' : 'f'); k.ikkeSvart(); til(k, L, 'svar', t);
}
export default {
  id: 'tavla', navn: 'Kortveggen', regel: 'Velg et kort. Jo flere poeng, desto vanskeligere spørsmål. Pass deg for bombene!',
  tid: TID, fasitTid: 11, spenn: 0, antall: 1, minSpillere: 2, hz: 10, mobilHver: 2, flytter: true, musikk: 'tenk',
  start(k) {
    const kat = []; for (let i = 0; kat.length < 5 && i < 60; i++) { const x = KAT[k.trekk(KAT.length, 'emne')].id; if (!kat.includes(x)) kat.push(x); }
    const kort = Array(25).fill(''); for (const [x, rader] of [['bombe', [1, 2, 3, 4]], ['tyveri', [1, 2, 3, 4]], ['lureri', [3, 4]], ['lureri', [0, 1]], ['dobbel', [1, 2, 3]], ['gave', [0, 1, 2, 3, 4]]]) { const l = kort.map((c, j) => !c && rader.includes(j / 5 | 0) ? j : -1).filter(j => j >= 0); kort[l[k.tilfeldig(l.length)]] = x; }
    return { f: 'start', t0: 0, tid: F.start, nr: 1, kat, kort, apne: '.'.repeat(25), tur: -1, spes: 0, har: {}, velger: null, valgt: null, selv: 0, type: '', verdi: 0, grunn: 0, niva: 0, i: null, valg: null, rett: -1, svar: {}, d: {}, onske: {}, maal: [], mal: null, offer: null, retur: 0, sum: 0, gi: {}, flytt: [], slutt: 0 };
  },
  // Det alle får vite. Hva kortet er, kommer først når det har snudd seg, og svaret først når tiden er ute.
  apent: L => {
    const q = L.i === null ? null : BANK[L.i], snu = !['start', 'velg', 'vend'].includes(L.f);
    return { f: L.f, nr: L.nr, kat: L.kat, apne: L.apne, tur: L.tur, velger: L.velger, valgt: L.valgt, selv: L.selv, grunn: L.grunn, d: L.d, ...(snu ? { type: L.type, verdi: L.verdi, sum: L.sum } : {}), ...(L.f === 'vis' || L.f === 'kast' ? { maal: L.maal } : {}), ...(L.f === 'smell' || L.f === 'ran' ? { mal: L.mal, offer: L.offer, retur: L.retur } : {}),
      ...(q ? { tekst: q.tekst, valg: L.valg, niva: L.niva } : {}), ...(q && L.f === 'svar' ? { rett: L.rett, fordi: q.fordi, stemmer: L.valg.map((_, i) => Object.keys(L.svar).filter(p => L.svar[p] === i)) } : {}) };
  },
  inn(k, L, pid, v, t) {
    if (!v || typeof v !== 'object') return; const hel = (x, n) => Number.isInteger(x) && x >= 0 && x < n;
    if (L.f === 'velg' && hel(v.k, 25) && L.apne[v.k] === '.') { if (pid === L.velger) apneKort(k, L, v.k, t, true); else L.onske[pid] = v.k; } // de andre kan rope hva de vil ha
    else if (L.f === 'kast' && pid === L.velger && hel(v.m, L.maal.length)) kast(k, L, L.maal[v.m], t);
    else if (L.f === 'spor' && hel(v.s, 4) && !Object.hasOwn(L.svar, pid)) { L.svar[pid] = v.s; k.svart(pid); k.hendelse({ t: 'svar', p: pid }); }
  },
  tikk(k, L, t) {
    const u = t - L.t0, ute = u >= L.tid, borte = !k.spiller(L.velger) || !k.paa(L.velger), lukket = () => [...L.apne].map((c, j) => c === '.' ? j : -1).filter(j => j >= 0);
    if (L.f === 'start') { if (ute) nesteTur(k, L, t); }
    else if (L.f === 'velg') { if (ute || (borte && u > 1500)) { const l = lukket(); apneKort(k, L, l[k.tilfeldig(l.length)], t, false); } }
    else if (L.f === 'vend') { if (ute) snudd(k, L, t); }
    else if (L.f === 'vis') { if (ute) { if (L.type === 'bombe' || L.type === 'tyveri') til(k, L, 'kast', t); else sporsmal(k, L, t, L.verdi === 50 ? 1 : L.verdi === 800 ? 4 : (L.valgt / 5 | 0) + 1); } }
    else if (L.f === 'kast') { if (ute || (borte && u > 1500)) { const l = L.maal.filter(p => k.spiller(p)); if (L.type === 'bombe' && !borte) kast(k, L, null, t); else if (l.length) kast(k, L, borte ? l[k.tilfeldig(l.length)] : l[0], t); else nesteTur(k, L, t); } }
    else if (L.f === 'spor') { if (ute || (u > 700 && k.alleSvart())) gjorOpp(k, L, t); }
    else if (ute) nesteTur(k, L, t); // svar, smell, ran og regn
    return !!L.slutt;
  },
  tv: (k, L, t) => ({ f: L.f, nr: L.nr, ig: Math.max(0, Math.round(L.tid - (t - L.t0))), av: L.tid, n: Object.keys(L.svar).length, gi: L.gi, ...(L.f === 'velg' ? { on: L.onske } : {}) }),
  mobil(k, L, pid, t) {
    const on = {}; if (L.f === 'velg' && pid === L.velger) for (const i of Object.values(L.onske)) on[i] = (on[i] || 0) + 1;
    return { f: L.f, nr: L.nr, ig: Math.max(0, Math.round(L.tid - (t - L.t0))), av: L.tid, s: L.svar[pid] ?? null, g: L.gi[pid] || 0, ...(L.f === 'velg' ? { on, o: L.onske[pid] ?? null } : {}) };
  },
  fasit(k, L) { const gi = {}; for (const p of k.pids) gi[p] = L.gi[p] || 0; return { gi, kat: L.kat, kort: L.kort, apne: L.apne, flytt: L.flytt, tur: L.tur + 1 }; },
};
