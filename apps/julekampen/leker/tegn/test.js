import { Penn, Mottak, BREDDE } from './strek.js';
// Robotene deler en hemmelighet, så gjetterne kan late som de kjenner igjen tegningen.
const sir = (x, y, r, a0 = 0, a1 = 6.4, n = 26, ry = r) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [x + Math.cos(a) * r, y + Math.sin(a) * ry]; });
const stj = (x, y, r) => Array.from({ length: 11 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .42 : r; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; });
const sikk = (x0, y0, x1, y1, n, b) => Array.from({ length: n + 1 }, (_, i) => [x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n + (i % 2 ? b : -b)]);
const BAKKE = [[0, 1, [[20, 700], [200, 672], [420, 690], [640, 676], [840, 694], [1000, 670]]]];
const TRE = [[3, 1, [[512, 150], [380, 320], [452, 312], [310, 480], [410, 468], [240, 640], [784, 640], [614, 468], [714, 480], [572, 312], [644, 320], [512, 150]]], [2, 1, stj(512, 105, 62)], [1, 1, [[478, 650], [478, 706], [546, 706], [546, 650]]], [2, 0, [[430, 330], [480, 362], [540, 366], [590, 340]]], [2, 0, [[370, 480], [450, 525], [570, 530], [660, 482]]], ...[[440, 420, 1], [560, 430, 4], [500, 470, 0], [360, 585, 4], [470, 590, 1], [590, 588, 2], [690, 595, 1]].map(([x, y, f]) => [f, 1, sir(x, y, 10, 0, 6.4, 8)]), ...BAKKE,
  [4, 0, [[800, 560], [930, 560], [930, 668], [800, 668], [800, 560]]], [1, 0, [[865, 560], [865, 668]]], [1, 0, [[865, 560], [830, 520], [812, 545], [865, 560], [905, 518], [920, 545], [865, 560]]], ...[[150, 170], [260, 90], [860, 200], [760, 90], [920, 380], [110, 400]].map(([x, y]) => [0, 0, [[x - 22, y], [x + 22, y]]]), ...[[150, 170], [260, 90], [860, 200], [760, 90], [920, 380], [110, 400]].map(([x, y]) => [0, 0, [[x, y - 22], [x, y + 22]]])];
