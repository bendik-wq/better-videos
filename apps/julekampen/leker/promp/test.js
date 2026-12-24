// Robotene: de flinke velger maten med høyest tall og følger stripa mykt. De urolige rykker i ventilen, og noen klarer aldri å slutte å fôre.
import { MAT, FULL, DUETT, stripa, poeng } from './regler.js';
let feilen = '';
export default {
  bot({ pid, i, m, h, minne: M, t, flink, tilfeldig: ri, pids }) {
    if (!m) return; const ut = [];
    if (m.f === 'adopt') { M.naar ??= 700 + ri(4500); return !m.d && t > M.naar ? [{ dyr: (i * 3 + ri(2)) % 8 }] : []; }
    if (m.f === 'for') {
      M.nr ??= m.nr; M.neste ??= t + 500 + ri(900); if (t < M.neste) return []; M.neste = t + 300 + (1 - flink) * 620 + ri(160);
      M.tak ??= flink > .8 ? 2 : flink > .5 ? 1 + ri(3) : 3 + ri(4); if (m.g >= FULL && m.over >= M.tak) return [];
      const best = m.v.indexOf(Math.max(...m.v)), v = m.gu >= 0 && ri(100) < 40 + flink * 60 ? m.gu : ri(100) < 25 + flink * 75 ? best : ri(MAT.length); return [{ m: v, nr: ++M.nr }];
    }
    if (m.f === 'klar') { if (m.ft > 1500 + (1 - flink) * 2000) { M.o ??= .3; M.o += (stripa(m.fro, 0) - M.o) * .2; return [{ o: Math.round(M.o * 1000) / 1000 }]; } return []; }
    if (m.f === 'promp' && !m.tom) {
      M.o ??= .2; M.sving = (M.sving || 0) * .93 + (ri(200) / 100 - 1) * (1 - flink) * .075; const mal = Math.max(0, Math.min(1, stripa(m.fro, m.ft - 200) + M.sving + (flink < .4 ? .2 : 0))); M.o += (mal - M.o) * (.18 + flink * .25); if (ri(1000) < (1 - flink) * 14) M.o = ri(100) / 100;
      ut.push({ o: Math.round(M.o * 1000) / 1000 }); M.sky ??= 5000 + ri(14000); if (m.sk && m.ft > M.sky && m.riv?.length) { const l = m.riv.filter(r => !r[2]); M.sky = m.ft + 2500 + ri(6000); if (l.length) ut.push({ p: l[ri(Math.min(2, l.length))][0] }); } return ut;
    }
  },
  stunder: [2500, 12000, 22000, 27000, 31000, 36000, 42000, 48000, 53000],
  sjekk({ rom, S, gi, n, nr, ok }) {
    const F = S.fasit, L = S.lek; ok(F.rekke.length === S.lekMed.filter(p => S.spillere[p]).length, 'noen mangler i fasiten'); ok(F.rekke.every((r, i, a) => !i || a[i - 1][1] >= r[1]), 'rekkefølgen er feil'); ok(L.f === 'slutt', 'kom aldri til slutten: ' + L.f);
    ok(Object.values(L.p).every(q => q.g >= 0 && q.s >= 0 && q.s < 2.2 && Object.values(q).flat().every(Number.isFinite)), 'umulige tall i lufta'); ok(Object.values(L.m).every(m => m.g >= 0 && m.g <= 2.1 * FULL), 'umulig mage');
    ok(Object.values(L.m).every(m => m.n <= 17 * 4 + 5), 'noen spiste for fort: ' + Math.max(0, ...Object.values(L.m).map(m => m.n))); ok(Object.values(L.p).every(q => q.tr <= 4 && q.sk >= 0), 'for mange stinkskyer');
    if (nr === 2) ok(Object.values(gi).every(g => g <= 200), 'de som ikke gjorde noe, fikk for mye: ' + Math.max(...Object.values(gi))); if (nr < 2 && n > 6) ok(Math.max(...Object.values(gi)) > 700, 'ingen kom høyt: ' + Math.max(...Object.values(gi)));
    if (process.env.VIS && nr < 2) console.log(n, nr, Object.keys(L.p).slice(0, 7).map(p => `${p}: gass ${Math.round(L.p[p].g0 / FULL * 100)}% smell ${L.m[p].smell} s ${L.p[p].s} inne ${Math.round(L.p[p].inne / 1000)} skv ${L.p[p].skv} tom ${L.p[p].tom ? 'ja' : 'nei'} tr ${L.p[p].tr} → ${gi[p]}`).join('\n      ')); ok(!feilen, feilen);
  },
};
