// Gaven eller banken: alle spiller på samme store gave. Tolv verdier stokkes ved start. L.v[0] er innholdet i den store, L.v[1–11] i de små.
// L.v er hemmelig: tv(), mobil() og apent() viser bare verdiene til gavene i L.apne, og den store når den er åpnet.
import { VERDIER, BOLK, FAKTOR, SLINGRING, RAUS, MINST, TIPP, T, TAK } from './tall.js';
import { velgReplikk } from './replikker.js';

const snitt = l => l.reduce((a, b) => a + b, 0) / l.length, SMA = Array.from({ length: 11 }, (_, i) => i + 1);
export const igjen = L => [L.v[0], ...SMA.filter(i => !L.apne.includes(i)).map(i => L.v[i])]; // verdiene som ennå kan ligge i den store
export const regnTilbud = (rest, runde, rnd, raus) => Math.max(MINST, Math.round(snitt(rest) * FAKTOR[runde] * (raus ? RAUS : 1 - SLINGRING + 2 * SLINGRING * rnd()) / 10) * 10);
const lukkede = L => SMA.filter(i => !L.apne.includes(i));
const fase = (L, f, t, varer) => { L.f = f; L.fra = Math.round(t); L.til = Math.round(t + varer); };

// Hvor lenge vi kan vente nå. Det faste som gjenstår regnes fra, og litt til de neste, så leken aldri varer lenger enn TAK.
function ventetid(L, t, mest, minst) {
  const b = L.f === 'svar' ? L.b + 1 : L.b, gaver = 10 - L.apne.length, ringer = 4 - b, fast = gaver * ((L.treg ? 2200 : T.velgMin) + T.rull + T.apnet) + 2 * (T.stor - T.apnet) + ringer * (T.ring + 4500 + T.gikk) + 3000 + T.sluttrull + T.slutt; // sover folk, bruker hver gave minst 2,2 s
  return Math.max(minst, Math.min(mest, TAK - t - fast));
}
// Neste som får peke: rundgang blant dem som fortsatt er med, sistemann på tavla først
function nesteVelger(k, L) {
  L.valgt = null; L.nisse = 0; const med = L.ko.filter(p => L.inne.includes(p) && k.pids.includes(p)), her = med.filter(p => k.paa(p)), l = her.length ? her : [];
  if (!l.length) { L.velger = null; return; }
  const n = L.ko.length; for (let i = 0; i < n; i++) { const p = L.ko[(L.ki + i) % n]; if (l.includes(p)) { L.ki = (L.ki + i + 1) % n; L.velger = p; return; } }
}
function tilVelg(k, L, t) { if (!L.velger) nesteVelger(k, L); fase(L, 'velg', t, L.velger ? ventetid(L, t, L.treg > 1 ? 2600 : L.pf ? Math.max(3200, T.velg - (t - L.pf)) : T.velg, L.treg > 1 ? 1700 : 2200) : 900); }
function ring(k, L, t) {
  const rest = igjen(L), raus = L.raus === L.b, forrige = L.tb; L.fb = forrige; L.tb = regnTilbud(rest, L.b, k.rnd, raus); L.bud.push(L.tb); L.rt = raus ? 1 : 0;
  L.r = velgReplikk({ runde: L.b, raus, tilbud: L.tb, forrige: forrige || L.tb, rest, nyss: L.apne.slice(-BOLK[L.b]).map(i => L.v[i]), inne: L.inne.length, gikk: L.gikk.length }, L.sagt, k.tilfeldig); L.sagt.push(L.r); L.svar = {}; L.gikk = [];
  fase(L, 'ring', t, T.ring);
}
function gjorOpp(k, L, t) { // alle har valgt, eller tida er ute
  L.gikk = L.inne.filter(p => L.svar[p] === 'ta'); for (const p of L.gikk) L.ute[p] = [L.tb, L.b]; if (L.b === 3) L.bytt = L.inne.filter(p => L.svar[p] === 'bytt'); L.inne = L.inne.filter(p => !L.ute[p]);
  fase(L, 'svar', t, L.gikk.length || L.bytt.length ? T.gikk : T.svar); L.velger = null; if (L.b < 3 && L.inne.length) { nesteVelger(k, L); L.pf = t; }
}

