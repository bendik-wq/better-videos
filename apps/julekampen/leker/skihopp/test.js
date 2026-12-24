// Robotene: de flinke ser på skissen og satser nær kanten. De andre tar det som ligger øverst.
import { DELER, RUTER, lurPlass, passer, pakkUt } from '../felles/skrot/deler.js';
import { kjor } from '../felles/skrot/fysikk.js';
import { lesBygg } from '../felles/skrot/lese.js';
import { BANE, meter } from './bane.js';
const R = RUTER.hopp, spaa = f => meter(kjor(R, f, { ...BANE, trygg: true, sats: kjor(R, f, { ...BANE, trygg: true, maks: 4 }).hopp }));
export default {
  bot({ m, h, minne, t, flink, tilfeldig }) {
    if (!m) return []; const ut = [], hopp = minne.t || 0; if (h?.t === 'ranet') minne.ranet = 1;
    if (m.f === 'fly') { if (m.tu == null && !minne['tu' + m.r]) { const naar = minne['n' + m.r] ??= kjor(R, pakkUt(m.c), { ...BANE, fro: m.fr, maks: 5 }).hopp + (Math.random() - .5) * (1.1 - flink); if (m.ft / 1000 > naar) { minne['tu' + m.r] = 1; return [{ n: naar }]; } } return []; }
    if (m.f !== 'bygg' || t < hopp) return []; minne.t = t + 500 + tilfeldig(1100); const { h: haug, c } = lesBygg(m), har = s => c.filter(q => DELER[q[1]].slag === s).length;
    if (m.r && !m.kl && m.st?.length && !m.vs && !minne.stjal) { minne.stjal = 1; const [p, s] = m.st[tilfeldig(Math.min(3, m.st.length))], l = lesBygg({ c: s }).c.filter(q => !q[4]), q = l.find(q => DELER[q[1]].slag === 'motor') || l[0]; if (q) return [{ k: [p, q[0]] }]; }
    const maal = minne.maal ??= flink > .6 ? 7 + tilfeldig(3) : 3 + tilfeldig(5); if (c.length >= maal) { if (m.te && c.length && flink > .4) return [{ t: c[0][0] }]; return m.ok || tilfeldig(4) ? [] : [{ f: 1 }]; }
    if (flink > .9 && haug.length && tilfeldig(3)) { const f = c.map(q => q.slice(1)), naa = spaa(f); let best = naa, valg = null; for (let i = 0; i < 4; i++) { const q = haug[tilfeldig(haug.length)], p = lurPlass(R, f, q[1]); if (!p) continue; const v = spaa([...f, [q[1], ...p, 0]]); if (v > best) { best = v; valg = q; } } if (valg) return [{ s: valg[0] }]; } // ser på skissen, akkurat som folk
    if (flink > .45) { const vil = har('motor') < 4 ? 'motor' : har('nese') < 1 ? 'nese' : har('finne') < 2 ? 'finne' : 'motor', q = haug.find(q => DELER[q[1]].slag === vil); if (q) return [{ s: q[0] }]; if (m.g) return [{ g: 1 }]; }
    const q = haug[tilfeldig(haug.length || 1)]; if (!q) return m.g ? [{ g: 1 }] : [{ f: 1 }]; if (tilfeldig(2)) return [{ s: q[0] }];
    for (let i = 0; i < 25; i++) { const x = tilfeldig(R.B), y = tilfeldig(R.H); if (passer(R, c.map(q => q.slice(1)), q[1], x, y)) return [{ s: q[0], x, y }]; } return [{ s: q[0] }];
  },
  stunder: process.env.STUNDER?.split(',').map(Number) || [12000, 46500, 48000, 50500, 53000, 56000, 70000],
  sjekk({ rom, S, gi, n, nr, ok }) {
    ok(S.fasit.rekke.length === Object.keys(S.spillere).length, 'alle skal ha en lengde'); ok(S.fasit.rekke.every(q => q.slice(1).every(m => m === null || (Number.isFinite(m) && m > -900 && m < 1300))), 'lengdene er fornuftige');
    if (nr < 2 && n > 6) ok(S.fasit.stj.length > 0, 'noen skal stjele'); if (nr === 0 && process.env.SNAKK) console.log(n, S.fasit.rekke.map(q => q.slice(1).join('/')).join(' '), '| stjålet', S.lek.stj.length, '| ' + JSON.stringify(gi));
  },
};