const MANN = [[0, 1, sir(512, 560, 135, -1.6, 4.8, 34)], [0, 1, sir(512, 345, 92, -1.6, 4.8, 28)], [0, 1, sir(512, 192, 66, -1.6, 4.8, 24)], [4, 1, [[430, 132], [594, 132]]], [4, 1, [[462, 126], [466, 44], [560, 44], [564, 126]]], [0, 0, sir(488, 180, 6, 0, 6.4, 6)], [0, 0, sir(536, 180, 6, 0, 6.4, 6)], [2, 1, [[512, 200], [590, 214], [516, 218]]], [1, 1, [[440, 262], [512, 280], [584, 262]]], [1, 1, [[566, 270], [600, 370]]], [2, 0, [[424, 330], [250, 230], [210, 250]]], [2, 0, [[600, 330], [780, 220], [826, 246]]], ...[320, 365, 520, 580].map(y => [1, 1, sir(512, y, 6, 0, 6.4, 6)]), ...BAKKE];
const STJERNE = [[2, 1, stj(512, 370, 270)], [2, 0, stj(512, 370, 170)], ...[[512, 60], [820, 250], [710, 640], [310, 640], [205, 250]].map(([x, y], i) => [i % 5, 0, sikk(x + (x - 512) * .1, y + (y - 370) * .1, x + (x - 512) * .28, y + (y - 370) * .28, 1, 0)])];
const HYTTE = [[1, 1, [[300, 420], [300, 670], [730, 670], [730, 420]]], [0, 1, [[240, 440], [515, 215], [790, 440]]], [2, 1, [[380, 480], [380, 570], [470, 570], [470, 480], [380, 480]]], [2, 0, [[425, 480], [425, 570]]], [2, 0, [[380, 525], [470, 525]]], [4, 1, [[570, 670], [570, 500], [660, 500], [660, 670]]], [1, 1, [[630, 300], [630, 200], [690, 200], [690, 350]]], [0, 0, [[660, 180], [700, 130], [650, 90], [710, 40]]], [3, 1, [[900, 670], [900, 610], [830, 610], [900, 420], [960, 610], [900, 610]]], ...BAKKE];
const motiv = o => /^snømann|^snøball/i.test(o) ? MANN : /stjerne/i.test(o) ? STJERNE : /hytte|hus|låve|peis|pipe|kirke/i.test(o) ? HYTTE : TRE;
let hemmelig = '', lekk = '', tvA = null, tvB = null, forste = {}; const hel = d => JSON.stringify(d.strek.map(s => [s.id, s.f, s.b, s.p]));
const FEIL = ['Fisk', 'Reinsdyr', 'En banan?', 'Bil', 'Sjiraff', 'Fjell', 'Kaktus', 'Traktor', 'Potet', 'Isbjørn', 'Romskip', 'Tante Olga'];
export default {
  bot({ pid, i, m, h, info, minne, t, flink, tilfeldig, tv }) {
    if (t < 150 && !i) { tvA = new Mottak(); tvB = null; hemmelig = ''; } if (!m) return;
    if (!i && tv) { if (tv.f === 'velg' && tv.p !== tvA.p) hemmelig = ''; tvA.p = tv.p; tvA.ta(tv); if (t > 22000) { (tvB ||= new Mottak()).ta(tv); tvB.antall = (tvB.antall || 0) + 1; } } // to TV-er: én fra start og én som lastes på nytt midt i
    if (m.jeg) {
      if (m.f === 'velg') { minne.v = null; hemmelig = ''; return t - (minne.t ||= t) > 1700 ? [{ velg: Math.max(0, m.valg.findIndex(o => o === 'Juletre' || motiv(o) !== TRE)) }] : []; } minne.t = 0; if (m.f !== 'tegn') return; hemmelig = m.ord;
      minne.v ||= { sett: motiv(m.ord), i: 0, j: 0, id: 0, pause: 0 }; const v = minne.v, ut = []; if (v.pause-- > 0 || v.i >= v.sett.length) return Math.round(t) % 1500 < 100 ? [{ hei: 1 }] : []; const [f, b, q] = v.sett[v.i];
      if (!v.penn) { v.penn = new Penn(...q[0]); v.id++; v.o = 0; v.j = 1; v.u = 0; } let fart = 34 + flink * 22; // går et stykke langs streken per tikk
      while (fart > 0 && v.j < q.length) { const a = q[v.j - 1], c = q[v.j], l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, d = Math.min(fart, l - v.u); v.u += d; fart -= d + .01; v.penn.til(a[0] + (c[0] - a[0]) * v.u / l, a[1] + (c[1] - a[1]) * v.u / l); if (v.u >= l - .01) { v.penn.tom(); v.j++; v.u = 0; } }
      v.penn.tom(); if (v.penn.p.length > v.o) ut.push({ d: [[v.id, f, b, v.o, v.penn.p.slice(v.o)]] }); v.o = v.penn.p.length; if (v.j >= q.length) { v.penn = null; v.i++; v.pause = 1; if (v.i === 3 && !minne.angret) { minne.angret = 1; ut.push({ angre: v.id }); v.i--; } } if (Math.round(t) % 1500 < 100) ut.push({ hei: 1 }); return ut;
    }
    if (hemmelig && !m.plass) { const s = JSON.stringify([m, h ? h.g !== 'rett' && h.ord : 0, info, tv && { ...tv, d: 0 }]).toLowerCase(); if (s.includes(hemmelig.toLowerCase())) lekk = s.slice(0, 300); }
    if (m.plass) return tilfeldig(25) === 0 ? [{ jubel: 1 }] : []; if (m.f !== 'tegn' || !hemmelig) { minne.kl = 0; return; }
    minne.kl ||= t + 6000 + (1 - flink) * 30000 + tilfeldig(9000) + (tilfeldig(100) / 100 > .55 + flink * .45 ? 6e4 : 0); minne.g ||= t + 2500 + tilfeldig(6000);
    if (t > minne.kl) { minne.kl = t + 3000; return [{ g: flink > .5 ? hemmelig : ' en ' + hemmelig.toUpperCase().replace(/Ø/g, 'O') }]; }
    if (t > minne.g) { minne.g = t + 3000 + tilfeldig(9000); return [{ g: tilfeldig(6) ? FEIL[tilfeldig(FEIL.length)] : hemmelig.length > 6 ? hemmelig.slice(0, -3) + 'xyz' : hemmelig + 'opp' }]; }
  },
  stunder: [1300, 7000, 14000, 21000, 30000],
  sjekk({ rom, S, gi, n, nr, ok }) {
    ok(!lekk, 'ordet lekker: ' + lekk); lekk = ''; const L = S.lek, F = S.fasit; if (nr < 3) { (forste[n] ||= []).push(L.forst); if (nr === 2) ok(new Set(forste[n]).size === 3, 'samme tegner to ganger: ' + forste[n]); }
    ok(F.ord || nr > 1, 'ordet mangler i fasiten'); if (nr < 2) { ok(F.rekke.length > 0 || n < 5, 'ingen gjettet riktig'); ok(F.d.length > 3, 'tegningen mangler'); ok(gi[F.tegner] >= 50, 'tegneren fikk ingenting'); }
    if (nr < 2) for (const [navn, x] of [['fra start', tvA], ['lastet på nytt', tvB]]) if (x && !(x.antall < 40)) { const a = JSON.parse(hel(x)), f = F.d.slice(0, a.length); ok(a.length >= F.d.length - 1 && a.slice(0, -1).every((s, i) => JSON.stringify(s) === JSON.stringify(f[i])), `TV-en ${navn} har ikke riktig tegning (${a.length} av ${F.d.length})`); }
    if (nr === 2) ok(L.bytter > 0, 'pennen gikk aldri videre');
  },
};
