// Hvem av oss? Alle peker på den spørsmålet passer best på. Den som får flest pekere, får krona, og til slutt siste ord.
// Alt skjer i én omgang med egne deler (L.f):
//   pek   alle velger i hemmelighet (også seg selv), og kan satse på at de er skråsikre
//   avsl  mørkt, så én og én lysstripe, og krona som faller ned på vinneren
//   hevn  den med krona tar poeng fra én av dem som pekte, eller gir alle en klem
// Hemmelig til avsløringen: L.pek, L.sikker og prisen. TV-en får bare vite hvem som har pekt, aldri på hvem.
import { SPM } from './sporsmal.js';
export const P = { topp: 700, nest: 250, selv: 1000, selvFeil: -200, sikker: 1000, sikkerFeil: -300, med: 50, krone: 300, ran: 200, klem: 50, klemSelv: 100 };
export const T = { pek: 17000, minst: 5000, naade: 3000, mork: 2000, drama: 750, pust: 1800, velg: 3200, krone: 4200, hevn: 9000, etter: 3000 }; // ms
export const STOR = 14, FLEST = 4; // over 14 spillere vises bare toppen, og flere enn fire deler aldri krona
export const takt = n => Math.max(360, Math.min(900, 5600 / Math.max(1, n))); // ms mellom hver lysstripe
export const takt2 = maks => Math.max(230, Math.min(800, 4200 / Math.max(1, maks))); // ms mellom hvert tall som tikker opp når vi er mange
const avslTid = n => T.mork + (n > STOR ? 4400 : n * takt(n)) + T.drama + T.pust + T.velg + T.krone, REAK = ['ler', 'nei', 'hurra'];

const start = (k, L, f, t, varer) => { Object.assign(L, { f, fra: Math.round(t), til: Math.round(t + varer) }); k.hendelse({ t: 'del', f }); };
// Teller pekerne til dem som fortsatt er med, og finner toppen, andreplassen og hvem som får krona.
function tellOpp(k, L) {
  const her = k.pids, tell = {}, gyldig = her.filter(p => her.includes(L.pek[p])); for (const p of gyldig) tell[L.pek[p]] = (tell[L.pek[p]] || 0) + 1;
  const maks = Math.max(0, ...Object.values(tell)), topp = her.filter(p => maks && tell[p] === maks), under = Math.max(0, ...Object.values(tell).filter(x => x < maks));
  // Helt uenige (én peker på hver) eller for mange på topp: da velger krona én av dem selv. Ellers deler de som står likt.
  L.uenig = topp.length > 1 && (maks === 1 || topp.length > FLEST) ? 1 : 0; L.kand = L.uenig ? topp : [];
  L.topp = L.uenig ? [topp[k.tilfeldig(topp.length)]] : topp; L.nest = L.uenig ? topp.filter(p => p !== L.topp[0]) : her.filter(p => under && tell[p] === under); L.tell = tell;
  return gyldig;
}
// Rekkefølgen på lysstripene: i hver runde får de med færrest pekere sin først, så vinneren kommer bakfra. De skråsikre avsløres sist hos hver.
function avslor(k, L, t) {
  const gyldig = tellOpp(k, L), hos = {}; for (const p of k.stokk(gyldig).sort((a, b) => !!L.sikker[a] - !!L.sikker[b])) (hos[L.pek[p]] ||= []).push(p);
  const mal = k.stokk(Object.keys(hos)).sort((a, b) => hos[a].length - hos[b].length), maks = Math.max(0, ...mal.map(m => hos[m].length)), n = k.pids.length;
  let u = T.mork; L.rekke = []; L.best = [];
  if (n > STOR) { L.best = mal.reverse().slice(0, 5).map(m => [m, hos[m].length]); u += maks * takt2(maks); }
  else {
    const rekke = []; for (let i = 0; i < maks; i++) for (const m of mal) if (hos[m][i]) rekke.push([hos[m][i], m]);
    const nest = mal.length > 1 ? hos[mal.at(-2)].length : 0; let v = 0, avgjort = nest === maks ? rekke.length - 1 : -1; // stripa som avgjør, får en ekstra pause foran seg
    rekke.forEach(([, m], i) => { if (avgjort < 0 && m === mal.at(-1) && ++v > nest) avgjort = i; });
    rekke.forEach(([a, b], i) => { if (i === avgjort && i > 1) u += T.drama; L.rekke.push([a, b, L.sikker[a] ? 1 : 0, Math.round(u)]); u += takt(rekke.length); });
  }
  L.krone = Math.round(gyldig.length ? u + T.pust + (L.uenig ? T.velg : 0) : T.mork + 300); start(k, L, 'avsl', t, L.krone + (gyldig.length ? T.krone : 2600));
}
const tikket = (L, n, u) => Math.max(0, Math.min(n, Math.floor((u - T.mork) / takt2(L.best[0][1])))); // så langt har tallet til en på topp kommet når vi er mange
const pekte = (k, L, p) => k.pids.filter(q => q !== p && L.pek[q] === p); // de andre som pekte på p