export default {
  id: 'bank', navn: 'Gaven eller banken', regel: 'Ingen vet hva som er i den store gaven. Ta pengene banken byr, eller bli med videre!',
  tid: TAK / 1000 + 8, fasitTid: 10, spenn: 0, antall: 1, minSpillere: 2, hz: 10, mobilHver: 2, risiko: true, musikk: 'tenk',
  start(k) {
    const ko = k.stokk(k.pids).sort((a, b) => k.spiller(a).poeng - k.spiller(b).poeng);
    return { f: 'intro', fra: 0, til: T.intro, v: k.stokk(VERDIER), tom: k.tilfeldig(12), apne: [], nr: null, velger: null, valgt: null, vt: 0, pf: 0, ko, ki: 0, treg: 0, b: 0, n: BOLK[0], inne: [...k.pids], ute: {}, tipp: {}, bytt: [], gikk: [], svar: {}, tb: 0, fb: 0, bud: [], rt: 0, r: '', sagt: [], raus: k.tilfeldig(3) ? -1 : 1 + k.tilfeldig(2), sist: {}, h: 0, nisse: 0 };
  },
  apent: L => ({ tom: L.tom }),
  inn(k, L, pid, v, t) {
    if (!v || typeof v !== 'object') return; const med = L.inne.includes(pid);
    if (Number.isInteger(v.n)) { if (L.velger === pid && ['apnet', 'velg', 'svar'].includes(L.f) && L.valgt === null && v.n > 0 && v.n < 12 && !L.apne.includes(v.n)) { L.valgt = v.n; L.vt = Math.round(t); L.treg = 0; } return; }
    if (typeof v.s === 'string') { if (med && L.f === 'tilbud' && (v.s === 'ta' || v.s === 'bli' || (v.s === 'bytt' && L.b === 3))) { if (!L.svar[pid]) k.hendelse({ t: 'klar', p: pid }); L.svar[pid] = v.s; } return; }
    if (v.tipp !== undefined) { const l = igjen(L); if (L.ute[pid] && !l.includes(L.tipp[pid]?.[0]) && !['rest', 'sluttrull', 'slutt'].includes(L.f) && l.includes(v.tipp)) { L.tipp[pid] = [v.tipp, l.length * TIPP]; k.hendelse({ t: 'tipp', p: pid, v: v.tipp }); } return; }
    // Moro mens man venter: de som er med, rister på gaven. De på benken roper råd.
    if (t < (L.sist[pid] || 0) || L.h > 5) return; if (v.rist === 1 && med) { L.sist[pid] = Math.round(t + 260); L.h++; k.hendelse({ t: 'rist', p: pid }); }
    if (Number.isInteger(v.rop) && v.rop >= 0 && v.rop < 4 && !med && !['sluttrull', 'slutt'].includes(L.f)) { L.sist[pid] = Math.round(t + 900); L.h++; k.hendelse({ t: 'rop', p: pid, r: v.rop }); }
  },
  tikk(k, L, t) {
    L.h = 0; const for_ = L.inne.length; if (L.inne.some(p => !k.pids.includes(p))) L.inne = L.inne.filter(p => k.pids.includes(p)); if (L.velger && !k.pids.includes(L.velger)) { L.velger = null; if (L.f === 'velg') tilVelg(k, L, t); }
    const slutt = t >= L.til, u = t - L.fra;
    if (L.f === 'intro') { if (slutt) { L.pf = 0; tilVelg(k, L, t); } }
    else if (L.f === 'velg') {
      if (L.velger && !k.paa(L.velger) && u > 1200) L.til = Math.min(L.til, t); // den som pekte, mistet nettet
      if (!L.valgt && t >= L.til) { const l = lukkede(L); L.valgt = l[k.tilfeldig(l.length)]; L.vt = Math.round(t); if (L.velger) L.treg++; L.nisse = 1; } // tida gikk ut, så Nissen peker
      if (L.valgt && t - Math.max(L.vt, L.fra) >= T.velgMin) { L.nr = L.valgt; fase(L, 'rull', t, T.rull); } // alle skal rekke å se hvilken det ble
    } else if (L.f === 'rull') {
      if (slutt) { L.apne.push(L.nr); L.n--; const v = L.v[L.nr]; fase(L, 'apnet', t, v === 3000 || v === -500 ? T.stor : T.apnet); if (L.n > 0) { nesteVelger(k, L); L.pf = t; } else L.velger = null; }
    } else if (L.f === 'apnet') { if (slutt) { if (L.n > 0) tilVelg(k, L, t); else ring(k, L, t); } }
    else if (L.f === 'ring') { if (slutt) fase(L, 'tilbud', t, L.b === 3 ? ventetid(L, t, T.siste, 5000) : ventetid(L, t, T.tilbud, 4500)); }
    else if (L.f === 'tilbud') { const her = L.inne.filter(p => k.paa(p)); if (slutt || (u > T.tilbudMin && her.every(p => L.svar[p]))) gjorOpp(k, L, t); }
    else if (L.f === 'svar') { if (slutt) { if (!L.inne.length) fase(L, 'rest', t, T.rest + 500); else if (L.b === 3) fase(L, 'sluttrull', t, T.sluttrull); else { L.b++; L.n = BOLK[L.b]; tilVelg(k, L, t); } } }
    else if (L.f === 'rest') { if (slutt) { const l = lukkede(L); if (l.length > 1) { L.nr = l[k.tilfeldig(l.length)]; L.apne.push(L.nr); fase(L, 'rest', t, l.length > 2 ? T.rest : 700); } else fase(L, 'sluttrull', t, T.sluttrull - 500); } }
    else if (L.f === 'sluttrull') { if (slutt) fase(L, 'slutt', t, T.slutt); }
    else if (L.f === 'slutt') return slutt;
    if (for_ && !L.inne.length && ['velg', 'apnet'].includes(L.f)) fase(L, 'rest', t, T.rest); // alle som var med, har gått hjem
    return false;
  },
  tv(k, L, t) {
    const m = { f: L.f, u: Math.round(t - L.fra), D: L.til - L.fra, b: L.b, n: L.n, a: L.apne.map(i => [i, L.v[i]]), i: L.inne, o: Object.entries(L.ute).map(([p, [s, b]]) => [p, s, b]) };
    if (['velg', 'rull', 'apnet', 'svar'].includes(L.f)) { m.p = L.velger; m.nr = L.f === 'velg' ? null : L.nr; if (L.f === 'velg' && L.valgt) m.pek = L.valgt; if (L.nisse) m.ni = 1; }
    if (['ring', 'tilbud', 'svar'].includes(L.f)) { m.tb = L.tb; m.fb = L.fb; m.r = L.r; m.rs = L.rt; } if (L.f === 'tilbud') m.k = Object.keys(L.svar).filter(p => L.inne.includes(p));
    if (L.f === 'svar') m.g = L.gikk; if (['svar', 'sluttrull', 'slutt'].includes(L.f) && L.b === 3) m.y = L.bytt; if (L.f === 'rest') m.nr = L.nr;
    if (L.f === 'slutt') { m.s = [L.v[0], L.v[lukkede(L)[0]]]; m.v = Object.keys(L.tipp).filter(p => L.tipp[p][0] === L.v[0]).map(p => [p, L.tipp[p][1]]); } return m;
  },
  mobil(k, L, pid, t) {
    const med = L.inne.includes(pid), ute = L.ute[pid], m = { f: L.f, u: Math.round(t - L.fra), ig: Math.max(0, Math.round(L.til - t)), D: L.til - L.fra, b: L.b, n: L.n, a: L.apne, r: igjen(L).sort((a, b) => a - b), med: med ? 1 : 0, ant: L.inne.length };
    if (ute) { m.tok = ute[0]; if (L.tipp[pid]) m.ti = L.tipp[pid]; } if (L.apne.length && ['apnet', 'rest'].includes(L.f)) m.x = [L.nr, L.v[L.nr]];
    if (L.velger && ['velg', 'apnet', 'svar'].includes(L.f)) { m.p = L.velger; if (L.velger === pid) { m.din = 1; m.valgt = L.valgt; if (L.nisse) m.ni = 1; m.pig = L.f === 'velg' ? m.ig : T.velg; } }
    if (['ring', 'tilbud', 'svar'].includes(L.f)) { m.tb = L.tb; m.fb = L.fb; m.sv = L.svar[pid] || null; } if (L.b === 3 && !['velg', 'rull', 'apnet'].includes(L.f)) { m.sm = lukkede(L)[0]; if (L.bytt.includes(pid)) m.by = 1; }
    if (L.f === 'slutt') m.s = [L.v[0], L.v[lukkede(L)[0]]]; return m;
  },
  fasit(k, L) {
    const l = lukkede(L), liten = L.apne.length === 10 ? L.v[l[0]] : null, gi = {}; for (const p of k.pids) gi[p] = L.ute[p] ? L.ute[p][0] + (L.tipp[p]?.[0] === L.v[0] ? L.tipp[p][1] : 0) : L.bytt.includes(p) && liten !== null ? liten : L.v[0];
    return { gi, stor: L.v[0], liten, nr: l[0] ?? null, ute: Object.fromEntries(Object.entries(L.ute).filter(([p]) => k.pids.includes(p))), bytt: L.bytt.filter(p => k.pids.includes(p)), ble: L.inne.filter(p => k.pids.includes(p) && !L.bytt.includes(p)), a: L.apne.map(i => [i, L.v[i]]), bud: L.bud, tipp: Object.fromEntries(Object.entries(L.tipp).filter(([p]) => k.pids.includes(p))) };
  },
};
