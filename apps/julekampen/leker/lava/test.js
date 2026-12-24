// Robotene bygger etter en tegning, én kloss om gangen, velger hvem som får bomba og pumper når det brenner.
import { B, H, HYLLE, KLOSS, PENGER, TOM, soyler, tekst } from './hus.js';
const GODE = ['......sov...v.....omwmwmwvv...', 'op..........oots..sovvssowwwtw', 'ttptttsssstssststptptttsttstpp', 'mmtttpmssttpjmstpp............', 'ojmtt.ommst.ommst.............'], GREIE = ['mttpp.mttpp.mttpp.mttpp.......', 'mtttppmssppp......mtttpp......', 'wtttp.mssttpmttttpwtttp.......', 'ttttttppppppttttttpppppptttttt'];
const tilf = r => { const s = Array.from({ length: B }, () => []); let igjen = PENGER; for (let i = 0; i < 26; i++) { const k = HYLLE[r(8)], x = r(B); if (KLOSS[k].pris <= igjen && s[x].length < H) { s[x].push(k); igjen -= KLOSS[k].pris; } } return tekst(s); };
export default {
  bot({ m, minne, t, flink, tilfeldig: r }) {
    if (!m) return [];
    if (m.f === 'bygg') {
      if (t < (minne.n || 0)) return [];
      if (!minne.plan) { const s = soyler(flink > .8 ? GODE[r(GODE.length)] : flink > .45 ? GREIE[r(GREIE.length)] : tilf(r)); minne.plan = []; for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) if (s[x][y]) minne.plan.push([x, s[x][y]]); minne.i = 0; minne.pause = 21e3 / Math.max(8, minne.plan.length); minne.n = t + 900 + r(1500); return []; }
      if (!m.k && minne.i < minne.plan.length) { minne.i++; minne.n = t + minne.pause * (.6 + r(80) / 100); const s = Array.from({ length: B }, () => []); for (const [x, k] of minne.plan.slice(0, minne.i)) s[x].push(k); return [{ b: tekst(s) }]; }
      if (!m.k) { minne.n = t + 700 + r(1500); return m.b === TOM ? [] : [{ klar: 1 }]; }
      if (!m.m && m.kand.length && flink > .2) { minne.n = t + 900; return [{ m: m.kand[r(m.kand.length)] }]; } return [];
    }
    if (m.ut && !m.hei) return m.inne.length && r(12) === 0 ? [{ hei: m.inne[r(m.inne.length)] }] : [];
    return r(100) < flink * 65 ? [{ p: 1 }] : [];
  },
  stunder: process.env.STUNDER?.split(',').map(Number) || [1200, 9000, 22000, 38000, 46000, 54000, 60000],
  sjekk({ S, n, nr, ok, gi }) {
    const r = S.fasit.rekke; ok(r.length === Object.keys(S.spillere).length, 'alle skal ha en tid'); ok(r.every(q => q[1] > 0 && q[1] < 34), 'tidene er fornuftige'); ok(S.fasit.vinnere.length > 0, 'noen skal vinne'); ok(r.every((q, i) => !i || q[1] <= r[i - 1][1]), 'rekka er sortert');
    if (nr < 2 && n > 6) ok(r[0][1] > r[r.length - 1][1] + 1, 'husene skal ikke ryke samtidig');
  },
};
