// Snøballduellen: alle duellerer samtidig, to og to. Begge velger i hemmelighet, og så smeller det. To runder: først mot naboen på poengtavla, så toppen mot bunnen.
import { LAD, KAST, DUKK, TREFF, BYTTER, STORM, TID, nySide, lov, bytt, kullvalg, naboer, toppMotBunn } from './regler.js';
const BANK = 300, HEIE = 100, NAERMAKS = 3; // en seier gir alltid minst 300, og den som heier på riktig, får 100
const r10 = x => Math.floor(x / 10) * 10, runde = x => Math.max(0, Math.round(x));

const poeng = (k, L, p) => Math.max(0, (k.spiller(p)?.poeng || 0) + (L.net[p] || 0));
// Det taperen må ut med: 12 % (24 % i en dobbel duell), aldri mer enn man har
const tap = (k, L, p, x) => { const har = poeng(k, L, p); return r10(Math.min(har, Math.max(150 * (x + 1), Math.min(x ? 1500 : 900, Math.round(har * .012 * (x + 1)) * 10)))); };
const innsats = (k, L, d) => { d.tap = d.p.map((p, j) => p === null || d.p[1 - j] === null ? 0 : tap(k, L, p, d.x)); d.sum = d.p.map((p, j) => Math.max(BANK * (d.x + 1), d.tap[1 - j])); };
const min = (L, pid) => { for (let i = 0; i < L.d.length; i++) { const j = L.d[i].p.indexOf(pid); if (j >= 0) return [L.d[i], j, i]; } return null; };
const spiller = d => !d.fe; // duellen er ikke avgjort

function nyRunde(k, L, r, t) {
  const rekke = k.stokk([...k.pids]).sort((a, b) => poeng(k, L, b) - poeng(k, L, a)), par = r ? toppMotBunn(rekke, L.for) : naboer(rekke);
  L.r = r; L.f = 'i'; L.s = t; L.e = t + TID.intro[r]; L.n = 0; L.fok = -1; L.nk = 0; L.ut = 0; L.kt = 0; L.gitt = 0; L.hv = -1; L.hei = {}; L.for = par.map(p => [...p]);
  L.d = par.map(p => { const d = { p, s: [nySide(), nySide()], v: [0, 0], u: null, nar: 0, fe: 0, x: 0, dob: [0, 0], tt: [0, 0], vant: -1, sum: [0, 0], tap: [0, 0], fikk: 0, mistet: 0, kk: 0 }; innsats(k, L, d); return d; });
  k.hendelse({ t: 'runde', r });
}

// Alle valgene låses samtidig. Er det en avgjørelse på gang, tas den til slutt og i saktefilm.
function laas(k, L, t) {
  const storm = L.n >= STORM, igjen = L.d.filter(spiller).length; let fok = -1, best = 0;
  L.d.forEach((d, i) => {
    if (d.fe) return; const v = d.v.map((x, j) => d.p[j] === null ? kullvalg(d.s[j], d.s[1 - j], k.rnd) : x && lov(d.s[j], x) ? x : LAD), u = d.u = { v, ...bytt(d.s[0], d.s[1], v[0], v[1], storm) }; d.v = [0, 0];
    const traff = u.ut === 1 || u.ut === 2, vinner = traff && Math.max(u.a.tr, u.b.tr) >= TREFF, verdi = (vinner ? 2e4 : 0) + (traff && u.k ? 1e4 : 0) + Math.max(...d.sum); if (verdi >= 1e4 && verdi > best) { best = verdi; fok = i; }
  });
  if (fok >= 0 && L.nk >= NAERMAKS && igjen > 1) fok = -1; if (fok >= 0) L.nk++;
  L.d.forEach((d, i) => { if (d.u) d.nar = t + (i !== fok ? TID.fly : igjen > 1 ? TID.naer : TID.naer - 550); });
  k.hendelse({ t: 'smell', n: L.n, fok, u: L.d.flatMap((d, i) => d.u ? [[i, ...d.u.v, d.u.ut, d.u.k, d.nar - t]] : []) });
  L.s = t; L.e = t + TID.velg + (fok >= 0 ? TID.ekstra : 0); L.fok = fok; L.n++;
}

