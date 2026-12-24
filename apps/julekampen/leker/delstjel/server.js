// Del eller stjel. To omganger i samme spor: parene møtes ved hver sin kiste, snakker sammen, velger i smug, og så åpnes kistene.
// Valgene ligger i L.valg og går bare til den som valgte. TV-en og motparten får et valg først når skiltet er snudd (se vist).
import { BOBLER, lofte, rykte } from './bobler.js';
import { oppsett, SNU } from './plan.js';
export const KULL = 'kull', POTT = [800, 1600];
export const T = { par: [3600, 4400], valg: 16000, haste: 1300, avs: 13800, lengst: 5200, slutt: 700, boble: 3400, prat: 900, kast: 280 };

// Hvem får hva: d er del, s er stjel.
export const oppgjor = (pott, a, b) => a === 's' ? (b === 's' ? [0, 0] : [pott, 0]) : b === 's' ? [0, pott] : [pott / 2, pott / 2];

// Parene. Første omgang er ren trekning. I andre møter øverste halvdel av poengtavla den nederste, ytterst mot ytterst, så lederen får den som trenger pengene mest.
// Ingen møter samme person eller Kullnissen to ganger når det går an å unngå. Paret til lederen kommer sist, så det avgjøres sist.
export function lagPar(pids, { poeng, paa = () => true, forrige = null, stokk }) {
  const sist = {}, ut = []; for (const [a, b] of forrige || []) { sist[a] = b; sist[b] = a; }
  let l = stokk(pids); const leder = [...l].sort((a, b) => poeng(b) - poeng(a))[0];
  const borte = l.filter(p => !paa(p)); while (borte.length > 1) ut.push(borte.splice(0, 2)); // de som har mistet nettet, møter hverandre
  l = l.filter(p => !ut.flat().includes(p)); if (forrige) l.sort((a, b) => poeng(b) - poeng(a));
  if (l.length % 2) {
    const midt = (l.length - 1) / 2, plass = Object.fromEntries(l.map((p, i) => [p, Math.abs(i - midt)])), alene = [...l].sort((a, b) => paa(a) - paa(b) || (sist[a] === KULL) - (sist[b] === KULL) || plass[a] - plass[b])[0];
    ut.push([alene, KULL]); l = l.filter(p => p !== alene);
  }
  const m = l.length / 2, over = l.slice(0, m), under = l.slice(m).reverse();
  for (let i = 0; i < m; i++) if (sist[over[i]] === under[i]) for (let d = 1; d < m; d++) { const j = [i + d, i - d].find(j => j >= 0 && j < m && sist[over[j]] !== under[i]); if (j !== undefined) { [under[i], under[j]] = [under[j], under[i]]; break; } }
  over.forEach((a, i) => ut.push(stokk([a, under[i]])));
  return stokk(ut).sort((a, b) => a.includes(leder) - b.includes(leder));
}

const sete = (L, p) => { for (let i = 0; i < L.par.length; i++) { const j = L.par[i].indexOf(p); if (j >= 0) return [i, j]; } return null; };
const laast = (L, p, t) => p === KULL ? L.kull.laas <= t - L.t0 : !!L.laas[p], tomt = ([a, b]) => a === KULL && b === KULL;
const fase = (L, f, t, varer) => { L.f = f; L.t0 = t; L.til = t + varer; };
const nr = type => BOBLER.map((b, i) => b[1] === type ? i : -1).filter(i => i >= 0);

