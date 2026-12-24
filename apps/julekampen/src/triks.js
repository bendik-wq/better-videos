// Alt som lar folk stjele og satse mellom rundene: trikskort, veddemål, dobbelt eller kvitt og Julepotten.
// Ren logikk på S, uten nett og klokke, så den kan prøves for seg selv i test/triks.mjs.
import { KORT } from '../public/kort.js';
import { tell, tellSatset } from './tilnavn.js'; // det folk gjør her, avgjør hvilket adjektiv de får
const r10 = x => Math.round(x / 10) * 10, klem = (x, a, b) => Math.max(a, Math.min(b, x));

// Sjansen for hvert kort når du ligger foran, i midten og bak. De som ligger bak får de sterkeste kortene.
const VEKT = { tyv: [3, 4, 5], vakt: [5, 4, 2], mynt: [5, 4, 3], lodd: [4, 4, 4], storm: [4, 3, 3], dobbel: [2, 3, 4], snylter: [2, 3, 4], skatt: [0, 2, 4], robin: [0, 2, 3], bytte: [0, 1, 3] };
// Hvor lenge TV-en bruker på hver hendelse, i ms. Rommet venter så lenge før det går videre.
export const VARER = { tyv: 3200, snylter: 2800, dobbel: 2600, mynt: 3800, storm: 2800, bytte: 3600, robin: 3600, skatt: 3200, lodd: 3000, vedd: 5200, kvitt: 2400, pott: 3600, kastet: 5200 };
export const POTT_START = 500, POTT_TAK = 3000;

const UTEN = ['kupp', 'premier', 'finale']; // runder der triks fra pausen ikke virker, så de venter til neste
export const vanlig = (type, lek) => !UTEN.includes(type) && !lek?.flytter && !lek?.risiko;
export const pauseNr = S => S.fase === 'stilling' ? S.r + 1 : S.fase === 'intro' ? S.r : 0; // 0 er ingen pause: før første runde har ingen kort
export const rang = S => Object.keys(S.spillere).sort((a, b) => S.spillere[b].poeng - S.spillere[a].poeng);
const vanligIgjen = (S, lek) => S.plan.slice(S.fase === 'intro' ? S.r : S.r + 1).some(p => vanlig(p.type, lek(p.type)));
export const leggIPotten = (S, n) => { S.pott = klem((S.pott ?? POTT_START) + r10(n), 0, POTT_TAK); };

export function nullstill(S) {
  S.pott = POTT_START; S.triks = []; S.triksNr = S.triksNr || 0; S.triksTil = 0; S.rundePluss = {}; S.vedd = null; S.odds = null;
  for (const p of Object.values(S.spillere)) Object.assign(p, { kort: [], brukt: 0, skjold: false, dobbel: false, snylt: null, storm: false, lodd: null, kastet: -1 });
}
// Første utdeling gir to kort, siden ett per runde. Ingen har mer enn tre på hånda.
export function delUt(S, tilfeldig, lek = () => null) {
  const L = rang(S), n = L.length, neste = vanligIgjen(S, lek);
  L.forEach((pid, i) => {
    const p = S.spillere[pid], plass = n < 2 ? 1 : Math.min(2, Math.floor(i / n * 3)), antall = p.kort?.length || p.brukt ? 1 : 2; p.kort ||= [];
    for (let j = 0; j < antall && p.kort.length < 3; j++) {
      const kan = Object.keys(KORT).filter(k => KORT[k].n <= n && (!KORT[k].neste || neste) && !p.kort.includes(k) && !(k === 'vakt' && p.skjold)), sum = kan.reduce((s, k) => s + VEKT[k][plass], 0); let v = tilfeldig(sum || 1);
      for (const k of kan) if ((v -= VEKT[k][plass]) < 0) { p.kort.push(k); break; }
    }
  });
}
const LODD = [[0, 12], [100, 24], [200, 24], [300, 18], [500, 12], [1000, 6], ['pott', 4]];
function trekkLodd(tilfeldig) { let v = tilfeldig(100); for (const [p, w] of LODD) if ((v -= w) < 0) return p; return 100; }

export function hendelse(S, e) { e.id = S.triksNr = (S.triksNr || 0) + 1; (S.triks ||= []).push(e); for (const [p, n] of Object.entries(e.d || {})) if (S.spillere[p]) S.spillere[p].poeng = Math.max(0, S.spillere[p].poeng + n); return e; }
const stj = (S, p, n) => { const s = S.spillere[p]?.stat; if (s) s.stj += n; }, tapt = (S, p, n) => { const s = S.spillere[p]?.stat; if (s) s.tapt += n; };