export default {
  id: 'hvem', navn: 'Hvem av oss?', regel: 'Pek på den spørsmålet passer best på. Er du enig med flertallet, får du poeng. Den flest peker på, får krona!',
  tid: k => Math.ceil((T.pek + avslTid(k.pids.length) + T.hevn + T.etter) / 1000) + 3, fasitTid: 9, spenn: 0, antall: 3, minSpillere: 3, hz: 10, mobilHver: 2,
  start(k) { const b = k.antall < 2 ? k.tilfeldig(3) : k.q % 3; return { b, nr: k.trekk(SPM[b].length, 'b' + b, i => SPM[b][i][0]), f: 'pek', fra: 0, til: T.pek, pek: {}, sikker: {}, rekke: [], best: [], tell: {}, topp: [], nest: [], kand: [], uenig: 0, krone: 0, hevn: {}, vent: {} }; },
  apent: L => ({ s: SPM[L.b][L.nr][0], b: L.b }),
  inn(k, L, pid, v, t) {
    if (!v || typeof v !== 'object' || Array.isArray(v)) return;
    if (L.f === 'pek') {
      if (typeof v.pek === 'string' && k.pids.includes(v.pek)) { if (!L.pek[pid]) k.hendelse({ t: 'pekt', p: pid }); L.pek[pid] = v.pek; if (v.pek === pid) delete L.sikker[pid]; }
      if (v.sikker === 1 && L.pek[pid] && L.pek[pid] !== pid && !L.sikker[pid]) { L.sikker[pid] = 1; k.hendelse({ t: 'sikker' }); } // ikke hvem: det skal overraske
      if (v.sikker === 0) delete L.sikker[pid];
    }
    if (REAK.includes(v.reak) && L.f !== 'pek' && t > (L.vent[pid] || 0)) { L.vent[pid] = Math.round(t + 900); k.hendelse({ t: 'reak', p: pid, r: v.reak }); }
    if (L.f !== 'hevn') return;
    if (v.be === 1 && t > (L.vent[pid] || 0) && L.topp.includes(L.pek[pid]) && L.pek[pid] !== pid && !L.hevn[L.pek[pid]]) { L.vent[pid] = Math.round(t + 700); k.hendelse({ t: 'be', p: pid }); }
    if (typeof v.hevn === 'string' && L.topp.includes(pid) && !L.hevn[pid]) { const l = pekte(k, L, pid); if (l.length && (v.hevn === 'klem' || l.includes(v.hevn))) { L.hevn[pid] = v.hevn; k.hendelse({ t: 'hevn', p: pid, v: v.hevn }); } }
  },
  tikk(k, L, t) {
    const her = k.pids.filter(k.paa), u = t - L.fra, kort = ms => { L.til = Math.min(L.til, Math.round(t + ms)); };
    if (L.f === 'pek') { if (u > T.minst && her.length && her.every(p => L.pek[p])) kort(T.naade); if (t >= L.til) avslor(k, L, t); return false; }
    if (L.f === 'avsl') { if (t < L.til) return false; if (!L.topp.some(p => k.pids.includes(p) && pekte(k, L, p).length)) return true; start(k, L, 'hevn', t, T.hevn); return false; }
    const venter = L.topp.filter(p => k.pids.includes(p) && !L.hevn[p] && pekte(k, L, p).length);
    if (!venter.some(k.paa) || t >= L.til) for (const p of venter) { L.hevn[p] = 'klem'; k.hendelse({ t: 'hevn', p, v: 'klem' }); } // nøler man for lenge, blir det klem
    if (L.ferdig) return t >= L.ferdig; if (!venter.length || t >= L.til) L.ferdig = Math.round(t + T.etter); return false;
  },
  tv(k, L, t) {
    const u = t - L.fra, m = { f: L.f, ig: Math.max(0, Math.round((L.ferdig || L.til) - t)), tot: L.til - L.fra }, finnes = p => k.pids.includes(p);
    if (L.f === 'pek') return { ...m, klar: k.pids.filter(p => finnes(L.pek[p])), sikre: k.pids.filter(p => L.sikker[p]).length };
    const ferdig = L.f === 'hevn' || u >= L.krone; if (L.best.length) m.tall = L.best.filter(b => finnes(b[0])).map(([p, n]) => [p, ferdig ? n : tikket(L, n, u)]);
    m.pek = L.rekke.filter(r => ferdig || u >= r[3]).map(r => r.slice(0, 3)).filter(r => finnes(r[0]) && finnes(r[1]));
    const siste = L.rekke.length ? L.rekke.at(-1)[3] + 500 : L.best.length ? L.krone - T.pust - (L.uenig ? T.velg : 0) : 0;
    m.d = ferdig ? 'krone' : u < T.mork ? 'mork' : u < siste ? 'strek' : 'pust'; if (L.uenig && m.d === 'pust') m.kand = L.kand.filter(finnes);
    if (ferdig) Object.assign(m, { topp: L.topp.filter(finnes), pris: L.topp.length ? SPM[L.b][L.nr][1] : '', uenig: L.uenig });
    if (L.f === 'hevn') Object.assign(m, { valg: L.hevn, hos: Object.fromEntries(m.topp.map(p => [p, pekte(k, L, p).slice(0, 40)])) });
    return m;
  },
  mobil(k, L, pid, t) {
    const u = t - L.fra, m = { f: L.f, ig: Math.max(0, Math.round((L.ferdig || L.til) - t)), tot: L.til - L.fra, p: k.pids.includes(L.pek[pid]) ? L.pek[pid] : null, s: L.sikker[pid] ? 1 : 0 };
    if (L.f === 'pek') { m.n = k.pids.filter(p => L.pek[p]).length; return m; }
    const ferdig = L.f === 'hevn' || u >= L.krone, best = L.best.find(b => b[0] === pid);
    m.meg = L.best.length ? (ferdig ? L.tell[pid] || 0 : best ? tikket(L, best[1], u) : 0) : L.rekke.filter(r => r[1] === pid && (ferdig || u >= r[3])).length; // så mange peker på meg så langt
    m.ute = L.best.length ? 1 : L.rekke.some(r => r[0] === pid && (ferdig || u >= r[3])) ? 1 : 0; // er min egen stripe vist?
    if (!ferdig) return m;
    m.topp = L.topp.filter(p => k.pids.includes(p)); m.pris = L.topp.length ? SPM[L.b][L.nr][1] : ''; m.rett = L.topp.includes(m.p) ? 1 : L.nest.includes(m.p) ? 2 : 0;
    if (L.f === 'hevn') { m.valg = L.hevn; if (m.topp.includes(pid)) m.hos = pekte(k, L, pid).slice(0, 40); }
    return m;
  },
  fasit(k, L) {
    if (L.f === 'pek') tellOpp(k, L); // skulle fristen komme før tida, telles det som er pekt
    const her = k.pids, gi = {}, pek = {}; let sikre = [];
    for (const p of her) {
      const til = her.includes(L.pek[p]) ? L.pek[p] : null, topp = L.topp.includes(til), selv = til === p; if (til) pek[p] = til; if (L.sikker[p] && til) sikre.push(p);
      gi[p] = !til ? 0 : selv ? (topp ? P.selv : P.selvFeil) : L.sikker[p] ? (topp ? P.sikker : P.sikkerFeil) : topp ? P.topp : L.nest.includes(til) ? P.nest : P.med;
      if (L.topp.includes(p)) gi[p] += P.krone;
    }
    const hevn = {}; for (const p of L.topp) { const v = L.hevn[p], l = pekte(k, L, p); if (!her.includes(p) || !v) continue; if (v === 'klem') { hevn[p] = v; gi[p] += P.klemSelv; for (const q of l) gi[q] += P.klem; } else if (l.includes(v)) { hevn[p] = v; gi[p] += P.ran; gi[v] -= P.ran; } }
    for (const p of her) gi[p] = Math.min(1500, gi[p]); // taket for én omgang
    const flytt = Object.entries(hevn).filter(([, v]) => v !== 'klem').map(([p, v]) => [v, p, P.ran]); // så showet kan fortelle hvem som stjal fra hvem
    return { gi, flytt, topp: L.topp.filter(p => her.includes(p)), nest: L.nest.filter(p => her.includes(p)), tell: L.tell, pek, sikre, hevn, uenig: L.uenig, pris: L.topp.length ? SPM[L.b][L.nr][1] : '' };
  },
};