function omgang(k, L, t) {
  L.par = lagPar(k.pids, { poeng: p => (k.spiller(p)?.poeng || 0) + (L.sum[p] || 0), paa: p => k.paa(p), forrige: L.o ? L.par : null, stokk: k.stokk });
  Object.assign(L, { valg: {}, laas: {}, sagt: {}, lovet: {}, res: L.par.map(() => null), akt: [], D: 0, kull: { laas: 3000 + k.tilfeldig(8000), si: [900 + k.tilfeldig(3500), 6000 + k.tilfeldig(6000)] } });
  for (const p of k.pids) { const f = L.ord[p] || [], ny = type => k.stokk(nr(type).filter(i => !f.includes(i)))[0], n = ny('n'); L.ord[p] = [L.o ? ny('l') : 0, ny('t'), ny('m'), n]; }
  fase(L, 'par', t, T.par[L.o]);
}
function avslor(L, t) { L.akt = oppsett(L.par.length).akter.map(a => a.filter(n => !tomt(L.par[n]))).filter(a => a.length); L.D = Math.min(T.lengst, Math.floor(T.avs / Math.max(1, L.akt.length))); fase(L, 'avs', t, L.D * L.akt.length); }
// Gjør opp én kiste. Kullnissen bestemmer seg først nå, så ingen kan vite det på forhånd. Den som deler, snur skiltet først: da er alt åpent til det siste.
function gjorOpp(k, L, n) {
  if (L.res[n]) return; const par = L.par[n], v = par.map(p => p === KULL ? (k.tilfeldig(2) ? 's' : 'd') : L.valg[p] || 'd'), g = oppgjor(POTT[L.o], ...v);
  L.res[n] = { v: v.join(''), g, f: v[0] === v[1] ? k.tilfeldig(2) : v[0] === 'd' ? 0 : 1, b: par.map((p, j) => +(v[j] === 's' && !!L.lovet[p])) };
  if (v[0] === 's' && v[1] === 's') L.kulltok += POTT[L.o];
  par.forEach((p, j) => { if (p === KULL) return; L.sum[p] = (L.sum[p] || 0) + g[j]; (L.hist[p] ||= []).push([par[1 - j], v[j], v[1 - j], g[j]]); if (!L.o) L.ry[p] = [rykte(v[j], v[1 - j], L.lovet[p]), par[1 - j]]; });
}
// Hva som er vist fram av rom n akkurat nå: to tegn, d, s eller _ (skiltet er ikke snudd).
function vist(L, n, t) {
  const r = L.res[n], a = L.akt.findIndex(x => x.includes(n)); if (!r || a < 0) return '__'; const u = (t - L.t0) / L.D - a;
  return L.f !== 'avs' || u >= SNU[1] ? r.v : u < SNU[0] ? '__' : r.f ? '_' + r.v[1] : r.v[0] + '_';
}
const bobler = (L, t) => Object.entries(L.sagt).filter(([, s]) => t - s[2] < T.boble);
// Har noen gått, tar Kullnissen over plassen, så motparten fortsatt har noen å spille mot.
function vikar(k, L) { const her = new Set(k.pids); L.par.forEach((par, n) => par.forEach((p, j) => { if (p === KULL || her.has(p) || L.res[n]) return; par[j] = KULL; delete L.laas[p]; delete L.valg[p]; delete L.sagt[p]; k.apentEndret(); })); }
const akten = (L, t) => L.f === 'slutt' ? L.akt.length - 1 : Math.min(L.akt.length - 1, Math.floor((t - L.t0) / L.D));

