import { ENKLE, LURE, AMMO, Verden, pakkUt, pakk, verdi, planTekst, lesPlan, land, HYLLE, pris, TYPER } from './fysikk.js';
// Roboten bygger en borg kloss for kloss. Den flinke bygger lurt og prøver skuddene i hodet først, den svake bygger en haug og bommer en del.
function haug(tilfeldig) { let l = []; for (let i = 0; i < 9; i++) { const t = HYLLE[tilfeldig(6)]; if (pris(l) + TYPER[t].pris > 100) continue; const q = land(l, [t, tilfeldig(28) - 14, 30, tilfeldig(2)]); if (q) l.push(q); } const kg = land(l, ['k', tilfeldig(13) - 6, 40, 0]); if (kg) l.push(kg); return l; }
function sikt(b, nr, forsok, tilfeldig) { let best = [.3, .8], v = -1; for (let i = 0; i < forsok; i++) { const a = (tilfeldig(900) - 80) / 1000, p = (560 + tilfeldig(441)) / 1000, w = new Verden(pakkUt(b), false).skyt(nr, a, p); for (let s = 0; s < 150 && w.steg(); s++); const d = 1 - verdi(b, pakk(w)).sum; if (d > v) { v = d; best = [a, p]; } } return best; }
export default {
  bot({ m, minne, t, flink, tilfeldig, pids }) {
    if (!m || !m.f) return; const ut = [];
    if (m.f === 'bygg') {
      if (!minne.plan) { minne.plan = flink > .55 ? LURE[tilfeldig(LURE.length)] : flink > .25 ? ENKLE[tilfeldig(ENKLE.length)] : haug(tilfeldig); minne.n = 0; minne.neste = 600 + tilfeldig(1500); minne.takt = 1300 + tilfeldig(900); }
      if (minne.n < minne.plan.length && t > minne.neste) { minne.n++; minne.neste = t + minne.takt; ut.push({ b: planTekst(minne.plan.slice(0, minne.n)) }); if (minne.n === minne.plan.length && flink > .6) minne.klar = t + 3000 + tilfeldig(5000); }
      if (minne.klar && t > minne.klar) { minne.klar = 0; ut.push({ klar: 1 }); } return ut;
    }
    if (m.f === 'sikt' && m.b && !m.sk) {
      if (minne.nr !== m.nr) { minne.nr = m.nr; minne.naar = 2500 + tilfeldig(6500); const u = () => (tilfeldig(2001) + tilfeldig(2001) - 2000) / 2000, f = 1.05 - flink, [a, p] = sikt(m.b, m.nr, Math.round((pids.length > 12 ? 2 : 6) * flink) + 1, tilfeldig); minne.mal = [Math.min(1.4, Math.max(-.3, a + u() * .22 * f)), Math.min(1, Math.max(.2, p + u() * .2 * f))]; }
      const [a, p] = minne.mal; if (m.ft > minne.naar) return [{ a, p, s: 1 }]; if (m.ft > minne.naar - 1600) { const q = (m.ft - minne.naar + 1600) / 1600; return [{ a: a * q, p: p * q }]; }
    }
    if (m.f === 'repr' && m.nr < 2 && m.rep && m.sum && !m.sum[2] && m.ft > 1800) return [{ r: 1 }];
  },
  stunder: [9000, 30000, 35600, 43000, 46500, 50500, 54200, 57000],
  sjekk({ S, gi, n, nr, ok, rom }) {
    const L = S.lek; ok(Object.values(gi).every(g => g >= 70), 'alle skal få minst 70'); if (nr !== 4) ok(S.fasit.rekke.length === n, 'alle skal være med i rekka'); ok(S.fasit.borg?.length >= 16, 'den beste borgen mangler');
    ok(L.nr === 2, `bare ${L.nr + 1} skudd ble skutt`); if (nr < 2) ok(L.ring.every((p, i) => L.sk[p]?.[3] === L.ring[(i + 1) % n]), 'alle skal skyte på den neste i ringen'); ok(JSON.stringify(S.lek).length < 6e4, 'tilstanden er for stor');
    for (const p of L.ring) if (L.plan[p]) { const q = lesPlan(L.plan[p]); ok(pris(q) <= 100 && q.length <= 15 && q.filter(x => x[0] === 'k').length === 1, 'ulovlig borg kom gjennom'); } if (nr < 2) ok(L.ring.some(p => L.skade[p] > .05), 'ingen gjorde skade'); if (nr === 2) ok(L.ring.every(p => L.b[p]), 'alle skal få en borg selv om de ikke bygde'); if (AMMO.length !== 3) ok(false, 'ammunisjon');
  },
};