// Spiller et kort. Gir { feil } når det ikke går, ellers hendelsen TV-en skal vise.
export function spillKort(S, pid, kort, paa, tilfeldig, lek = () => null) {
  const p = S.spillere[pid], def = Object.hasOwn(KORT, kort) && KORT[kort], nr = pauseNr(S), i = p?.kort?.indexOf(kort) ?? -1;
  if (!p || !def || i < 0) return { feil: 'Det kortet har du ikke.' }; if (!nr) return { feil: 'Kortene spilles mellom rundene.' }; if (p.brukt === nr) return { feil: 'Ett triks per pause. Spar resten til neste.' };
  if (def.neste && !vanligIgjen(S, lek)) return { feil: 'Det er for sent for dette kortet.' };
  const v = def.mal ? S.spillere[paa] : null; if (def.mal && (!v || paa === pid)) return { feil: 'Velg hvem det skal gå ut over.' };
  const L = rang(S), e = { k: kort, av: pid }, d = {}, flytt = (fra, til, n) => { n = Math.min(n, S.spillere[fra].poeng + (d[fra] || 0)); if (n <= 0) return 0; d[fra] = (d[fra] || 0) - n; d[til] = (d[til] || 0) + n; stj(S, til, n); tapt(S, fra, n); return n; };
  const bitt = q => { if (!S.spillere[q].skjold) return false; S.spillere[q].skjold = false; e.bitt = true; tell(S, q, 'vern'); return true; };
  if (def.mal) e.paa = paa;
  if (kort === 'tyv') { const n = Math.min(klem(r10(v.poeng * .1), 100, 800), v.poeng); if (n <= 0) return { feil: `${v.navn} har ingenting å stjele.` }; e.n = bitt(paa) ? flytt(pid, paa, n) : flytt(paa, pid, n); }
  else if (kort === 'snylter') { if (bitt(paa)) p.snylt = { av: paa }; else v.snylt = { av: pid }; }
  else if (kort === 'vakt') { if (p.skjold) return { feil: 'Du har allerede en vakthund ute.' }; p.skjold = true; e.hemmelig = true; }
  else if (kort === 'dobbel') p.dobbel = true;
  else if (kort === 'mynt') { const n = klem(r10(p.poeng * .15), 200, 1000); e.vant = tilfeldig(2) === 1; e.n = e.vant ? n : Math.min(p.poeng, r10(n / 2)); d[pid] = e.vant ? e.n : -e.n; if (!e.vant) leggIPotten(S, e.n); tellSatset(S, pid, d[pid]); }
  else if (kort === 'storm') { if (bitt(paa)) p.storm = true; else v.storm = true; }
  else if (kort === 'bytte') { const over = L.filter(q => S.spillere[q].poeng > p.poeng).at(-1); if (!over) return { feil: 'Du leder jo! Ingen å bytte med.' }; e.paa = over; e.n = bitt(over) ? flytt(pid, over, 300) : flytt(over, pid, Math.min(2000, S.spillere[over].poeng - p.poeng)); }
  else if (kort === 'robin') { const topp = L[0]; if (topp === pid || S.spillere[topp].poeng <= p.poeng) return { feil: 'Du leder jo! Da er det deg det går ut over.' }; e.paa = topp; if (bitt(topp)) e.n = flytt(pid, topp, 300); else { const siste = L.slice(1).slice(-3), del = Math.max(30, Math.floor(klem(S.spillere[topp].poeng * .12, 100, 1200) / siste.length / 10) * 10); e.til = siste; e.n = siste.reduce((s, q) => s + flytt(topp, q, del), 0); } }
  else if (kort === 'skatt') { const foran = L.filter(q => S.spillere[q].poeng > p.poeng); if (!foran.length) return { feil: 'Du leder jo! Ingen å kreve inn fra.' }; e.fra = foran; e.n = foran.reduce((s, q) => s + flytt(q, pid, 100), 0); }
  else if (kort === 'lodd') { p.lodd = { v: trekkLodd(tilfeldig) }; p.kort.splice(i, 1); p.brukt = nr; tell(S, pid, 'sats'); return { venter: true }; } // TV-en får vite det når loddet er skrapt
  p.kort.splice(i, 1); p.brukt = nr; if (kort !== 'vakt') tell(S, pid, ['mynt', 'dobbel'].includes(kort) ? 'sats' : 'lumsk'); if (Object.keys(d).length) e.d = d;
  return hendelse(S, e);
}
export function skrap(S, pid) { // loddet er skrapt på mobilen
  const p = S.spillere[pid], l = p?.lodd; if (!l) return null; p.lodd = null; const pott = l.v === 'pott', n = pott ? r10(S.pott) : l.v; if (pott) S.pott = POTT_START; if (n) tellSatset(S, pid, n);
  return hendelse(S, { k: 'lodd', av: pid, n, pott, d: n ? { [pid]: n } : undefined });
}