export default {
  id: 'delstjel', navn: 'Del eller stjel', regel: 'To møtes ved en gullkiste. Begge deler: halvparten hver. Én stjeler: tyven tar alt. Begge: ingen får noe!',
  tid: 70, fasitTid: 8, spenn: 0, antall: 1, minSpillere: 2, hz: 10, mobilHver: 2, risiko: true,
  start(k) { const L = { o: 0, sum: {}, ry: {}, hist: {}, ord: {}, kastet: {}, nr: 0, kulltok: 0, par: [] }; omgang(k, L, 0); return L; },
  apent: L => ({ o: L.o, pott: POTT[L.o], par: L.par, ry: L.o ? L.ry : {} }),
  inn(k, L, pid, v, t) {
    if (!v || typeof v !== 'object') return; const s = sete(L, pid); if (!s) return; const mot = L.par[s[0]][1 - s[1]];
    if (L.f === 'valg') {
      if (Number.isInteger(v.b) && v.b >= 0 && v.b < 4) { const f = L.sagt[pid]; if (f && t - f[2] < T.prat) return; const i = L.ord[pid]?.[v.b]; if (i === undefined) return; L.sagt[pid] = [i, ++L.nr, Math.round(t)]; if (lofte(i)) L.lovet[pid] = 1; return; }
      if (L.laas[pid] && laast(L, mot, t)) return; // begge har låst: nå er det gjort
      if (v.v === 'd' || v.v === 's') { L.valg[pid] = v.v; delete L.laas[pid]; } if (v.l === 1 && L.valg[pid]) L.laas[pid] = 1; else if (v.l === 0) delete L.laas[pid];
    } else if (L.f === 'avs' && v.k === 1 && !(L.kastet[pid] > t)) { // de som ser på, kaster snøball på tyven eller hjerter på dem som delte
      const a = L.akt[akten(L, t)] || [], mal = a.filter(n => !vist(L, n, t).includes('_') && !L.par[n].includes(pid)); if (!mal.length) return; L.kastet[pid] = Math.round(t + T.kast);
      const seter = mal.flatMap(n => [0, 1].map(j => [n, j, L.res[n].v[j]])), tyver = seter.filter(x => x[2] === 's'), [n, j, w] = k.stokk(tyver.length ? tyver : seter)[0]; k.hendelse({ t: 'kast', p: pid, s: n * 2 + j, h: +(w === 'd') });
    }
  },
  tikk(k, L, t) {
    vikar(k, L); if (!L.par.some(p => !tomt(p))) return true;
    if (L.f === 'valg') {
      const u = t - L.t0; if (L.kull.si.length && u >= L.kull.si[0] && L.par.flat().includes(KULL)) { L.kull.si.shift(); L.sagt[KULL] = [k.stokk(nr('k'))[0], ++L.nr, Math.round(t)]; }
      const folk = L.par.flat().filter(p => p !== KULL && k.paa(p)); if (folk.length && folk.every(p => L.laas[p]) && L.til - t > T.haste) { L.kull.laas = Math.min(L.kull.laas, u); L.til = t + T.haste; }
    }
    if (L.f === 'avs') { const a = akten(L, t); for (let i = 0; i <= a; i++) if (i < a || (t - L.t0) / L.D - i >= SNU[0]) L.akt[i].forEach(n => gjorOpp(k, L, n)); }
    if (t < L.til) return false;
    if (L.f === 'par') fase(L, 'valg', t, T.valg); else if (L.f === 'valg') avslor(L, t); else if (L.f === 'avs') { L.akt.flat().forEach(n => gjorOpp(k, L, n)); if (L.o) fase(L, 'slutt', t, T.slutt); else { L.o = 1; omgang(k, L, t); k.apentEndret(); } } else return true;
    return false;
  },
  tv(k, L, t) {
    const u = Math.round(t - L.t0), m = { f: L.f, o: L.o, u, v: Math.round(L.til - L.t0) };
    if (L.f === 'valg') { m.l = L.par.flat().map(p => +laast(L, p, t)).join(''); m.b = bobler(L, t).map(([p, s]) => { const x = sete(L, p); return x && [x[0] * 2 + x[1], s[0], s[1]]; }).filter(Boolean); }
    if (L.f === 'avs' || L.f === 'slutt') { m.a = akten(L, t); m.D = L.D; m.ua = L.f === 'slutt' ? L.D : Math.round(t - L.t0 - m.a * L.D); m.akt = L.akt; m.r = L.par.map((_, n) => vist(L, n, t)); m.br = L.par.flatMap((_, n) => [0, 1].filter(j => m.r[n][j] === 's' && L.res[n].b[j]).map(j => n * 2 + j)); }
    return m;
  },
  mobil(k, L, pid, t) {
    const s = sete(L, pid), m = { f: L.f, o: L.o, ig: Math.max(0, Math.round(L.til - t)), sum: L.sum[pid] || 0 }; if (!s) return m; const [n, j] = s, mot = L.par[n][1 - j];
    Object.assign(m, { mot, valg: L.valg[pid] || '', laas: [+!!L.laas[pid], +laast(L, mot, t)] });
    if (L.f === 'par' || L.f === 'valg') { m.ord = L.ord[pid]; const s = L.sagt[mot], e = L.sagt[pid]; if (s && t - s[2] < T.boble) m.b = [s[0], s[1]]; if (e && t - e[2] < T.boble) m.eb = [e[0], e[1]]; }
    if (L.f === 'avs' || L.f === 'slutt') {
      const a = akten(L, t), v = vist(L, n, t); m.foran = L.akt.findIndex(x => x.includes(n)) - a; m.v = v[j] + v[1 - j]; if (!v.includes('_')) m.g = L.res[n].g[j];
      if (L.f === 'slutt') return m; const nu = (L.akt[a] || []).filter(x => x !== n), w = nu.map(x => vist(L, x, t)).filter(x => !x.includes('_')).join(''); m.na = nu.length ? nu.map(x => L.par[x]) : null; if (w) m.kast = w.includes('s') ? 's' : 'h';
    }
    return m;
  },
  fasit(k, L) {
    if (L.f === 'valg' || L.f === 'avs') L.par.forEach((p, n) => { if (!tomt(p)) gjorOpp(k, L, n); });
    return { gi: Object.fromEntries(k.pids.map(p => [p, L.sum[p] || 0])), u: L.hist, kulltok: L.kulltok };
  },
};
