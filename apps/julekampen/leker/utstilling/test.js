// Robotene: omtrent hver fjerde tar på dyret Ribbedrakten og snurrer hjulet. De flinke gnir fort, bytter redskap når noe er bra nok og passer på å slutte med maten. De late gjør nesten ingenting.
import { STELL, BIT, PYNT, RIBBE, DRAKT, PLUSS, MAKS } from './regler.js';
let lekk = '';
export default {
  bot({ pid, i, m, h, minne: M, t, flink, tilfeldig: ri, pids }) {
    if (!m) return; const andre = pids.filter(p => p !== pid);
    if (m.f === 'adopt') { M.naar ??= 900 + ri(5000); return !m.d && t > M.naar ? [{ dyr: (i * 3 + ri(2)) % 8 }] : []; }
    if (m.f === 'stell') {
      M.s ||= [...m.s]; M.sist ??= t; const dt = Math.min(300, t - M.sist); M.sist = t; const ut = [], x = m.x, mal = [97, 95, 92, 95];
      if (h?.gjorme) M.v = 0; if (M.v == null || (x[M.v] >= (flink > .8 ? mal[M.v] : 60 + flink * 40) && ri(4) === 0) || ri(60) === 0) { const l = [0, 1, 2, 3].filter(q => x[q] < (q === 2 ? 88 : mal[q])); M.v = l.length ? (flink > .55 ? l[0] : l[ri(l.length)]) : -1; }
      if (M.v >= 0 && ri(100) < 30 + flink * 70) { if (M.v === 2) { M.mat = (M.mat || 0) + dt; if (M.mat > 700 && (x[2] + BIT <= 108 || (flink < .4 && ri(3) === 0))) { M.mat = 0; M.s[2]++; } } else M.s[M.v] += dt * (.004 + .0085 * flink); ut.push({ s: M.s.map(n => Math.round(n * 10) / 10) }); }
      M.g ??= 6000 + ri(18000); if (m.gj && m.ft > M.g && andre.length) { M.g = m.ft + 3000 + ri(9000); ut.push({ g: andre[ri(andre.length)] }); } return ut;
    }
    if (m.f === 'pynt') { M.p ??= m.ft + 800 + ri(4000); M.ribbe ??= ri(4) === 0; if (m.v === RIBBE) { if (m.snurr) return []; M.snurr ??= m.ft + 500 + ri(1200); return m.ft > M.snurr ? [{ hjul: 1 }] : []; } if (M.ribbe) return m.ft > M.p ? [{ py: RIBBE }] : []; if (m.ft > M.p) { M.p = m.ft + 2500; if (m.v < 0 || (m.n[m.v] && ri(100) < flink * 90)) { const min = Math.min(...m.n), l = PYNT.map((_, q) => q).filter(q => m.n[q] === min); return [{ py: flink > .4 ? l[ri(l.length)] : ri(6) }]; } } return []; }
    if (m.f === 'vis') { if (m.paa.includes(pid)) return ri(14) === 0 ? [{ pos: ri(3) }] : []; if (m.paa.length && m.u > .15 && ri(38) === 0) { const p = m.paa[ri(m.paa.length)], k = ri(2) ? 'h' : 't'; if (m.har[k === 'h' ? 0 : 1]) return [{ k, p }]; } return []; }
  },
  stunder: [2500, 13000, 26000, 41000, 46500, 60500, 64000, 80500, 84500],
  sjekk({ S, gi, n, nr, ok }) {
    const F = S.fasit, L = S.lek; ok(F.rekke.length === S.lekMed.filter(p => S.spillere[p]).length, 'noen mangler i fasiten'); ok(F.rekke.every(r => r[3].every(v => (r[6] === 1 ? v === 0 : v >= 1 && v <= 10))), 'dommerne ga ikke 1 til 10'); ok(S.lek.f === 'vis', 'kom aldri til catwalken: ' + S.lek.f);
    ok(F.rekke.every(r => gi[r[0]] >= (r[6] >= 0 ? -DRAKT : 0) && gi[r[0]] <= MAKS), 'noen fikk for lite eller for mye'); ok(new Set(L.ko.flat()).size === L.ko.flat().length, 'et dyr gikk to ganger');
    for (const r of F.rekke) { ok((r[5] === RIBBE) === (r[6] >= 0), 'drakta mangler utfall'); if (r[6] === 1) ok((gi[r[0]] <= 50 - DRAKT || S.spillere[r[0]].poeng === 0) && r[1] === 0 && S.show.dyr[r[0]]?.sp === 1, 'et dyr som ble middag, fikk poeng eller spøker ikke'); if (r[6] >= 0 && r[6] !== 1) ok(gi[r[0]] === Math.min(MAKS, Math.max(0, r[1]) + PLUSS[r[6]] - DRAKT + (r === F.rekke[0] ? 200 : 0) + (F.gjettet.includes(r[0]) ? 50 : 0)), 'regnestykket for drakta stemmer ikke'); }
    if (nr === 2) ok(Object.values(gi).every(g => g <= 480), 'de som ikke gjorde noe, fikk for mye: ' + Math.max(...Object.values(gi))); if (nr < 2 && n > 2) ok(Math.max(...Object.values(gi)) > 700, 'ingen ble fine');
    ok(Object.values(S.show?.dyr || {}).every(v => v.fin >= -100 && v.fin <= 100), 'fin er utenfor'); ok(!lekk, lekk);
  },
};
