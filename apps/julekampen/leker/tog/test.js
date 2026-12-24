import { DYR, HUND, KATT, REV, PINNSVIN, SKUNK, ELG, GRIS, KANIN } from '../felles/dyr/dyr.js';
import { oppgjor, P } from './server.js';
import { RUNDER, GULL, TRE, IS } from './bane.js';

// Reglene, prøvd én og én med små oppstillinger. Kjøres én gang fra sjekk()
let provd = false; const V = (a = 2, b = 2, c = 1) => [{ v: 50, tak: 0 }, { v: 100, tak: a }, { v: 200, tak: b }, { v: 300, tak: c }], tog = (...l) => l.map(([d, vei, tiss = 0, liv = 1], i) => ({ p: 'p' + i, d, vei, tiss, liv }));
function regler(ok) {
  const er = (navn, r, fasit) => { for (const [p, x] of Object.entries(fasit)) for (const [n, v] of Object.entries(x)) ok(r.ut[p][n] === v, `regel «${navn}»: ${p}.${n} ble ${r.ut[p][n]}, skulle vært ${v}`); };
  er('tunnelen er alltid trygg', oppgjor(V(), tog([REV, 0], [ELG, 0], [KATT, 0], [GRIS, 0])), { p0: { p: 50, hva: 'tunnel' }, p1: { p: 50 }, p3: { p: 50 } });
  er('brua holder', oppgjor(V(), tog([REV, TRE], [KATT, TRE])), { p0: { p: 200, hva: 'over' }, p1: { p: 200 } });
  er('brua ramler', oppgjor(V(), tog([REV, GULL], [HUND, GULL])), { p0: { p: 0, hva: 'elva' }, p1: { p: 0, hva: 'elva' } });
  er('katten lander på beina én gang', oppgjor(V(), tog([REV, GULL], [KATT, GULL, 0, 1], [KATT, GULL, 0, 0])), { p0: { p: 0 }, p1: { p: 300, hva: 'beina' }, p2: { p: 0, hva: 'elva' } });
  er('pinnsvinet henger fast', oppgjor(V(), tog([REV, GULL], [PINNSVIN, GULL])), { p1: { p: 150, hva: 'hang' } });
  er('grisen bader', oppgjor(V(), tog([REV, GULL], [GRIS, GULL])), { p1: { p: P.bad, hva: 'bad' } });
  er('kaninen veier ingenting', oppgjor(V(), tog([REV, GULL], [KANIN, GULL], [KANIN, GULL])), { p0: { p: 300, hva: 'over' }, p1: { p: 300 }, p2: { p: 300 } });
  er('elgen teller som to og får dobbelt', oppgjor(V(), tog([ELG, TRE])), { p0: { p: 400, hva: 'over' } }); er('elgen er for tung', oppgjor(V(), tog([ELG, TRE], [REV, TRE])), { p0: { p: 0 }, p1: { p: 0, hva: 'elva' } });
  er('hunden biter', oppgjor(V(4), tog([HUND, IS], [REV, IS], [KATT, IS], [GRIS, IS])), { p0: { p: 100 + 2 * P.bitt }, p1: { p: 100 - P.bitt }, p2: { p: 100 - P.bitt }, p3: { p: 100 } });
  er('skunken får ett tog til å snu', oppgjor(V(), tog([SKUNK, GULL], [REV, GULL])), { p0: { p: 300, hva: 'over' }, p1: { p: 0, hva: 'snudd' } }); er('to for mange hjelper ikke skunken', oppgjor(V(), tog([SKUNK, GULL], [REV, GULL], [KATT, GULL, 0, 0])), { p0: { p: 0, hva: 'elva' }, p1: { p: 0, hva: 'elva' } });
  er('tisset tar en plass', oppgjor(V(), tog([REV, TRE], [KATT, TRE, 0, 0], [GRIS, 0, TRE])), { p0: { p: 0, hva: 'elva' }, p1: { p: 0 }, p2: { p: 50, tiss: 2 * P.tiss } }); er('tisset hjelper ikke når brua holder', oppgjor(V(), tog([REV, TRE], [GRIS, 0, TRE])), { p0: { p: 200 }, p1: { tiss: 0 } });
  er('høyst 300 for tisset', oppgjor(V(2, 2, 1), tog([REV, GULL], [REV, GULL], [REV, GULL], [REV, GULL], [HUND, 0, GULL])), { p4: { tiss: P.tissMaks } }); er('eget tog teller ikke', oppgjor(V(), tog([REV, GULL, GULL])), { p0: { p: 0, tiss: 0, hva: 'elva' } });
}
export default {
  // De flinke fordeler seg og bruker superkraften, de uflinke går for gullet hver gang
  bot({ pid, i, m, info, minne, t, flink, tilfeldig, pids }) {
    if (!m) return; const rnd = () => tilfeldig(1000) / 1000; if (m.f === 'adopt') { if (!m.dyr && t > 700 + i * 260 && !minne.valgt) { minne.valgt = 1; return [{ dyr: (i * 3 + 1) % 8 }]; } return; }
    if (m.f !== 'velg') return; const d = info.dyr[pid]?.[0]; if (minne.r !== m.r) { minne.r = m.r; minne.naar = t + 1200 + rnd() * (d === REV ? 7500 : 5000) * (1.3 - flink * .5) + (i % 7) * 120; minne.ferdig = 0; minne.tissR ??= tilfeldig(RUNDER); }
    if (minne.ferdig || t < minne.naar) return; minne.ferdig = 1; const v = m.ve, n = pids.length; let vei;
    if (d === REV && flink > .3) { let best = v[0][0]; vei = 0; for (const q of [3, 2, 1]) if (m.rev[q] < v[q][1] && v[q][0] > best) { best = v[q][0]; vei = q; } }
    else if (rnd() > flink + .25) vei = [3, 3, 2, 2, 1, 0][tilfeldig(6)];
    else { const w = [.10, v[1][1] / n, v[2][1] / n, v[3][1] / n * (d === PINNSVIN || d === GRIS || (d === KATT && m.liv) || d === KANIN ? 3 : 1)]; if (d === ELG) for (const q of [1, 2, 3]) if (v[q][1] < 2) w[q] = 0; let r = rnd() * w.reduce((a, b) => a + b); vei = 0; for (let q = 0; q < 4; q++) if ((r -= w[q]) <= 0) { vei = q; break; } }
    const ut = [{ vei }]; if (!m.brukt && m.r === minne.tissR) { const b = [3, 2, 1].filter(q => q !== vei); ut.unshift({ sikt: 1 }, { tiss: b[tilfeldig(2)] }); } return ut;
  },
  rom: {}, // alle må adoptere først
  stunder: [2500, 6500, 11000, 15500, 18000, 20500, 23000, 25500, 28000, 45000, 65000, 85000],
  sjekk({ rom, S, gi, n, nr, ok, flink }) {
    if (!provd) { provd = true; regler(ok); } const L = S.lek; if (!L) return;
    ok(Object.values(gi).every(g => g >= 0), 'ingen skal gå i minus'); if (nr === 2) ok(Object.values(gi).every(g => g === 250), `de som ikke gjør noe, skal gjennom tunnelen: ${Object.values(gi).slice(0, 5)}`);
    for (const p of Object.keys(gi)) ok(S.fasit.dyr[p] && DYR[S.fasit.dyr[p][0]], 'alle skal ha et dyr');
    // Ingenting i det alle ser, må røpe et valg før brua står for tur
    const t = JSON.stringify(rom.sisteTv || {}); ok(!/"valg"/.test(t), 'TV-en får se valgene');
    if (process.env.SNAKK && nr < 2) console.log(n, 'fall', Object.values(L.fall).reduce((a, b) => a + b, 0), '|', Object.values(gi).sort((a, b) => b - a).slice(0, 14).join(' '));
  },
};