// Dobbel gløgg og snyltere virker på alt som vinnes i den neste vanlige runden. Endrer gi, og sier fra i ekstra.
export function rundeTriks(S, gi, ekstra) {
  const legg = (p, t, v, n) => { (ekstra[p] ||= []).push({ t, v, n }); gi[p] = (gi[p] || 0) + v; };
  for (const [pid, p] of Object.entries(S.spillere)) if (p.dobbel && gi[pid] > 0) legg(pid, 'dobbel', Math.min(1500, gi[pid]));
  const byttet = Object.entries(S.spillere).filter(([pid, p]) => p.snylt && S.spillere[p.snylt.av] && gi[pid] >= 20).map(([pid, p]) => [pid, p.snylt.av, Math.floor(gi[pid] / 20) * 10]);
  for (const [fra, til, n] of byttet) { legg(fra, 'snylt', -n, til); legg(til, 'snylt', n, fra); stj(S, til, n); tapt(S, fra, n); }
}
export const ryddRunde = S => { for (const p of Object.values(S.spillere)) { p.dobbel = false; p.snylt = null; } };

// --- Veddemål: hvem får flest poeng i runden? Oddsen er høyest på dem som ligger bak. ---
export const SJETONG = [100, 300, 800];
export function lagOdds(S) { const L = rang(S), n = L.length; return Object.fromEntries(L.map((p, i) => [p, klem(Math.round(n * (.6 + .8 * i / Math.max(1, n - 1)) * 2) / 2, 1.5, 6)])); }
export function vedd(S, pid, paa, i) { if (!S.spillere[pid] || !S.spillere[paa] || !Number.isInteger(i) || !(i >= 0 && i < 3) || S.vedd?.[pid] || (i && SJETONG[i] > S.spillere[pid].poeng)) return false; (S.vedd ||= {})[pid] = { paa, n: SJETONG[i] }; tell(S, pid, 'sats'); tell(S, pid, 'tatt'); return true; }
export function gjorOpp(S) {
  const V = Object.entries(S.vedd || {}).filter(([p, v]) => S.spillere[p] && S.spillere[v.paa]); S.vedd = null; if (!V.length) return null;
  const sum = S.rundePluss || {}, maks = Math.max(0, ...Object.entries(sum).filter(([p]) => S.spillere[p]).map(([, n]) => n)), vinnere = maks > 0 ? Object.keys(sum).filter(p => S.spillere[p] && sum[p] === maks) : [], d = {}, rett = [], feil = [];
  for (const [p, v] of V) { if (!vinnere.length) continue; if (vinnere.includes(v.paa)) { const g = r10(v.n * ((S.odds?.[v.paa] || 2) - 1)); d[p] = g; rett.push([p, g]); } else { const t = Math.min(v.n, S.spillere[p].poeng); d[p] = -t; feil.push([p, -t]); leggIPotten(S, t / 2); } }
  for (const p in d) if (d[p]) tellSatset(S, p, d[p]);
  return hendelse(S, { k: 'vedd', vinnere, rett, feil, d });
}

// --- Dobbelt eller kvitt på alt du vant i runden ---
export const kanDoble = (S, pid, lek = () => null) => S.fase === 'fasit' && S.q + 1 >= S.plan[S.r].sp.length && vanlig(S.plan[S.r].type, lek(S.plan[S.r].type)) && S.spillere[pid]?.kastet !== S.r ? Math.min(2000, Math.max(0, S.rundePluss?.[pid] || 0)) : 0;
export function dobbelt(S, pid, tilfeldig, lek) {
  const n = kanDoble(S, pid, lek), p = S.spillere[pid]; if (!n) return null; p.kastet = S.r; const vant = tilfeldig(2) === 1, tap = Math.min(n, p.poeng); if (!vant) leggIPotten(S, tap / 2); tell(S, pid, 'sats'); tell(S, pid, 'tatt'); tellSatset(S, pid, vant ? n : -tap);
  return hendelse(S, { k: 'kvitt', av: pid, vant, n: vant ? n : tap, d: { [pid]: vant ? n : -tap } });
}
// Julepotten går til den raskeste med riktig svar på et gullspørsmål, og deles av dem som har rett i finalen.
export function delPotten(S, pids) { const n = Math.floor((S.pott || 0) / Math.max(1, pids.length) / 10) * 10; if (!pids.length || !n) return 0; S.pott = POTT_START; return n; }

// Hvilke runder det kan veddes på: spredt utover, aldri den første og aldri kupp, premier eller finale.
export function leggVedd(plan, spillere, lek = () => null) {
  if (spillere < 3) return; const kan = plan.map((p, i) => i).filter(i => i > 0 && vanlig(plan[i].type, lek(plan[i].type)) && plan[i].type !== 'lykke'), antall = Math.max(1, Math.round(plan.length / 5));
  if (!kan.length) return; for (let j = 0; j < Math.min(antall, kan.length); j++) plan[kan[Math.min(kan.length - 1, Math.floor((j + .5) * kan.length / antall))]].vedd = true;
}
