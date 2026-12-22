// Nissens premier: tre gaver åpnes rett før siste spørsmål. Vinnerne bestemmes ved start, men ligger hemmelig i L.premier til gaven åpnes.
// L.apnet er antall åpnede gaver. tv() og mobil() leser bare de åpnede, og navnet på premien det trommes for.
import { KAT, T, DEL } from './kat.js';
const PST = [.06, .07, .08], naar = i => T.intro + i * DEL, SLUTT = T.intro + 3 * DEL + T.slutt;

// Alle premier med en verdig vinner: { k, p, v, vekt }. Står flere likt, vinner den med færrest poeng, og premien blir mindre aktuell.
export function kandidater(pids, poeng, stat) {
  const rang = [...pids].sort((a, b) => poeng[b] - poeng[a]), n = rang.length, ut = [];
  for (const [k, f] of [['kjeltring', 'stj'], ['pech', 'tapt'], ['lyn', 'rask'], ['bok', 'rett']]) {
    const v = Math.max(...pids.map(p => stat[p][f] || 0)), l = rang.filter(p => stat[p][f] === v); if (v > 0) ut.push({ k, p: l.at(-1), v, vekt: 3 - .7 * Math.min(3, l.length - 1) });
  }
  const ulik = poeng[rang[0]] !== poeng[rang.at(-1)];
  ut.push({ k: 'bunn', p: rang.at(-1), v: 0, vekt: ulik ? 2.8 : .1 }, { k: 'nesten', p: rang[1], v: 0, vekt: ulik ? 1 : .1 }, { k: 'flaks', p: null, v: 0, vekt: .6 }); if (n >= 5) ut.push({ k: 'midt', p: rang[Math.floor(n / 2)], v: 0, vekt: ulik ? 1 : .1 });
  return { rang, ut };
}
// De tre premiene med høyest samlet vekt og tre forskjellige vinnere. Lederen trenger ikke hjelp, så der trekkes det litt.
export function velg(pids, poeng, stat, rnd) {
  const { rang, ut } = kandidater(pids, poeng, stat), n = ut.length; let best = null, topp = -1e9;
  for (const u of ut) u.vekt += rnd() * 1.2 - (u.p === rang[0] ? 1.6 : 0);
  for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) for (let c = b + 1; c < n; c++) {
    const l = [ut[a], ut[b], ut[c]], p = l.map(x => x.p).filter(Boolean); if (new Set(p).size !== p.length) continue; const v = l.reduce((s, x) => s + x.vekt, 0); if (v > topp) { topp = v; best = l; }
  }
  const tatt = best.map(x => x.p), fri = rang.filter(p => !tatt.includes(p)); for (const x of best) x.p ??= fri[Math.floor(rnd() * fri.length)];
  // Den som ligger lavest, får den siste og største gaven.
  return best.sort((a, b) => rang.indexOf(a.p) - rang.indexOf(b.p)).map((x, i) => ({ k: x.k, p: x.p, v: x.v, s: Math.max(300, Math.round(poeng[rang[0]] * PST[i] / 10) * 10) }));
}
const alt = k => [k.pids, Object.fromEntries(k.pids.map(p => [p, k.spiller(p).poeng])), Object.fromEntries(k.pids.map(p => [p, k.stat(p)]))];
function apne(k, L) { // har vinneren gått, trekker nissen en ny
  const x = L.premier[L.apnet]; if (!k.pids.includes(x.p)) { const fri = k.stokk(k.pids.filter(p => !L.premier.some(q => q.p === p))); x.k = 'flaks'; x.v = 0; x.p = fri[0] || null; } L.apnet++;
}
const del = t => { const i = Math.min(2, Math.floor((t - T.intro) / DEL)); return t < T.intro ? ['intro', -1, t] : t >= naar(3) ? ['slutt', 2, t - naar(3)] : [t - naar(i) < T.virvel ? 'virvel' : 'vis', i, t - naar(i)]; };

export default {
  id: 'premier', navn: 'Nissens premier', regel: 'Nissen har tre hemmelige premier. Hvem får dem, og for hva? Følg med på TV-en og klapp!',
  tid: SLUTT / 1000 + 1, fasitTid: 5, spenn: 0, antall: 1, minSpillere: 3, hz: 10, mobilHver: 2, flytter: true, skjult: true,
  start: k => ({ premier: velg(...alt(k), k.rnd), apnet: 0, klapp: {} }),
  apent: () => ({}),
  inn(k, L, pid, v, t) { if (v && v.klapp === 1 && t > (L.klapp[pid] || 0)) { L.klapp[pid] = Math.round(t + 700); k.hendelse({ t: 'klapp', p: pid }); } },
  tikk(k, L, t) { while (L.apnet < 3 && t >= naar(L.apnet) + T.virvel) apne(k, L); return t >= SLUTT; },
  tv(k, L, t) {
    const [f, i, u] = del(t); return { f, i, u: Math.round(u), k: f === 'virvel' ? L.premier[i].k : null, a: L.premier.slice(0, L.apnet) };
  },
  mobil(k, L, pid, t) {
    const [f, i] = del(t), mi = L.premier.slice(0, L.apnet).findIndex(x => x.p === pid), a = L.premier[L.apnet - 1]; return { f, i, k: f === 'virvel' ? L.premier[i].k : f === 'vis' && a ? a.k : null, p: f === 'vis' && a ? a.p : null, mi: mi < 0 ? null : { i: mi, ...L.premier[mi] } };
  },
  fasit(k, L) { while (L.apnet < 3) apne(k, L); const gi = Object.fromEntries(k.pids.map(p => [p, 0])); for (const x of L.premier) if (x.p in gi) gi[x.p] += x.s; return { gi, premier: L.premier }; },
};
