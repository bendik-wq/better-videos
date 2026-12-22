import { KLAR, SVEIP, vei, lagBane, HINDER } from './bane.js';
export default {
  // Roboten venter til den er like før neste hinder. De uflinke bommer på tida, trykker feil eller sovner.
  bot({ pid, info, minne, t, flink, tilfeldig, tv }) {
    const q = tv?.sp?.[pid]; if (!q || t < KLAR || q[5]) return; const i = info.bane.findIndex(h => h[0] - .4 > q[0]); if (i < 0) return;
    if (minne.i !== i) { minne.i = i; const r = tilfeldig(100) / 100; minne.sov = r > .5 + .5 * flink; minne.feil = !minne.sov && tilfeldig(100) / 100 > .7 + .3 * flink; minne.av = (tilfeldig(200) / 100 - 1) * (60 + (1 - flink) * 420); }
    if (minne.gjort === i || minne.sov) return; const om = (info.bane[i][0] - .4 - q[0]) / Math.max(2, q[1]) * 1000; if (om > SVEIP + 66 + minne.av) return;
    minne.gjort = i; const v = vei(info.bane[i][1]); return [{ g: minne.feil ? 3 - v : v }];
  },
  stunder: [1500, 7000, 12000, 18000, 25000, 31000, 33500],
  sjekk({ rom, S, gi, n, nr, ok }) {
    if (nr < 3) ok(S.fasit.rekke.length === n, 'alle skal ha en plass'); if (nr === 2) ok(Object.values(gi).every(g => g === 0), 'den som aldri trykker, skal ikke få poeng');
    if (nr < 2) ok(S.fasit.rekke[0][1] > 0, 'noen må komme i mål');
    for (let f = 0; f < 40; f++) { const b = lagBane(f * 7919 + nr); ok(b.length > 15 && b.length < 28, `banen har ${b.length} hinder`); ok(b.every((h, i) => !i || h[0] - b[i - 1][0] >= 4.6), 'hindrene står for tett'); ok(new Set(b.map(h => h[1])).size >= HINDER.length - 1, 'for lite variasjon'); }
  },
};