// g: hvorfor. 2 to treff, 1 flest treff da tiden var ute, 3 raskest i trekkduellen, 4 den andre tyvstartet
function avgjor(k, L, i, w, g) {
  const d = L.d[i], v = d.p[w], t = d.p[1 - w]; d.fe = w + 1; d.vant = w;
  d.mistet = v !== null && t !== null ? r10(Math.min(d.tap[1 - w], poeng(k, L, t))) : 0; d.fikk = v !== null ? Math.max(BANK * (d.x + 1), d.mistet) : 0;
  if (d.mistet) { L.net[t] = (L.net[t] || 0) - d.mistet; L.net[v] = (L.net[v] || 0) + d.mistet; L.flytt.push([t, v, d.mistet]); }
  if (v !== null) { L.net[v] = (L.net[v] || 0) + d.fikk - d.mistet; L.vant[v] = (L.vant[v] || 0) + 1; k.til(v, { t: 'slutt', v: 1, sum: d.fikk, g }); }
  if (t !== null) k.til(t, { t: 'slutt', v: 0, sum: d.mistet, g });
  k.hendelse({ t: 'seier', i, v: w, sum: d.fikk, tap: d.mistet, g }); heiing(k, L, i, w);
}
function heiing(k, L, i, w) { // de som er ferdige, heier på hver sin i hovedduellen
  if (i !== L.hv) return; for (const [p, h] of Object.entries(L.hei)) { const rett = h === w && k.pids.includes(p); if (rett) { L.net[p] = (L.net[p] || 0) + HEIE; L.heiet[p] = (L.heiet[p] || 0) + 1; } k.til(p, { t: 'heiet', ok: rett ? 1 : 0, sum: HEIE }); }
  L.hv = -1; L.hei = {};
}
function hovedduell(L) { // den jevneste og dyreste duellen som ikke er avgjort
  if (L.hv >= 0 && !L.d[L.hv].fe) return; let best = -1; L.hv = -1;
  L.d.forEach((d, i) => { const v = (d.s[0].tr + d.s[1].tr) * 1e4 + Math.max(...d.sum); if (!d.fe && v > best) { best = v; L.hv = i; } });
}
function treffer(k, L, i) { // ballen er framme: nå får alle vite hva som skjedde
  const d = L.d[i], u = d.u; d.s = [u.a, u.b]; d.u = null; d.nar = 0;
  // Sett fra spilleren selv: 1 jeg traff, 2 jeg ble truffet, 3 krasj, 4 jeg traff borgen, 5 borgen min reddet meg. k: min (1) og den andres (2) kjempeball
  d.p.forEach((p, j) => { if (p !== null) k.til(p, { t: 'res', v: u.v[j], de: u.v[1 - j], ut: j ? [0, 2, 1, 3, 5, 4][u.ut] : u.ut, k: j ? [0, 2, 1, 3][u.k] : u.k, b: d.s[j].b }); });
  const [a, b] = d.s; if (a.tr >= TREFF || b.tr >= TREFF) avgjor(k, L, i, a.tr >= TREFF ? 0 : 1, 2); else if (L.n >= BYTTER && a.tr !== b.tr) avgjor(k, L, i, a.tr > b.tr ? 0 : 1, 1);
}
const skudd = (k, L, i, w, t, g) => { const d = L.d[i]; d.vant = w; d.nar = t + TID.fly; d.g = g; k.hendelse({ t: 'skudd', i, v: w, g, ms: d.tt[w] }); };

