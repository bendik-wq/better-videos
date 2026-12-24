// Robotene tegner virkelig: de tar den fine utgaven og vrir på den, og de flinke er flinkest til å gjøre den stygg.
import { MOTIV } from './motiver.js';
import { Penn, Samling, MAKS, BX, BY } from './strek.js';
import { TEGN } from './tid.js';
const vri = (i, f, til) => { // f: 0 pent, 1 grusomt
  const r = () => til(1000) / 1000, n = () => r() + r() - 1, a = 20 + 110 * f * (.6 + .7 * r()), k = Array.from({ length: 3 }, () => [n() * .012, n() * .012, r() * 6, n() * .012, n() * .012, r() * 6]), sx = 1 - f * .34 * r(), sy = 1 - f * .3 * r(), sf = til(6), ut = [];
  const l = MOTIV[i].s.map(([fa, b, q]) => { let len = 0; for (let j = 2; j < q.length; j += 2) len += Math.hypot(q[j] - q[j - 2], q[j + 1] - q[j - 1]); return { fa, b, q, len }; }), grense = [...l].sort((x, y) => y.len - x.len)[13]?.len || 0;
  for (const s of l) { if (s.len < grense || r() < .22 * f) continue; const dx = n() * 80 * f, dy = n() * 80 * f, q = []; for (let j = 0; j < s.q.length; j += 2) { const x = s.q[j], y = s.q[j + 1]; q.push([Math.max(4, Math.min(BX - 5, BX / 2 + (x - BX / 2) * sx + dx + a * k.reduce((m, w) => m + Math.sin(x * w[0] + y * w[1] + w[2]), 0) * .5 + n() * 14 * f)), Math.max(4, Math.min(BY - 5, BY / 2 + (y - BY / 2) * sy + dy + a * k.reduce((m, w) => m + Math.sin(x * w[3] + y * w[4] + w[5]), 0) * .5 + n() * 14 * f))]); } ut.push([r() < f * .5 ? sf : s.fa, s.b, q]); }
  return ut;
};
let tv = null, sett = {};
export default {
  bot({ pid, i, m, h, info, minne, t, flink, tilfeldig, tv: T, L }) {
    if (!i) { if (t < 150 || !tv) { tv = new Samling(); sett = {}; } if (T?.d) tv.ta(T.d); } for (const [nr, s] of T?.dom || []) sett[nr] = s; if (!m) return;
    if (m.f === 'tegn') {
      if (L && i % 9 === 8) return []; // i prøvene er det alltid noen som aldri rører mobilen
      minne.v ||= { sett: vri(info.m, Math.max(.02, flink - .12), tilfeldig), i: 0, j: 0, id: 0, pause: 3 + tilfeldig(10) }; const v = minne.v, ut = []; if (v.pause-- > 0 || v.i >= v.sett.length) return []; const [f, b, q] = v.sett[v.i];
      if (!v.penn) { v.penn = new Penn(...q[0]); v.id++; v.o = 0; v.j = 1; v.u = 0; } let fart = 62;
      while (fart > 0 && v.j < q.length) { const a = q[v.j - 1], c = q[v.j], l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, d = Math.min(fart, l - v.u); v.u += d; fart -= d + .01; v.penn.til(a[0] + (c[0] - a[0]) * v.u / l, a[1] + (c[1] - a[1]) * v.u / l); if (v.u >= l - .01) { v.penn.tom(); v.j++; v.u = 0; } }
      v.penn.tom(); if (v.penn.p.length > v.o) ut.push({ d: [[v.id, f, b, v.o, v.penn.p.slice(v.o)]] }); v.o = v.penn.p.length; if (v.j >= q.length) { v.penn = null; v.i++; v.pause = 1; if (v.i === 4 && !minne.angret) { minne.angret = 1; ut.push({ angre: v.id }); v.i--; } } return ut;
    }
    if (m.f === 'galleri') { if (h?.b) (minne.b ||= []).push(...h.b.map(x => x[0])); return tilfeldig(34) ? [] : [{ r: tilfeldig(3) }]; }
    if (h?.b) (minne.b ||= []).push(...h.b.map(x => x[0]));
    if (m.f === 'stem') { minne.kl ||= t + 1500 + tilfeldig(6000); if (t > minne.kl && m.v < 0 && minne.b?.length) { const l = [...new Set(minne.b)].map(nr => [nr, (sett[nr] ?? 50) + tilfeldig(60)]).sort((a, b) => b[1] - a[1]); minne.kl = t + 2500; return [{ v: l[0][0] }]; } }
    return [];
  },
  stunder: [2500, 16000, 34600, 39000, 44000, 69500, 74000],
  sjekk({ rom, S, gi, n, nr, ok }) {
    const L = S.lek, F = S.fasit; ok(JSON.stringify(L).length < 95000, `tilstanden er ${JSON.stringify(L).length} tegn`); ok(L.f === 'stem', 'kom aldri til avstemningen: ' + L.f);
    if (nr < 2) { ok(F.verst && F.finest && F.verst !== F.finest, 'verst eller finest mangler'); ok(Object.keys(L.st).length >= Math.min(n, 2) - (n < 3 ? 2 : 0), 'ingen stemte'); ok(L.rekke.every((p, i) => (tv.b[i] || '') === (L.b[p] || '')), 'TV-en fikk ikke alle tegningene hele'); ok(gi[F.verst] === Math.max(...Object.values(gi)), 'den verste fikk ikke mest'); ok(new Set(L.rekke.map(p => L.dom[p].x)).size >= Math.min(L.rekke.length, 14) - 1, 'samme replikk flere ganger'); }
    for (const p of L.rekke) ok((L.b[p] || '').length <= MAKS, 'for lang tegning'); if (nr === 2) ok(L.rekke.length <= 2, 'for mange tomme ark på veggen');
  },
};
