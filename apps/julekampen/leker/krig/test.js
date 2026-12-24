import { RUNDER, eiere, tallene, antallLand, naboer } from './kart.js';
import { avgjor, lagBrett, mulige, R } from './regler.js';
import { robotordre, TYPER } from './robot.js';

// Reglene, prøvd én og én på et lite kart: sju ruter der spiller 0 har midten og 1, 2 har hver sin side. Kjøres én gang fra sjekk()
let provd = false;
function regler(ok) {
  const hex = [[0, 0], [1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]], lag = (e, s, ekstra = {}) => ({ hex, e, s, sk: [], bo: [0, 1, 2].map(p => e.indexOf(p)), skip: [0, 0, 0], ...ekstra }), rnd = x => () => x, er = (navn, a, b) => ok(JSON.stringify(a) === JSON.stringify(b), `regel «${navn}»: fikk ${JSON.stringify(a)}, skulle vært ${JSON.stringify(b)}`), S = { siste: true };
  const K = lag([0, 1, 1, -1, 2, 2, 2], [5, 3, 3, 1, 3, 3, 2]); er('en blir hjemme fra hver rute', mulige(K, 1).find(m => m.h === 0).n, 4);
  let r = avgjor(K, [null, { k: 'angrip', h: 3 }, null], rnd(.9), S); er('tomt land blir tatt', r.K.e[3], 1); r = avgjor(K, [null, { k: 'angrip', h: 0 }, null], rnd(.9), S); er('forsvareren vinner når angriperen er svakest', [r.K.e[0], r.slag[0].w], [0, -1]);
  r = avgjor(lag([0, 1, 1, -1, 2, 2, 2], [4, 3, 3, 1, 3, 3, 2]), [null, { k: 'angrip', h: 0 }, null], rnd(.9), S); er('likt går til forsvareren', r.K.e[0], 0);
  r = avgjor(K, [{ k: 'fred', p: 1 }, { k: 'fred', p: 0 }, null], rnd(.9), S); er('fred gir tre soldater og pepperkake', [r.K.s[0], r.K.s[1], r.po[0], r.po[1]], [8, 6, R.kake, R.kake]);
  r = avgjor(K, [{ k: 'fred', p: 1 }, { k: 'angrip', h: 0 }, null], rnd(.9), S); er('svik teller dobbelt og stjeler', [r.K.e[0], r.po[0], r.po[1], r.slag[0].av[0][1]], [1, -R.stjel, R.stjel, 8]); er('den som mister alt, blir pirat', [r.K.bo[0], r.K.skip[0]], [-1, R.mannskap]);
  r = avgjor(K, [{ k: 'mur', h: 0 }, { k: 'angrip', h: 0 }, { k: 'angrip', h: 0 }], rnd(.9), S); er('muren holder', [r.K.e[0], r.po[0]], [0, R.holdt]); r = avgjor(K, [null, { k: 'angrip', h: 0 }, { k: 'angrip', h: 0 }], rnd(.9), S); er('to er sterkere sammen', [r.slag[0].w >= 0, r.K.e[0] === r.slag[0].w], [true, true]);
  r = avgjor(K, [null, { k: 'angrip', h: 0, storm: 1 }, null], rnd(.1), S); er('stormen gir trippel styrke', [r.K.e[0], r.slag[0].av[0][1]], [1, 12]); r = avgjor(K, [null, { k: 'angrip', h: 0, storm: 1 }, null], rnd(.9), S); er('stormen smelter', [r.K.e[0], r.K.s[1], r.K.s[2]], [0, 1, 1]);
  r = avgjor(lag([1, 1, 1, -1, 2, 2, 2], [5, 3, 3, 1, 3, 3, 2], { bo: [-1, 1, 4], skip: [6, 0, 0] }), [{ k: 'angrip', h: 3 }, null, null], rnd(.9), S); er('piraten går i land', [r.K.e[3], r.K.bo[0], r.K.skip[0]], [0, 3, 0]); r = avgjor(lag([0, 1, 1, -1, 2, 2, 2], [5, 3, 3, 1, 3, 3, 2], { sk: [3] }), [null, { k: 'angrip', h: 3 }, null], rnd(.9), S); er('skatten', [r.po[1], r.K.sk.length], [R.skatt, 0]);
  for (const n of [2, 3, 5, 8, 12, 14, 17, 22, 26, 40]) { const b = lagBrett(n, Math.random), l = antallLand(b.e, n), nb = naboer(b.hex); ok(b.hex.length >= 19 && b.hex.length <= 61, `brettet har ${b.hex.length} ruter`); ok(Math.max(...l) - Math.min(...l) <= (n > 12 ? 1 : 0), `urettferdig start med ${n}: ${l}`); ok(b.e.every((p, h) => p < 0 || l[p] < 2 || nb[h].some(j => b.e[j] === p)), `delt start med ${n}`); ok(b.sk.length > 0, 'ingen skatter'); }
}
export default {
  bot({ pid, i, m, info, minne, t, flink, tilfeldig }) {
    if (!m || m.i === undefined) return; const rnd = () => tilfeldig(1e6) / 1e6; if (m.f === 'slag') { for (const [, hva, hvem] of m.ny || []) if (hva === 'fred' && minne.f !== m.r) { minne.f = m.r; (minne.venner ||= {})[hvem] = (minne.venner[hvem] || 0) + 1; } return; }
    if (m.f !== 'ordre') return; if (minne.r !== m.r) { minne.r = m.r; minne.ferdig = 0; minne.naar = t + 1300 + rnd() * 5200 + (i % 9) * 160; } if (minne.ferdig || t < minne.naar) return; minne.ferdig = 1;
    const K = { hex: info.hex, e: eiere(m.e), s: tallene(m.s), sk: m.sk, bo: m.bo, skip: m.bo.map(() => 0) }; for (const [p, x] of m.sp) K.skip[p] = x; const o = robotordre(K, m.i, TYPER[i % 3], { flink, minne, rnd, r: m.r, storm: !m.sb }); return [{ ...o, storm: o.storm ? 1 : 0 }];
  },
  stunder: [5500, 11000, 17000, 19500, 22000, 24500, 36000, 39000, 42000, 63000],
  sjekk({ rom, S, gi, n, nr, ok }) {
    if (!provd) { provd = true; regler(ok); } const L = S.lek; if (!L) return; const land = antallLand(L.K.e, L.pl.length);
    ok(Object.values(gi).every(g => g >= 50), 'alle skal få minst 50'); ok(L.K.s.every(x => x >= 1 && x <= 9), 'antall soldater er feil: ' + L.K.s.join('')); ok(L.K.bo.every((h, p) => h < 0 ? !land[p] : L.K.e[h] === p), 'et slott står på feil land'); if (nr < 3) ok(L.r === RUNDER - 1, 'det skal være fem runder'); if (nr === 2) ok(L.K.e.join() === L.foer.e.join(), 'kartet skal stå stille når ingen gjør noe');
    ok(!/"ord"|"nytt"/.test(JSON.stringify(rom.sisteTv || {})), 'TV-en får se ordrene');
  },
};