export default {
  id: 'duell', navn: 'Snøballduellen', regel: 'Lad, kast eller dukk! Først til to treff vinner duellen og stjeler poeng fra den andre.',
  tid: 90, fasitTid: 11, spenn: 0, antall: 1, minSpillere: 2, hz: 10, mobilHver: 2, flytter: true,
  start(k) { const L = { net: {}, vant: {}, heiet: {}, flytt: [], for: [] }; nyRunde(k, L, 0, 0); return L; },
  apent: () => ({ runder: 2 }),
  inn(k, L, pid, v, t) {
    if (!v || typeof v !== 'object') return; const m = min(L, pid);
    if (m && !m[0].fe) {
      const [d, j, i] = m;
      if (L.f === 'i' && L.r && v.dob === 1 && !d.dob[j] && d.p[1 - j] !== null && t < L.e - TID.doblestopp) { d.dob[j] = 1; if (d.dob[1 - j]) { d.x = 1; innsats(k, L, d); } k.hendelse({ t: d.x ? 'dobbel' : 'tor', i, j }); if (!d.x) k.til(d.p[1 - j], { t: 'tor' }); return; }
      if (L.f === 'v' && !d.u && [LAD, KAST, DUKK].includes(v.v) && lov(d.s[j], v.v)) { d.v[j] = v.v; return; }
      if (L.f === 't' && v.k === 1 && t >= L.s + TID.laas && !d.tt[j]) {
        if (!L.gitt) { if (d.vant < 0) { d.tt[j] = -1; k.til(pid, { t: 'tyv' }); skudd(k, L, i, 1 - j, t, 4); } }
        else { d.tt[j] = Math.max(1, Math.round(t - L.kt)); if (d.vant < 0) skudd(k, L, i, j, t, 3); }
      }
      return;
    }
    // Ferdig med duellen: hei på en av de to i hovedduellen, og få bonus hvis det var riktig
    const h = L.d[L.hv]; if (!h || h.fe || !['v', 't'].includes(L.f)) return;
    if ((v.hei === 0 || v.hei === 1) && L.hei[pid] === undefined && !h.u && h.vant < 0 && !L.gitt) L.hei[pid] = v.hei;
    if (v.hopp === 1 && L.hei[pid] !== undefined && t - (L.hopp?.[pid] || 0) > 300) { (L.hopp ||= {})[pid] = Math.round(t); k.hendelse({ t: 'hei', p: pid, v: L.hei[pid] }); }
  },
  tikk(k, L, t) {
    for (const d of L.d) d.p.forEach((p, j) => { // er noen fjernet, tar Kullnissen over plassen
      if (p === null || k.pids.includes(p) || d.fe) return; d.p[j] = null; d.v[j] = 0; if (d.p[1 - j] === null) { d.fe = 4; d.u = null; d.nar = 0; return; } innsats(k, L, d); if (L.f === 't' && L.gitt && d.vant < 0) d.kk = t + 700;
    });
    if (L.f === 'i') { if (t < L.e) return; L.f = 'v'; L.s = t; L.e = t + TID.forste[L.r]; k.hendelse({ t: 'start' }); return; }
    if (L.f === 'v') {
      L.d.forEach((d, i) => { if (d.u && t >= d.nar) treffer(k, L, i); });
      const flyr = L.d.some(d => d.u), ferdig = !flyr && (L.n >= BYTTER || !L.d.some(spiller));
      if (ferdig && !L.ut) L.ut = t + (L.d.some(d => d.fe && d.fe < 3) ? TID.pust : 900);
      if (L.d.some(d => d.fe) && !ferdig) hovedduell(L);
      if (ferdig) { if (t < L.ut) return; L.ut = 0; L.fok = -1;
        if (L.d.some(spiller)) { L.f = 't'; L.s = t; L.e = 0; L.gitt = 0; L.kt = t + TID.laas + 800 + k.rnd() * 2300; hovedduell(L); k.hendelse({ t: 'vent' }); }
        else { L.f = 's'; L.s = t; L.e = t + TID.slutt[L.r]; k.hendelse({ t: 'oppgjor' }); }
      } else if (!flyr && t >= L.e) laas(k, L, t);
      return;
    }
    if (L.f === 't') {
      if (!L.gitt && t >= L.kt) { L.gitt = 1; L.kt = t; k.hendelse({ t: 'kast' }); for (const d of L.d) if (!d.fe) d.p.forEach((p, j) => { if (p === null) d.kk = t + 520 + k.rnd() * 620; else if (d.vant < 0) k.til(p, { t: 'kast' }); }); }
      L.d.forEach((d, i) => {
        if (d.fe) return; const j = d.p.indexOf(null); if (L.gitt && j >= 0 && d.vant < 0 && t >= d.kk) { d.tt[j] = Math.round(d.kk - L.kt); skudd(k, L, i, j, t, 3); }
        if (d.vant >= 0 && t >= d.nar) { d.nar = 0; d.s[d.vant].tr = TREFF; avgjor(k, L, i, d.vant, d.g); }
        else if (L.gitt && d.vant < 0 && t >= L.kt + TID.sist) { d.fe = 3; k.hendelse({ t: 'uavgjort', i }); for (const p of d.p) if (p !== null) k.til(p, { t: 'slutt', v: 2, sum: 0, g: 0 }); if (i === L.hv) heiing(k, L, i, -1); }
      });
      if (!L.d.some(spiller)) { L.ut ||= t + TID.pust; if (t >= L.ut) { L.ut = 0; L.f = 's'; L.s = t; L.e = t + TID.slutt[L.r]; k.hendelse({ t: 'oppgjor' }); } }
      return;
    }
    if (t < L.e) return; if (L.r) return true; nyRunde(k, L, 1, t);
  },
  tv(k, L, t) { // hvem som er klar er synlig for alle, men aldri hva de har valgt
    const h = Object.values(L.hei);
    return { r: L.r, f: L.f, n: L.n, om: L.e ? runde(L.e - t) : 0, fo: L.fok, tk: L.f !== 't' ? 0 : L.gitt ? 3 : t < L.s + TID.laas ? 1 : 2, hv: L.hv, hei: [h.filter(x => !x).length, h.filter(x => x).length], net: Object.fromEntries(Object.entries(L.net).filter(([p]) => k.pids.includes(p))),
      d: L.d.map(d => [d.p[0] ?? 0, d.p[1] ?? 0, d.s[0].b, d.s[1].b, d.s[0].tr, d.s[1].tr, d.s[0].d, d.s[1].d, (d.v[0] || d.p[0] === null ? 1 : 0) + (d.v[1] || d.p[1] === null ? 2 : 0), d.fe, d.fe ? d.fikk : 0, d.fe ? d.mistet : 0, d.x, d.dob[0] + d.dob[1] * 2, d.tt[0], d.tt[1], ...d.sum, ...d.tap]) };
  },
  mobil(k, L, pid, t) {
    const m = min(L, pid), h = L.d[L.hv], ut = { r: L.r, f: L.f, n: L.n, om: L.e ? runde(L.e - t) : 0, net: L.net[pid] || 0, hd: h && !h.fe && ['v', 't'].includes(L.f) ? [h.p[0] ?? 0, h.p[1] ?? 0, L.hei[pid] ?? -1, h.u || h.vant >= 0 || L.gitt ? 0 : 1, h.s[0].tr, h.s[1].tr] : 0 };
    if (!m) return { ...ut, mot: -1 }; const [d, j] = m, a = d.s[j], b = d.s[1 - j];
    return { ...ut, mot: d.p[1 - j] ?? 0, b: [a.b, b.b], tr: [a.tr, b.tr], d: a.d, v: d.v[j], aa: L.f === 'v' && !d.fe && !d.u && L.n < BYTTER ? 1 : 0, na: L.f === 'v' && d.u ? (d.nar - L.s > TID.fly ? 2 : 1) : 0, sum: d.sum[j], tap: d.tap[j], x: d.x, dob: [d.dob[j], d.dob[1 - j]], dk: L.f === 'i' && L.r && d.p[1 - j] !== null && t < L.e - TID.doblestopp ? 1 : 0,
      fe: d.fe > 2 ? 3 : d.fe ? (d.fe === j + 1 ? 1 : 2) : 0, fikk: d.fe === j + 1 ? d.fikk : -d.mistet, tk: L.f !== 't' ? 0 : L.gitt ? 3 : t < L.s + TID.laas ? 1 : 2, tt: [d.tt[j], d.tt[1 - j]] };
  },
  fasit(k, L) {
    // Går tiden ut midt i en duell, teller stillingen der og da.
    if (L.f !== 's') L.d.forEach((d, i) => { if (!d.fe && d.s[0].tr !== d.s[1].tr) avgjor(k, L, i, d.s[0].tr > d.s[1].tr ? 0 : 1, 1); });
    const gi = Object.fromEntries(k.pids.map(p => [p, L.net[p] || 0])), sum = p => L.flytt.reduce((s, [, til, n]) => s + (til === p ? n : 0), 0), storst = [...L.flytt].sort((a, b) => b[2] - a[2])[0];
    const rekke = k.pids.map(p => [p, gi[p], L.vant[p] || 0, sum(p), L.heiet[p] || 0]).sort((a, b) => b[1] - a[1] || b[2] - a[2]);
    return { gi, flytt: L.flytt, rekke, storst: storst || 0 };
  },
};
